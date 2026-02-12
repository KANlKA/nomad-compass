#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Setting up Nomad Compass Backend...${NC}\n"

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null
then
    echo -e "${RED}❌ Supabase CLI not found. Please install it first:${NC}"
    echo "brew install supabase/tap/supabase"
    exit 1
fi

# Initialize Supabase project
echo -e "${GREEN}📦 Initializing Supabase project...${NC}"
supabase init

# Start local Supabase (Docker required)
echo -e "${GREEN}🐳 Starting local Supabase instance...${NC}"
supabase start

# Wait for services to be ready
echo -e "${BLUE}⏳ Waiting for services to start...${NC}"
sleep 5

# Run migrations
echo -e "${GREEN}📊 Running database migrations...${NC}"
supabase db reset

echo -e "\n${GREEN}✅ Setup complete!${NC}"
echo -e "${BLUE}📝 Your local Supabase credentials:${NC}"
supabase status

echo -e "\n${BLUE}🔗 Access your local services:${NC}"
echo -e "  Studio URL: http://localhost:54323"
echo -e "  API URL: http://localhost:54321"
echo -e "  DB URL: postgresql://postgres:postgres@localhost:54322/postgres"

echo -e "\n${BLUE}📌 Next steps:${NC}"
echo -e "  1. Copy the 'anon key' and 'service_role key' to your .env file"
echo -e "  2. Run: ./scripts/seed.sh to add test data"
echo -e "  3. Visit http://localhost:54323 to explore the database"