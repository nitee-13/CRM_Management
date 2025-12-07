"""
Import CSV Data to Supabase CRM
================================
This script imports your cleaned CSV data into the Supabase database.

Prerequisites:
1. Create a Supabase project at https://supabase.com
2. Run the supabase_schema.sql in the SQL Editor
3. Get your project URL and API key from Settings > API
4. Install: pip install supabase python-dotenv
"""

import os
import pandas as pd
from datetime import datetime
from pathlib import Path

try:
    from supabase import create_client, Client

    SUPABASE_AVAILABLE = True
except ImportError:
    SUPABASE_AVAILABLE = False
    print("⚠️  Supabase library not installed. Run: pip install supabase")


def parse_date(date_str):
    """Parse various date formats to ISO format."""
    if not date_str or pd.isna(date_str) or date_str == "":
        return None

    date_str = str(date_str).strip()

    # Try different date formats
    formats = [
        "%d/%m/%Y",  # 20/8/2024
        "%d/%m/%y",  # 10/9/24
        "%Y-%m-%d",  # 2024-08-20
        "%m/%d/%Y",  # 8/20/2024
    ]

    for fmt in formats:
        try:
            return datetime.strptime(date_str, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue

    return None


def clean_value(val):
    """Clean a value for database insertion."""
    if pd.isna(val) or val == "" or val == "nan":
        return None
    return str(val).strip() if val else None


def import_data(supabase_url: str, supabase_key: str):
    """Import CSV data into Supabase."""

    if not SUPABASE_AVAILABLE:
        print("❌ Cannot import without supabase library")
        return

    # Initialize Supabase client
    supabase: Client = create_client(supabase_url, supabase_key)

    # File paths (updated for new folder structure)
    base_path = Path(__file__).parent.parent / "data" / "cleaned"
    clients_file = base_path / "clients_visits_cleaned.csv"
    quotations_file = base_path / "quotations_tracker_cleaned.csv"

    print("=" * 60)
    print("📦 Importing Data to Supabase CRM")
    print("=" * 60)

    # Read CSV files
    df_visits = pd.read_csv(clients_file)
    df_quotations = pd.read_csv(quotations_file)

    print(f"\n📁 Loaded {len(df_visits)} visits")
    print(f"📁 Loaded {len(df_quotations)} quotations")

    # ==========================================
    # Step 1: Import unique clients
    # ==========================================
    print("\n🔄 Step 1: Importing clients...")

    # Get unique clients from both tables
    clients_from_visits = df_visits[
        [
            "client_name",
            "client_uuid",
            "contact_person",
            "contact_number",
            "email",
            "address",
            "product_service",
            "shipping_type",
            "partnership_potential",
        ]
    ].drop_duplicates(subset=["client_uuid"])

    clients_inserted = 0
    client_id_map = {}  # Map client_uuid -> Supabase id

    for _, row in clients_from_visits.iterrows():
        client_uuid = clean_value(row.get("client_uuid"))
        if not client_uuid:
            continue

        client_data = {
            "client_uuid": client_uuid,
            "client_name": clean_value(row.get("client_name")),
            "contact_person": clean_value(row.get("contact_person")),
            "contact_number": clean_value(row.get("contact_number")),
            "email": clean_value(row.get("email")),
            "address": clean_value(row.get("address")),
            "product_service": clean_value(row.get("product_service")),
            "shipping_type": clean_value(row.get("shipping_type")),
            "partnership_potential": clean_value(row.get("partnership_potential")),
            "stage_id": 1,  # Default to 'Lead'
            "status": "Pending",
            "priority": "Medium",
        }

        try:
            result = supabase.table("clients").insert(client_data).execute()
            if result.data:
                client_id_map[client_uuid] = result.data[0]["id"]
                clients_inserted += 1
        except Exception as e:
            print(f"   ⚠️ Error inserting client {client_data['client_name']}: {e}")

    # Also add clients from quotations that don't exist in visits
    for _, row in df_quotations.iterrows():
        client_uuid = clean_value(row.get("client_uuid"))
        if not client_uuid or client_uuid in client_id_map:
            continue

        client_data = {
            "client_uuid": client_uuid,
            "client_name": clean_value(row.get("client_name")),
            "contact_number": clean_value(row.get("client_number")),
            "stage_id": 4,  # 'Proposal Sent' since they have quotations
            "status": "Pending",
            "priority": "Medium",
        }

        try:
            result = supabase.table("clients").insert(client_data).execute()
            if result.data:
                client_id_map[client_uuid] = result.data[0]["id"]
                clients_inserted += 1
        except Exception as e:
            print(f"   ⚠️ Error inserting client {client_data['client_name']}: {e}")

    print(f"   ✅ Inserted {clients_inserted} clients")

    # ==========================================
    # Step 2: Import visits
    # ==========================================
    print("\n🔄 Step 2: Importing visits...")

    visits_inserted = 0
    for _, row in df_visits.iterrows():
        client_uuid = clean_value(row.get("client_uuid"))
        if not client_uuid or client_uuid not in client_id_map:
            continue

        visit_data = {
            "client_id": client_id_map[client_uuid],
            "visit_date": parse_date(row.get("visit_date")),
            "contact_person": clean_value(row.get("contact_person")),
            "contact_number": clean_value(row.get("contact_number")),
            "email": clean_value(row.get("email")),
            "product_service": clean_value(row.get("product_service")),
            "address": clean_value(row.get("address")),
            "shipping_type": clean_value(row.get("shipping_type")),
            "partnership_potential": clean_value(row.get("partnership_potential")),
            "remarks": clean_value(row.get("remarks")),
            "follow_up": clean_value(row.get("follow_up")),
        }

        try:
            supabase.table("client_visits").insert(visit_data).execute()
            visits_inserted += 1
        except Exception as e:
            print(f"   ⚠️ Error inserting visit: {e}")

    print(f"   ✅ Inserted {visits_inserted} visits")

    # ==========================================
    # Step 3: Import quotations
    # ==========================================
    print("\n🔄 Step 3: Importing quotations...")

    quotations_inserted = 0
    for _, row in df_quotations.iterrows():
        client_uuid = clean_value(row.get("client_uuid"))
        if not client_uuid or client_uuid not in client_id_map:
            continue

        # Parse numeric amount
        amount_numeric = row.get("quotation_amount_numeric")
        if pd.isna(amount_numeric):
            amount_numeric = None

        quotation_data = {
            "client_id": client_id_map[client_uuid],
            "quotation_number": clean_value(row.get("quotation_number")),
            "quotation_date": parse_date(row.get("quotation_date")),
            "quotation_amount": clean_value(row.get("quotation_amount")),
            "quotation_amount_numeric": amount_numeric,
            "quotation_currency": clean_value(row.get("quotation_currency")) or "OMR",
            "client_number": clean_value(row.get("client_number")),
            "origin_country": clean_value(row.get("origin_country")),
            "destination_country": clean_value(row.get("destination_country")),
            "shipping_type": clean_value(row.get("shipping_type")),
            "status": clean_value(row.get("status")) or "Pending",
            "notes": clean_value(row.get("notes")),
            "assigned_by": clean_value(row.get("assigned_by")),
        }

        try:
            supabase.table("quotations").insert(quotation_data).execute()
            quotations_inserted += 1
        except Exception as e:
            print(f"   ⚠️ Error inserting quotation: {e}")

    print(f"   ✅ Inserted {quotations_inserted} quotations")

    # ==========================================
    # Summary
    # ==========================================
    print("\n" + "=" * 60)
    print("✅ IMPORT COMPLETE!")
    print("=" * 60)
    print(
        f"""
📊 Summary:
   • Clients:    {clients_inserted}
   • Visits:     {visits_inserted}
   • Quotations: {quotations_inserted}

🚀 Next Steps:
   1. Go to your Supabase Dashboard
   2. Check the Table Editor to verify data
   3. Set up Row Level Security (RLS) if needed
   4. Connect your Next.js frontend
"""
    )


def generate_env_template():
    """Generate .env.local template for Next.js."""
    env_content = """# Supabase Configuration
# Get these from: https://supabase.com/dashboard/project/YOUR_PROJECT/settings/api

NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# For server-side operations (optional)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
"""

    env_path = Path(__file__).parent / ".env.example"
    with open(env_path, "w") as f:
        f.write(env_content)

    print(f"📝 Created {env_path}")
    print("   Copy this to .env.local and fill in your Supabase credentials")


if __name__ == "__main__":
    import sys

    print(
        """
╔════════════════════════════════════════════════════════════╗
║           SUPABASE CRM DATA IMPORT TOOL                   ║
╚════════════════════════════════════════════════════════════╝
    """
    )

    # Check for command line arguments or environment variables
    supabase_url = os.environ.get("SUPABASE_URL") or os.environ.get(
        "NEXT_PUBLIC_SUPABASE_URL"
    )
    supabase_key = os.environ.get("SUPABASE_KEY") or os.environ.get(
        "SUPABASE_SERVICE_ROLE_KEY"
    )

    if len(sys.argv) >= 3:
        supabase_url = sys.argv[1]
        supabase_key = sys.argv[2]

    if not supabase_url or not supabase_key:
        print("❌ Missing Supabase credentials!")
        print("")
        print("Usage:")
        print("  python import_to_supabase.py <SUPABASE_URL> <SUPABASE_SERVICE_KEY>")
        print("")
        print("Or set environment variables:")
        print("  export SUPABASE_URL=https://xxx.supabase.co")
        print("  export SUPABASE_KEY=your-service-role-key")
        print("")

        # Generate env template
        generate_env_template()
        sys.exit(1)

    # Run import
    import_data(supabase_url, supabase_key)
