"""
Combine CSVs into one Excel file with multiple sheets
Adds UUID for each unique client_name across both tables
"""

import pandas as pd
import uuid
from pathlib import Path

# File paths (updated for new folder structure)
base_path = Path(__file__).parent.parent / "data" / "cleaned"
output_path = Path(__file__).parent.parent / "output"

# Read both CSV files
df_clients = pd.read_csv(base_path / "clients_visits_cleaned.csv")
df_quotations = pd.read_csv(base_path / "quotations_tracker_cleaned.csv")

# Get all unique client names from both tables
all_client_names = set(df_clients["client_name"].dropna().unique()) | set(
    df_quotations["client_name"].dropna().unique()
)

# Create a mapping of client_name -> UUID
client_uuid_map = {
    name: str(uuid.uuid4()) for name in all_client_names if name and name.strip()
}

# Add UUID column to both dataframes
df_clients["client_uuid"] = df_clients["client_name"].map(client_uuid_map)
df_quotations["client_uuid"] = df_quotations["client_name"].map(client_uuid_map)


# Reorder columns to put client_uuid right after client_name
def move_column_after(df, col_to_move, after_col):
    cols = list(df.columns)
    cols.remove(col_to_move)
    idx = cols.index(after_col) + 1
    cols.insert(idx, col_to_move)
    return df[cols]


df_clients = move_column_after(df_clients, "client_uuid", "client_name")
df_quotations = move_column_after(df_quotations, "client_uuid", "client_name")

# Also update the cleaned CSV files
df_clients.to_csv(base_path / "clients_visits_cleaned.csv", index=False)
df_quotations.to_csv(base_path / "quotations_tracker_cleaned.csv", index=False)

# Create Excel file with multiple sheets
output_file = output_path / "client_data_combined.xlsx"

with pd.ExcelWriter(output_file, engine="openpyxl") as writer:
    df_clients.to_excel(writer, sheet_name="Client Visits", index=False)
    df_quotations.to_excel(writer, sheet_name="Quotations", index=False)

    # Also create a Client Master sheet with just unique clients and their UUIDs
    df_client_master = pd.DataFrame(
        [
            {"client_name": name, "client_uuid": uid}
            for name, uid in sorted(client_uuid_map.items())
        ]
    )
    df_client_master.to_excel(writer, sheet_name="Client Master", index=False)

print("✅ Created: client_data_combined.xlsx")
print(f"   - Sheet 1: 'Client Visits' ({len(df_clients)} rows)")
print(f"   - Sheet 2: 'Quotations' ({len(df_quotations)} rows)")
print(f"   - Sheet 3: 'Client Master' ({len(df_client_master)} unique clients)")
print(f"\n🔑 Added 'client_uuid' column to both sheets")
print(f"   Total unique clients with UUIDs: {len(client_uuid_map)}")

# Show sample UUIDs
print("\n📋 Sample Client UUIDs:")
print("-" * 70)
for i, (name, uid) in enumerate(list(client_uuid_map.items())[:5]):
    print(f"   {name[:30]:<30} → {uid}")
