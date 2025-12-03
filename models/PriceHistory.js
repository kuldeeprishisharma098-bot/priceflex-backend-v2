const mongoose = require('mongoose');

const priceHistorySchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  storeName: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  originalPrice: {
    type: Number
  },
  discount: {
    type: Number,
    default: 0
  },
  availability: {
    type: String,
    enum: ['In Stock', 'Out of Stock', 'Limited Stock'],
    default: 'In Stock'
  },
  recordedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for efficient queries
priceHistorySchema.index({ product: 1, storeName: 1, recordedAt: -1 });

module.exports = mongoose.model('PriceHistory', priceHistorySchema);














