import pandas as pd
import networkx as nx
import osmnx as ox
import os

print("Starting Phase 6: A* Patrol Route Optimization...")

DATA_DIR = "datasets/"
INPUT_FILE = os.path.join(DATA_DIR, "3_live_hotspots.csv")
OUTPUT_FILE = os.path.join(DATA_DIR, "4_optimized_patrol_route.csv")

if not os.path.exists(INPUT_FILE):
    print(f"Error: {INPUT_FILE} not found. Did you run Step 5?")
    exit()

# 1. Load the Hotspot Intelligence
print("Loading Hotspot Intelligence...")
df_hotspots = pd.read_csv(INPUT_FILE)

# Filter for only the zones that require immediate police presence
waypoints_df = df_hotspots[df_hotspots['Risk_Category'].isin(['Critical', 'High'])].copy()

if waypoints_df.empty:
    print("No Critical or High-risk hotspots detected for this shift. Patrols can follow standard beats.")
    exit()

# Sort waypoints by Risk Score descending so police visit the most dangerous areas first
waypoints_df = waypoints_df.sort_values(by='Risk_Score', ascending=False).reset_index(drop=True)
print(f"Identified {len(waypoints_df)} high-priority waypoints for the patrol route.")

# 2. Download the Street Network (Graph G(V,E))
print("Downloading real street network from OpenStreetMap... (This may take a minute)")
# We take the center point of our most critical hotspot to draw the map around it
center_lat = waypoints_df.iloc[0]['grid_lat']
center_lon = waypoints_df.iloc[0]['grid_lon']

# Download a drivable street network graph within a 3km radius of our most critical point
# (In a full production environment, you would download the whole city once and save it)
G = ox.graph_from_point((center_lat, center_lon), dist=3000, network_type='drive')
print(f"Street network downloaded: {len(G.nodes)} intersections and {len(G.edges)} streets.")

# 3. Map Waypoints to Nearest Street Intersections (Nodes)
print("Mapping hotspots to nearest drivable street intersections...")
waypoint_nodes = []
for index, row in waypoints_df.iterrows():
    # Find the nearest node in the graph to the hotspot's latitude and longitude
    nearest_node = ox.distance.nearest_nodes(G, X=row['grid_lon'], Y=row['grid_lat'])
    waypoint_nodes.append(nearest_node)

# Add the police station as the starting point (For simulation, we use a node near the edge of our map)
police_station_node = list(G.nodes)[0]
full_route_nodes = [police_station_node] + waypoint_nodes

# 4. Calculate the Optimized Route using A* (A-Star)
print("Executing A* Algorithm to compute the shortest risk-weighted paths...")
master_route = []

# Loop through our waypoints and find the A* shortest path between each consecutive pair
for i in range(len(full_route_nodes) - 1):
    start_node = full_route_nodes[i]
    end_node = full_route_nodes[i+1]
    
    try:
        # networkx's astar_path uses the edge 'length' attribute (meters) as the cost
        path_segment = nx.astar_path(G, start_node, end_node, weight='length')
        
        # Avoid duplicating the connection nodes when stitching the path together
        if i > 0:
            path_segment = path_segment[1:] 
            
        master_route.extend(path_segment)
    except nx.NetworkXNoPath:
        print(f"Warning: No valid driving path found between Node {start_node} and Node {end_node}. Skipping segment.")

print("A* Route calculation complete!")

# 5. Extract the final GPS coordinates of the route for the Dashboard Visualization
route_coordinates = []
for node_id in master_route:
    # Get the exact lat/lon for every intersection on the driving route
    lat = G.nodes[node_id]['y']
    lon = G.nodes[node_id]['x']
    route_coordinates.append({'route_lat': lat, 'route_lon': lon})

route_df = pd.DataFrame(route_coordinates)
route_df.to_csv(OUTPUT_FILE, index=False)

print(f"\nSuccess! Optimized turn-by-turn patrol route saved to '{OUTPUT_FILE}'.")
print("\n--- PIPELINE COMPLETE ---")
print("You now have all the data required to build the Interactive Visualization Dashboard (Layer 6)!")