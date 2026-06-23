/**
 * Property Model - Real estate property listings with enriched market data
 */

const PropertySchema = {
  id: String,
  
  // Core property info
  address: {
    street: String,
    city: String,
    state: String,
    zip: String,
    latitude: Number,
    longitude: Number,
    neighborhood: String
  },

  // Property details
  property_type: String, // 'single_family', 'condo', 'commercial', 'land'
  year_built: Number,
  sqft: Number,
  lot_size: Number,
  beds: Number,
  baths: Number,
  half_baths: Number,

  // Pricing
  listing_price: Number,
  price_per_sqft: Number,
  price_history: [
    {
      price: Number,
      date: Date,
      source: String
    }
  ],

  // Market data
  market_stats: {
    days_on_market: Number,
    listing_date: Date,
    sold_date: Date,
    price_change: Number,
    list_to_sold_ratio: Number,
    neighborhood_median_price: Number,
    price_trend: String // 'increasing', 'stable', 'decreasing'
  },

  // Property condition & features
  features: [String], // 'pool', 'garage', 'basement', 'updated_kitchen'
  condition: String, // 'excellent', 'good', 'fair', 'needs_repair'
  hoa_fee: Number,

  // Listing info
  mls_id: String,
  list_agent_id: String,
  list_agent_name: String,
  list_agent_phone: String,
  listing_status: String, // 'active', 'sold', 'pending', 'expired'
  
  // Media
  photos: [String], // URLs
  virtual_tour: String, // URL
  description: String,

  // API sources
  data_sources: {
    mls: String,
    zillow: String,
    realtor_com: String
  },

  // Metadata
  created_at: Date,
  updated_at: Date,
  last_updated_from_mls: Date
};

module.exports = PropertySchema;
