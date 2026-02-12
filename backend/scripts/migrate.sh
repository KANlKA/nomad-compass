#!/bin/bash

GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m'

echo -e "${BLUE}🔄 Running database migrations...${NC}\n"

# Reset database with migrations
supabase db reset

echo -e "\n${GREEN}✅ Migrations applied successfully!${NC}"
echo -e "${BLUE}📊 Visit http://localhost:54323 to view your database${NC}"