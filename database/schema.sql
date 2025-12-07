-- ============================================================
-- SUPABASE CRM DATABASE SCHEMA
-- Client Pipeline & Follow-up Management System
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PIPELINE STAGES (Reference Table)
-- ============================================================
CREATE TABLE pipeline_stages (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    display_order INT NOT NULL,
    color TEXT DEFAULT '#6B7280',
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default stages
INSERT INTO pipeline_stages (name, display_order, color, description) VALUES
    ('Lead', 1, '#3B82F6', 'New potential client'),
    ('Contacted', 2, '#8B5CF6', 'Initial contact made'),
    ('Qualified', 3, '#F59E0B', 'Needs assessed and qualified'),
    ('Proposal Sent', 4, '#EC4899', 'Quotation/proposal sent'),
    ('Negotiation', 5, '#EF4444', 'Negotiating terms'),
    ('Active', 6, '#10B981', 'Active client'),
    ('On Hold', 7, '#6B7280', 'Temporarily paused'),
    ('Closed', 8, '#1F2937', 'Deal closed or lost');

-- ============================================================
-- 2. CLIENTS (Master Table)
-- ============================================================
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_uuid TEXT UNIQUE,  -- Your existing UUID from CSV
    client_name TEXT NOT NULL,
    contact_person TEXT,
    contact_number TEXT,
    email TEXT,
    address TEXT,
    
    -- Pipeline & Status
    stage_id INT REFERENCES pipeline_stages(id) DEFAULT 1,
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'In Progress', 'Completed', 'Need Follow-Up')),
    priority TEXT DEFAULT 'Medium' CHECK (priority IN ('High', 'Medium', 'Low')),
    
    -- Business Info
    product_service TEXT,
    shipping_type TEXT,
    partnership_potential TEXT,
    
    -- Follow-up Tracking
    last_follow_up TIMESTAMPTZ,
    next_follow_up TIMESTAMPTZ,
    
    -- Metadata
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster lookups
CREATE INDEX idx_clients_stage ON clients(stage_id);
CREATE INDEX idx_clients_priority ON clients(priority);
CREATE INDEX idx_clients_next_follow_up ON clients(next_follow_up);

