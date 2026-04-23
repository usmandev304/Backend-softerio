import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { connectDatabase } from './config/database';
import contactRoutes from './routes/contact.routes';
import healthRoutes from './routes/health.routes';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Allowed origins for CORS
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'https://softeriosolutions.com',
  'https://www.softeriosolutions.com',
  process.env.FRONTEND_URL,
].filter(Boolean);

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (mobile apps, Postman, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(null, true); // Allow all origins in development
    }
  },
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder for uploads (form-api)
app.use('/uploads', express.static(path.join(__dirname, '../form-api/uploads')));

// Routes - Main Backend
app.use('/api/contact', contactRoutes);
app.use('/api/health', healthRoutes);

// Routes - Form API (JavaScript modules)
try {
  const formApiPath = path.join(__dirname, '../form-api');
  const formApiAuthRoutes = require(path.join(formApiPath, 'routes/auth'));
  const formApiApplyRoutes = require(path.join(formApiPath, 'routes/apply'));
  app.use('/api/auth', formApiAuthRoutes);
  app.use('/api/apply', formApiApplyRoutes);
  console.log('✅ Form API routes loaded successfully');
  console.log(`   - Auth routes: /api/auth/*`);
  console.log(`   - Apply routes: /api/apply/*`);
} catch (error: any) {
  console.error('❌ Error loading Form API routes:', error);
  console.error('   Error details:', error.message);
  console.error('   Stack:', error.stack);
}

// Debug: Log all routes
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.path}`);
  next();
});

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Softerio Solutions API Server',
    version: '1.0.0',
    status: 'running',
    routes: {
      contact: '/api/contact',
      health: '/api/health',
      auth: {
        login: 'POST /api/auth/login',
        register: 'POST /api/auth/register',
        me: 'GET /api/auth/me'
      },
      apply: '/api/apply'
    }
  });
});

// Start server
async function startServer() {
  try {
    // Connect to MongoDB
    await connectDatabase();
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`📦 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`📡 Main API: http://localhost:${PORT}/api/contact`);
      console.log(`🔐 Auth API: http://localhost:${PORT}/api/auth/login`);
      console.log(`📝 Apply API: http://localhost:${PORT}/api/apply`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();

