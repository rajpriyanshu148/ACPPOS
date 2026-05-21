import pandas as pd
import os

print("Starting Step 1 : Data Harmonization...")

DATA_DIR = "datasets/"

try:
    chicago_df = pd.read_csv(os.path.join(DATA_DIR, "chicago_crime.csv"))
    la_df = pd.read_csv(os.path.join(DATA_DIR, "la_crime.csv"))
    india_df = pd.read_csv(os.path.join(DATA_DIR, "master_crime_dataset_2020_2024.csv"))
except FileNotFoundError as e:
    print(f"Error loading files: {e}")
    exit()

# --- THE MAGIC FIX: Strip hidden spaces from LA column headers ---
la_df.columns = la_df.columns.str.strip()

target_columns = [
    'timestamp', 'primary_crime_type', 'location_description',
    'latitude', 'longitude', 'police_district',
    'community_area', 'arrest', 'domestic'
]

chicago_rename_map = {
    'Date': 'timestamp', 'Primary Type': 'primary_crime_type', 'Location Description': 'location_description',
    'Latitude': 'latitude', 'Longitude': 'longitude', 'District': 'police_district',
    'Community Area': 'community_area', 'Arrest': 'arrest', 'Domestic': 'domestic'
}

india_rename_map = {
    'Timestamp': 'timestamp', 'Primary_Type': 'primary_crime_type', 'Latitude': 'latitude',
    'Longitude': 'longitude', 'State': 'police_district'
}

la_rename_map = {
    'Date Occurred': 'timestamp',
    'Crime Code Description': 'primary_crime_type',
    'Premise Description': 'location_description',
    'Area Name': 'police_district'
}

chicago_df.rename(columns=chicago_rename_map, inplace=True)
india_df.rename(columns=india_rename_map, inplace=True)
la_df.rename(columns=la_rename_map, inplace=True)

# --- Bulletproof LA Coordinate Extractor ---
print("Extracting Los Angeles coordinates...")
# Sometimes the file has LAT/LON, sometimes it has Location. We check for both!
if 'LAT' in la_df.columns and 'LON' in la_df.columns:
    la_df.rename(columns={'LAT': 'latitude', 'LON': 'longitude'}, inplace=True)
elif 'Location' in la_df.columns:
    coords = la_df['Location'].astype(str).str.replace('(', '').str.replace(')', '').str.split(',', expand=True)
    la_df['latitude'] = pd.to_numeric(coords[0], errors='coerce')
    la_df['longitude'] = pd.to_numeric(coords[1], errors='coerce')

# LA sometimes uses 0.0 for missing coordinates, which ruins maps. We fix that here.
la_df.loc[la_df['latitude'] == 0.0, 'latitude'] = None
la_df.loc[la_df['longitude'] == 0.0, 'longitude'] = None

# Fill missing target columns
for col in target_columns:
    if col not in chicago_df.columns: chicago_df[col] = None
    if col not in la_df.columns: la_df[col] = None
    if col not in india_df.columns: india_df[col] = None

chicago_standard = chicago_df[target_columns]
la_standard = la_df[target_columns]
india_standard = india_df[target_columns]

chicago_standard.to_csv(os.path.join(DATA_DIR, "1_chicago_standardized.csv"), index=False)
la_standard.to_csv(os.path.join(DATA_DIR, "1_la_standardized.csv"), index=False)
india_standard.to_csv(os.path.join(DATA_DIR, "1_india_standardized.csv"), index=False)

print("Harmonization Complete! LA coordinates are safely extracted.")