-- ============================================================
-- 3. CLIENT VISITS (From your CSV data)
-- ============================================================
CREATE TABLE client_visits (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    
    visit_date DATE,
    contact_person TEXT,
    contact_number TEXT,
    email TEXT,
    product_service TEXT,
    address TEXT,
    shipping_type TEXT,
    partnership_potential TEXT,
    remarks TEXT,
    follow_up TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_visits_client ON client_visits(client_id);
CREATE INDEX idx_visits_date ON client_visits(visit_date);

-- ============================================================
-- 4. QUOTATIONS (From your CSV data)
-- ============================================================
CREATE TABLE quotations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    
    quotation_number TEXT,
    quotation_date DATE,
    quotation_amount TEXT,
    quotation_amount_numeric DECIMAL(12,2),
    quotation_currency TEXT DEFAULT 'OMR',
    adjusted_amount DECIMAL(12,2),
    
    client_number TEXT,
    origin_country TEXT,
    destination_country TEXT,
    shipping_type TEXT,
    
    status TEXT DEFAULT 'Pending' CHECK (status IN ('Pending', 'Confirmed', 'Rejected', 'Cancelled')),
    notes TEXT,
    assigned_by TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_quotations_client ON quotations(client_id);
CREATE INDEX idx_quotations_status ON quotations(status);
CREATE INDEX idx_quotations_date ON quotations(quotation_date);

-- ============================================================
-- 5. FOLLOW-UPS (Track all follow-up activities)
-- ============================================================
CREATE TABLE follow_ups (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    
    follow_up_type TEXT CHECK (follow_up_type IN ('Call', 'Email', 'WhatsApp', 'Meeting', 'Other')),
    scheduled_date TIMESTAMPTZ NOT NULL,
    completed_date TIMESTAMPTZ,
    
    subject TEXT,
    message TEXT,
    outcome TEXT,
    
    is_completed BOOLEAN DEFAULT FALSE,
    reminder_sent BOOLEAN DEFAULT FALSE,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_follow_ups_client ON follow_ups(client_id);
CREATE INDEX idx_follow_ups_scheduled ON follow_ups(scheduled_date);
CREATE INDEX idx_follow_ups_completed ON follow_ups(is_completed);

-- ============================================================
-- 6. ACTIVITIES (Activity Log / Timeline)
-- ============================================================
CREATE TABLE activities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    
    activity_type TEXT NOT NULL CHECK (activity_type IN (
        'visit', 'call', 'email', 'whatsapp', 'meeting', 
        'quotation_sent', 'quotation_accepted', 'quotation_rejected',
        'stage_change', 'note', 'document', 'other'
    )),
    
    title TEXT NOT NULL,
    description TEXT,
    metadata JSONB,  -- Store additional data as JSON
    
    performed_by TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_activities_client ON activities(client_id);
CREATE INDEX idx_activities_type ON activities(activity_type);
CREATE INDEX idx_activities_date ON activities(created_at);

-- ============================================================
-- 7. VIEWS FOR DASHBOARD
-- ============================================================

-- Pipeline Overview
CREATE OR REPLACE VIEW pipeline_overview AS
SELECT 
    ps.name as stage_name,
    ps.color,
    ps.display_order,
    COUNT(c.id) as client_count,
    COALESCE(SUM(q.quotation_amount_numeric), 0) as total_value
FROM pipeline_stages ps
LEFT JOIN clients c ON c.stage_id = ps.id
LEFT JOIN quotations q ON q.client_id = c.id AND q.status = 'Confirmed'
GROUP BY ps.id, ps.name, ps.color, ps.display_order
ORDER BY ps.display_order;

-- Follow-ups Due Today
CREATE OR REPLACE VIEW follow_ups_due_today AS
SELECT 
    f.*,
    c.client_name,
    c.contact_person,
    c.contact_number,
    c.email
FROM follow_ups f
JOIN clients c ON f.client_id = c.id
WHERE f.scheduled_date::date = CURRENT_DATE
AND f.is_completed = FALSE
ORDER BY f.scheduled_date;

-- High Priority Clients
CREATE OR REPLACE VIEW high_priority_clients AS
SELECT 
    c.*,
    ps.name as stage_name,
    ps.color as stage_color,
    (SELECT COUNT(*) FROM quotations q WHERE q.client_id = c.id) as quotation_count,
    (SELECT COUNT(*) FROM client_visits v WHERE v.client_id = c.id) as visit_count
FROM clients c
JOIN pipeline_stages ps ON c.stage_id = ps.id
WHERE c.priority = 'High'
ORDER BY c.next_follow_up ASC NULLS LAST;

-- ============================================================
-- 8. FUNCTIONS & TRIGGERS
-- ============================================================

-- Auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER clients_updated_at
    BEFORE UPDATE ON clients
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER quotations_updated_at
    BEFORE UPDATE ON quotations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at();

-- Log stage changes automatically
CREATE OR REPLACE FUNCTION log_stage_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.stage_id IS DISTINCT FROM NEW.stage_id THEN
        INSERT INTO activities (client_id, activity_type, title, description, metadata)
        VALUES (
            NEW.id,
            'stage_change',
            'Pipeline Stage Changed',
            'Client moved to new stage',
            jsonb_build_object(
                'old_stage_id', OLD.stage_id,
                'new_stage_id', NEW.stage_id
            )
        );
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER clients_stage_change
    AFTER UPDATE ON clients
    FOR EACH ROW
    EXECUTE FUNCTION log_stage_change();

-- ============================================================
-- 9. ROW LEVEL SECURITY (RLS) - Optional for multi-user
-- ============================================================

-- Enable RLS on all tables (uncomment when ready)
-- ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE client_visits ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE quotations ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE follow_ups ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- SCHEMA COMPLETE!
-- ============================================================

