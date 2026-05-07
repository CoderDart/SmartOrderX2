# PRECIS Backend - Quick Start Guide

## 🚀 Quick Setup

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
```

Edit `.env` and add:
- Supabase credentials
- OpenAI API key (for AI chat)
- JWT secret
- Client URL

### 3. Set Up Database
- Copy the SQL from `database_schema.sql`
- Run it in your Supabase SQL Editor
- See `SETUP_DATABASE.md` for detailed instructions

### 4. Start the Server
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

Server will run on: `http://localhost:5000`

## 📚 API Quick Reference

### Test Health
```bash
curl http://localhost:5000/api/health
```

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email":"user@example.com",
    "password":"password123",
    "name":"John Doe"
  }'
```

### Get Products
```bash
curl http://localhost:5000/api/products
curl http://localhost:5000/api/products?category=Bearings
curl http://localhost:5000/api/products?search=bolt
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email":"user@example.com",
    "password":"password123"
  }'
```

## 🔑 Getting Started with Supabase

1. Create a Supabase account at https://supabase.com
2. Create a new project
3. Go to Project Settings → API → Copy:
   - Project URL → `SUPABASE_URL`
   - Service Role Key → `SUPABASE_SERVICE_KEY`
   - Anon Public Key → `SUPABASE_ANON_KEY`

## 🎯 Next Steps

1. ✅ Set up backend
2. Connect frontend to API (update API URLs in frontend)
3. Test authentication flow
4. Implement payment processing
5. Deploy to production

## 📁 File Structure

```
backend/
├── config/           Configuration (Supabase, DB)
├── middleware/       Auth & request handlers
├── routes/          API endpoints
├── utils/           Helpers & constants
├── server.js        Main server file
├── package.json     Dependencies
├── .env.example     Environment template
└── README.md        Full documentation
```

## 🔗 Connect Frontend

Update your frontend API calls to use the backend:

```javascript
// Example: Before (hardcoded)
const products = [...]

// Example: After (API call)
const response = await fetch('http://localhost:5000/api/products');
const { products } = await response.json();
```

## ❓ Troubleshooting

**Port 5000 in use?**
```bash
# Find and kill the process
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**Supabase connection error?**
- Check credentials in `.env`
- Verify project is active in Supabase dashboard
- Check firewall/network settings

**CORS errors?**
- Ensure `CLIENT_URL` in `.env` is correct
- Add frontend URL to Supabase allowed URLs

## 📞 Support

For issues or questions:
1. Check the full README.md
2. Review API documentation in README.md
3. Check Supabase documentation
4. Review error logs in terminal

---

**Happy coding!** 🚀
