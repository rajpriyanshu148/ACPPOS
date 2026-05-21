import pandas as pd
import numpy as np
import os
import joblib
from sklearn.preprocessing import MinMaxScaler, LabelEncoder
from imblearn.over_sampling import SMOTE
import xgboost as xgb

print("Training AI Model on Los Angeles Data...")

DATA_DIR = "datasets/"
INPUT_FILE = os.path.join(DATA_DIR, "1_la_standardized.csv")
MODEL_OUTPUT = "la_crime_model.pkl"

# 1. Load and Clean LA Data
df = pd.read_csv(INPUT_FILE).dropna(subset=['latitude', 'longitude', 'timestamp'])

# Only sample 100k if the dataset is actually larger than 100k!
if len(df) > 100000:
    df = df.sample(n=100000, random_state=42)

# 2. Feature Engineering
df['timestamp'] = pd.to_datetime(df['timestamp'], errors='coerce')
df = df.dropna(subset=['timestamp'])

df['hour'] = df['timestamp'].dt.hour
df['day_of_week'] = df['timestamp'].dt.dayofweek
df['month'] = df['timestamp'].dt.month

df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
df['day_sin'] = np.sin(2 * np.pi * df['day_of_week'] / 7)
df['day_cos'] = np.cos(2 * np.pi * df['day_of_week'] / 7)

df['grid_lat'] = df['latitude'].round(3)
df['grid_lon'] = df['longitude'].round(3)

# LA uses different crime codes, so we adapt the severe classification
severe_crimes = ['HOMICIDE', 'MURDER', 'BATTERY', 'ASSAULT', 'ROBBERY', 'WEAPONS', 'RAPE', 'KIDNAPPING']
df['is_severe'] = df['primary_crime_type'].apply(lambda x: 1 if any(sc in str(x).upper() for sc in severe_crimes) else 0)

# SAFETY CHECK: Ensure we actually found severe crimes before running SMOTE
severe_count = df['is_severe'].sum()
print(f"Total severe crimes identified: {severe_count}")

if severe_count <= 5:
    print("ERROR: Not enough severe crimes found! SMOTE requires more data to balance the classes.")
    exit()

le = LabelEncoder()
df['location_encoded'] = le.fit_transform(df['location_description'].astype(str))
joblib.dump(le, 'location_encoder.pkl') # Save encoder for later

features = ['hour_sin', 'hour_cos', 'day_sin', 'day_cos', 'month', 'grid_lat', 'grid_lon', 'location_encoded']
X = df[features]
y = df['is_severe']

scaler = MinMaxScaler()
X_scaled = scaler.fit_transform(X)
joblib.dump(scaler, 'feature_scaler.pkl') # Save scaler for later

# 3. SMOTE Balancing & Training
print("Balancing data with SMOTE...")
smote = SMOTE(random_state=42)
X_balanced, y_balanced = smote.fit_resample(X_scaled, y)

print("Training XGBoost...")
xgb_model = xgb.XGBClassifier(learning_rate=0.1, max_depth=7, n_estimators=100, random_state=42)
xgb_model.fit(X_balanced, y_balanced)

joblib.dump(xgb_model, MODEL_OUTPUT)
print(f"Success! LA-trained AI saved as '{MODEL_OUTPUT}'.")