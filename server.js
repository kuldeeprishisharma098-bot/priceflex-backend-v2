const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const favoriteRoutes = require('./routes/favorites');
const priceTrackingRoutes = require('./routes/priceTracking');

// Initialize Express app
const app = express();

// Middleware
// Allow all origins in development, specific origin in production
const corsOptions = process.env.NODE_ENV === 'production' 
  ? {
      origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
      credentials: true
    }
  : {
      origin: true, // Allow all origins in development
      credentials: true
    };

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/priceflex';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => {
  console.log('✅ MongoDB connected successfully');
  console.log(`📦 Database: ${MONGODB_URI.split('@').pop() || MONGODB_URI}`);
})
.catch((error) => {
  console.error('❌ MongoDB connection error:', error.message);
  console.error('\n💡 Troubleshooting tips:');
  console.error('   1. Make sure MongoDB is running');
  console.error('   2. Check MONGODB_URI in .env file');
  console.error('   3. For local MongoDB: mongodb://localhost:27017/priceflex');
  console.error('   4. For MongoDB Atlas: Use your Atlas connection string');
  console.error('\n⚠️  Server will continue but database features will not work.\n');
  // Don't exit - allow server to run without DB for testing
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/price-tracking', priceTrackingRoutes);

// Additional routes for search and compare
const { searchProducts, comparePrices } = require('./controllers/productController');
app.get('/api/search', searchProducts);
app.get('/api/compare', comparePrices);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'PriceFlex API is running',
    timestamp: new Date().toISOString()
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found' 
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;

