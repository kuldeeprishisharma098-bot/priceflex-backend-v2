const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');

// JSON fallback data path
const JSON_DATA_PATH = path.join(__dirname, '../data/products.json');

// Helper function to get products from JSON fallback
const getProductsFromJSON = () => {
  try {
    if (fs.existsSync(JSON_DATA_PATH)) {
      const data = fs.readFileSync(JSON_DATA_PATH, 'utf8');
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error reading JSON fallback:', error);
    return [];
  }
};

// Helper function to check if MongoDB is connected
const isMongoConnected = () => {
  const mongoose = require('mongoose');
  return mongoose.connection.readyState === 1;
};

// Helper function to compare prices and find cheapest
const findCheapestPrice = (product) => {
  const prices = [
    { platform: 'Amazon', price: product.amazonPrice },
    { platform: 'Flipkart', price: product.flipkartPrice },
    { platform: 'Meesho', price: product.meeshoPrice }
  ].filter(p => p.price !== null && p.price > 0);

  if (prices.length === 0) {
    return null;
  }

  const cheapest = prices.reduce((min, current) => 
    current.price < min.price ? current : min
  );

  return {
    platform: cheapest.platform,
    price: cheapest.price,
    allPrices: prices
  };
};

// @desc    Get all products
// @route   GET /api/products
// @access  Public
const getAllProducts = async (req, res) => {
  try {
    if (isMongoConnected()) {
      const products = await Product.find({}).sort({ createdAt: -1 });
      return res.json({
        success: true,
        count: products.length,
        products
      });
    } else {
      // Use JSON fallback
      const products = getProductsFromJSON();
      return res.json({
        success: true,
        count: products.length,
        products,
        source: 'JSON fallback (MongoDB not connected)'
      });
    }
  } catch (error) {
    console.error('Get all products error:', error);
    // Try JSON fallback on error
    const products = getProductsFromJSON();
    return res.json({
      success: true,
      count: products.length,
      products,
      source: 'JSON fallback (error occurred)'
    });
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (isMongoConnected()) {
      const product = await Product.findById(id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
      return res.json({
        success: true,
        product
      });
    } else {
      // Use JSON fallback
      const products = getProductsFromJSON();
      const product = products.find(p => p._id === id || p.id === id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: 'Product not found'
        });
      }
      return res.json({
        success: true,
        product,
        source: 'JSON fallback (MongoDB not connected)'
      });
    }
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
};

// @desc    Search products by query
// @route   GET /api/search?query=
// @access  Public
const searchProducts = async (req, res) => {
  try {
    // Accept both 'query' and 'q' parameters for flexibility
    const { query, q } = req.query;
    const searchQuery = query || q;

    if (!searchQuery || searchQuery.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Query parameter is required'
      });
    }

    const searchTerm = searchQuery.trim().toLowerCase();

    if (isMongoConnected()) {
      const products = await Product.find({
        $or: [
          { name: { $regex: searchTerm, $options: 'i' } },
          { category: { $regex: searchTerm, $options: 'i' } }
        ]
      }).sort({ createdAt: -1 });

      return res.json({
        success: true,
        count: products.length,
        query: searchTerm,
        products
      });
    } else {
      // Use JSON fallback
      const products = getProductsFromJSON();
      const filtered = products.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        (p.category && p.category.toLowerCase().includes(searchTerm))
      );

      return res.json({
        success: true,
        count: filtered.length,
        query: searchTerm,
        products: filtered,
        source: 'JSON fallback (MongoDB not connected)'
      });
    }
  } catch (error) {
    console.error('Search products error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during search'
    });
  }
};

// @desc    Compare prices by product name
// @route   GET /api/compare?name=
// @access  Public
const comparePrices = async (req, res) => {
  try {
    const { name } = req.query;

    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Name parameter is required'
      });
    }

    const searchTerm = name.trim().toLowerCase();
    let product = null;

    if (isMongoConnected()) {
      product = await Product.findOne({
        name: { $regex: searchTerm, $options: 'i' }
      });
    } else {
      // Use JSON fallback
      const products = getProductsFromJSON();
      product = products.find(p => 
        p.name.toLowerCase().includes(searchTerm)
      );
    }

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product "${name}" not found`
      });
    }

    // Find cheapest price
    const cheapest = findCheapestPrice(product);

    if (!cheapest) {
      return res.json({
        success: true,
        product,
        message: 'No valid prices found for comparison',
        comparison: null
      });
    }

    return res.json({
      success: true,
      product: {
        _id: product._id || product.id,
        name: product.name,
        image: product.image,
        category: product.category,
        rating: product.rating
      },
      comparison: {
        cheapest: {
          platform: cheapest.platform,
          price: cheapest.price
        },
        allPrices: cheapest.allPrices,
        amazonPrice: product.amazonPrice,
        flipkartPrice: product.flipkartPrice,
        meeshoPrice: product.meeshoPrice
      },
      source: isMongoConnected() ? 'MongoDB' : 'JSON fallback'
    });
  } catch (error) {
    console.error('Compare prices error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during price comparison'
    });
  }
};

module.exports = {
  getAllProducts,
  getProductById,
  searchProducts,
  comparePrices
};


