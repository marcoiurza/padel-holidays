ALTER TABLE enquiries ADD COLUMN accommodation_status TEXT;
ALTER TABLE quotes ADD COLUMN stay_gate_override INTEGER NOT NULL DEFAULT 0;
ALTER TABLE bookings ADD COLUMN venue_booking_reference TEXT;
ALTER TABLE bookings ADD COLUMN book_direct_confirmed INTEGER NOT NULL DEFAULT 0;
ALTER TABLE bookings ADD COLUMN stay_gate_overridden INTEGER NOT NULL DEFAULT 0;
