# 🚀 Client CRM Pipeline - Supabase + Next.js

A complete client management system with:

- ✅ Client Pipeline (Lead → Active → Closed)
- ✅ Visit Tracking
- ✅ Quotation Management
- ✅ Follow-up Reminders
- ✅ Activity Timeline
- ✅ Dashboard & Analytics

---

## 📁 Project Files

| File                                             | Description                      |
| ------------------------------------------------ | -------------------------------- |
| `supabase_schema.sql`                            | Database schema for Supabase     |
| `import_to_supabase.py`                          | Import your CSV data to Supabase |
| `Client record 2/clients_visits_cleaned.csv`     | Cleaned visits data              |
| `Client record 2/quotations_tracker_cleaned.csv` | Cleaned quotations data          |

---

## 🛠️ Setup Instructions

### Step 1: Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign up/login
2. Click **"New Project"**
3. Choose a name (e.g., "Client CRM")
4. Set a database password (save this!)
5. Select region closest to you
6. Wait for project to be created (~2 minutes)

### Step 2: Create Database Tables

1. In your Supabase dashboard, go to **SQL Editor**
2. Click **"New Query"**
3. Copy the entire contents of `supabase_schema.sql`
4. Paste and click **"Run"**
5. You should see "Success" message

### Step 3: Get Your API Keys

1. Go to **Settings → API**
2. Copy these values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon/public key**: For frontend
   - **service_role key**: For data import (keep secret!)

### Step 4: Import Your Data

```bash
# Install required package
pip install supabase

# Run the import script
python import_to_supabase.py YOUR_SUPABASE_URL YOUR_SERVICE_ROLE_KEY
```

Example:

```bash
python import_to_supabase.py https://abc123.supabase.co eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 5: Verify Data

1. Go to **Table Editor** in Supabase Dashboard
2. Check that all tables have data:
   - `clients` - Your unique clients
   - `client_visits` - Visit records
   - `quotations` - Quotation records
   - `pipeline_stages` - Pipeline stages

---

## 📊 Database Schema

### Tables Overview

```
┌─────────────────┐     ┌─────────────────┐
│ pipeline_stages │     │    clients      │
├─────────────────┤     ├─────────────────┤
│ id              │◄────│ stage_id        │
│ name            │     │ client_name     │
│ display_order   │     │ contact_person  │
│ color           │     │ email           │
└─────────────────┘     │ priority        │
                        │ status          │
                        │ next_follow_up  │
                        └────────┬────────┘
                                 │
        ┌────────────────────────┼────────────────────────┐
        │                        │                        │
        ▼                        ▼                        ▼
┌───────────────┐      ┌───────────────┐       ┌───────────────┐
│ client_visits │      │  quotations   │       │  follow_ups   │
├───────────────┤      ├───────────────┤       ├───────────────┤
│ client_id     │      │ client_id     │       │ client_id     │
│ visit_date    │      │ quotation_no  │       │ scheduled_date│
│ remarks       │      │ amount        │       │ is_completed  │
│ follow_up     │      │ status        │       │ message       │
└───────────────┘      └───────────────┘       └───────────────┘
```

### Pipeline Stages

| Stage         | Color     | Description          |
| ------------- | --------- | -------------------- |
| Lead          | 🔵 Blue   | New potential client |
| Contacted     | 🟣 Purple | Initial contact made |
| Qualified     | 🟡 Yellow | Needs assessed       |
| Proposal Sent | 🩷 Pink    | Quotation sent       |
| Negotiation   | 🔴 Red    | Negotiating terms    |
| Active        | 🟢 Green  | Active client        |
| On Hold       | ⚫ Gray   | Temporarily paused   |
| Closed        | ⬛ Dark   | Deal closed          |

---

## 🎨 Next.js Frontend Setup

### Create Next.js App

```bash
npx create-next-app@latest client-crm --typescript --tailwind --app
cd client-crm
```

### Install Supabase Client

```bash
npm install @supabase/supabase-js
```

### Configure Environment

Create `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### Initialize Supabase Client

Create `lib/supabase.ts`:

```typescript
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseKey);
```

### Example: Fetch Clients

```typescript
import { supabase } from "@/lib/supabase";

async function getClients() {
  const { data, error } = await supabase
    .from("clients")
    .select(
      `
      *,
      pipeline_stages (name, color)
    `
    )
    .order("created_at", { ascending: false });

  return data;
}
```

### Example: Update Client Stage

```typescript
async function updateClientStage(clientId: string, newStageId: number) {
  const { data, error } = await supabase
    .from("clients")
    .update({ stage_id: newStageId })
    .eq("id", clientId);

  return data;
}
```

---

## 📱 Key Features to Build

### 1. Pipeline Board (Kanban)

- Drag-and-drop clients between stages
- Color-coded by priority
- Quick view of follow-up status

### 2. Client Detail Page

- Full client information
- Visit history timeline
- Quotation list
- Follow-up schedule
- Activity log

### 3. Dashboard

- Total clients by stage
- Follow-ups due today
- High priority clients
- Revenue from confirmed quotations

### 4. Follow-up System

- Schedule follow-ups
- Email/WhatsApp reminders
- Mark as complete
- Reschedule option

---

## 🔐 Security (Row Level Security)

To enable RLS for multi-user access, uncomment the RLS section in `supabase_schema.sql` and add policies:

```sql
-- Enable RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read all clients
CREATE POLICY "Users can view all clients" ON clients
    FOR SELECT USING (auth.role() = 'authenticated');

-- Allow authenticated users to insert clients
CREATE POLICY "Users can insert clients" ON clients
    FOR INSERT WITH CHECK (auth.role() = 'authenticated');
```

---

## 📞 Support

If you need help:

1. Check the [Supabase Docs](https://supabase.com/docs)
2. Join the [Supabase Discord](https://discord.supabase.com)
3. Check [Next.js Docs](https://nextjs.org/docs)

---

## 🎯 Next Steps

1. ✅ Import data to Supabase
2. ⬜ Create Next.js project
3. ⬜ Build Pipeline Board UI
4. ⬜ Add Client Detail pages
5. ⬜ Create Dashboard
6. ⬜ Set up Follow-up reminders
7. ⬜ Add Authentication (optional)
8. ⬜ Deploy to Vercel
