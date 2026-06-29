# 🔧 Machine Sarathi — Complete Setup Guide

A full-stack sewing machine repair & parts app with:
- **Ionic Angular** mobile frontend (iOS/Android/Web)
- **Node.js + Express** backend API
- **PostgreSQL** database
- **Angular** admin panel
- **Socket.IO** real-time chat
- **Free/Paid video** paywall system

---

## 📋 Prerequisites

Install these before starting:

| Tool | Version | Download |
|------|---------|----------|
| Node.js | 18+ | https://nodejs.org |
| npm | 9+ | comes with Node |
| PostgreSQL | 14+ | https://postgresql.org |
| Ionic CLI | latest | `npm i -g @ionic/cli` |
| Angular CLI | latest | `npm i -g @angular/cli` |

---

## 🗄️ Step 1: Setup PostgreSQL Database

### 1.1 Start PostgreSQL
```bash
# On Ubuntu/Debian
sudo service postgresql start

# On macOS (Homebrew)
brew services start postgresql@14

# On Windows — start from Services or pgAdmin
```

### 1.2 Create database
```bash
# Login to PostgreSQL
psql -U postgres

# Inside psql, run:
CREATE DATABASE machine_sarathi;
\q
```

### 1.3 Run database migrations
```bash
cd backend
cp .env.example .env
# Edit .env with your DB password (see Step 2.1)
npm install
npm run migrate
```

This creates all tables and inserts:
- Default subscription plans (₹299/mo, ₹799/3mo, ₹1499/6mo, ₹2499/yr)
- Default categories (Sewing, Embroidery, Overlock, Button)
- Default admin user

---

## 🖥️ Step 2: Backend Setup

### 2.1 Configure environment
```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=machine_sarathi
DB_USER=postgres
DB_PASSWORD=YOUR_POSTGRES_PASSWORD_HERE
JWT_SECRET=change_this_to_a_long_random_string_abc123xyz
JWT_REFRESH_SECRET=another_long_random_string_here_456
NODE_ENV=development
UPLOAD_DIR=uploads
FRONTEND_URL=http://localhost:8100
ADMIN_URL=http://localhost:4200
```

### 2.2 Install and start
```bash
cd backend
npm install
npm run dev
# ✅ Server runs on http://localhost:5000
```

### 2.3 Test the API
```bash
curl http://localhost:5000/api/health
# Should return: {"status":"OK","timestamp":"..."}
```

---

## 📱 Step 3: Frontend (Ionic App) Setup

```bash
cd frontend
npm install
ionic serve
# ✅ App runs on http://localhost:8100
```

### Running on Android
```bash
npm install -g @capacitor/cli
ionic build
ionic capacitor add android
ionic capacitor run android
```

### Running on iOS (Mac only)
```bash
ionic capacitor add ios
ionic capacitor run ios
```

---

## ⚙️ Step 4: Admin Panel Setup

```bash
cd admin
npm install
ng serve
# ✅ Admin panel runs on http://localhost:4200
```

### Admin login credentials
```
Email: admin@machinesarathi.com
Password: password
```
> ⚠️ Change this password immediately after first login!

---

## 🏃 Running All Three Together

Open **3 terminals**:

```bash
# Terminal 1 — Backend
cd machine-sarathi/backend && npm run dev

# Terminal 2 — Frontend App
cd machine-sarathi/frontend && ionic serve

# Terminal 3 — Admin Panel
cd machine-sarathi/admin && ng serve
```

| Service | URL |
|---------|-----|
| Backend API | http://localhost:5000 |
| Mobile App | http://localhost:8100 |
| Admin Panel | http://localhost:4200 |
| Uploads | http://localhost:5000/uploads/ |

---

## 📁 Project Structure

