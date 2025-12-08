# 🚀 Supabase CRM - Client Pipeline Management

A complete CRM system for managing clients, visits, quotations, and follow-ups.

## 📁 Project Structure

```
csv_migration/
├── data/
│   └── cleaned/                    # Cleaned CSV data files
│       ├── clients_visits_cleaned.csv
│       └── quotations_tracker_cleaned.csv
│
├── scripts/                        # Python scripts
│   ├── clean_csv_data.py          # Clean raw CSV files
│   ├── combine_to_excel.py        # Combine CSVs to Excel
│   ├── generate_import_sql.py     # Generate SQL statements
│   └── import_to_supabase.py      # Import data to Supabase
│
├── database/                       # Database related files
│   ├── schema.sql                 # Complete database schema
│   └── migrations/                # Future migration files
│
├── docs/                          # Documentation
│   ├── README.md                  # Detailed setup guide
│   └── DATABASE_SCHEMA.md         # Database documentation
│
├── output/                        # Generated output files
│   ├── client_data_combined.xlsx  # Combined Excel file
│   ├── clients_data.json          # JSON export
│   └── import_clients.sql         # Generated SQL
│
├── .env.example                   # Environment template
└── README.md                      # This file
```

## 🗄️ Database Tables

| Table             | Records | Purpose               |
| ----------------- | ------- | --------------------- |
| `pipeline_stages` | 8       | Sales pipeline stages |
| `clients`         | 244     | Master client data    |
| `client_visits`   | 237     | Visit history         |
| `quotations`      | 25      | Proposals sent        |
| `follow_ups`      | -       | Scheduled reminders   |
| `activities`      | -       | Activity timeline     |

## 🚀 Quick Start

### 1. Set up Supabase

```bash
# Copy environment template
cp .env.example .env

# Add your Supabase credentials to .env
```

### 2. Create Database Tables

```bash
# Copy contents of database/schema.sql to Supabase SQL Editor and run
```

### 3. Import Data

```bash
# Activate your conda environment
conda activate parseml

# Run import script
python scripts/import_to_supabase.py $SUPABASE_URL $SUPABASE_KEY
```

## 📊 Pipeline Stages

| Stage         | Color | Description          |
| ------------- | ----- | -------------------- |
| Lead          | 🔵    | New potential client |
| Contacted     | 🟣    | Initial contact made |
| Qualified     | 🟡    | Needs assessed       |
| Proposal Sent | 🩷     | Quotation sent       |
| Negotiation   | 🔴    | Negotiating terms    |
| Active        | 🟢    | Active client        |
| On Hold       | ⚫    | Temporarily paused   |
| Closed        | ⬛    | Deal closed          |

## 📖 Documentation

- [Setup Guide](docs/README.md) - Detailed setup instructions
- [Database Schema](docs/DATABASE_SCHEMA.md) - Complete database documentation

## 🔗 Links

- [Supabase Dashboard](https://supabase.com/dashboard)
- [Supabase Docs](https://supabase.com/docs)
