# Backend System - Implementation Guide

## Quick Setup (5 minutes)

### Step 1: Install Dependencies
```bash
cd backend
npm install
```

### Step 2: Configure Environment
Create `backend/.env`:
```env
PORT=5000
NODE_ENV=development

# Optional: CRM Configuration
SALESFORCE_INSTANCE_URL=your_instance_url
SALESFORCE_CLIENT_ID=your_client_id
SALESFORCE_CLIENT_SECRET=your_secret
SALESFORCE_USERNAME=your_email
SALESFORCE_PASSWORD=your_password

HUBSPOT_API_KEY=your_api_key
```

### Step 3: Start Server
```bash
npm run dev
```

Server runs on `http://localhost:5000`

## Integration with Frontend

### Update Frontend API Calls

In `src/api/callohm.js`, add:

```javascript
const BACKEND_URL = process.env.REACT_APP_BACKEND_URL || 'http://localhost:5000/api';

// Lead scoring
export async function fetchLeadScore(leadId) {
  const response = await fetch(`${BACKEND_URL}/leads/${leadId}/score`);
  return response.json();
}

// Property recommendations
export async function getPropertyRecommendations(leadId) {
  const response = await fetch(`${BACKEND_URL}/leads/${leadId}/properties`);
  return response.json();
}

// Agent analytics
export async function getAgentMetrics(agentId) {
  const response = await fetch(`${BACKEND_URL}/agents/${agentId}/metrics`);
  return response.json();
}

// Dashboard metrics
export async function getDashboardMetrics() {
  const response = await fetch(`${BACKEND_URL}/analytics/dashboard`);
  return response.json();
}
```

### Create New Pages

Create `src/pages/PropertyRecommendations.jsx`:
```jsx
import { useState, useEffect } from 'react';
import { Card } from '../components/UI';
import { getPropertyRecommendations } from '../api/callohm';

export default function PropertyRecommendations() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const leadId = new URLSearchParams(window.location.search).get('lead_id');
    if (leadId) {
      getPropertyRecommendations(leadId)
        .then(res => setProperties(res.data))
        .finally(() => setLoading(false));
    }
  }, []);

  return (
    <div style={{ padding: 24 }}>
      <h1>Recommended Properties</h1>
      {loading ? <p>Loading...</p> : (
        <div style={{ display: 'grid', gap: 16 }}>
          {properties.map(prop => (
            <Card key={prop.id} title={prop.address.street}>
              <div style={{ padding: 16 }}>
                <p>Price: ${prop.listing_price.toLocaleString()}</p>
                <p>{prop.beds} bed, {prop.baths} bath</p>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
```

## Database Schema

### MongoDB (Recommended for quick setup)

```javascript
// Collections needed
db.createCollection('leads', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['phone', 'name', 'status'],
      properties: {
        // See Lead.js schema
      }
    }
  }
});

db.createCollection('properties');
db.createCollection('agents');
db.createCollection('calls');
db.createCollection('agent_metrics');
```

### PostgreSQL Alternative

```sql
CREATE TABLE leads (
  id VARCHAR(255) PRIMARY KEY,
  phone VARCHAR(20),
  email VARCHAR(255),
  name VARCHAR(255),
  status VARCHAR(50),
  score_total INTEGER,
  assigned_agent_id VARCHAR(255),
  created_at TIMESTAMP,
  updated_at TIMESTAMP
);

CREATE TABLE properties (
  id VARCHAR(255) PRIMARY KEY,
  address TEXT,
  listing_price DECIMAL(12,2),
  beds INTEGER,
  baths DECIMAL(3,1),
  mls_id VARCHAR(255),
  created_at TIMESTAMP
);

CREATE TABLE calls (
  id VARCHAR(255) PRIMARY KEY,
  agent_id VARCHAR(255),
  lead_id VARCHAR(255),
  status VARCHAR(50),
  duration INTEGER,
  started_at TIMESTAMP,
  transcript TEXT,
  sentiment VARCHAR(50),
  created_at TIMESTAMP
);

CREATE TABLE agent_metrics (
  id VARCHAR(255) PRIMARY KEY,
  agent_id VARCHAR(255),
  total_calls INTEGER,
  qualified_leads INTEGER,
  conversion_rate DECIMAL(5,2),
  customer_satisfaction INTEGER,
  calculated_at TIMESTAMP
);
```

## Key Features to Implement First

### Priority 1 (Essential)
- [x] Lead scoring algorithm
- [x] Lead CRUD operations
- [x] CRM Salesforce integration
- [ ] Database connection (MongoDB/PostgreSQL)

### Priority 2 (High Value)
- [ ] Property matching
- [ ] Agent metrics calculation
- [ ] Call analysis integration
- [ ] HubSpot integration

### Priority 3 (Polish)
- [ ] Advanced analytics
- [ ] Follow-up automation
- [ ] Multi-CRM support
- [ ] A/B testing framework

## Testing the Backend

### Health Check
```bash
curl http://localhost:5000/health
```

### Create a Lead
```bash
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
```

### Get Lead Score
```bash
curl http://localhost:5000/api/leads/lead_123/score
```

### Get Agent Metrics
```bash
curl http://localhost:5000/api/agents/agent_123/metrics
```

## Troubleshooting

### Port Already in Use
```bash
# Find process on port 5000
lsof -i :5000

# Kill it
kill -9 <PID>

# Or use different port
PORT=5001 npm run dev
```

### CRM Authentication Failed
- Check credentials in .env
- Verify API keys are active
- Ensure IP whitelist allows your server

### Database Connection Error
- Start MongoDB: `mongod` or check PostgreSQL service
- Verify DATABASE_URL in .env
- Check network connectivity

## Next Steps

1. Connect to real database (MongoDB/PostgreSQL)
2. Implement authentication (JWT tokens)
3. Setup logging (Winston, Morgan)
4. Add unit tests (Jest)
5. Deploy to production (Heroku, AWS, DigitalOcean)
6. Configure CI/CD pipeline
7. Setup monitoring and alerts

## Production Deployment

### Heroku
```bash
heroku create callohm-backend
git push heroku main
heroku config:set SALESFORCE_CLIENT_ID=xxx
```

### Docker
```bash
docker build -t callohm-backend .
docker run -p 5000:5000 callohm-backend
```

### AWS EC2
1. Create EC2 instance (Node.js AMI)
2. Install dependencies
3. Setup PM2 for process management
4. Configure nginx as reverse proxy
5. Setup SSL with Let's Encrypt

## Support & Documentation

- Express.js: https://expressjs.com
- MongoDB: https://www.mongodb.com
- Salesforce API: https://developer.salesforce.com
- HubSpot API: https://developers.hubspot.com
