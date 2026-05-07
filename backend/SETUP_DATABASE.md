-- Database initialization and setup guide for PRECIS Backend

-- IMPORTANT: Run this file in your Supabase SQL Editor
-- Go to: Supabase Dashboard -> Your Project -> SQL Editor -> Create a new query

-- Step 1: Create required tables (see database_schema.sql)
-- Step 2: Enable extensions
-- Step 3: Create indexes
-- Step 4: Set up RLS policies
-- Step 5: Insert sample data

-- After running the schema, you can verify everything is set up:

-- Check tables
SELECT * FROM pg_tables WHERE schemaname = 'public';

-- Check products
SELECT COUNT(*) FROM products;

-- Check indexes
SELECT * FROM pg_indexes WHERE schemaname = 'public';

-- View RLS policies
SELECT * FROM pg_policies;

-- Once the schema is set up, update your .env file with:
-- SUPABASE_URL=your_project_url
-- SUPABASE_SERVICE_KEY=your_service_role_key

-- The backend will now be ready to handle requests!
