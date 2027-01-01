CREATE TABLE counters (
  name TEXT PRIMARY KEY,
  value INTEGER NOT NULL
);

CREATE TABLE enquiries (
  id TEXT PRIMARY KEY,
  reference TEXT NOT NULL UNIQUE,
  destination TEXT NOT NULL,
  format TEXT NOT NULL,
  dates_or_month TEXT NOT NULL,
  group_size INTEGER NOT NULL,
  occasion TEXT NOT NULL,
  add_ons TEXT NOT NULL,
  budget TEXT,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  notes TEXT,
  consent INTEGER NOT NULL,
  source TEXT NOT NULL,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE quotes (
  id TEXT PRIMARY KEY,
  enquiry_id TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  departure_date TEXT NOT NULL,
  nights INTEGER NOT NULL,
  group_size INTEGER NOT NULL,
  currency TEXT NOT NULL,
  per_person_cents INTEGER NOT NULL,
  line_items TEXT NOT NULL,
  add_ons TEXT NOT NULL,
  total_cents INTEGER NOT NULL,
  notes TEXT,
  status TEXT NOT NULL,
  owner_approved_at TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (enquiry_id) REFERENCES enquiries(id)
);

CREATE TABLE bookings (
  id TEXT PRIMARY KEY,
  quote_id TEXT NOT NULL UNIQUE,
  enquiry_id TEXT NOT NULL,
  reference TEXT NOT NULL,
  departure_date TEXT NOT NULL,
  nights INTEGER NOT NULL,
  group_size INTEGER NOT NULL,
  currency TEXT NOT NULL,
  total_cents INTEGER NOT NULL,
  deposit_cents INTEGER NOT NULL,
  balance_cents INTEGER NOT NULL,
  deposit_status TEXT NOT NULL,
  balance_status TEXT NOT NULL,
  status TEXT NOT NULL,
  pay_kind TEXT NOT NULL,
  stripe_deposit_session_id TEXT,
  stripe_balance_session_id TEXT,
  deposit_paid_at TEXT,
  balance_paid_at TEXT,
  accepted_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE email_log (
  id TEXT PRIMARY KEY,
  booking_id TEXT,
  enquiry_id TEXT,
  kind TEXT NOT NULL,
  to_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  html TEXT NOT NULL,
  status TEXT NOT NULL,
  provider_id TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE reminder_log (
  booking_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  sent_at TEXT NOT NULL,
  PRIMARY KEY (booking_id, kind)
);

CREATE TABLE stripe_events (
  id TEXT PRIMARY KEY,
  received_at TEXT NOT NULL
);

CREATE TABLE chat_sessions (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  enquiry_id TEXT
);

CREATE TABLE chat_messages (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE INDEX idx_enquiries_created ON enquiries (created_at DESC);
CREATE INDEX idx_quotes_enquiry ON quotes (enquiry_id);
CREATE INDEX idx_bookings_departure ON bookings (departure_date);
