const axios = require('axios');
const cheerio = require('cheerio');

/**
 * Generic web scraping function
 * @param {string} url - URL to scrape
 * @param {object} options - Scraping options (headers, timeout, etc.)
 * @returns {Promise<object>} - Scraped data
 */
const scrapeUrl = async (url, options = {}) => {
  try {
    const defaultOptions = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
        'Accept-Encoding': 'gzip, deflate',
        'Connection': 'keep-alive',
      },
      timeout: 10000, // 10 seconds
      ...options
    };

    const response = await axios.get(url, defaultOptions);
    const $ = cheerio.load(response.data);

    return {
      success: true,
      html: response.data,
      $: $,
      url: url
    };
  } catch (error) {
    console.error(`Error scraping ${url}:`, error.message);
    return {
      success: false,
      error: error.message,
      url: url
    };
  }
};

/**
 * Extract price from text (removes currency symbols and commas)
 * @param {string} text - Text containing price
 * @returns {number|null} - Extracted price or null
 */
const extractPrice = (text) => {
  if (!text) return null;
  
  // Remove currency symbols, commas, and whitespace
  const cleaned = text.toString()
    .replace(/[₹$€£,]/g, '')
    .replace(/\s+/g, '')
    .trim();
  
  // Extract numbers
  const match = cleaned.match(/(\d+\.?\d*)/);
  return match ? parseFloat(match[1]) : null;
};

/**
 * Scrape product price from Amazon (example - structure may vary)
 * @param {string} productUrl - Amazon product URL
 * @returns {Promise<object>} - Product data with price
 */
const scrapeAmazonPrice = async (productUrl) => {
  try {
    const result = await scrapeUrl(productUrl);
    
    if (!result.success) {
      return {
        success: false,
        error: result.error
      };
    }

    const $ = result.$;
    
    // Amazon price selectors (these may need to be updated based on actual structure)
    const priceSelectors = [
      '#priceblock_ourprice',
      '#priceblock_dealprice',
      '.a-price-whole',
      '.a-offscreen',
      '[data-a-color="price"] .a-offscreen'
    ];

    let price = null;
    let priceText = '';

    for (const selector of priceSelectors) {
      const element = $(selector).first();
      if (element.length) {
        priceText = element.text().trim() || element.attr('content') || '';
        price = extractPrice(priceText);
        if (price) break;
      }
    }

    // Extract product name
    const nameSelectors = [
      '#productTitle',
      'h1.a-size-large',
      'h1 span'
    ];

    let productName = '';
    for (const selector of nameSelectors) {
      const element = $(selector).first();
      if (element.length) {
        productName = element.text().trim();
        if (productName) break;
      }
    }

    return {
      success: true,
      price: price,
      priceText: priceText,
      name: productName,
      url: productUrl
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Scrape product price from Flipkart (example - structure may vary)
 * @param {string} productUrl - Flipkart product URL
 * @returns {Promise<object>} - Product data with price
 */
const scrapeFlipkartPrice = async (productUrl) => {
  try {
    const result = await scrapeUrl(productUrl);
    
    if (!result.success) {
      return {
        success: false,
        error: result.error
      };
    }

    const $ = result.$;
    
    // Flipkart price selectors
    const priceSelectors = [
      '._30jeq3._16Jk6d',
      '._30jeq3',
      '[class*="price"]',
      '.dyC4hf ._30jeq3'
    ];

    let price = null;
    let priceText = '';

    for (const selector of priceSelectors) {
      const element = $(selector).first();
      if (element.length) {
        priceText = element.text().trim();
        price = extractPrice(priceText);
        if (price) break;
      }
    }

    // Extract product name
    const nameSelectors = [
      '.B_NuCI',
      'h1 span',
      'h1'
    ];

    let productName = '';
    for (const selector of nameSelectors) {
      const element = $(selector).first();
      if (element.length) {
        productName = element.text().trim();
        if (productName) break;
      }
    }

    return {
      success: true,
      price: price,
      priceText: priceText,
      name: productName,
      url: productUrl
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Scrape product price from Meesho (example - structure may vary)
 * @param {string} productUrl - Meesho product URL
 * @returns {Promise<object>} - Product data with price
 */
const scrapeMeeshoPrice = async (productUrl) => {
  try {
    const result = await scrapeUrl(productUrl);
    
    if (!result.success) {
      return {
        success: false,
        error: result.error
      };
    }

    const $ = result.$;
    
    // Meesho price selectors
    const priceSelectors = [
      '.Price__StyledPrice-sc-1a9s516-0',
      '[class*="price"]',
      '.price'
    ];

    let price = null;
    let priceText = '';

    for (const selector of priceSelectors) {
      const element = $(selector).first();
      if (element.length) {
        priceText = element.text().trim();
        price = extractPrice(priceText);
        if (price) break;
      }
    }

    // Extract product name
    const nameSelectors = [
      'h1',
      '.product-title',
      '[class*="title"]'
    ];

    let productName = '';
    for (const selector of nameSelectors) {
      const element = $(selector).first();
      if (element.length) {
        productName = element.text().trim();
        if (productName) break;
      }
    }

    return {
      success: true,
      price: price,
      priceText: priceText,
      name: productName,
      url: productUrl
    };
  } catch (error) {
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Compare prices from multiple platforms
 * @param {object} urls - Object with platform URLs { amazon, flipkart, meesho }
 * @returns {Promise<object>} - Comparison results
 */
const comparePlatformPrices = async (urls) => {
  const results = {
    amazon: null,
    flipkart: null,
    meesho: null,
    cheapest: null
  };

  // Scrape all platforms in parallel
  const promises = [];
  
  if (urls.amazon) {
    promises.push(
      scrapeAmazonPrice(urls.amazon).then(result => {
        results.amazon = result;
      })
    );
  }
  
  if (urls.flipkart) {
    promises.push(
      scrapeFlipkartPrice(urls.flipkart).then(result => {
        results.flipkart = result;
      })
    );
  }
  
  if (urls.meesho) {
    promises.push(
      scrapeMeeshoPrice(urls.meesho).then(result => {
        results.meesho = result;
      })
    );
  }

  await Promise.all(promises);

  // Find cheapest price
  const prices = [];
  if (results.amazon?.success && results.amazon.price) {
    prices.push({ platform: 'Amazon', price: results.amazon.price });
  }
  if (results.flipkart?.success && results.flipkart.price) {
    prices.push({ platform: 'Flipkart', price: results.flipkart.price });
  }
  if (results.meesho?.success && results.meesho.price) {
    prices.push({ platform: 'Meesho', price: results.meesho.price });
  }

  if (prices.length > 0) {
    results.cheapest = prices.reduce((min, current) => 
      current.price < min.price ? current : min
    );
  }

  return results;
};

module.exports = {
  scrapeUrl,
  extractPrice,
  scrapeAmazonPrice,
  scrapeFlipkartPrice,
  scrapeMeeshoPrice,
  comparePlatformPrices
};


