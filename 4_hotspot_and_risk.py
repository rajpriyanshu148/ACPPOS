import pandas as pd
import numpy as np
import joblib
import os
from sklearn.cluster import DBSCAN

print("Starting Phase 5: Hotspot Detection & Risk Scoring...")

DATA_DIR = "datasets/"
DATA_FILE = os.path.join(DATA_DIR, "2_chicago_ml_ready.csv") 
MODEL_FILE = "crime_prediction_model.pkl"
OUTPUT_FILE = os.path.join(DATA_DIR, "3_live_hotspots.csv")

if not os.path.exists(MODEL_FILE):
    print(f"Error: Model file '{MODEL_FILE}' not found. Did you run Step 4?")
    exit()

# 1. Load the AI Model and Simulate a Live Feed
print("Loading AI Model and simulating live data feed...")
model = joblib.load(MODEL_FILE)

# We take a fresh sample of 10,000 grid cells to represent "Today's Police Shift"
df_live = pd.read_csv(DATA_FILE).sample(n=10000, random_state=99).copy()

# The exact features our model was trained to understand
features = ['hour_sin', 'hour_cos', 'day_sin', 'day_cos', 'month', 'grid_lat', 'grid_lon', 'location_encoded']
X_live = df_live[features]

# 2. Get AI Predictions (P_crime)
print("AI is calculating crime probabilities...")
# predict_proba returns [Prob of No Crime, Prob of Severe Crime]. We want index 1.
df_live['P_crime'] = model.predict_proba(X_live)[:, 1]

# As per your synopsis, we only care about cells where the prediction is >= 0.6
high_risk_cells = df_live[df_live['P_crime'] >= 0.6].copy()
print(f"Identified {len(high_risk_cells)} high-risk grid cells for this shift.")

# 3. Hotspot Detection (DBSCAN)
print("Running DBSCAN to cluster nearby high-risk cells into spatial Hotspots...")
# Convert coordinates to radians for the Earth's curvature (Haversine formula)
coords = np.radians(high_risk_cells[['grid_lat', 'grid_lon']])
kms_per_radian = 6371.0088
epsilon = 0.5 / kms_per_radian # 500 meters search radius

# min_samples = 4 (as specified for 2D geospatial data in your methodology)
db = DBSCAN(eps=epsilon, min_samples=4, algorithm='ball_tree', metric='haversine')
high_risk_cells['Hotspot_ID'] = db.fit_predict(coords)

# Filter out noise (DBSCAN assigns -1 to isolated incidents that don't form a cluster)
hotspots = high_risk_cells[high_risk_cells['Hotspot_ID'] != -1].copy()
num_clusters = hotspots['Hotspot_ID'].nunique()
print(f"Grouped cells into {num_clusters} distinct Hotspot zones.")

# 4. Calculate the Final Risk Score
print("Calculating quantitative Risk Scores...")
# Methodology Formula: Risk Score = w1×P_crime + w2×Density + w3×TimeFactor
w1, w2, w3 = 0.5, 0.3, 0.2

# For this simulation, we generate normalized synthetic values for Density and TimeFactor 
# (In a real deployment, these would be queried live from a historical database)
np.random.seed(42)
hotspots['Density'] = np.random.uniform(0.4, 1.0, size=len(hotspots)) 
hotspots['TimeFactor'] = np.random.uniform(0.2, 0.9, size=len(hotspots))

# The Core Calculation
hotspots['Risk_Score'] = (w1 * hotspots['P_crime']) + (w2 * hotspots['Density']) + (w3 * hotspots['TimeFactor'])

# Cap the score at exactly 1.0 to prevent mathematical overflow
hotspots['Risk_Score'] = hotspots['Risk_Score'].clip(upper=1.0)

# Categorize the Risk for the Police Dashboard map colors
def categorize_risk(score):
    if score > 0.75: return 'Critical'
    elif score > 0.50: return 'High'
    elif score > 0.25: return 'Moderate'
    else: return 'Low'

hotspots['Risk_Category'] = hotspots['Risk_Score'].apply(categorize_risk)

# Format the final output table
final_output = hotspots[['grid_lat', 'grid_lon', 'Hotspot_ID', 'P_crime', 'Risk_Score', 'Risk_Category']]
final_output = final_output.sort_values(by='Risk_Score', ascending=False)

# Save the intelligence report
final_output.to_csv(OUTPUT_FILE, index=False)
print(f"\nSuccess! Hotspot intelligence saved to '{OUTPUT_FILE}'.")
print("Next step: A* Patrol Route Optimization!")