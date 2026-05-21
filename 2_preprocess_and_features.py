import pandas as pd
import numpy as np
import os
from sklearn.preprocessing import MinMaxScaler, LabelEncoder
from imblearn.over_sampling import SMOTE

print("Starting Phase 2 & 3: Preprocessing and Feature Engineering...")

DATA_DIR = "datasets/"
INPUT_FILE = os.path.join(DATA_DIR, "1_chicago_standardized.csv")
OUTPUT_FILE = os.path.join(DATA_DIR, "2_chicago_ml_ready.csv")

if not os.path.exists(INPUT_FILE):
    print(f"Error: Could not find {INPUT_FILE}. Did you run Step 1?")
    exit()

# 1. Load the Standardized Data
print("Loading data...")
# We take a sample of 100,000 rows to ensure your computer doesn't crash during SMOTE
df = pd.read_csv(INPUT_FILE).dropna(subset=['latitude', 'longitude', 'timestamp']).sample(n=100000, random_state=42)

# ---------------------------------------------------------
# STEP 2: PREPROCESSING (Outliers & Missing Values)
# ---------------------------------------------------------
print("Cleaning outliers using IQR method...")
# Calculate IQR for Latitude to remove spatial outliers (data entry errors)
Q1 = df['latitude'].quantile(0.25)
Q3 = df['latitude'].quantile(0.75)
IQR = Q3 - Q1
df = df[~((df['latitude'] < (Q1 - 3 * IQR)) | (df['latitude'] > (Q3 + 3 * IQR)))]

# ---------------------------------------------------------
# STEP 3: FEATURE ENGINEERING (Temporal & Spatial)
# ---------------------------------------------------------
print("Engineering Temporal and Spatial Features...")
df['timestamp'] = pd.to_datetime(df['timestamp'], errors='coerce')
df = df.dropna(subset=['timestamp'])

# Extract base time features
df['hour'] = df['timestamp'].dt.hour
df['day_of_week'] = df['timestamp'].dt.dayofweek
df['month'] = df['timestamp'].dt.month

# Cyclical Encoding for Hour and Day (Crucial for time-series ML)
# This tells the model that 23:00 and 00:00 are right next to each other
df['hour_sin'] = np.sin(2 * np.pi * df['hour'] / 24)
df['hour_cos'] = np.cos(2 * np.pi * df['hour'] / 24)
df['day_sin'] = np.sin(2 * np.pi * df['day_of_week'] / 7)
df['day_cos'] = np.cos(2 * np.pi * df['day_of_week'] / 7)

# Spatial Grid Discretization (Rounding coordinates creates ~500m grid cells)
df['grid_lat'] = df['latitude'].round(3)
df['grid_lon'] = df['longitude'].round(3)

# ---------------------------------------------------------
# STEP 4: ENCODING & TARGET CREATION
# ---------------------------------------------------------
print("Encoding categories and defining Target Variable...")
# For predictive policing, we need a binary target. 
# Let's predict if a crime is 'Severe' (Violent/Weapons) vs 'Non-Severe' (Theft/Fraud)
severe_crimes = ['HOMICIDE', 'BATTERY', 'ASSAULT', 'ROBBERY', 'WEAPONS VIOLATION', 'CRIM SEXUAL ASSAULT']
df['is_severe'] = df['primary_crime_type'].apply(lambda x: 1 if str(x).upper() in severe_crimes else 0)

# Encode categorical features (Location Description)
le = LabelEncoder()
df['location_encoded'] = le.fit_transform(df['location_description'].astype(str))

# Define the final features we will feed to the ML model (X) and the Target (y)
features = ['hour_sin', 'hour_cos', 'day_sin', 'day_cos', 'month', 'grid_lat', 'grid_lon', 'location_encoded']
X = df[features]
y = df['is_severe']

# Scale the numerical features (Min-Max Normalization)
scaler = MinMaxScaler()
X_scaled = scaler.fit_transform(X)

# ---------------------------------------------------------
# STEP 5: CLASS BALANCING (SMOTE)
# ---------------------------------------------------------
print("Applying SMOTE to balance the Severe vs Non-Severe crime classes...")
# Because severe crimes are rare, the model will ignore them without SMOTE
smote = SMOTE(random_state=42)
X_balanced, y_balanced = smote.fit_resample(X_scaled, y)

# Reconstruct the balanced dataset
df_final = pd.DataFrame(X_balanced, columns=features)
df_final['is_severe'] = y_balanced

print(f"Data balanced! Original size: {len(df)}, New balanced size: {len(df_final)}")

# Save the ML-ready dataset
df_final.to_csv(OUTPUT_FILE, index=False)
print(f"Success! Saved ML-ready data to {OUTPUT_FILE}")
print("We are now ready to train the Random Forest and XGBoost models!")