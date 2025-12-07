"""
CSV Data Cleaning Script
------------------------
This script standardizes column names and cleans data in:
- Clients Visits -Table 1.csv
- Quotaions Tracker-Table 1.csv

The goal is to make linking these two tables easier via Company/Client Name.
"""

import pandas as pd
import re
from pathlib import Path


def standardize_column_name(col_name: str) -> str:
    """
    Convert column names to a consistent format:
    - lowercase
    - replace spaces with underscores
    - remove special characters
    - fix common typos
    """
    # Strip whitespace
    col = col_name.strip()

    # Fix common typos
    typo_fixes = {
        "Viste Date": "Visit_Date",
        "Shpping Type": "Shipping_Type",
        "Quotaions": "Quotations",
    }

    for typo, fix in typo_fixes.items():
        if typo.lower() in col.lower():
            col = col.replace(typo, fix).replace(typo.lower(), fix.lower())

    # Replace spaces and special chars with underscores
    col = re.sub(r"[\s/&]+", "_", col)

    # Remove other special characters
    col = re.sub(r"[^\w_]", "", col)

    # Convert to lowercase with underscores (snake_case)
    col = col.strip("_")

    return col


def clean_clients_visits(df: pd.DataFrame) -> pd.DataFrame:
    """Clean and standardize the Clients Visits table."""

    # Define column renaming map for Clients Visits
    column_map = {
        "Viste Date": "visit_date",
        "Person Name": "contact_person",
        "Company Name": "client_name",  # Changed to match Quotations table
        "Contact Number": "contact_number",
        "Email Address": "email",
        "Product / Service": "product_service",
        "Address": "address",
        "Shpping Type": "shipping_type",
        "Partnership Potential": "partnership_potential",
        "Remarks": "remarks",
        "Follow up": "follow_up",
    }

    # Rename columns
    df = df.rename(columns=column_map)

    # Clean whitespace from all string columns
    for col in df.select_dtypes(include=["object"]).columns:
        df[col] = df[col].astype(str).str.strip()
        df[col] = df[col].replace("nan", "")

    # Standardize shipping_type values
    shipping_type_map = {
        "sea freight": "Sea Freight",
        "sea fright": "Sea Freight",
        "sea frieght": "Sea Freight",
        "door to door": "Door to Door",
        "ground shipping": "Ground Shipping",
        "domestic": "Domestic",
        "international": "International",
        "international & domestic": "International & Domestic",
        "gcc": "GCC",
    }

    if "shipping_type" in df.columns:
        df["shipping_type"] = (
            df["shipping_type"]
            .str.lower()
            .map(lambda x: shipping_type_map.get(x, x.title() if x else ""))
        )

    return df


def clean_quotations_tracker(df: pd.DataFrame) -> pd.DataFrame:
    """Clean and standardize the Quotations Tracker table."""

    # Define column renaming map for Quotations Tracker
    column_map = {
        "Quotation Number": "quotation_number",
        "Quotation Date": "quotation_date",
        "Quotation Amount": "quotation_amount",
        "Column 1": "adjusted_amount",  # Giving it a meaningful name
        "Client Name": "client_name",  # This is the linking column
        "Client Number": "client_number",
        "Client Country": "origin_country",
        "Destination": "destination_country",
        "Shipping Type": "shipping_type",
        "Confirmed": "status",  # More descriptive name
        "Notes": "notes",
        "Assigned by": "assigned_by",
    }

    # Rename columns
    df = df.rename(columns=column_map)

    # Clean whitespace from all string columns
    for col in df.select_dtypes(include=["object"]).columns:
        df[col] = df[col].astype(str).str.strip()
        df[col] = df[col].replace("nan", "")

    # Standardize shipping_type values
    shipping_type_map = {
        "air": "Air Freight",
        "air frieght": "Air Freight",
        "sea frieght": "Sea Freight",
        "land": "Land",
        "by road": "Land",
        "express": "Express",
    }

    if "shipping_type" in df.columns:
        df["shipping_type"] = (
            df["shipping_type"]
            .str.lower()
            .map(lambda x: shipping_type_map.get(x, x.title() if x else ""))
        )

    # Standardize status values
    status_map = {
        "confirmed": "Confirmed",
        "pending": "Pending",
        "rejected": "Rejected",
        "canceled": "Cancelled",
        "cancelled": "Cancelled",
    }

    if "status" in df.columns:
        df["status"] = (
            df["status"]
            .str.lower()
            .map(lambda x: status_map.get(x, x.title() if x else ""))
        )

    # Clean quotation amounts (extract numeric value)
    if "quotation_amount" in df.columns:
        df["quotation_amount_numeric"] = df["quotation_amount"].apply(extract_amount)
        df["quotation_currency"] = df["quotation_amount"].apply(extract_currency)

    return df


