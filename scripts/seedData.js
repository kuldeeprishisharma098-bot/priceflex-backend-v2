const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Product = require('../models/Product');

dotenv.config();

// Sample products data matching the new schema
const sampleProducts = [
  // iPhones
  {
    name: 'iPhone 15 Pro',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop&q=80',
    amazonPrice: 124999,
    flipkartPrice: 122999,
    reliancePrice: 123999,
    rating: 4.5,
    category: 'Electronics'
  },
  {
    name: 'iPhone 15',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop&q=80',
    amazonPrice: 79999,
    flipkartPrice: 77999,
    reliancePrice: 78999,
    rating: 4.6,
    category: 'Electronics'
  },
  {
    name: 'iPhone 14 Pro Max',
    image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500&h=500&fit=crop&q=80',
    amazonPrice: 119999,
    flipkartPrice: 117999,
    reliancePrice: 118999,
    rating: 4.7,
    category: 'Electronics'
  },
  // Samsung
  {
    name: 'Samsung Galaxy S24 Ultra',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop&q=80',
    amazonPrice: 139999,
    flipkartPrice: 137999,
    reliancePrice: 138999,
    rating: 4.7,
    category: 'Electronics'
  },
  {
    name: 'Samsung Galaxy S24',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop&q=80',
    amazonPrice: 79999,
    flipkartPrice: 77999,
    reliancePrice: 78999,
    rating: 4.6,
    category: 'Electronics'
  },
  {
    name: 'Samsung Galaxy A54',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop&q=80',
    amazonPrice: 39999,
    flipkartPrice: 37999,
    reliancePrice: 38999,
    rating: 4.4,
    category: 'Electronics'
  },
  // Laptops
  {
    name: 'MacBook Pro 14" M3',
    image: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=500&h=500&fit=crop&q=80',
    amazonPrice: 189999,
    flipkartPrice: 187999,
    reliancePrice: 188999,
    rating: 4.8,
    category: 'Electronics'
  },
  {
    name: 'Dell XPS 15 Laptop',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop&q=80',
    amazonPrice: 149999,
    flipkartPrice: 147999,
    reliancePrice: 148999,
    rating: 4.6,
    category: 'Electronics'
  },
  {
    name: 'HP Pavilion 15',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop&q=80',
    amazonPrice: 59999,
    flipkartPrice: 57999,
    reliancePrice: 58999,
    rating: 4.3,
    category: 'Electronics'
  },
  {
    name: 'Lenovo ThinkPad X1',
    image: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&h=500&fit=crop&q=80',
    amazonPrice: 119999,
    flipkartPrice: 117999,
    reliancePrice: 118999,
    rating: 4.5,
    category: 'Electronics'
  },
  // Headphones & Audio
  {
    name: 'Sony WH-1000XM5 Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop&q=80',
    amazonPrice: 28999,
    flipkartPrice: 27999,
    reliancePrice: 28499,
    rating: 4.6,
    category: 'Electronics'
  },
  {
    name: 'Apple AirPods Pro 2',
    image: 'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=500&h=500&fit=crop&q=80',
    amazonPrice: 24999,
    flipkartPrice: 23999,
    reliancePrice: 24499,
    rating: 4.7,
    category: 'Electronics'
  },
  {
    name: 'JBL Flip 6 Speaker',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500&h=500&fit=crop&q=80',
    amazonPrice: 12999,
    flipkartPrice: 11999,
    reliancePrice: 12499,
    rating: 4.4,
    category: 'Electronics'
  },
  {
    name: 'Bose QuietComfort 45',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&h=500&fit=crop&q=80',
    amazonPrice: 32999,
    flipkartPrice: 31999,
    reliancePrice: 32499,
    rating: 4.5,
    category: 'Electronics'
  },
  // Smartphones
  {
    name: 'OnePlus 12',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop&q=80',
    amazonPrice: 64999,
    flipkartPrice: 63999,
    reliancePrice: 64499,
    rating: 4.4,
    category: 'Electronics'
  },
  {
    name: 'Pixel 8 Pro',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop&q=80',
    amazonPrice: 84999,
    flipkartPrice: 82999,
    reliancePrice: 83999,
    rating: 4.6,
    category: 'Electronics'
  },
  {
    name: 'Motorola Edge 50 Pro',
    image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500&h=500&fit=crop&q=80',
    amazonPrice: 49999,
    flipkartPrice: 47999,
    reliancePrice: 48999,
    rating: 4.2,
    category: 'Electronics'
  },
  // Fashion - Shoes
  {
    name: 'Nike Air Max 270',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop&q=80',
    amazonPrice: 8999,
    flipkartPrice: 8799,
    reliancePrice: 8899,
    rating: 4.3,
    category: 'Fashion'
  },
  {
    name: 'Adidas Ultraboost 22',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop&q=80',
    amazonPrice: 12999,
    flipkartPrice: 12499,
    reliancePrice: 12799,
    rating: 4.5,
    category: 'Fashion'
  },
  {
    name: 'Puma RS-X',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop&q=80',
    amazonPrice: 6999,
    flipkartPrice: 6499,
    reliancePrice: 6799,
    rating: 4.1,
    category: 'Fashion'
  },
  {
    name: 'Skechers Go Walk',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop&q=80',
    amazonPrice: 5999,
    flipkartPrice: 5499,
    reliancePrice: 5799,
    rating: 4.2,
    category: 'Fashion'
  },
  // Fashion - Clothing
  {
    name: 'Nike Dri-FIT T-Shirt',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop&q=80',
    amazonPrice: 1299,
    flipkartPrice: 1199,
    reliancePrice: 1249,
    rating: 4.1,
    category: 'Fashion'
  },
  {
    name: 'Levi\'s 501 Jeans',
    image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&h=500&fit=crop&q=80',
    amazonPrice: 2999,
    flipkartPrice: 2799,
    reliancePrice: 2899,
    rating: 4.2,
    category: 'Fashion'
  },
  {
    name: 'Wrangler Casual Shirt',
    image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop&q=80',
    amazonPrice: 999,
    flipkartPrice: 899,
    reliancePrice: 949,
    rating: 4.0,
    category: 'Fashion'
  },
  // TVs
  {
    name: 'Samsung 55" QLED TV',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&h=500&fit=crop&q=80',
    amazonPrice: 89999,
    flipkartPrice: 87999,
    reliancePrice: 88999,
    rating: 4.5,
    category: 'Electronics'
  },
  {
    name: 'LG 55" OLED TV',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&h=500&fit=crop&q=80',
    amazonPrice: 129999,
    flipkartPrice: 127999,
    reliancePrice: 128999,
    rating: 4.7,
    category: 'Electronics'
  },
  {
    name: 'Sony 43" 4K TV',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=500&h=500&fit=crop&q=80',
    amazonPrice: 54999,
    flipkartPrice: 52999,
    reliancePrice: 53999,
    rating: 4.3,
    category: 'Electronics'
  },
  // Home Appliances
  {
    name: 'LG Refrigerator 260L',
    image: 'https://images.unsplash.com/photo-1571175443880-49e1d25bb2ae?w=500&h=500&fit=crop&q=80',
    amazonPrice: 24999,
    flipkartPrice: 23999,
    reliancePrice: 24499,
    rating: 4.3,
    category: 'Home'
  },
  {
    name: 'Whirlpool Washing Machine 6.5kg',
    image: 'https://images.unsplash.com/photo-1594620302200-25f5ad11d61b?w=500&h=500&fit=crop&q=80',
    amazonPrice: 24999,
    flipkartPrice: 23999,
    reliancePrice: 24499,
    rating: 4.4,
    category: 'Home'
  },
  {
    name: 'Videocon AC 1.5 Ton',
    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=500&h=500&fit=crop&q=80',
    amazonPrice: 29999,
    flipkartPrice: 28999,
    reliancePrice: 29499,
    rating: 4.2,
    category: 'Home'
  },
  {
    name: 'Bajaj Microwave Oven 20L',
    image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=500&h=500&fit=crop&q=80',
    amazonPrice: 7999,
    flipkartPrice: 7499,
    reliancePrice: 7799,
    rating: 4.0,
    category: 'Home'
  },
  // Cameras
  {
    name: 'Canon EOS R6 Camera',
    image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=500&h=500&fit=crop&q=80',
    amazonPrice: 189999,
    flipkartPrice: 184999,
    reliancePrice: 187999,
    rating: 4.8,
    category: 'Electronics'
  },
  {
    name: 'Nikon Z6 II',
    image: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=500&h=500&fit=crop&q=80',
    amazonPrice: 179999,
    flipkartPrice: 177999,
    reliancePrice: 178999,
    rating: 4.7,
    category: 'Electronics'
  },
  {
    name: 'GoPro Hero 11',
    image: 'https://images.unsplash.com/photo-1606933248051-5ce98adc7ce0?w=500&h=500&fit=crop&q=80',
    amazonPrice: 39999,
    flipkartPrice: 37999,
    reliancePrice: 38999,
    rating: 4.5,
    category: 'Electronics'
  },
  // Printers
  {
    name: 'HP LaserJet Printer',
    image: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=500&h=500&fit=crop&q=80',
    amazonPrice: 14999,
    flipkartPrice: 14499,
    reliancePrice: 14799,
    rating: 4.0,
    category: 'Electronics'
  },
  {
    name: 'Canon Inkjet Printer',
    image: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=500&h=500&fit=crop&q=80',
    amazonPrice: 9999,
    flipkartPrice: 9499,
    reliancePrice: 9799,
    rating: 3.9,
    category: 'Electronics'
  },
  // Gaming
  {
    name: 'PlayStation 5',
    image: 'https://images.unsplash.com/photo-1586985289688-cacf16ca0853?w=500&h=500&fit=crop&q=80',
    amazonPrice: 49999,
    flipkartPrice: 48999,
    reliancePrice: 49499,
    rating: 4.6,
    category: 'Electronics'
  },
  {
    name: 'Xbox Series X',
    image: 'https://images.unsplash.com/photo-1586985289688-cacf16ca0853?w=500&h=500&fit=crop&q=80',
    amazonPrice: 49999,
    flipkartPrice: 48999,
    reliancePrice: 49499,
    rating: 4.5,
    category: 'Electronics'
  }
];

const seedDatabase = async () => {
  try {
    // Connect to MongoDB
    const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/priceflex';
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing products
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing products');

    // Insert products
    const products = await Product.insertMany(sampleProducts);
    console.log(`✅ Inserted ${products.length} products`);
    console.log('🎉 Database seeded successfully!');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    console.error('\n💡 Note: If MongoDB is not available, the API will use JSON fallback data.');
    process.exit(1);
  }
};

seedDatabase();
