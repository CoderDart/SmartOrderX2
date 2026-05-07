# PRECIS Backend API

Backend server for PRECIS - AI-powered precision components ordering platform.

## Setup

### Prerequisites
- Node.js 14+
- npm or yarn

### Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Create `.env` file:**
Copy `.env.example` to `.env` and fill in your configuration:
```bash
cp .env.example .env
```

3. **Configure environment variables:**
- Set up Supabase credentials
- Configure MongoDB URI (optional)
- Add OpenAI API key for AI chat
- Set JWT secret

### Running the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000` (or the PORT specified in .env)

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/verify` - Verify token
- `POST /api/auth/google-callback` - Handle Google OAuth

### Products
- `GET /api/products` - Get all products with filtering
  - Query params: `category`, `search`, `page`, `limit`
- `GET /api/products/:id` - Get product details
- `GET /api/products/:id/availability` - Check stock
- `GET /api/products/categories/list` - Get all categories

### Cart
- `GET /api/cart` - Get user's cart
- `POST /api/cart/items` - Add item to cart
- `PUT /api/cart/items/:productId` - Update item quantity
- `DELETE /api/cart/items/:productId` - Remove item from cart
- `DELETE /api/cart` - Clear cart

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/:orderId` - Get order details
- `PUT /api/orders/:orderId/status` - Update order status
- `POST /api/orders/:orderId/cancel` - Cancel order

### AI Chat
- `POST /api/ai/chat/sessions` - Start chat session
- `POST /api/ai/chat/sessions/:sessionId/messages` - Send message
- `GET /api/ai/chat/sessions/:sessionId` - Get chat history
- `GET /api/ai/chat/sessions` - List user's sessions
- `POST /api/ai/process-po` - Process purchase order

### User
- `GET /api/user/profile` - Get user profile
- `PUT /api/user/profile` - Update profile
- `GET /api/user/preferences` - Get preferences
- `PUT /api/user/preferences` - Update preferences

## Project Structure

```
backend/
├── config/           # Configuration files
│   ├── supabase.js  # Supabase client
│   └── database.js  # Database helpers
├── middleware/       # Express middleware
│   └── auth.middleware.js  # Authentication
├── routes/          # API route handlers
│   ├── auth.routes.js
│   ├── products.routes.js
│   ├── cart.routes.js
│   ├── orders.routes.js
│   ├── ai.routes.js
│   └── user.routes.js
├── server.js        # Express server setup
├── package.json     # Dependencies
└── README.md        # Documentation
```

## Database Setup (Supabase)

### Required Tables:

#### 1. **users** (Auto-managed by Supabase Auth)
```sql
- id (UUID, PK)
- email (TEXT, UNIQUE)
- name (TEXT)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 2. **products**
```sql
- id (SERIAL, PK)
- category (TEXT)
- sku (TEXT, UNIQUE)
- name (TEXT)
- description (TEXT)
- price (DECIMAL)
- stock (INTEGER)
- created_at (TIMESTAMP)
```

#### 3. **cart**
```sql
- id (SERIAL, PK)
- user_id (UUID, FK)
- product_id (INTEGER, FK)
- quantity (INTEGER)
- added_at (TIMESTAMP)
```

#### 4. **orders**
```sql
- id (SERIAL, PK)
- order_id (TEXT, UNIQUE)
- user_id (UUID, FK)
- total (DECIMAL)
- status (TEXT)
- shipping_address (JSONB)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

#### 5. **order_items**
```sql
- id (SERIAL, PK)
- order_id (INTEGER, FK)
- product_id (INTEGER, FK)
- quantity (INTEGER)
- price (DECIMAL)
```

#### 6. **chat_sessions**
```sql
- id (SERIAL, PK)
- session_id (TEXT, UNIQUE)
- user_id (UUID, FK)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)
```

## Testing

Run test suite:
```bash
npm test
```

## Deployment

### Deploy to Heroku:
```bash
heroku create your-app-name
git push heroku main
```

### Deploy to AWS:
Use Elastic Beanstalk or EC2 with Node.js environment.

## API Examples

### Register User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"John Doe"}'
```

### Get Products
```bash
curl http://localhost:5000/api/products?category=Bearings&page=1&limit=10
```

### Add to Cart
```bash
curl -X POST http://localhost:5000/api/cart/items \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"productId":1,"quantity":5,"price":15.50}'
```

### Create Order
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "items":[{"productId":1,"quantity":2,"price":15.50}],
    "shippingAddress":"123 Main St, City, State"
  }'
```

## Environment Variables

See `.env.example` for complete list. Key variables:
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_SERVICE_KEY` - Supabase service role key
- `CLIENT_URL` - Frontend URL for CORS
- `JWT_SECRET` - JWT signing secret
- `OPENAI_API_KEY` - OpenAI API key for AI features

## Troubleshooting

### Port already in use
```bash
# Linux/Mac
lsof -i :5000
kill -9 <PID>

# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Supabase connection issues
- Verify credentials in `.env`
- Check if project is active on Supabase dashboard
- Ensure JWT secret matches

## Contributing

1. Create a feature branch
2. Make your changes
3. Test thoroughly
4. Submit pull request

## License

ISC
