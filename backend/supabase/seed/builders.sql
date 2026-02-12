-- ============================================
-- SEED DATA: Sample Service Requests
-- ============================================

-- Service Request 1: Solar Help
INSERT INTO public.service_requests (
  id,
  requester_id,
  title,
  description,
  category,
  urgency,
  location,
  location_name,
  budget_min,
  budget_max,
  needed_by_date,
  estimated_duration_hours,
  status
) VALUES (
  'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a17',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'Need Help Installing 400W Solar System',
  'I have a Renogy 400W kit that I need help installing. Already have mounting hardware. Just need expertise on wiring and charge controller setup.',
  'electrical',
  'normal',
  ST_SetSRID(ST_MakePoint(-109.5498, 38.5733), 4326)::geography,
  'Moab, UT',
  300.00,
  500.00,
  NOW() + INTERVAL '14 days',
  4,
  'open'
);

-- Service Request 2: Plumbing Issue
INSERT INTO public.service_requests (
  id,
  requester_id,
  title,
  description,
  category,
  urgency,
  location,
  location_name,
  budget_min,
  budget_max,
  needed_by_date,
  status
) VALUES (
  'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a18',
  'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  'Water Pump Making Strange Noise',
  'My Shurflo water pump started making a grinding noise. Might need replacement or just maintenance.',
  'plumbing',
  'high',
  ST_SetSRID(ST_MakePoint(-112.0740, 33.4484), 4326)::geography,
  'Phoenix, AZ',
  150.00,
  300.00,
  NOW() + INTERVAL '3 days',
  'open'
);