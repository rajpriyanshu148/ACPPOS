import pandas as pd
import os
import joblib
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
import xgboost as xgb
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score

print("Starting Phase 4: Model Training & Evaluation...")

DATA_DIR = "datasets/"
INPUT_FILE = os.path.join(DATA_DIR, "2_chicago_ml_ready.csv")
MODEL_OUTPUT = "crime_prediction_model.pkl"

if not os.path.exists(INPUT_FILE):
    print(f"Error: Could not find {INPUT_FILE}. Please run the preprocessing script first.")
    exit()

# 1. Load the balanced, ML-ready Chicago dataset
print("Loading preprocessed Chicago data...")
df = pd.read_csv(INPUT_FILE)

# Separate features (X) from the target (y)
X = df.drop('is_severe', axis=1)
y = df['is_severe']

# 2. Split Data: 80% for Training, 20% for Testing
# We stratify to ensure severe and non-severe crimes are split equally in our test
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)

print(f"Training on {len(X_train)} records, Testing on {len(X_test)} records...\n")

# A helper function to print our required metrics
def evaluate_model(model_name, y_true, y_pred, y_prob):
    print(f"--- {model_name} Performance ---")
    print(f"Accuracy:  {accuracy_score(y_true, y_pred):.4f}")
    print(f"Precision: {precision_score(y_true, y_pred):.4f}")
    print(f"Recall:    {recall_score(y_true, y_pred):.4f}")
    print(f"F1 Score:  {f1_score(y_true, y_pred):.4f}")
    print(f"ROC-AUC:   {roc_auc_score(y_true, y_prob):.4f}\n")

# ---------------------------------------------------------
# MODEL 1: RANDOM FOREST
# ---------------------------------------------------------
print("Training Random Forest Classifier... (This may take a minute)")
# Using parameters specified in your methodology
rf_model = RandomForestClassifier(n_estimators=100, max_depth=20, min_samples_leaf=5, random_state=42, n_jobs=-1)
rf_model.fit(X_train, y_train)

# Test Random Forest
rf_predictions = rf_model.predict(X_test)
rf_probabilities = rf_model.predict_proba(X_test)[:, 1]
evaluate_model("Random Forest", y_test, rf_predictions, rf_probabilities)

# ---------------------------------------------------------
# MODEL 2: XGBOOST
# ---------------------------------------------------------
print("Training XGBoost Classifier... (This may take a minute)")
# Using parameters specified in your methodology
xgb_model = xgb.XGBClassifier(
    learning_rate=0.1, 
    max_depth=7, 
    n_estimators=100, 
    eval_metric='logloss',
    random_state=42
)
xgb_model.fit(X_train, y_train)

# Test XGBoost
xgb_predictions = xgb_model.predict(X_test)
xgb_probabilities = xgb_model.predict_proba(X_test)[:, 1]
evaluate_model("XGBoost", y_test, xgb_predictions, xgb_probabilities)

# ---------------------------------------------------------
# FINAL MODEL SELECTION & SAVING
# ---------------------------------------------------------
# Compare F1 Scores to determine the winner
rf_f1 = f1_score(y_test, rf_predictions)
xgb_f1 = f1_score(y_test, xgb_predictions)

if xgb_f1 >= rf_f1:
    print("🏆 XGBoost won! Saving the XGBoost model...")
    joblib.dump(xgb_model, MODEL_OUTPUT)
else:
    print("🏆 Random Forest won! Saving the Random Forest model...")
    joblib.dump(rf_model, MODEL_OUTPUT)

print(f"\nSuccess! The winning AI brain has been saved as '{MODEL_OUTPUT}'.")