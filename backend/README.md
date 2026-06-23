# Callohm Real Estate Voice Bot - Backend

Comprehensive backend system for managing leads, properties, agent performance, and CRM integration.

## Features

### 1. Lead Scoring Engine
- **Multi-factor scoring**: Budget, timeline, engagement, call quality, follow-up status
- **Lead tiers**: Hot (80+), Warm (60-79), Cold (40-59), Dead (<40)
- **Recommended actions**: Automatic follow-up recommendations based on score
- **Real-time updates**: Score recalculation on call completion

### 2. Property Integration
- **Listing matching**: Find properties matching lead preferences
- **Market data**: Neighborhood insights, price trends, inventory analysis
- **Enrichment**: Property data from MLS, Zillow, and external sources
- **Recommendations**: Personalized property suggestions for leads

### 3. CRM Integrations
- **Salesforce**: Full two-way sync, lead creation/updates, activity tracking
- **HubSpot**: Contact sync, lifecycle management, activity logging
- **Follow Up Boss**: Ready for integration (framework in place)
- **Bulk sync**: Sync all leads across multiple CRMs simultaneously

### 4. Agent Analytics
- **Performance metrics**: Call volume, conversion rates, customer satisfaction
- **Quality scoring**: Talk time optimization, engagement levels, objection handling
- **Peak hours analysis**: Identify when agents perform best
- **Improvement recommendations**: AI-driven coaching suggestions

### 5. Call Analysis
- **Transcript analysis**: Extract intent, keywords, preferences
- **Sentiment tracking**: Gauge buyer interest and objections
- **Engagement scoring**: Measure call quality and effectiveness
- **Follow-up automation**: Auto-generate next steps based on call analysis

## Architecture

```
backend/
├── src/
│   ├── models/           # Data schemas (Lead, Property, Agent, Call)
│   ├── services/         # Business logic (LeadScoring, Property matching)
│   ├── integrations/     # CRM connectors (Salesforce, HubSpot)
│   ├── analytics/        # Metrics and reporting (AgentAnalytics)
│   ├── routes/           # API endpoints
│   └── server.js         # Express app setup
├── config/               # Configuration files
├── tests/                # Unit and integration tests
└── package.json          # Dependencies
```

## Installation

```bash
cd backend
npm install
```

## Environment Variables

Create `.env`:
```
PORT=5000
NODE_ENV=development

# Salesforce
SALESFORCE_INSTANCE_URL=https://your-instance.salesforce.com
SALESFORCE_CLIENT_ID=your_client_id
SALESFORCE_CLIENT_SECRET=your_client_secret
SALESFORCE_USERNAME=your_username
SALESFORCE_PASSWORD=your_password

# HubSpot
HUBSPOT_API_KEY=your_hubspot_api_key

# Database
DATABASE_URL=mongodb://localhost/callohm_db

# ElevenLabs
ELEVENLABS_API_KEY=your_elevenlabs_key
```

## Running

Development:
```bash
npm run dev
```

Production:
```bash
npm start
```

## API Endpoints

### Lead Management
```
GET    /api/leads                           # List leads
POST   /api/leads                           # Create lead
GET    /api/leads/:leadId                   # Get lead details
PATCH  /api/leads/:leadId                   # Update lead
POST   /api/leads/:leadId/score             # Recalculate score
POST   /api/leads/:leadId/properties        # Get recommendations
POST   /api/leads/:leadId/crm/sync          # Sync to CRM
POST   /api/leads/:leadId/status            # Update status
POST   /api/leads/bulk/score                # Bulk score calculation
POST   /api/leads/bulk/sync-crm             # Bulk CRM sync
```

### Analytics
```
GET    /api/agents/:agentId/metrics         # Agent performance metrics
GET    /api/agents/:agentId/performance-report  # Full performance report
GET    /api/agents/top-performers           # Top performing agents
GET    /api/analytics/dashboard             # Overall dashboard metrics
GET    /api/analytics/lead-sources          # Lead source analysis
GET    /api/analytics/market                # Market insights
```

## Lead Scoring Formula

```
Total Score = 
  (Budget Match × 0.25) +
  (Timeline Urgency × 0.20) +
  (Engagement Level × 0.20) +
  (Call Quality × 0.20) +
  (Follow-up Status × 0.15)
```

### Score Components

1. **Budget Match (0-100)**
   - 90: Budget range < $50k (very specific)
   - 80: Budget range < $150k
   - 70: Budget range < $300k
   - 60: Budget range < $500k
   - 40: Budget range > $500k (very wide)

2. **Timeline Urgency (0-100)**
   - 95: Immediate purchase
   - 85: Urgent (1 month)
   - 70: 3 months
   - 50: 6 months
   - 40: Flexible / No timeline

3. **Engagement Level (0-100)**
   - Based on recent interactions
   - Positive sentiment boost
   - Call frequency weight

4. **Call Quality (0-100)**
   - Intent clarity
   - Sentiment analysis
   - Engagement level
   - Objection resolution

5. **Follow-up Status (0-100)**
   - Days since last contact
   - 100: Just contacted (<1 day)
   - 80: < 3 days
   - 60: < 7 days
   - 40: < 30 days
   - 20: Stale (>30 days)

## CRM Integration Flow

```
Voice Bot Call
    ↓
Create/Update Lead Record
    ↓
Calculate Lead Score
    ↓
Sync to Configured CRM(s)
    ↓
Update Lead Status
    ↓
Log Activity/Call Notes
    ↓
Trigger Follow-up Actions
```

## Agent Analytics Dashboard

Real-time metrics for agents:
- **Call Metrics**: Volume, duration, completion rate
- **Lead Metrics**: Qualified leads, conversion rate, site visits
- **Quality Score**: Customer satisfaction, engagement, talk time
- **Performance Trends**: 30/60/90 day trends
- **Coaching Recommendations**: Personalized improvement areas

## Property Matching Algorithm

```
Relevance Score = 100 points
- Budget out of range: -30
- Wrong property type: -20
- Insufficient beds: -15
- Insufficient baths: -15
+ Hot property bonus (< 7 days): +10
- Stale listing bonus (> 60 days): -10
```

## Testing

```bash
npm test              # Run tests once
npm run test:watch    # Watch mode
```

## Deployment

### Docker

```bash
docker build -t callohm-backend .
docker run -p 5000:5000 callohm-backend
```

### Production Checklist

- [ ] Set NODE_ENV=production
- [ ] Configure database (MongoDB/PostgreSQL)
- [ ] Setup CRM integrations
- [ ] Enable authentication/authorization
- [ ] Setup error logging (Sentry, LogRocket)
- [ ] Configure rate limiting
- [ ] Setup monitoring and alerts
- [ ] Enable HTTPS
- [ ] Configure CORS for frontend domain

## Roadmap

- [ ] Advanced ML-based lead scoring
- [ ] Predictive lead churn analysis
- [ ] AI-powered agent coaching
- [ ] Real-time property price predictions
- [ ] Multi-language support
- [ ] SMS/Email automation integration
- [ ] Zoom/Google Meet calendar sync
- [ ] Advanced reporting dashboards

## Support

For issues and feature requests, contact the development team.
