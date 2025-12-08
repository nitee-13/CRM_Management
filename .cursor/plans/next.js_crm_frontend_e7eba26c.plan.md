---
name: Next.js CRM Frontend
overview: Build a full-featured CRM frontend using Next.js 14 (App Router), shadcn/ui, and Supabase, with authentication, dashboard, Kanban pipeline, client management, quotations, follow-ups, and activity timeline.
todos:
  - id: setup
    content: Initialize Next.js 14 project with TypeScript, Tailwind, shadcn/ui
    status: completed
  - id: supabase-client
    content: Set up Supabase client and generate TypeScript types
    status: completed
  - id: auth
    content: Implement authentication (login, signup, protected routes)
    status: completed
  - id: layout
    content: Create dashboard layout with sidebar and header
    status: completed
  - id: dashboard
    content: Build dashboard page with stats cards and charts
    status: completed
  - id: pipeline
    content: Create Kanban pipeline board with drag-and-drop
    status: completed
  - id: clients
    content: Build client list and detail pages with CRUD
    status: completed
  - id: quotations
    content: Create quotations management page
    status: completed
  - id: follow-ups
    content: Build follow-ups page with scheduling
    status: completed
  - id: search
    content: Add global search functionality
    status: completed
---

# Next.js CRM Frontend Plan

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **UI:** shadcn/ui + Tailwind CSS
- **Database:** Supabase (already set up)
- **Auth:** Supabase Auth (email/password)
- **State:** React hooks + Supabase real-time
- **Drag & Drop:** @dnd-kit (for Kanban)

## Project Structure

```
CRM_Management/
└── frontend/
    ├── app/
    │   ├── (auth)/
    │   │   ├── login/page.tsx
    │   │   └── signup/page.tsx
    │   ├── (dashboard)/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx              # Dashboard
    │   │   ├── pipeline/page.tsx     # Kanban board
    │   │   ├── clients/
    │   │   │   ├── page.tsx          # Client list
    │   │   │   └── [id]/page.tsx     # Client detail
    │   │   ├── quotations/page.tsx
    │   │   └── follow-ups/page.tsx
    │   └── layout.tsx
    ├── components/
    │   ├── ui/                       # shadcn components
    │   ├── dashboard/
    │   ├── pipeline/
    │   ├── clients/
    │   └── shared/
    ├── lib/
    │   ├── supabase/
    │   │   ├── client.ts
    │   │   ├── server.ts
    │   │   └── middleware.ts
    │   └── utils.ts
    └── types/
        └── database.ts               # Generated from Supabase
```

## Implementation Phases

### Phase 1: Project Setup

- Initialize Next.js 14 in `frontend/` folder
- Install and configure shadcn/ui
- Set up Supabase client (browser + server)
- Configure environment variables
- Generate TypeScript types from Supabase schema

### Phase 2: Authentication

- Create login page with email/password form
- Create signup page
- Set up Supabase Auth middleware for protected routes
- Add auth context provider
- Create user menu component (logout, profile)

### Phase 3: Layout and Navigation

- Create sidebar navigation with links to all sections
- Create top header with search and user menu
- Implement responsive mobile menu
- Add breadcrumbs component

### Phase 4: Dashboard

- Summary cards (total clients, pending follow-ups, quotations by status)
- Pipeline overview chart (clients per stage)
- Recent activity feed
- Upcoming follow-ups list
- Quick actions (add client, create quotation)

### Phase 5: Kanban Pipeline Board

- Fetch clients grouped by pipeline stage
- Create draggable client cards using @dnd-kit
- Implement drag-and-drop to change client stage
- Update Supabase on drop
- Color-coded columns by stage
- Filter by priority

### Phase 6: Client Management

- Client list with search, filter, and pagination
- Client detail page with tabs (Info, Visits, Quotations, Follow-ups, Activity)
- Create/Edit client modal or page
- Delete client with confirmation
- Display visit history timeline

### Phase 7: Quotations

- Quotations table with status badges
- Filter by status (Pending, Confirmed, Rejected, Cancelled)
- Create new quotation form
- Link quotations to clients
- Quick status update actions

### Phase 8: Follow-ups

- Follow-ups list grouped by date (Today, This Week, Overdue)
- Create follow-up form (type, date, message)
- Mark as complete action
- Calendar view (optional)

### Phase 9: Activity Timeline

- Activity log component for client detail page
- Auto-log stage changes (already set up via DB trigger)
- Add manual notes/activities
- Filter activities by type

### Phase 10: Search

- Global search in header
- Search clients by name, contact, email
- Search quotations by number
- Display results in dropdown with quick navigation

## Key shadcn/ui Components to Install

- Button, Input, Label, Textarea
- Card, Table, Badge, Avatar
- Dialog, Sheet, Dropdown Menu
- Tabs, Select, Calendar, Date Picker
- Toast (for notifications)
- Command (for search)

## Database Integration

- Use existing [database/schema.sql](database/schema.sql) 
- Leverage existing tables: `clients`, `client_visits`, `quotations`, `follow_ups`, `activities`, `pipeline_stages`
- Use Supabase JS client for CRUD operations
- Enable Row Level Security policies for authenticated users