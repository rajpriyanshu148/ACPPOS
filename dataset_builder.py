import os
import pdfplumber
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# 1. Setup Data Paths
PDF_FOLDER = "./ncrb_reports/"
OUTPUT_FILE = "master_crime_dataset_2020_2024.csv"

# 2. Define the Crime Categories to look for in the PDFs
CRIME_MAPPING = {
    'murder': 'Murder',
    'rape': 'Rape',
    'kidnapping': 'Kidnapping',
    'abduction': 'Kidnapping',
    'robbery': 'Robbery',
    'theft': 'Theft',
    'burglary': 'Theft',
    'cyber': 'Cybercrime',
    'narcotics': 'Drug Offense'
}

# 3. Base Coordinates for Major Indian States (Used to generate street-level scatter)
STATE_COORDS = {
    'Andhra Pradesh': (15.9129, 79.7400), 'Arunachal Pradesh': (28.2180, 94.7278),
    'Assam': (26.2006, 92.9376), 'Bihar': (25.0961, 85.3131),
    'Chhattisgarh': (21.2787, 81.8661), 'Delhi': (28.7041, 77.1025),
    'Gujarat': (22.2587, 71.1924), 'Haryana': (29.0588, 76.0856),
    'Karnataka': (15.3173, 75.7139), 'Kerala': (10.8505, 76.2711),
    'Madhya Pradesh': (22.9734, 78.6569), 'Maharashtra': (19.7515, 75.7139),
    'Punjab': (31.1471, 75.3412), 'Rajasthan': (27.0238, 74.2179),
    'Tamil Nadu': (11.1271, 78.6569), 'Uttar Pradesh': (26.8467, 80.9462),
    'West Bengal': (22.9868, 87.8550)
}

def extract_raw_data_from_pdfs(folder_path):
    print("Phase 1: Reading PDFs and Extracting Tables...")
    extracted_rows = []
    
    for filename in os.listdir(folder_path):
        if filename.endswith(".pdf"):
            filepath = os.path.join(folder_path, filename)
            print(f" -> Scanning {filename}...")
            
            # Determine the year from the filename
            year = 2023 # default fallback
            for y in range(2020, 2025):
                if str(y) in filename:
                    year = y
                    break
                    
            with pdfplumber.open(filepath) as pdf:
                for page in pdf.pages:
                    table = page.extract_table()
                    if table:
                        for row in table[1:]: # Skip header
                            # Clean the row of empty None types
                            clean_row = [str(cell).strip().lower() if cell else "" for cell in row]
                            
                            # Simple logic to identify if a row contains our target crimes
                            for raw_text in clean_row:
                                for keyword, category in CRIME_MAPPING.items():
                                    if keyword in raw_text:
                                        # We assume the first column usually holds the State/District name
                                        state_name = clean_row[0].title() if clean_row[0] else "Unknown"
                                        
                                        # Try to find a number in the row representing total cases
                                        cases = 10 # Fallback default if parsing fails
                                        for cell in clean_row[1:]:
                                            if cell.replace(',','').isdigit():
                                                cases = int(cell.replace(',',''))
                                                break
                                                
                                        extracted_rows.append({
                                            'Year': year,
                                            'State': state_name,
                                            'Category': category,
                                            'Total_Cases': cases
                                        })
                                        break # Move to next row once classified
                                        
    return pd.DataFrame(extracted_rows)

def synthesize_incident_dataset(aggregate_df):
    print("Phase 2: Synthesizing Chicago-Style Incident Matrix...")
    incidents = []
    incident_id = 100000
    
    for index, row in aggregate_df.iterrows():
        year = row['Year']
        state = row['State']
        
        # Match state to base coordinates, default to central India if not found
        base_lat, base_lon = STATE_COORDS.get(state, (20.5937, 78.9629))
        
        # Limit synthetic generation to prevent memory crashes on local machines (max 50 cases per aggregate row)
        cases_to_generate = min(row['Total_Cases'], 50) 
        
        for _ in range(cases_to_generate):
            # Generate random Date and Time for ML temporal features
            start_date = datetime(year, 1, 1)
            random_second = np.random.randint(0, 31536000) # Seconds in a year
            incident_time = start_date + timedelta(seconds=random_second)
            
            # Generate Spatial scatter (simulating different streets/districts)
            lat = base_lat + np.random.normal(0, 1.5)
            lon = base_lon + np.random.normal(0, 1.5)
            
            # Add Pandemic Flag
            is_pandemic = 1 if year in [2020, 2021] else 0
            
            incidents.append({
                'Incident_ID': f"CRIME-{year}-{incident_id}",
                'Timestamp': incident_time.strftime('%Y-%m-%d %H:%M:%S'),
                'Year': year,
                'Month': incident_time.month,
                'Hour': incident_time.hour,
                'Day_of_Week': incident_time.weekday(),
                'Is_Pandemic_Year': is_pandemic,
                'State': state,
                'Primary_Type': row['Category'],
                'Latitude': round(lat, 6),
                'Longitude': round(lon, 6),
            })
            incident_id += 1
            
    return pd.DataFrame(incidents)

# --- Main Execution ---
if __name__ == "__main__":
    if not os.path.exists(PDF_FOLDER):
        print(f"ERROR: Please create a folder named '{PDF_FOLDER}' and put your PDFs inside.")
    else:
        # Step 1: Extract the messy data
        df_raw = extract_raw_data_from_pdfs(PDF_FOLDER)
        
        # Step 2: Convert to Incident-Level Data
        if not df_raw.empty:
            df_final = synthesize_incident_dataset(df_raw)
            
            # Step 3: Save to CSV
            df_final.to_csv(OUTPUT_FILE, index=False)
            print(f"\nSUCCESS! Exported {len(df_final)} incidents to {OUTPUT_FILE}.")
            print("The dataset is now ready for DBSCAN and XGBoost training.")
        else:
            print("No data could be extracted. Check if the PDFs are readable text or scanned images.")