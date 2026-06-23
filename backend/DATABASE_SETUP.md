# PostgreSQL Integration Guide

## Step 1: Install PostgreSQL Driver

```bash
cd backend
npm install pg dotenv
npm install --save-dev @types/pg
```

## Step 2: Configure Environment Variables

Add to `backend/.env`:
```env
PORT=5000
NODE_ENV=development

# PostgreSQL
DATABASE_URL=postgresql://username:password@localhost:5432/callohm_db
# Or individual components:
DB_HOST=localhost
DB_PORT=5432
DB_NAME=callohm_db
DB_USER=postgres
DB_PASSWORD=your_password

# Salesforce
SALESFORCE_INSTANCE_URL=https://your-instance.salesforce.com
SALESFORCE_CLIENT_ID=your_client_id
SALESFORCE_CLIENT_SECRET=your_client_secret
SALESFORCE_USERNAME=your_email@example.com
SALESFORCE_PASSWORD=your_password

# HubSpot
HUBSPOT_API_KEY=your_hubspot_api_key
```

## Step 3: Create Database Connection Module

Create `backend/src/config/database.js`:

```javascript
const { Pool } = require('pg');
require('dotenv').config();

// Create connection pool
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'callohm_db',
});

// Handle connection errors
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

pool.on('connect', () => {
  console.log('PostgreSQL connection established');
});

// Test connection on startup
const testConnection = async () => {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('✓ Database connected:', result.rows[0]);
    return true;
  } catch (err) {
    console.error('✗ Database connection failed:', err.message);
    return false;
  }
};

module.exports = {
  pool,
  testConnection,
  query: (text, params) => pool.query(text, params),
};
```

## Step 4: Create Database Schema

Run this SQL to create tables:

```sql
-- Create leads table
CREATE TABLE leads (
  id VARCHAR(255) PRIMARY KEY,
  phone VARCHAR(20) UNIQUE,
  email VARCHAR(255) UNIQUE,
  name VARCHAR(255) NOT NULL,
  source JSONB, -- {channel, campaign}
  preferences JSONB, -- {budget_min, budget_max, property_types, timeline}
  status VARCHAR(50) DEFAULT 'new', -- new, contacted, qualified, unqualified, etc
  assigned_agent_id VARCHAR(255),
  score_total INTEGER DEFAULT 0,
  score_budget_match INTEGER DEFAULT 0,
  score_timeline INTEGER DEFAULT 0,
  score_engagement INTEGER DEFAULT 0,
  score_call_quality INTEGER DEFAULT 0,
  score_followup INTEGER DEFAULT 0,
  score_last_calculated TIMESTAMP,
  crm_data JSONB, -- {provider, crm_id, synced_at}
  interactions JSONB[], -- array of {type, timestamp, duration, sentiment}
  interested_properties VARCHAR(255)[],
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create properties table
CREATE TABLE properties (
  id VARCHAR(255) PRIMARY KEY,
  address JSONB NOT NULL, -- {street, city, state, zip, coordinates}
  property_type VARCHAR(50), -- single_family, condo, townhouse, etc
  beds INTEGER,
  baths DECIMAL(3,1),
  listing_price DECIMAL(12,2),
  price_history JSONB[], -- array of {date, price}
  market_stats JSONB, -- {days_on_market, price_trend, inventory_level}
  features JSONB, -- {garage, pool, patio, etc}
  mls_id VARCHAR(255) UNIQUE,
  listing_agent JSONB, -- {name, phone, email}
  photos TEXT[], -- URLs
  virtual_tour_url TEXT,
  data_sources VARCHAR(50)[], -- {zillow, mls, realtor_com}
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create agents table
CREATE TABLE agents (
  id VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  phone VARCHAR(20),
  specialization VARCHAR(50), -- luxury, first_time_buyer, investor
  conversation_config JSONB, -- {prompt, first_message, tts_voice}
  status VARCHAR(50) DEFAULT 'active',
  active_tests JSONB[], -- array of {test_id, variant}
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create calls table
CREATE TABLE calls (
  id VARCHAR(255) PRIMARY KEY,
  agent_id VARCHAR(255) NOT NULL,
  lead_id VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'completed', -- completed, abandoned, error
  duration INTEGER, -- seconds
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  transcript JSONB[], -- array of {role, text, confidence, timestamp}
  analysis JSONB, -- {intent, sentiment, keywords, objections, engagement_level, quality_score}
  outcomes JSONB, -- {scheduled_followup, property_sent, crm_activity_created}
  audio_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (agent_id) REFERENCES agents(id),
  FOREIGN KEY (lead_id) REFERENCES leads(id)
);

-- Create agent_metrics table
CREATE TABLE agent_metrics (
  id VARCHAR(255) PRIMARY KEY,
  agent_id VARCHAR(255) NOT NULL,
  total_calls INTEGER DEFAULT 0,
  completed_calls INTEGER DEFAULT 0,
  qualified_leads INTEGER DEFAULT 0,
  conversion_rate DECIMAL(5,2) DEFAULT 0,
  customer_satisfaction DECIMAL(3,2) DEFAULT 0,
  avg_talk_time INTEGER DEFAULT 0,
  engagement_score DECIMAL(5,2) DEFAULT 0,
  top_performing_hours VARCHAR(50)[], -- array of hours 0-23
  improvement_areas VARCHAR(255)[], -- array of suggestions
  calculated_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (agent_id) REFERENCES agents(id)
);

-- Create indexes for performance
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_score ON leads(score_total DESC);
CREATE INDEX idx_leads_phone ON leads(phone);
CREATE INDEX idx_leads_assigned_agent ON leads(assigned_agent_id);
CREATE INDEX idx_properties_price ON properties(listing_price);
CREATE INDEX idx_properties_type ON properties(property_type);
CREATE INDEX idx_calls_agent ON calls(agent_id);
CREATE INDEX idx_calls_lead ON calls(lead_id);
CREATE INDEX idx_calls_created ON calls(created_at DESC);
CREATE INDEX idx_agent_metrics_agent ON agent_metrics(agent_id);

-- Create lead-property relationship table
CREATE TABLE lead_property_interactions (
  id SERIAL PRIMARY KEY,
  lead_id VARCHAR(255) NOT NULL,
  property_id VARCHAR(255) NOT NULL,
  interaction_type VARCHAR(50), -- viewed, interested, requested_info, scheduled_tour
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (lead_id) REFERENCES leads(id),
  FOREIGN KEY (property_id) REFERENCES properties(id)
);
```

