#!/usr/bin/env node
/**
 * Database Initialization Script
 * Run with: node init-db.js
 * This will create all tables and indexes needed for the backend
 */

require('dotenv').config();
const { pool } = require('./src/config/database');

const schema = `
-- Create leads table
CREATE TABLE IF NOT EXISTS leads (
  id VARCHAR(255) PRIMARY KEY,
  phone VARCHAR(20) UNIQUE,
  email VARCHAR(255) UNIQUE,
  name VARCHAR(255) NOT NULL,
  source JSONB,
  preferences JSONB,
  status VARCHAR(50) DEFAULT 'new',
  assigned_agent_id VARCHAR(255),
  score_total INTEGER DEFAULT 0,
  score_budget_match INTEGER DEFAULT 0,
  score_timeline INTEGER DEFAULT 0,
  score_engagement INTEGER DEFAULT 0,
  score_call_quality INTEGER DEFAULT 0,
  score_followup INTEGER DEFAULT 0,
  score_last_calculated TIMESTAMP,
  crm_data JSONB,
  interactions JSONB[],
  interested_properties VARCHAR(255)[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create properties table
CREATE TABLE IF NOT EXISTS properties (
  id VARCHAR(255) PRIMARY KEY,
  address JSONB NOT NULL,
  property_type VARCHAR(50),
  beds INTEGER,
  baths DECIMAL(3,1),
  listing_price DECIMAL(12,2),
  price_history JSONB[],
  market_stats JSONB,
  features JSONB,
  mls_id VARCHAR(255) UNIQUE,
  listing_agent JSONB,
  photos TEXT[],
  virtual_tour_url TEXT,
  data_sources VARCHAR(50)[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create agents table
CREATE TABLE IF NOT EXISTS agents (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  specialization VARCHAR(50),
  conversation_config JSONB,
  status VARCHAR(50) DEFAULT 'active',
  active_tests JSONB[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create calls table
CREATE TABLE IF NOT EXISTS calls (
  id VARCHAR(255) PRIMARY KEY,
  agent_id VARCHAR(255) NOT NULL,
  lead_id VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'completed',
  duration INTEGER,
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  transcript JSONB[],
  analysis JSONB,
  outcomes JSONB,
  audio_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE
);

-- Create agent_metrics table
CREATE TABLE IF NOT EXISTS agent_metrics (
  id VARCHAR(255) PRIMARY KEY,
  agent_id VARCHAR(255) NOT NULL,
  total_calls INTEGER DEFAULT 0,
  completed_calls INTEGER DEFAULT 0,
  qualified_leads INTEGER DEFAULT 0,
  conversion_rate DECIMAL(5,2) DEFAULT 0,
  customer_satisfaction DECIMAL(3,2) DEFAULT 0,
  avg_talk_time INTEGER DEFAULT 0,
  engagement_score DECIMAL(5,2) DEFAULT 0,
  top_performing_hours VARCHAR(50)[],
  improvement_areas VARCHAR(255)[],
  calculated_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE CASCADE
);

-- Create lead_property_interactions table
CREATE TABLE IF NOT EXISTS lead_property_interactions (
  id SERIAL PRIMARY KEY,
  lead_id VARCHAR(255) NOT NULL,
  property_id VARCHAR(255) NOT NULL,
  interaction_type VARCHAR(50),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lead_id) REFERENCES leads(id) ON DELETE CASCADE,
  FOREIGN KEY (property_id) REFERENCES properties(id) ON DELETE CASCADE
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_score ON leads(score_total DESC);
CREATE INDEX IF NOT EXISTS idx_leads_phone ON leads(phone);
CREATE INDEX IF NOT EXISTS idx_leads_assigned_agent ON leads(assigned_agent_id);
CREATE INDEX IF NOT EXISTS idx_properties_price ON properties(listing_price);
CREATE INDEX IF NOT EXISTS idx_properties_type ON properties(property_type);
CREATE INDEX IF NOT EXISTS idx_calls_agent ON calls(agent_id);
CREATE INDEX IF NOT EXISTS idx_calls_lead ON calls(lead_id);
CREATE INDEX IF NOT EXISTS idx_calls_created ON calls(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_agent_metrics_agent ON agent_metrics(agent_id);
`;

const initializeDatabase = async () => {
  const client = await pool.connect();
  try {
    console.log('🔄 Initializing database...');
    await client.query(schema);
    console.log('✓ Database schema created successfully');
    
    // Verify tables exist
    const { rows } = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('✓ Tables created:');
    rows.forEach(row => {
      console.log(`  - ${row.table_name}`);
    });
    
    process.exit(0);
  } catch (err) {
    console.error('✗ Database initialization failed:', err.message);
    process.exit(1);
  } finally {
    client.release();
  }
};

initializeDatabase();
