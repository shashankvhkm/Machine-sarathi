require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const videoRoutes = require('./routes/videos');
const partRoutes = require('./routes/parts');
const orderRoutes = require('./routes/orders');
const profileRoutes = require('./routes/profile');
const chatRoutes = require('./routes/chat');
const subscriptionRoutes = require('./routes/subscriptions');
const adminRoutes = require('./routes/admin');
const paymentRoutes = require('./routes/payments');
const addressRoutes = require('./routes/addresses');

const { setupSocketIO } = require('./utils/socket');

const app = express();
const server = http.createServer(app);

// Allow requests from browser, Android emulator (10.0.2.2), real devices, and admin panel
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:8100',
  process.env.ADMIN_URL    || 'http://localhost:4200',
  'http://10.0.2.2:8100',        // Android emulator → Ionic dev server
  'http://10.0.2.2:5000',        // Android emulator → backend direct
  'capacitor://localhost',        // Capacitor iOS/Android production
  'ionic://localhost',            // Ionic native
  'http://localhost',             // Local
  'http://localhost:8080',
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    // Allow if in whitelist OR if it's a local network IP (192.168.x.x / 10.x.x.x)
    const isAllowed = allowedOrigins.includes(origin)
      || /^http:\/\/192\.168\.\d+\.\d+(:\d+)?$/.test(origin)
      || /^http:\/\/10\.\d+\.\d+\.\d+(:\d+)?$/.test(origin);
    callback(null, isAllowed);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

const io = new Server(server, {
  cors: { ...corsOptions, origin: true }
});

// Middleware
app.use(cors(corsOptions));
app.options('*', cors(corsOptions)); // Handle preflight for all routes
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));
// Images/misc stay publicly served (thumbnails, product photos). Videos do NOT —
// they are only ever served through the authenticated /api/videos/:id/stream
// endpoint, gated by purchase/subscription status and a short-lived signed token.
app.use('/uploads/images', express.static(path.join(__dirname, '../uploads/images')));
app.use('/uploads/misc', express.static(path.join(__dirname, '../uploads/misc')));

// Attach socket.io to req
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/videos', videoRoutes);
app.use('/api/parts', partRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/addresses', addressRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// Setup Socket.IO
setupSocketIO(io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Machine Sarathi server running on port ${PORT}`);
  console.log(`   Local:    http://localhost:${PORT}`);
  console.log(`   Network:  http://0.0.0.0:${PORT}  (accessible from devices on same WiFi)`);
});