## Step 5: Update Service Classes to Use Database

Update `backend/src/services/LeadScoringService.js`:

```javascript
const db = require('../config/database');

class LeadScoringService {
  async calculateLeadScore(leadId, callAnalysis = null) {
    // Get lead from database
    const { rows } = await db.query(
      'SELECT * FROM leads WHERE id = $1',
      [leadId]
    );
    
    if (rows.length === 0) throw new Error('Lead not found');
    
    const lead = rows[0];
    const preferences = lead.preferences;
    
    // Calculate components
    const budgetScore = this.scoreBudgetMatch(
      callAnalysis?.budget || preferences?.budget_min,
      callAnalysis?.budget || preferences?.budget_max
    );
    const timelineScore = this.scoreTimeline(preferences?.timeline);
    const engagementScore = this.scoreEngagement(lead.interactions);
    const callQualityScore = callAnalysis 
      ? this.scoreCallQuality(callAnalysis)
      : lead.score_call_quality || 50;
    const followupScore = this.scoreFollowupStatus(lead.updated_at);
    
    // Calculate weighted total
    const totalScore = Math.round(
      (budgetScore * 0.25) +
      (timelineScore * 0.20) +
      (engagementScore * 0.20) +
      (callQualityScore * 0.20) +
      (followupScore * 0.15)
    );
    
    // Update database
    await db.query(
      `UPDATE leads SET 
        score_total = $1,
        score_budget_match = $2,
        score_timeline = $3,
        score_engagement = $4,
        score_call_quality = $5,
        score_followup = $6,
        score_last_calculated = NOW(),
        updated_at = NOW()
      WHERE id = $7`,
      [totalScore, budgetScore, timelineScore, engagementScore, callQualityScore, followupScore, leadId]
    );
    
    return { totalScore, components: { budgetScore, timelineScore, engagementScore, callQualityScore, followupScore } };
  }
  
  // ... rest of methods remain the same
}

module.exports = new LeadScoringService();
```

Update `backend/src/routes/leadRoutes.js`:

