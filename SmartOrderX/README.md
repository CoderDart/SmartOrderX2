# SmartOrderX

AI-powered order management system with natural language chat interface.

## Prerequisites
- Python 3.11+
- Supabase Project
- Google Gemini API Key

## Setup

### 1. Database Setup
1. Go to your Supabase Project -> **SQL Editor**.
2. Copy and run the contents of `supabase/schema.sql`.

### 2. Environment Config
1. Create a `.env` file in the root directory.
2. Add your credentials:
   ```env
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   GEMINI_API_KEY=your-gemini-key
   ```

### 3. Backend Execution
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload
```

### 4. Frontend Execution
Simply open `frontend/index.html` in your browser. (Note: Make sure the backend is running on `http://localhost:8000`).

## Docker Deployment
```bash
docker-compose up --build
```

## NLP Intents
- **Create Order**: "Create a new order for 100 gears"
- **Update Status**: "Update status of SOX-20240507-ABCD to Accepted"
- **Add Quality Note**: "Add a quality note to SOX-20240507-ABCD: Surface looks good"
- **Get Order**: "Tell me about order SOX-20240507-ABCD"
