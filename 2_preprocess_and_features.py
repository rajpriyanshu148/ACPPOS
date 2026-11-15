import pandas as pd
import numpy as np
import os
from sklearn.preprocessing import LabelEncoder

print("Starting Step 1: Data harmonization and feature engineering...")

DATA_DIR = "datasets/"
INPUT_FILE = os.path.join(DATA_DIR, "1_chicago_standardized.csv")
OUTPUT_FILE = os.path.join(DATA_DIR, "2_chicago_ml_ready.csv")

if not os.path.exists(INPUT_FILE):
    raise FileNotFoundError(
        f"Could not find {INPUT_FILE}. Run 1_data_harmonization.py first."
    )

df = pd.read_csv(INPUT_FILE)

required_columns = [
    "latitude", "longitude", "timestamp",
    "primary_crime_type", "location_description"
]
missing = [column for column in required_columns if column not in df.columns]
if missing:
    raise ValueError(f"Missing required columns: {missing}")

# Keep the same manageable sample size used by the original pipeline.
df = df.dropna(subset=["latitude", "longitude", "timestamp"]).sample(
    n=min(100000, len(df)), random_state=42
).copy()

# Remove extreme latitude outliers using the original IQR rule.
q1 = df["latitude"].quantile(0.25)
q3 = df["latitude"].quantile(0.75)
iqr = q3 - q1
df = df[
    ~(
        (df["latitude"] < (q1 - 3 * iqr))
        | (df["latitude"] > (q3 + 3 * iqr))
    )
].copy()

df["timestamp"] = pd.to_datetime(df["timestamp"], errors="coerce")
df = df.dropna(subset=["timestamp"]).copy()

# Temporal features.
df["hour"] = df["timestamp"].dt.hour
df["day_of_week"] = df["timestamp"].dt.dayofweek
df["month"] = df["timestamp"].dt.month
df["hour_sin"] = np.sin(2 * np.pi * df["hour"] / 24)
df["hour_cos"] = np.cos(2 * np.pi * df["hour"] / 24)
df["day_sin"] = np.sin(2 * np.pi * df["day_of_week"] / 7)
df["day_cos"] = np.cos(2 * np.pi * df["day_of_week"] / 7)

# Spatial grid features.
df["grid_lat"] = df["latitude"].round(3)
df["grid_lon"] = df["longitude"].round(3)

# Binary target: severe vs non-severe crime.
severe_crimes = {
    "HOMICIDE",
    "BATTERY",
    "ASSAULT",
    "ROBBERY",
    "WEAPONS VIOLATION",
    "CRIM SEXUAL ASSAULT",
}
df["is_severe"] = (
    df["primary_crime_type"].astype(str).str.upper().isin(severe_crimes).astype(int)
)

# Encode the location category. The encoded column is treated as categorical
# by SMOTENC in the training script, not as a continuous numeric measurement.
location_encoder = LabelEncoder()
df["location_encoded"] = location_encoder.fit_transform(
    df["location_description"].fillna("UNKNOWN").astype(str)
)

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

# IMPORTANT: Save the original, imbalanced observations.
# Do not scale or oversample here. Splitting and resampling happen in
# 3_model_training.py so the test set remains untouched.
output = df[features + ["is_severe"]].dropna().copy()
output.to_csv(OUTPUT_FILE, index=False)

print(f"Saved {len(output):,} rows to {OUTPUT_FILE}")
print("Original class distribution:")
print(output["is_severe"].value_counts().sort_index().rename(index={0: "non-severe", 1: "severe"}))
print("Preprocessing complete. SMOTENC will be applied only to the training split.")
