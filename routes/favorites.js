const express = require('express');
const Favorite = require('../models/Favorite');
const Product = require('../models/Product');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(protect);

// @route   GET /api/favorites
// @desc    Get user's favorite products
// @access  Private
router.get('/', async (req, res) => {
  try {
    const favorites = await Favorite.find({ user: req.user._id })
      .populate('product')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: favorites.length,
      favorites: favorites.map(fav => ({
        id: fav._id,
        product: fav.product,
        createdAt: fav.createdAt
      }))
    });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   POST /api/favorites
// @desc    Add product to favorites
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: 'Product ID is required'
      });
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      user: req.user._id,
      product: productId
    });

    if (existingFavorite) {
      return res.status(400).json({
        success: false,
        message: 'Product already in favorites'
      });
    }

    // Create favorite
    const favorite = await Favorite.create({
      user: req.user._id,
      product: productId
    });

    await favorite.populate('product');

    res.status(201).json({
      success: true,
      message: 'Product added to favorites',
      favorite: {
        id: favorite._id,
        product: favorite.product,
        createdAt: favorite.createdAt
      }
    });
  } catch (error) {
    console.error('Add favorite error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Product already in favorites'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/favorites/:id
// @desc    Remove product from favorites
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const favorite = await Favorite.findOne({
      _id: req.params.id,
      user: req.user._id
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Favorite not found'
      });
    }

    await Favorite.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Product removed from favorites'
    });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   DELETE /api/favorites/product/:productId
// @desc    Remove product from favorites by product ID
// @access  Private
router.delete('/product/:productId', async (req, res) => {
  try {
    const favorite = await Favorite.findOneAndDelete({
      user: req.user._id,
      product: req.params.productId
    });

    if (!favorite) {
      return res.status(404).json({
        success: false,
        message: 'Product not in favorites'
      });
    }

    res.json({
      success: true,
      message: 'Product removed from favorites'
    });
  } catch (error) {
    console.error('Remove favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @route   GET /api/favorites/check/:productId
// @desc    Check if product is in favorites
// @access  Private
router.get('/check/:productId', async (req, res) => {
  try {
    const favorite = await Favorite.findOne({
      user: req.user._id,
      product: req.params.productId
    });

    res.json({
      success: true,
      isFavorite: !!favorite,
      favoriteId: favorite ? favorite._id : null
    });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;