def extract_amount(amount_str: str) -> float:
    """Extract numeric amount from string like '90 OMR' or '1,850.00'."""
    if not amount_str or amount_str == "":
        return None
    try:
        # Remove currency codes and commas
        cleaned = re.sub(r"[^\d.,]", "", str(amount_str))
        cleaned = cleaned.replace(",", "")
        if cleaned:
            return float(cleaned)
    except (ValueError, TypeError):
        pass
    return None


def extract_currency(amount_str: str) -> str:
    """Extract currency from string like '90 OMR' or '951.774 USD'."""
    if not amount_str or amount_str == "":
        return ""

    currencies = ["OMR", "USD", "EUR", "GBP", "AED"]
    amount_upper = str(amount_str).upper()

    for currency in currencies:
        if currency in amount_upper:
            return currency

    return "OMR"  # Default currency


def main():
    """Main function to process both CSV files."""

    # Define file paths
    base_path = Path(__file__).parent / "Client record 2"

    clients_file = base_path / "Clients Visits -Table 1.csv"
    quotations_file = base_path / "Quotaions Tracker-Table 1.csv"

    # Output paths
    clients_output = base_path / "clients_visits_cleaned.csv"
    quotations_output = base_path / "quotations_tracker_cleaned.csv"

    print("=" * 60)
    print("CSV Data Cleaning Script")
    print("=" * 60)

    # Process Clients Visits
    print("\n📁 Processing: Clients Visits -Table 1.csv")
    print("-" * 40)

    df_clients = pd.read_csv(clients_file)
    print(f"   Original columns: {list(df_clients.columns)}")

    df_clients_clean = clean_clients_visits(df_clients)
    print(f"   Cleaned columns:  {list(df_clients_clean.columns)}")
    print(f"   Total records:    {len(df_clients_clean)}")

    # Process Quotations Tracker
    print("\n📁 Processing: Quotaions Tracker-Table 1.csv")
    print("-" * 40)

    df_quotations = pd.read_csv(quotations_file)
    print(f"   Original columns: {list(df_quotations.columns)}")

    df_quotations_clean = clean_quotations_tracker(df_quotations)
    print(f"   Cleaned columns:  {list(df_quotations_clean.columns)}")
    print(f"   Total records:    {len(df_quotations_clean)}")

    # Save cleaned files
    df_clients_clean.to_csv(clients_output, index=False)
    df_quotations_clean.to_csv(quotations_output, index=False)

    print("\n✅ Cleaned files saved:")
    print(f"   - {clients_output}")
    print(f"   - {quotations_output}")

    # Show linking column info
    print("\n🔗 Linking Information:")
    print("-" * 40)
    print("   Both tables now share 'client_name' as the linking column")
    print("   (Previously: 'Company Name' in Clients, 'Client Name' in Quotations)")

    # Show sample of potential matches
    print("\n📊 Sample Potential Matches:")
    print("-" * 40)

    clients_names = set(df_clients_clean["client_name"].dropna().unique())
    quotations_names = set(df_quotations_clean["client_name"].dropna().unique())

    # Find similar names (case-insensitive)
    clients_lower = {name.lower(): name for name in clients_names if name}
    quotations_lower = {name.lower(): name for name in quotations_names if name}

    matches = []
    for q_lower, q_orig in quotations_lower.items():
        for c_lower, c_orig in clients_lower.items():
            if q_lower in c_lower or c_lower in q_lower:
                matches.append((c_orig, q_orig))

    if matches:
        for client, quotation in matches[:10]:
            print(f"   Clients: '{client}' <-> Quotations: '{quotation}'")
    else:
        print("   No exact matches found. Consider fuzzy matching for better results.")

    # Summary of changes
    print("\n" + "=" * 60)
    print("📝 SUMMARY OF CHANGES")
    print("=" * 60)
    print(
        """
COLUMN RENAMES - Clients Visits:
  • Viste Date        → visit_date (fixed typo)
  • Person Name       → contact_person
  • Company Name      → client_name (★ linking column)
  • Contact Number    → contact_number
  • Email Address     → email
  • Product / Service → product_service
  • Address           → address
  • Shpping Type      → shipping_type (fixed typo)
  • Partnership Potential → partnership_potential
  • Remarks           → remarks
  • Follow up         → follow_up

COLUMN RENAMES - Quotations Tracker:
  • Quotation Number  → quotation_number
  • Quotation Date    → quotation_date
  • Quotation Amount  → quotation_amount
  • Column 1          → adjusted_amount
  • Client Name       → client_name (★ linking column)
  • Client Number     → client_number
  • Client Country    → origin_country
  • Destination       → destination_country
  • Shipping Type     → shipping_type
  • Confirmed         → status
  • Notes             → notes
  • Assigned by       → assigned_by

NEW COLUMNS ADDED - Quotations Tracker:
  • quotation_amount_numeric (extracted number)
  • quotation_currency (extracted currency: OMR/USD)

DATA STANDARDIZATIONS:
  • Shipping types normalized (Sea Freight, Air Freight, etc.)
  • Status values normalized (Confirmed, Pending, Rejected, Cancelled)
  • Whitespace trimmed from all text fields
"""
    )


if __name__ == "__main__":
    main()
