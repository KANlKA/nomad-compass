-- ============================================
-- SEED DATA: Test Users
-- ============================================

-- Insert test users (passwords will be 'password123')
-- Note: In production, use Supabase Auth API to create users properly

-- Test User 1: Sarah (verified van lifer)
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at)
VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'sarah@vanlifer.com',
  crypt('password123', gen_salt('bf')),
  NOW()
);

INSERT INTO public.users (id, email, phone, van_verified, subscription_tier, trust_score, vouch_count)
VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'sarah@vanlifer.com',
  '+1234567890',
  TRUE,
  'road_warrior',
  85,
  12
);

INSERT INTO public.profiles (
  user_id,
  display_name,
  bio,
  avatar_url,
  van_type,
  van_name,
  travel_style,
  interests,
  skills,
  current_location,
  current_location_name,
  looking_for
) VALUES (
  'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
  'Sarah',
  'Solo traveler exploring the US West Coast 🚐✨ Always down for a hike or campfire!',
  'https://i.pravatar.cc/150?img=1',
  'sprinter',
  'Luna',
  ARRAY['solo', 'with_pets'],
  ARRAY['hiking', 'photography', 'yoga', 'surfing'],
  ARRAY['solar_installation', 'basic_carpentry'],
  ST_SetSRID(ST_MakePoint(-109.5498, 38.5733), 4326)::geography,
  'Moab, UT',
  ARRAY['friends', 'dating']
);

-- Test User 2: Mike (builder)
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at)
VALUES (
  'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
  'mike@vanbuilder.com',
  crypt('password123', gen_salt('bf')),
  NOW()
);

INSERT INTO public.users (id, email, van_verified, subscription_tier, trust_score)
VALUES (
  'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
  'mike@vanbuilder.com',
  TRUE,
  'builder_pro',
  95
);

INSERT INTO public.profiles (
  user_id,
  display_name,
  bio,
  van_type,
  van_name,
  travel_style,
  interests,
  skills,
  current_location,
  current_location_name
) VALUES (
  'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
  'Mike',
  'Professional van builder | 10+ years experience | Electrical & solar specialist',
  'transit',
  'The Workshop',
  ARRAY['solo'],
  ARRAY['vanbuilding', 'climbing', 'mountain_biking'],
  ARRAY['electrical', 'plumbing', 'solar_installation', 'carpentry'],
  ST_SetSRID(ST_MakePoint(-105.2705, 40.0150), 4326)::geography,
  'Boulder, CO'
);

INSERT INTO public.builder_profiles (
  user_id,
  status,
  specialties,
  skills_description,
  years_experience,
  hourly_rate,
  service_radius_miles,
  current_location,
  current_location_name,
  average_rating,
  total_jobs_completed
) VALUES (
  'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
  'verified',
  ARRAY['electrical', 'solar_installation', 'plumbing'],
  'Certified electrician with extensive van conversion experience. Specialized in solar systems and off-grid setups.',
  10,
  85.00,
  100,
  ST_SetSRID(ST_MakePoint(-105.2705, 40.0150), 4326)::geography,
  'Boulder, CO',
  4.8,
  47
);

-- Test User 3: Emma
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at)
VALUES (
  'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  'emma@nomad.com',
  crypt('password123', gen_salt('bf')),
  NOW()
);

INSERT INTO public.users (id, email, van_verified, subscription_tier)
VALUES (
  'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  'emma@nomad.com',
  TRUE,
  'free'
);

INSERT INTO public.profiles (
  user_id,
  display_name,
  bio,
  van_type,
  travel_style,
  interests,
  current_location,
  current_location_name,
  looking_for
) VALUES (
  'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
  'Emma',
  'Digital nomad | Coffee enthusiast ☕ | Always looking for coworking buddies',
  'class_b_rv',
  ARRAY['solo'],
  ARRAY['coworking', 'coffee', 'yoga', 'running'],
  ST_SetSRID(ST_MakePoint(-112.0740, 33.4484), 4326)::geography,
  'Phoenix, AZ',
  ARRAY['friends']
);

-- Add more test users as needed...