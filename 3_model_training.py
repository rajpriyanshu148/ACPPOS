import json
import os

import joblib
import lightgbm as lgb
import pandas as pd
import xgboost as xgb
from imblearn.over_sampling import SMOTENC
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    confusion_matrix,
)
from sklearn.model_selection import train_test_split

print("Starting model training with leakage-safe evaluation...")

DATA_DIR = "datasets/"
INPUT_FILE = os.path.join(DATA_DIR, "2_chicago_ml_ready.csv")
MODEL_OUTPUT = "crime_prediction_model.pkl"
METRICS_OUTPUT = "model_evaluation_metrics.json"

if not os.path.exists(INPUT_FILE):
    raise FileNotFoundError(
        f"Could not find {INPUT_FILE}. Run 2_preprocess_and_features.py first."
    )

df = pd.read_csv(INPUT_FILE)

target = "is_severe"
features = [
    "hour_sin",
    "hour_cos",
    "day_sin",
    "day_cos",
    "month",
    "grid_lat",
    "grid_lon",
    "location_encoded",
]

missing = [column for column in features + [target] if column not in df.columns]
if missing:
    raise ValueError(f"Missing required columns: {missing}")

df = df[features + [target]].dropna()
X = df[features]
y = df[target].astype(int)

class_counts = y.value_counts()
if len(class_counts) != 2:
    raise ValueError(f"Expected both target classes (0 and 1); found {class_counts.to_dict()}")

# Split FIRST. The test set remains the original, naturally imbalanced data.
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.20,
    random_state=42,
    stratify=y,
)

print(f"Original rows: {len(df):,}")
print(f"Training rows before resampling: {len(X_train):,}")
print(f"Untouched test rows: {len(X_test):,}")
print(f"Training class counts before resampling: {y_train.value_counts().to_dict()}")
print(f"Test class counts (not resampled): {y_test.value_counts().to_dict()}")

# location_encoded is categorical (column index 7); SMOTENC avoids creating
# meaningless fractional location IDs. Fit/resample only the training split.
minority_count = int(y_train.value_counts().min())
if minority_count < 2:
    raise ValueError(
        "The minority class has fewer than 2 training samples; SMOTENC cannot run."
    )

smote = SMOTENC(
    categorical_features=[7],
    random_state=42,
    k_neighbors=min(5, minority_count - 1),
)
X_train_resampled, y_train_resampled = smote.fit_resample(X_train, y_train)

print(f"Training rows after SMOTENC: {len(X_train_resampled):,}")
print(f"Training class counts after SMOTENC: {pd.Series(y_train_resampled).value_counts().to_dict()}")

def evaluate_model(model_name, model, X_eval, y_eval):
    predictions = model.predict(X_eval)
    probabilities = model.predict_proba(X_eval)[:, 1]

    metrics = {
        "accuracy": float(accuracy_score(y_eval, predictions)),
        "precision": float(precision_score(y_eval, predictions, zero_division=0)),
        "recall": float(recall_score(y_eval, predictions, zero_division=0)),
        "f1": float(f1_score(y_eval, predictions, zero_division=0)),
        "roc_auc": float(roc_auc_score(y_eval, probabilities)),
        "confusion_matrix": confusion_matrix(y_eval, predictions).tolist(),
    }

    print(f"\n--- {model_name} performance on untouched test set ---")
    print(f"Accuracy:  {metrics['accuracy']:.4f}")
    print(f"Precision: {metrics['precision']:.4f}")
    print(f"Recall:    {metrics['recall']:.4f}")
    print(f"F1-score:  {metrics['f1']:.4f}")
    print(f"ROC-AUC:   {metrics['roc_auc']:.4f}")
    print(f"Confusion matrix: {metrics['confusion_matrix']}")
    return metrics

models = {
    "Random Forest": RandomForestClassifier(
        n_estimators=100,
        max_depth=20,
        min_samples_leaf=5,
        random_state=42,
        n_jobs=-1,
    ),
    "XGBoost": xgb.XGBClassifier(
        learning_rate=0.1,
        max_depth=7,
        n_estimators=100,
        eval_metric="logloss",
        scale_pos_weight=2.25,
        random_state=42,
        n_jobs=-1,
    ),
    "LightGBM": lgb.LGBMClassifier(
        learning_rate=0.05,
        n_estimators=300,
        max_depth=8,
        num_leaves=63,
        min_child_samples=20,
        subsample=0.8,
        colsample_bytree=0.8,
        scale_pos_weight=2.25,
        random_state=42,
        n_jobs=-1,
        verbose=-1,
    ),
}

results = {}
trained_models = {}

for name, model in models.items():
    print(f"\nTraining {name}...")
    model.fit(X_train_resampled, y_train_resampled)
    results[name] = evaluate_model(name, model, X_test, y_test)
    trained_models[name] = model

# Select the final model by F1-score measured on the same untouched test split.
winner_name = max(results, key=lambda name: results[name]["f1"])
winner_model = trained_models[winner_name]
joblib.dump(winner_model, MODEL_OUTPUT)

report = {
    "selected_model": winner_name,
    "split": {
        "test_size": 0.20,
        "random_state": 42,
        "stratified": True,
    },
    "training_rows_before_resampling": int(len(X_train)),
    "training_rows_after_resampling": int(len(X_train_resampled)),
    "test_rows_untouched": int(len(X_test)),
    "training_class_counts_before_resampling": {
        str(k): int(v) for k, v in y_train.value_counts().items()
    },
    "test_class_counts": {
        str(k): int(v) for k, v in y_test.value_counts().items()
    },
    "models": results,
    "note": (
        "SMOTENC was fitted only on the training split. Metrics are computed "
        "on the untouched, naturally imbalanced test split."
    ),
}
with open(METRICS_OUTPUT, "w", encoding="utf-8") as file:
    json.dump(report, file, indent=2)

print(f"\nSelected model: {winner_name}")
print(f"Saved model to: {MODEL_OUTPUT}")
print(f"Saved evaluation report to: {METRICS_OUTPUT}")
print("Training and evaluation complete.")
