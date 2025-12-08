# 📊 Supabase CRM Database Schema Documentation

## Overview

This document explains the complete database structure for the **Client Pipeline & Follow-up Management System** built on Supabase.

---

## 🗄️ Database Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           SUPABASE CRM DATABASE                             │
│                                                                             │
│   Your centralized system for managing clients, visits, quotations,         │
│   follow-ups, and tracking all activities in your sales pipeline.           │
└─────────────────────────────────────────────────────────────────────────────┘

                              ┌──────────────────┐
                              │ pipeline_stages  │
                              │   (Reference)    │
                              └────────┬─────────┘
                                       │
                                       │ stage_id (FK)
                                       ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│                              CLIENTS (Master)                                │
│                         The central hub of your CRM                          │
└───────────────────────────────────┬──────────────────────────────────────────┘
                                    │
          ┌─────────────────────────┼─────────────────────────────────┐
          │                         │                                 │
          ▼                         ▼                                 ▼
┌─────────────────┐       ┌─────────────────┐               ┌─────────────────┐
│  client_visits  │       │   quotations    │               │   follow_ups    │
│   (History)     │       │   (Sales)       │               │   (Reminders)   │
└─────────────────┘       └─────────────────┘               └─────────────────┘
          │                         │                                 │
          └─────────────────────────┼─────────────────────────────────┘
                                    │
                                    ▼
                          ┌─────────────────┐
                          │   activities    │
                          │   (Timeline)    │
                          └─────────────────┘
