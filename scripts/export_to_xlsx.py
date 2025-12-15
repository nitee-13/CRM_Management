"""
Export Supabase CRM Data to XLSX
================================
Exports all tables from Supabase to an Excel file with each table as a separate sheet.
"""

import os
import pandas as pd
from pathlib import Path
from datetime import datetime

try:
    from supabase import create_client, Client
    SUPABASE_AVAILABLE = True
except ImportError:
    SUPABASE_AVAILABLE = False
    print("⚠️  Supabase library not installed. Run: pip install supabase")

try:
    import openpyxl
    OPENPYXL_AVAILABLE = True
except ImportError:
    OPENPYXL_AVAILABLE = False
    print("⚠️  openpyxl library not installed. Run: pip install openpyxl")

# Load environment variables
from dotenv import load_dotenv
load_dotenv()

# Supabase configuration
SUPABASE_URL = os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY") or os.getenv("SUPABASE_ANON_KEY") or os.getenv("NEXT_PUBLIC_SUPABASE_ANON_KEY")

# Output directory
OUTPUT_DIR = Path(__file__).parent.parent / "output"
OUTPUT_DIR.mkdir(exist_ok=True)


def export_tables_to_xlsx():
    """Export all tables to a single XLSX file with multiple sheets."""
    
    if not SUPABASE_AVAILABLE:
        print("❌ Cannot export: Supabase library not installed")
        return
    
    if not OPENPYXL_AVAILABLE:
        print("❌ Cannot export: openpyxl library not installed")
        print("   Run: pip install openpyxl")
        return
    
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("❌ Missing Supabase credentials. Check your .env file.")
        return
    
    print("🔌 Connecting to Supabase...")
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    # Define tables to export
    tables = [
        ("clients", "client_name"),
        ("pipeline_stages", "display_order"),
        ("client_visits", "visit_date"),
        ("quotations", "quotation_date"),
        ("follow_ups", "scheduled_date"),
        ("activities", "created_at"),
    ]
    
    # Create output filename with timestamp
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    xlsx_path = OUTPUT_DIR / f"crm_export_{timestamp}.xlsx"
    
    print(f"\n📊 Exporting tables to: {xlsx_path}\n")
    
    # Create Excel writer
    with pd.ExcelWriter(xlsx_path, engine='openpyxl') as writer:
        for table_name, order_by in tables:
            print(f"  📥 Fetching {table_name}...")
            
            try:
                # Fetch all data from table
                response = supabase.table(table_name).select("*").order(order_by, desc=True if "date" in order_by or "created" in order_by else False).execute()
                data = response.data
                
                if data:
                    df = pd.DataFrame(data)
                    # Truncate sheet name to 31 chars (Excel limit)
                    sheet_name = table_name[:31]
                    df.to_excel(writer, sheet_name=sheet_name, index=False)
                    print(f"     ✅ {table_name}: {len(data)} rows")
                else:
                    # Create empty sheet with headers
                    df = pd.DataFrame()
                    df.to_excel(writer, sheet_name=table_name[:31], index=False)
                    print(f"     ⚪ {table_name}: 0 rows (empty)")
                    
            except Exception as e:
                print(f"     ❌ {table_name}: Error - {e}")
    
    print(f"\n✅ Export complete!")
    print(f"   📁 File saved to: {xlsx_path}")
    
    return xlsx_path


def export_tables_to_csv():
    """Export all tables to separate CSV files."""
    
    if not SUPABASE_AVAILABLE:
        print("❌ Cannot export: Supabase library not installed")
        return
    
    if not SUPABASE_URL or not SUPABASE_KEY:
        print("❌ Missing Supabase credentials. Check your .env file.")
        return
    
    print("🔌 Connecting to Supabase...")
    supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)
    
    # Define tables to export
    tables = [
        ("clients", "client_name"),
        ("pipeline_stages", "display_order"),
        ("client_visits", "visit_date"),
        ("quotations", "quotation_date"),
        ("follow_ups", "scheduled_date"),
        ("activities", "created_at"),
    ]
    
    # Create output subdirectory
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    csv_dir = OUTPUT_DIR / f"csv_export_{timestamp}"
    csv_dir.mkdir(exist_ok=True)
    
    print(f"\n📊 Exporting tables to: {csv_dir}\n")
    
    for table_name, order_by in tables:
        print(f"  📥 Fetching {table_name}...")
        
        try:
            # Fetch all data from table
            response = supabase.table(table_name).select("*").order(order_by, desc=True if "date" in order_by or "created" in order_by else False).execute()
            data = response.data
            
            csv_path = csv_dir / f"{table_name}.csv"
            
            if data:
                df = pd.DataFrame(data)
                df.to_csv(csv_path, index=False)
                print(f"     ✅ {table_name}: {len(data)} rows")
            else:
                # Create empty CSV with just a note
                pd.DataFrame().to_csv(csv_path, index=False)
                print(f"     ⚪ {table_name}: 0 rows (empty)")
                
        except Exception as e:
            print(f"     ❌ {table_name}: Error - {e}")
    
    print(f"\n✅ Export complete!")
    print(f"   📁 Files saved to: {csv_dir}")
    
    return csv_dir


if __name__ == "__main__":
    import sys
    
    print("=" * 50)
    print("   Supabase CRM Data Export")
    print("=" * 50)
    
    if len(sys.argv) > 1 and sys.argv[1] == "--csv":
        export_tables_to_csv()
    else:
        export_tables_to_xlsx()
        print("\n💡 Tip: Run with --csv flag to export as separate CSV files")