```javascript
const express = require('express');
const db = require('../config/database');
const LeadScoringService = require('../services/LeadScoringService');
const PropertyService = require('../services/PropertyService');

const router = express.Router();

// GET all leads with filters
router.get('/', async (req, res) => {
  try {
    const { status, score_min, assigned_to } = req.query;
    
    let query = 'SELECT * FROM leads WHERE 1=1';
    const params = [];
    let paramCount = 1;
    
    if (status) {
      query += ` AND status = $${paramCount}`;
      params.push(status);
      paramCount++;
    }
    if (score_min) {
      query += ` AND score_total >= $${paramCount}`;
      params.push(parseInt(score_min));
      paramCount++;
    }
    if (assigned_to) {
      query += ` AND assigned_agent_id = $${paramCount}`;
      params.push(assigned_to);
      paramCount++;
    }
    
    query += ' ORDER BY score_total DESC LIMIT 100';
    
    const { rows } = await db.query(query, params);
    res.json({ data: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create lead
router.post('/', async (req, res) => {
  try {
    const { name, phone, email, preferences } = req.body;
    const id = `lead_${Date.now()}`;
    
    const { rows } = await db.query(
      `INSERT INTO leads (id, name, phone, email, preferences, status, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'new', NOW(), NOW())
       RETURNING *`,
      [id, name, phone, email, JSON.stringify(preferences)]
    );
    
    res.json({ data: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET lead by ID
router.get('/:leadId', async (req, res) => {
  try {
    const { rows } = await db.query(
      'SELECT * FROM leads WHERE id = $1',
      [req.params.leadId]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    
    res.json({ data: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH update lead
router.patch('/:leadId', async (req, res) => {
  try {
    const { name, email, preferences, status } = req.body;
    
    const { rows } = await db.query(
      `UPDATE leads SET 
        name = COALESCE($1, name),
        email = COALESCE($2, email),
        preferences = COALESCE($3, preferences),
        status = COALESCE($4, status),
        updated_at = NOW()
       WHERE id = $5
       RETURNING *`,
      [name, email, preferences ? JSON.stringify(preferences) : null, status, req.params.leadId]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    
    res.json({ data: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST recalculate score
router.post('/:leadId/score', async (req, res) => {
  try {
    const score = await LeadScoringService.calculateLeadScore(req.params.leadId, req.body);
    res.json({ data: score });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ... other routes ...

module.exports = router;
```

## Step 6: Update Server to Test Database Connection

Update `backend/src/server.js`:

```javascript
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/database');

const leadRoutes = require('./routes/leadRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Health check
app.get('/health', async (req, res) => {
  try {
    await db.testConnection();
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    res.status(500).json({ status: 'error', database: 'disconnected' });
  }
});

// Routes
app.use('/api/leads', leadRoutes);
app.use('/api/analytics', analyticsRoutes);

// Error handling
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

// Start server
app.listen(PORT, async () => {
  console.log(`Server running on port ${PORT}`);
  const connected = await db.testConnection();
  if (!connected) {
    console.warn('⚠ Database not connected - some features may not work');
  }
});
```

## Step 7: Install PostgreSQL Locally

### Windows (using PostgreSQL installer):
1. Download from https://www.postgresql.org/download/windows/
2. Run installer
3. Set password for `postgres` user
4. Use port 5432 (default)

### Or use Docker:
```bash
docker run --name postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=callohm_db -p 5432:5432 -d postgres
```

## Step 8: Create Database and User

Using psql:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE callohm_db;

# Create user (optional)
CREATE USER callohm_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE callohm_db TO callohm_user;

# Exit
\q
```

## Step 9: Initialize Schema

```bash
# Navigate to backend directory
cd backend

# Create a script to run SQL
# Save the schema SQL above to backend/schema.sql

# Then run:
psql -U postgres -d callohm_db -f schema.sql
```

Or run in Node:
```javascript
// backend/init-db.js
const db = require('./src/config/database');

const schema = `
  -- Paste entire schema here
`;

db.query(schema)
  .then(() => {
    console.log('✓ Database initialized');
    process.exit(0);
  })
  .catch(err => {
    console.error('✗ Database initialization failed:', err);
    process.exit(1);
  });
```

Then run: `node backend/init-db.js`

## Step 10: Test Connection

```bash
cd backend
npm run dev
```

Visit `http://localhost:5000/health`

Expected response:
```json
{
  "status": "ok",
  "database": "connected"
}
```

## Quick Test Queries

```bash
# Create a lead
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "555-0123",
    "email": "john@example.com",
    "preferences": {
      "budget_min": 300000,
      "budget_max": 500000,
      "property_types": ["single_family"],
      "timeline": "3_months"
    }
  }'

# Get all leads
curl http://localhost:5000/api/leads

# Get lead by ID
curl http://localhost:5000/api/leads/lead_1717334400000

# Update lead score
curl -X POST http://localhost:5000/api/leads/lead_1717334400000/score
```

## Troubleshooting

### Connection refused
- Check PostgreSQL is running: `psql -U postgres -c "SELECT version();"`
- Verify credentials in .env file
- Ensure port 5432 is not blocked by firewall

### "database does not exist"
- Run: `createdb -U postgres callohm_db`
- Or execute: `CREATE DATABASE callohm_db;`

### Table doesn't exist
- Verify schema.sql was run: `psql -U postgres -d callohm_db -c "\dt"`
- Re-run init-db.js if needed

### Connection pool errors
- Increase pool size in database.js: `max: 20`
- Check for unclosed connections in code

## Production Deployment

For production, use:
- Managed PostgreSQL (AWS RDS, Heroku, DigitalOcean)
- Connection pooling (PgBouncer)
- SSL/TLS encryption
- Automated backups
- Read replicas for analytics queries

Example Heroku Postgres connection:
```env
DATABASE_URL=postgresql://user:password@host:port/dbname?sslmode=require
```