```

---

## 📋 Tables Overview

| Table             | Purpose                           | Records   |
| ----------------- | --------------------------------- | --------- |
| `pipeline_stages` | Defines sales pipeline stages     | 8         |
| `clients`         | Master table - all unique clients | 244       |
| `client_visits`   | History of all client visits      | 237       |
| `quotations`      | All proposals/quotations sent     | 25        |
| `follow_ups`      | Scheduled follow-up reminders     | 0 (ready) |
| `activities`      | Activity log/timeline             | 0 (ready) |

---

## 📝 Detailed Table Descriptions

### 1. `pipeline_stages` - Sales Pipeline Stages

**Purpose:** Reference table that defines the stages a client moves through in your sales process.

#### Columns

| Column          | Type      | Description                  |
| --------------- | --------- | ---------------------------- |
| `id`            | SERIAL    | Primary key (auto-increment) |
| `name`          | TEXT      | Stage name (unique)          |
| `display_order` | INT       | Order in pipeline (1-8)      |
| `color`         | TEXT      | Hex color for UI display     |
| `description`   | TEXT      | What this stage means        |
| `created_at`    | TIMESTAMP | When created                 |

#### Default Stages

| ID  | Stage Name    | Color      | Description                  |
| --- | ------------- | ---------- | ---------------------------- |
| 1   | Lead          | 🔵 #3B82F6 | New potential client         |
| 2   | Contacted     | 🟣 #8B5CF6 | Initial contact made         |
| 3   | Qualified     | 🟡 #F59E0B | Needs assessed and qualified |
| 4   | Proposal Sent | 🩷 #EC4899  | Quotation/proposal sent      |
| 5   | Negotiation   | 🔴 #EF4444 | Negotiating terms            |
| 6   | Active        | 🟢 #10B981 | Active client                |
| 7   | On Hold       | ⚫ #6B7280 | Temporarily paused           |
| 8   | Closed        | ⬛ #1F2937 | Deal closed or lost          |

#### Relationships

- **Referenced by:** `clients.stage_id`

---

### 2. `clients` - Master Client Table

**Purpose:** The central hub of your CRM. Stores all unique clients and their current status.

#### Columns

| Column                  | Type      | Description                     | Example                 |
| ----------------------- | --------- | ------------------------------- | ----------------------- |
| `id`                    | UUID      | Primary key                     | `a1b2c3d4-...`          |
| `client_uuid`           | TEXT      | Original UUID from CSV (unique) | `2f18f342-b52b-...`     |
| `client_name`           | TEXT      | Company/Client name             | "Seha Medical Supplies" |
| `contact_person`        | TEXT      | Primary contact person          | "Ahmed Saad"            |
| `contact_number`        | TEXT      | Phone number                    | "94177978"              |
| `email`                 | TEXT      | Email address                   | "ahmed@company.com"     |
| `address`               | TEXT      | Location/Address                | "Muscat-Ghala"          |
| `product_service`       | TEXT      | What they deal in               | "Medical Products"      |
| `shipping_type`         | TEXT      | Preferred shipping              | "Sea Freight"           |
| `stage_id`              | INT       | Current pipeline stage          | 4 (Proposal Sent)       |
| `status`                | TEXT      | Current status                  | "Pending"               |
| `priority`              | TEXT      | Priority level                  | "High"                  |
| `partnership_potential` | TEXT      | Assessment notes                | "Request For Quotation" |
| `last_follow_up`        | TIMESTAMP | Last contact date               | 2024-01-15              |
| `next_follow_up`        | TIMESTAMP | Next scheduled contact          | 2024-01-22              |
| `notes`                 | TEXT      | Additional notes                | "Waiting for approval"  |
| `created_at`            | TIMESTAMP | When added                      | Auto                    |
| `updated_at`            | TIMESTAMP | Last modified                   | Auto                    |

#### Status Values

- `Pending` - Waiting for action
- `In Progress` - Currently working on
- `Completed` - Done
- `Need Follow-Up` - Requires attention

#### Priority Values

- `High` - Urgent/Important
- `Medium` - Normal priority
- `Low` - Can wait

#### Relationships

- **References:** `pipeline_stages.id` via `stage_id`
- **Referenced by:**
  - `client_visits.client_id`
  - `quotations.client_id`
  - `follow_ups.client_id`
  - `activities.client_id`

---

### 3. `client_visits` - Visit History

**Purpose:** Records every visit or meeting with a client. Imported from your "Clients Visits" CSV.

#### Columns

| Column                  | Type      | Description             | Example                |
| ----------------------- | --------- | ----------------------- | ---------------------- |
| `id`                    | UUID      | Primary key             | Auto-generated         |
| `client_id`             | UUID      | Links to clients table  | FK to `clients.id`     |
| `visit_date`            | DATE      | When the visit occurred | 2024-09-10             |
| `contact_person`        | TEXT      | Who you met             | "Mr.Mohammed"          |
| `contact_number`        | TEXT      | Their phone             | "94511468"             |
| `email`                 | TEXT      | Their email             | "info@company.com"     |
| `product_service`       | TEXT      | What they need          | "Housewares"           |
| `address`               | TEXT      | Visit location          | "Muscat"               |
| `shipping_type`         | TEXT      | Discussed shipping type | "Sea Freight"          |
| `partnership_potential` | TEXT      | Assessment              | "Client Possible"      |
| `remarks`               | TEXT      | Notes from visit        | "Company profile sent" |
| `follow_up`             | TEXT      | Next action needed      | "Meeting scheduled"    |
| `created_at`            | TIMESTAMP | Record created          | Auto                   |

#### Relationships

- **References:** `clients.id` via `client_id`
- **Cascade:** Deletes when parent client is deleted

---

### 4. `quotations` - Proposals & Quotes

**Purpose:** Tracks all quotations/proposals sent to clients. Imported from your "Quotations Tracker" CSV.

#### Columns

| Column                     | Type      | Description            | Example            |
| -------------------------- | --------- | ---------------------- | ------------------ |
| `id`                       | UUID      | Primary key            | Auto-generated     |
| `client_id`                | UUID      | Links to clients table | FK to `clients.id` |
| `quotation_number`         | TEXT      | Quote reference        | "Alawal 001"       |
| `quotation_date`           | DATE      | When sent              | 2024-08-20         |
| `quotation_amount`         | TEXT      | Original amount text   | "90 OMR"           |
| `quotation_amount_numeric` | DECIMAL   | Numeric value          | 90.00              |
| `quotation_currency`       | TEXT      | Currency code          | "OMR"              |
| `adjusted_amount`          | DECIMAL   | Revised amount         | 100.00             |
| `client_number`            | TEXT      | Client's reference     | "92398205"         |
| `origin_country`           | TEXT      | Shipping from          | "Oman"             |
| `destination_country`      | TEXT      | Shipping to            | "Spain"            |
| `shipping_type`            | TEXT      | Method                 | "Air Freight"      |
| `status`                   | TEXT      | Quote status           | "Confirmed"        |
| `notes`                    | TEXT      | Additional info        | "Waiting approval" |
| `assigned_by`              | TEXT      | Who created            | "Jehad"            |
| `created_at`               | TIMESTAMP | Record created         | Auto               |
| `updated_at`               | TIMESTAMP | Last modified          | Auto               |

#### Status Values

- `Pending` - Awaiting response
- `Confirmed` - Client accepted
- `Rejected` - Client declined
- `Cancelled` - Quote cancelled

#### Relationships

- **References:** `clients.id` via `client_id`
- **Cascade:** Deletes when parent client is deleted

---

### 5. `follow_ups` - Scheduled Reminders

**Purpose:** Schedule and track follow-up activities with clients.

#### Columns

| Column           | Type      | Description            | Example              |
| ---------------- | --------- | ---------------------- | -------------------- |
| `id`             | UUID      | Primary key            | Auto-generated       |
| `client_id`      | UUID      | Links to clients table | FK to `clients.id`   |
| `follow_up_type` | TEXT      | Type of follow-up      | "Call"               |
| `scheduled_date` | TIMESTAMP | When to follow up      | 2024-01-22 10:00     |
| `completed_date` | TIMESTAMP | When completed         | 2024-01-22 10:30     |
| `subject`        | TEXT      | What it's about        | "Discuss quotation"  |
| `message`        | TEXT      | Content/script         | "Hi, checking in..." |
| `outcome`        | TEXT      | What happened          | "Client interested"  |
| `is_completed`   | BOOLEAN   | Done or not            | false                |
| `reminder_sent`  | BOOLEAN   | Reminder sent          | false                |
| `created_at`     | TIMESTAMP | Record created         | Auto                 |

#### Follow-up Types

- `Call` - Phone call
- `Email` - Email message
- `WhatsApp` - WhatsApp message
- `Meeting` - In-person/virtual meeting
- `Other` - Other type

#### Relationships

- **References:** `clients.id` via `client_id`
- **Cascade:** Deletes when parent client is deleted

---

### 6. `activities` - Activity Timeline

**Purpose:** Logs all activities for each client, creating a complete history/timeline.

#### Columns

| Column          | Type      | Description            | Example                  |
| --------------- | --------- | ---------------------- | ------------------------ |
| `id`            | UUID      | Primary key            | Auto-generated           |
| `client_id`     | UUID      | Links to clients table | FK to `clients.id`       |
| `activity_type` | TEXT      | Type of activity       | "visit"                  |
| `title`         | TEXT      | Activity title         | "Initial meeting"        |
| `description`   | TEXT      | Details                | "Discussed requirements" |
| `metadata`      | JSONB     | Extra data (flexible)  | `{"old_stage": 1}`       |
| `performed_by`  | TEXT      | Who did it             | "Ahmed"                  |
| `created_at`    | TIMESTAMP | When it happened       | Auto                     |

#### Activity Types

- `visit` - Client visit
- `call` - Phone call
- `email` - Email sent/received
- `whatsapp` - WhatsApp message
- `meeting` - Scheduled meeting
- `quotation_sent` - Quote sent
- `quotation_accepted` - Quote accepted
- `quotation_rejected` - Quote rejected
- `stage_change` - Pipeline stage changed
- `note` - General note added
- `document` - Document uploaded
- `other` - Other activity

#### Relationships

- **References:** `clients.id` via `client_id`
- **Cascade:** Deletes when parent client is deleted

---

## 🔗 Relationships Diagram

```
pipeline_stages (1) ─────────────────── (Many) clients
       │                                      │
       │                                      │
       └─ clients.stage_id references ────────┘
          pipeline_stages.id


