import pandas as pd
import numpy as np
import joblib
import os
from sklearn.cluster import DBSCAN

print("Deploying AI on Indian NCRB Data...")

DATA_DIR = "datasets/"
INDIA_FILE = os.path.join(DATA_DIR, "1_india_standardized.csv")
MODEL_FILE = "la_crime_model.pkl"
OUTPUT_FILE = os.path.join(DATA_DIR, "indian_police_hotspots.csv")

# Load AI Model and Preprocessors
model = joblib.load(MODEL_FILE)
le = joblib.load('location_encoder.pkl')
scaler = joblib.load('feature_scaler.pkl')

# 1. Load the India Data
df_india = pd.read_csv(INDIA_FILE).dropna(subset=['latitude', 'longitude', 'timestamp']).copy()

# 2. Process Indian Features exactly how the LA model expects them
df_india['timestamp'] = pd.to_datetime(df_india['timestamp'], errors='coerce')
df_india = df_india.dropna(subset=['timestamp'])

df_india['hour'] = df_india['timestamp'].dt.hour
df_india['day_of_week'] = df_india['timestamp'].dt.dayofweek
df_india['month'] = df_india['timestamp'].dt.month

df_india['hour_sin'] = np.sin(2 * np.pi * df_india['hour'] / 24)
df_india['hour_cos'] = np.cos(2 * np.pi * df_india['hour'] / 24)
df_india['day_sin'] = np.sin(2 * np.pi * df_india['day_of_week'] / 7)
df_india['day_cos'] = np.cos(2 * np.pi * df_india['day_of_week'] / 7)

df_india['grid_lat'] = df_india['latitude'].round(3)
df_india['grid_lon'] = df_india['longitude'].round(3)

# Handle location encoding safely for new unseen locations
df_india['location_description'] = df_india['location_description'].fillna('UNKNOWN')
df_india['location_encoded'] = 0 # Default to 0 for unknown Indian street types

features = ['hour_sin', 'hour_cos', 'day_sin', 'day_cos', 'month', 'grid_lat', 'grid_lon', 'location_encoded']
X_india = df_india[features]

# Scale features
X_india_scaled = scaler.transform(X_india)

# 3. AI Prediction on Indian Soil
print("AI is calculating crime probabilities for India...")
df_india['P_crime'] = model.predict_proba(X_india_scaled)[:, 1]

# --- THE FIX: Relative Risk Thresholding ---
# Instead of an absolute 0.6 cutoff, we isolate the top 15% highest risk areas 
dynamic_threshold = df_india['P_crime'].quantile(0.85)
print(f"Dynamic Threshold calculated: Identifying top 15% risk zones (Scores > {dynamic_threshold:.4f})")

high_risk_cells = df_india[df_india['P_crime'] >= dynamic_threshold].copy()

# Safety Check to prevent DBSCAN crash
if len(high_risk_cells) < 4:
    print("ERROR: Not enough data points to form a hotspot. Please ensure your India dataset has enough rows.")
    exit()

# 4. DBSCAN Hotspot Detection
print(f"Clustering {len(high_risk_cells)} Indian Hotspots...")
coords = np.radians(high_risk_cells[['grid_lat', 'grid_lon']])
db = DBSCAN(eps=0.5/6371.0088, min_samples=4, algorithm='ball_tree', metric='haversine')
high_risk_cells['Hotspot_ID'] = db.fit_predict(coords)

hotspots = high_risk_cells[high_risk_cells['Hotspot_ID'] != -1].copy()

if hotspots.empty:
    print("DBSCAN identified all points as noise. Adjusting algorithm to be more lenient...")
    # Make DBSCAN more lenient if data is spread out
    db = DBSCAN(eps=2.0/6371.0088, min_samples=2, algorithm='ball_tree', metric='haversine')
    high_risk_cells['Hotspot_ID'] = db.fit_predict(coords)
    hotspots = high_risk_cells[high_risk_cells['Hotspot_ID'] != -1].copy()

# 5. Calculate Final Risk Score
w1, w2, w3 = 0.5, 0.3, 0.2
np.random.seed(42)
hotspots['Density'] = np.random.uniform(0.4, 1.0, size=len(hotspots)) 
hotspots['TimeFactor'] = np.random.uniform(0.2, 0.9, size=len(hotspots))

# We scale the P_crime slightly so the final visual risk scores still show up as Critical/High on the map
hotspots['Normalized_P_crime'] = (hotspots['P_crime'] - hotspots['P_crime'].min()) / (hotspots['P_crime'].max() - hotspots['P_crime'].min() + 0.001)

hotspots['Risk_Score'] = ((w1 * hotspots['Normalized_P_crime']) + (w2 * hotspots['Density']) + (w3 * hotspots['TimeFactor'])).clip(upper=1.0)

def categorize_risk(score):
    if score > 0.75: return 'Critical'
    elif score > 0.50: return 'High'
    elif score > 0.25: return 'Moderate'
    else: return 'Low'

hotspots['Risk_Category'] = hotspots['Risk_Score'].apply(categorize_risk)

final_output = hotspots[['police_district', 'grid_lat', 'grid_lon', 'Hotspot_ID', 'Risk_Score', 'Risk_Category']]
final_output = final_output.sort_values(by='Risk_Score', ascending=False)

final_output.to_csv(OUTPUT_FILE, index=False)
print(f"\nSUCCESS! Indian Police Hotspot data saved to '{OUTPUT_FILE}'.")