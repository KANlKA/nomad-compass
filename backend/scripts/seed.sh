#!/bin/bash

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🌱 Seeding database with test data...${NC}\n"

# Run seed files in order
psql postgresql://postgres:postgres@localhost:54322/postgres -f supabase/seed/users.sql
psql postgresql://postgres:postgres@localhost:54322/postgres -f supabase/seed/activities.sql
psql postgresql://postgres:postgres@localhost:54322/postgres -f supabase/seed/builders.sql

echo -e "\n${GREEN}✅ Database seeded successfully!${NC}"
echo -e "${BLUE}👥 Test users created with password: 'password123'${NC}"