clients (1) ──────────────────────────── (Many) client_visits
       │                                      │
       │                                      │
       └─ client_visits.client_id ────────────┘
          references clients.id


clients (1) ──────────────────────────── (Many) quotations
       │                                      │
       │                                      │
       └─ quotations.client_id ───────────────┘
          references clients.id


clients (1) ──────────────────────────── (Many) follow_ups
       │                                      │
       │                                      │
       └─ follow_ups.client_id ───────────────┘
          references clients.id


clients (1) ──────────────────────────── (Many) activities
       │                                      │
       │                                      │
       └─ activities.client_id ───────────────┘
          references clients.id
```

---

## 🔄 Data Flow Example

Here's how data flows through the system for a typical client journey:

### Step 1: Initial Visit

```
You visit a company
    ↓
Entry created in: client_visits
    ↓
New client created in: clients (stage = "Lead")
    ↓
Activity logged in: activities (type = "visit")
```

### Step 2: Follow-up Scheduled

```
You schedule a follow-up call
    ↓
Entry created in: follow_ups (is_completed = false)
    ↓
Client updated: next_follow_up date set
```

### Step 3: Quotation Sent

```
You send a proposal
    ↓
Entry created in: quotations (status = "Pending")
    ↓
Client stage updated to: "Proposal Sent"
    ↓
