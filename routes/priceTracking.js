const express = require('express');
const { query } = require('express-validator');
const PriceHistory = require('../models/PriceHistory');
const Product = require('../models/Product');
const Favorite = require('../models/Favorite');
const { protect } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/price-tracking/user
// @desc    Get price tracking for user's favorite products
// @access  Private
router.get('/user', protect, async (req, res) => {
  try {
    // Get user's favorites
    const favorites = await Favorite.find({ user: req.user._id });
    const productIds = favorites.map(fav => fav.product);

    if (productIds.length === 0) {
      return res.json({
        success: true,
        count: 0,
        tracking: []
      });
    }

    // Get latest prices for each product
    const tracking = await Promise.all(
      productIds.map(async (productId) => {
        const product = await Product.findById(productId);
        if (!product) return null;

        // Get price history for last 30 days
        const priceHistory = await PriceHistory.find({
          product: productId
        })
          .sort({ recordedAt: -1 })
          .limit(30);

        // Calculate price change
        let priceChange = 0;
        let priceChangePercent = 0;
        if (priceHistory.length >= 2) {
          const latest = priceHistory[0].price;
          const previous = priceHistory[priceHistory.length - 1].price;
          priceChange = latest - previous;
          priceChangePercent = previous > 0 ? ((priceChange / previous) * 100).toFixed(2) : 0;
        }

        return {
          product: {
            id: product._id,
            name: product.name,
            image: product.image,
            bestPrice: product.bestPrice,
            bestStore: product.bestStore
          },
          currentPrices: product.stores,
          priceHistory: priceHistory.slice(0, 10), // Last 10 records
          priceChange,
          priceChangePercent,
          isPriceDrop: priceChange < 0
        };
      })
    );

    const validTracking = tracking.filter(item => item !== null);

    res.json({
      success: true,
      count: validTracking.length,
      tracking: validTracking
    });
  } catch (error) {
    console.error('Get price tracking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/price-tracking/product/:productId
// @desc    Get price tracking for a specific product
// @access  Public
router.get('/product/:productId', [
  query('days').optional().isInt({ min: 1, max: 365 }),
  query('store').optional().trim()
], async (req, res) => {
  try {
    const { days = 30, store } = req.query;
    const productId = req.params.productId;

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const queryObj = {
      product: productId,
      recordedAt: {
        $gte: new Date(Date.now() - parseInt(days) * 24 * 60 * 60 * 1000)
      }
    };

    if (store) {
      queryObj.storeName = store;
    }

    const priceHistory = await PriceHistory.find(queryObj)
      .sort({ recordedAt: -1 });

    // Group by store
    const byStore = {};
    priceHistory.forEach(record => {
      if (!byStore[record.storeName]) {
        byStore[record.storeName] = [];
      }
      byStore[record.storeName].push(record);
    });

    // Calculate statistics
    const stats = {};
    Object.keys(byStore).forEach(storeName => {
      const records = byStore[storeName];
      const prices = records.map(r => r.price);
      const min = Math.min(...prices);
      const max = Math.max(...prices);
      const latest = prices[0];
      const oldest = prices[prices.length - 1];
      const change = latest - oldest;
      const changePercent = oldest > 0 ? ((change / oldest) * 100).toFixed(2) : 0;

      stats[storeName] = {
        min,
        max,
        latest,
        oldest,
        change,
        changePercent,
        isPriceDrop: change < 0,
        recordCount: records.length
      };
    });

    res.json({
      success: true,
      product: {
        id: product._id,
        name: product.name,
        image: product.image
      },
      priceHistory,
      byStore,
      stats
    });
  } catch (error) {
    console.error('Get product price tracking error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/price-tracking/alerts
// @desc    Get price drop alerts for user's favorites
// @access  Private
router.get('/alerts', protect, async (req, res) => {
  try {
    const { threshold = 10 } = req.query; // Percentage drop threshold

    const favorites = await Favorite.find({ user: req.user._id });
    const productIds = favorites.map(fav => fav.product);

    const alerts = [];

    for (const productId of productIds) {
      const product = await Product.findById(productId);
      if (!product) continue;

      // Get price history for last 7 days
      const recentHistory = await PriceHistory.find({
        product: productId,
        recordedAt: {
          $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        }
      })
        .sort({ recordedAt: -1 });

      if (recentHistory.length < 2) continue;

      // Check each store for price drops
      const storeDrops = {};
      product.stores.forEach(store => {
        const storeHistory = recentHistory.filter(h => h.storeName === store.storeName);
        if (storeHistory.length >= 2) {
          const latest = storeHistory[0].price;
          const previous = storeHistory[storeHistory.length - 1].price;
          const drop = previous - latest;
          const dropPercent = previous > 0 ? ((drop / previous) * 100).toFixed(2) : 0;

          if (drop > 0 && parseFloat(dropPercent) >= parseFloat(threshold)) {
            storeDrops[store.storeName] = {
              currentPrice: latest,
              previousPrice: previous,
              drop,
              dropPercent: parseFloat(dropPercent)
            };
          }
        }
      });

      if (Object.keys(storeDrops).length > 0) {
        alerts.push({
          product: {
            id: product._id,
            name: product.name,
            image: product.image
          },
          priceDrops: storeDrops
        });
      }
    }

    res.json({
      success: true,
      count: alerts.length,
      alerts
    });
  } catch (error) {
    console.error('Get price alerts error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;














