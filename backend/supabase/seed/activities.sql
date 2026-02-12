-- ============================================
-- SEED DATA: Sample Activities
-- ============================================

-- Hike in Moab
INSERT INTO public.activities (
  id,
  creator_id,
  title,
  description,
  activity_type,
  location,
  location_name,
  start_time,
  duration_minutes,
  max_attendees,
  difficulty_level
) VALUES (
  'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'Sunrise Hike at Delicate Arch',
  'Early morning hike to catch the sunrise at one of Moab''s most iconic locations. Bring water and a camera!',
  'hiking',
  ST_SetSRID(ST_MakePoint(-109.4993, 38.7436), 4326)::geography,
  'Delicate Arch Trailhead, Arches National Park, UT',
  NOW() + INTERVAL '2 days',
  180,
  8,
  'moderate'
);

-- Campfire Meetup
INSERT INTO public.activities (
  id,
  creator_id,
  title,
  description,
  activity_type,
  location,
  location_name,
  start_time,
  duration_minutes,
  max_attendees
) VALUES (
  'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
  'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  'Friday Night Campfire & Potluck',
  'Casual campfire gathering. Bring something to share! Guitar players welcome 🎸',
  'campfire',
  ST_SetSRID(ST_MakePoint(-112.0740, 33.4484), 4326)::geography,
  'Usery Mountain Regional Park, Mesa, AZ',
  NOW() + INTERVAL '5 days',
  240,
  15
);

-- Skill Share
INSERT INTO public.activities (
  id,
  creator_id,
  title,
  description,
  activity_type,
  location,
  location_name,
  start_time,
  duration_minutes,
  max_attendees,
  cost_per_person
) VALUES (
  'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a16',
  'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
  'Solar Panel Installation Workshop',
  'Free workshop on installing solar panels in your van. Bring your questions!',
  'skill_share',
  ST_SetSRID(ST_MakePoint(-105.2705, 40.0150), 4326)::geography,
  'Boulder, CO',
  NOW() + INTERVAL '7 days',
  120,
  6,
  0
);