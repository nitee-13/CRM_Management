"""
Generate SQL statements to import all CSV data into Supabase
"""
import pandas as pd
from pathlib import Path
import json


def escape_sql(val):
    """Escape single quotes for SQL."""
    if pd.isna(val) or val == "" or val == "nan" or val is None:
        return "NULL"
    val = str(val).strip()
    if val == "":
        return "NULL"
    # Escape single quotes
    val = val.replace("'", "''")
    return f"'{val}'"


def parse_date(date_str):
    """Parse date to SQL format."""
    if pd.isna(date_str) or date_str == "" or date_str == "nan":
        return "NULL"

    date_str = str(date_str).strip()
    if not date_str:
        return "NULL"

    from datetime import datetime

    formats = ["%d/%m/%Y", "%d/%m/%y", "%Y-%m-%d", "%m/%d/%Y", "%d-%m-%Y", "%m/%d/%y"]

    for fmt in formats:
        try:
            dt = datetime.strptime(date_str, fmt)
            return f"'{dt.strftime('%Y-%m-%d')}'"
        except ValueError:
            continue

    return "NULL"


def main():
    base_path = Path(__file__).parent / "Client record 2"

    # Read CSV files
    df_visits = pd.read_csv(base_path / "clients_visits_cleaned.csv")
    df_quotations = pd.read_csv(base_path / "quotations_tracker_cleaned.csv")

    # Get unique clients from visits
    unique_clients = {}

    for _, row in df_visits.iterrows():
        client_uuid = str(row.get("client_uuid", "")).strip()
        if not client_uuid or client_uuid == "nan" or client_uuid == "":
            continue

        if client_uuid not in unique_clients:
            unique_clients[client_uuid] = {
                "client_uuid": client_uuid,
                "client_name": row.get("client_name"),
                "contact_person": row.get("contact_person"),
                "contact_number": row.get("contact_number"),
                "email": row.get("email"),
                "address": row.get("address"),
                "product_service": row.get("product_service"),
                "shipping_type": row.get("shipping_type"),
                "partnership_potential": row.get("partnership_potential"),
                "stage_id": 1,
                "has_quotation": False,
            }

    # Add clients from quotations (mark them as having quotations)
    for _, row in df_quotations.iterrows():
        client_uuid = str(row.get("client_uuid", "")).strip()
        if not client_uuid or client_uuid == "nan" or client_uuid == "":
            continue

        if client_uuid in unique_clients:
            unique_clients[client_uuid]["has_quotation"] = True
            unique_clients[client_uuid]["stage_id"] = 4  # Proposal Sent
        else:
            unique_clients[client_uuid] = {
                "client_uuid": client_uuid,
                "client_name": row.get("client_name"),
                "contact_person": None,
                "contact_number": row.get("client_number"),
                "email": None,
                "address": None,
                "product_service": None,
                "shipping_type": row.get("shipping_type"),
                "partnership_potential": None,
                "stage_id": 4,  # Proposal Sent
                "has_quotation": True,
            }

    print(f"Total unique clients: {len(unique_clients)}")
    print(f"Total visits: {len(df_visits)}")
    print(f"Total quotations: {len(df_quotations)}")

    # Generate SQL for clients
    print("\n-- CLIENTS INSERT SQL --")
    print(
        "INSERT INTO clients (client_uuid, client_name, contact_person, contact_number, email, address, product_service, shipping_type, partnership_potential, stage_id, status, priority)"
    )
    print("VALUES")

    values = []
    for client_uuid, data in unique_clients.items():
        status = (
            "Completed"
            if data.get("has_quotation") and data.get("stage_id") == 6
            else "Pending"
        )
        priority = "High" if data.get("has_quotation") else "Medium"

        val = f"({escape_sql(data['client_uuid'])}, {escape_sql(data['client_name'])}, {escape_sql(data['contact_person'])}, {escape_sql(data['contact_number'])}, {escape_sql(data['email'])}, {escape_sql(data['address'])}, {escape_sql(data['product_service'])}, {escape_sql(data['shipping_type'])}, {escape_sql(data['partnership_potential'])}, {data['stage_id']}, '{status}', '{priority}')"
        values.append(val)

    print(",\n".join(values))
    print("ON CONFLICT (client_uuid) DO NOTHING;")

    # Save SQL to file
    with open(base_path.parent / "import_clients.sql", "w") as f:
        f.write("-- Auto-generated SQL to import clients\n")
        f.write(
            "INSERT INTO clients (client_uuid, client_name, contact_person, contact_number, email, address, product_service, shipping_type, partnership_potential, stage_id, status, priority)\n"
        )
        f.write("VALUES\n")
        f.write(",\n".join(values))
        f.write("\nON CONFLICT (client_uuid) DO NOTHING;\n")

    print(f"\n✅ SQL saved to import_clients.sql")

    # Output JSON for easier processing
    output = {
        "clients": list(unique_clients.values()),
        "client_count": len(unique_clients),
    }

    with open(base_path.parent / "clients_data.json", "w") as f:
        json.dump(output, f, indent=2, default=str)

    print(f"✅ JSON saved to clients_data.json")


if __name__ == "__main__":
    main()
