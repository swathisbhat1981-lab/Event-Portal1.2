-- =====================================================================
-- Sample data (dummy names and example.com emails only - no real personal data)
-- Run AFTER the tables exist (schema.sql, or after starting the Spring Boot app once).
-- =====================================================================
USE event_portal;

INSERT INTO venues (venue_id, venue_code, venue_name, address, city, capacity, facilities) VALUES
(1, 'V001', 'Grand Conference Hall', '12 Residency Road',   'Bengaluru', 300, 'Projector, AC, Wi-Fi, Stage'),
(2, 'V002', 'Innovation Lab',        '45 MG Road',          'Bengaluru',  60, 'Projector, Wi-Fi, Whiteboards'),
(3, 'V003', 'Skyline Auditorium',    '8 Whitefield Main Rd','Bengaluru', 500, 'Stage, Sound system, AC, Wi-Fi'),
(4, 'V004', 'Training Room A',       '21 Koramangala 5th Block', 'Bengaluru', 40, 'Projector, AC');

INSERT INTO speakers (speaker_id, speaker_name, organisation, email, phone, expertise) VALUES
(1, 'Dr. Anita Rao',  'TechCorp India',   'anita.rao@example.com',  '9876543210', 'Artificial Intelligence'),
(2, 'Rahul Mehta',    'CloudWorks',       'rahul.mehta@example.com','9876501234', 'Cloud and DevOps'),
(3, 'Priya Nair',     'DesignHub',        'priya.nair@example.com', '9123456780', 'UX Design'),
(4, 'Karthik Iyer',   'DataSense',        'karthik.iyer@example.com','9988776655','Data Engineering');

INSERT INTO events (event_id, event_code, event_name, event_type, start_date, end_date, description, event_status) VALUES
(1, 'EVT001', 'Tech Summit 2026',  'Conference', '2026-12-10', '2026-12-11', 'Two-day technology conference on AI and cloud.', 'PLANNED'),
(2, 'EVT002', 'Cloud Workshop',    'Workshop',   '2026-12-15', '2026-12-15', 'Hands-on containers and Kubernetes workshop.',   'PLANNED'),
(3, 'EVT003', 'Annual Staff Meet', 'Internal',   '2027-01-05', '2027-01-05', 'Company year-in-review meeting.',               'PLANNED');

INSERT INTO sessions (session_id, event_id, venue_id, speaker_id, session_title, start_date_time, end_date_time, session_capacity) VALUES
(1, 1, 1, 1, 'Keynote: The Future of AI',  '2026-12-10 09:00:00', '2026-12-10 10:30:00', 200),
(2, 1, 1, 2, 'Cloud Native Patterns',      '2026-12-10 11:00:00', '2026-12-10 12:30:00', 200),
(3, 1, 2, 3, 'Hands-on: Designing APIs',   '2026-12-11 10:00:00', '2026-12-11 12:00:00',  50),
(4, 2, 2, 2, 'Docker Basics',              '2026-12-15 09:00:00', '2026-12-15 12:00:00',  40),
(5, 2, 4, 4, 'Kubernetes Lab',             '2026-12-15 13:00:00', '2026-12-15 16:00:00',  30),
(6, 3, 3, 1, 'Year in Review',             '2027-01-05 10:00:00', '2027-01-05 11:00:00', 400);

INSERT INTO registrations (registration_id, event_id, attendee_name, attendee_email, phone, registration_date, registration_status) VALUES
(1, 1, 'Arjun Das',      'arjun.das@example.com',    '9000000001', '2026-11-20', 'ACTIVE'),
(2, 1, 'Sneha Kulkarni', 'sneha.k@example.com',      '9000000002', '2026-11-21', 'ACTIVE'),
(3, 1, 'Mohan Reddy',    'mohan.reddy@example.com',  '9000000003', '2026-11-22', 'ACTIVE'),
(4, 1, 'Divya Menon',    'divya.menon@example.com',  '9000000004', '2026-11-23', 'CANCELLED'),
(5, 1, 'Vikram Shetty',  'vikram.s@example.com',     '9000000005', '2026-11-24', 'ACTIVE'),
(6, 2, 'Lakshmi Gowda',  'lakshmi.g@example.com',    '9000000006', '2026-11-25', 'ACTIVE'),
(7, 2, 'Naveen Prasad',  'naveen.p@example.com',     '9000000007', '2026-11-26', 'ACTIVE'),
(8, 3, 'Ritu Sharma',    'ritu.sharma@example.com',  '9000000008', '2026-11-27', 'ACTIVE');