Activity logged in: activities (type = "quotation_sent")
```

### Step 4: Deal Won

```
Client accepts quotation
    ↓
Quotation updated: status = "Confirmed"
    ↓
Client stage updated to: "Active"
    ↓
Activity logged in: activities (type = "quotation_accepted")
```

---

## 📊 Useful Queries

### Get all clients with their stage names

```sql
SELECT c.*, ps.name as stage_name, ps.color
FROM clients c
JOIN pipeline_stages ps ON c.stage_id = ps.id
ORDER BY c.created_at DESC;
```

### Get client with all their visits

```sql
SELECT c.client_name, v.*
FROM clients c
LEFT JOIN client_visits v ON v.client_id = c.id
WHERE c.client_name = 'Seha Medical Supplies'
ORDER BY v.visit_date DESC;
```

### Get all pending quotations

```sql
SELECT q.*, c.client_name
FROM quotations q
JOIN clients c ON q.client_id = c.id
WHERE q.status = 'Pending'
ORDER BY q.quotation_date DESC;
```

### Get follow-ups due today

```sql
SELECT f.*, c.client_name, c.contact_number
FROM follow_ups f
JOIN clients c ON f.client_id = c.id
WHERE f.scheduled_date::date = CURRENT_DATE
AND f.is_completed = FALSE;
```

### Pipeline overview (count by stage)

```sql
SELECT ps.name, ps.color, COUNT(c.id) as client_count
FROM pipeline_stages ps
LEFT JOIN clients c ON c.stage_id = ps.id
GROUP BY ps.id, ps.name, ps.color
ORDER BY ps.display_order;
```

---

## 🔐 Security Notes

### Row Level Security (RLS)

Currently RLS is **disabled** on all tables. To enable for multi-user access:

```sql
-- Enable RLS
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE client_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- Create policies as needed
```

---

## 📁 Related Files

| File                             | Purpose                          |
| -------------------------------- | -------------------------------- |
| `supabase_schema.sql`            | SQL to create all tables         |
| `import_to_supabase.py`          | Python script to import CSV data |
| `clients_visits_cleaned.csv`     | Source data for visits           |
| `quotations_tracker_cleaned.csv` | Source data for quotations       |

---

## 🚀 Next Steps

1. **Build Frontend** - Create Next.js app to interact with data
2. **Add Authentication** - Set up Supabase Auth for user login
3. **Enable RLS** - Add row-level security for data protection
4. **Create Views** - Build dashboard views for analytics
5. **Set up Triggers** - Auto-log activities on data changes

---

_Last Updated: December 2024_