```
machine-sarathi/
├── backend/                    # Node.js API
│   ├── src/
│   │   ├── controllers/        # Business logic
│   │   │   ├── authController.js
│   │   │   ├── productController.js
│   │   │   ├── videoController.js
│   │   │   ├── partController.js
│   │   │   ├── orderController.js
│   │   │   ├── subscriptionController.js
│   │   │   ├── profileController.js
│   │   │   ├── chatController.js
│   │   │   └── adminController.js
│   │   ├── routes/             # Express routes
│   │   ├── middleware/         # Auth, upload middleware
│   │   ├── migrations/         # DB schema
│   │   └── utils/              # DB, Socket.IO
│   ├── uploads/                # Uploaded files (auto-created)
│   └── .env                    # Config (create from .env.example)
│
├── frontend/                   # Ionic Angular App
│   └── src/app/pages/
│       ├── auth/               # Splash, Login, Signup, Verify, Forgot PW
│       ├── tabs/               # Bottom tab bar
│       ├── home/               # Product grid
│       ├── product/            # Product detail (Repair/Parts/Buy tabs)
│       ├── repair/             # Video player with 10s preview paywall
│       ├── parts/              # Machine parts list
│       ├── shop/               # My orders
│       ├── profile/            # User profile, favourites, history
│       ├── chat/               # Real-time chat with support
│       └── subscription/       # Subscription plans
│
└── admin/                      # Angular Admin Panel
    └── src/app/pages/
        ├── login/              # Admin login
        ├── dashboard/          # Stats & recent orders
        ├── products/           # Add/Edit/Delete machines
        ├── videos/             # Upload free & paid videos
        ├── parts/              # Add/Edit machine parts
        ├── orders/             # View & update orders
        ├── users/              # View all users
        ├── chat/               # Reply to customer chats
        └── subscription-plans/ # Edit subscription pricing
```

---

## 🎯 Key Features Explained

### 10-Second Video Preview
When a user clicks a paid video, they can watch the first 10 seconds free. After that:
- A paywall appears with two options:
  1. **Subscribe** (access all videos for a period)
  2. **Buy this video** (one-time purchase)

### Admin Video Upload
1. Go to Admin → Repair Videos
2. Select a product
3. Click "+ Add Video"
4. Upload video file OR paste a URL
5. Set as **Free** or **Paid** (with price)
6. Add thumbnail, title, description

### Real-Time Chat
- Users open Chat from Profile menu
- Admin sees all chats in Admin → Customer Chat
- Messages deliver instantly via Socket.IO

### Subscription Plans
- Admin can edit pricing in Admin → Subscriptions
- 4 default plans: Monthly, Quarterly, Half-Yearly, Annual
- Active subscription unlocks ALL paid videos

---

## 🔐 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@machinesarathi.com | password |

> In **development mode**, verification codes and reset tokens are returned in the API response for easy testing.

---

## 🌐 API Endpoints Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/verify-email | Verify email with code |
| POST | /api/auth/login | Login |
| POST | /api/auth/forgot-password | Request password reset |
| GET | /api/auth/me | Get current user |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/products | List all products |
| GET | /api/products/:id | Single product |
| POST | /api/products | Create (Admin) |
| PUT | /api/products/:id | Update (Admin) |

### Videos
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/videos/product/:id | Videos for product |
| GET | /api/videos/:id | Get video (checks access) |
| GET | /api/videos/:id/preview | Preview URL |
| POST | /api/videos | Create (Admin) |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/orders | Place order |
| GET | /api/orders/my | My orders |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/chat/room | Get/create user's room |
| GET | /api/chat/rooms/:id/messages | Get messages |
| POST | /api/chat/send | Send message |

---

## 🐛 Troubleshooting

**Database connection failed**
```bash
# Check PostgreSQL is running
sudo service postgresql status
# Verify credentials in .env match your Postgres setup
```

**Port already in use**
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9
```

**Module not found errors**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

**CORS errors**
- Ensure `FRONTEND_URL` and `ADMIN_URL` in backend `.env` match your dev ports
- Default: `http://localhost:8100` and `http://localhost:4200`

**Uploads not showing**
- Files are served from `http://localhost:5000/uploads/`
- The `uploads/` folder is auto-created on first file upload

---

## 🚀 Production Deployment

### Backend
```bash
# Set NODE_ENV=production in .env
# Use PM2 for process management
npm install -g pm2
pm2 start src/index.js --name machine-sarathi-api
pm2 save
```

### Frontend (Build for web)
```bash
cd frontend
ionic build --prod
# Deploy www/ folder to Nginx/Apache/Netlify
```

### Admin (Build)
```bash
cd admin
ng build --configuration=production
# Deploy dist/ folder
```

---

## 📞 Support

The app includes a built-in chat system for user-admin communication.
For development questions, check the code comments throughout the project.

**Built with ❤️ for Machine Sarathi**
