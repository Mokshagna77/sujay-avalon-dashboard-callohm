# Callohm Real Estate Voice Bot - Complete System Architecture

## System Overview

The Callohm system consists of three integrated layers:

### Layer 1: Frontend (React)
Located in `src/` - User interface for agents, managers, and analytics

### Layer 2: Backend (Node.js/Express)
Located in `backend/src/` - Core business logic, integrations, analytics

### Layer 3: Data (Database)
MongoDB or PostgreSQL - Persistent data storage

---

## Backend Architecture (Newly Built)

### Core Components

#### 1. Models (`backend/src/models/`)
Data schemas for:
- **Lead.js** - Lead information, preferences, interactions, CRM sync status
- **Property.js** - Property listings, market data, pricing history
- **Agent.js** - Agent configuration, metrics, prompt versions
- **Call.js** - Call records with transcripts and analysis results

#### 2. Services (`backend/src/services/`)
Business logic:
- **LeadScoringService.js** - Multi-factor lead quality scoring (0-100)
  - Budget match (25%)
  - Timeline urgency (20%)
  - Engagement level (20%)
  - Call quality (20%)
  - Follow-up status (15%)

- **PropertyService.js** - Property matching and recommendations
  - Match properties to lead preferences
  - Calculate relevance scores
  - Market insights and enrichment

#### 3. Integrations (`backend/src/integrations/`)
CRM Connectors:
- **CRMIntegration.js** - Base class for all CRM integrations
- **SalesforceIntegration.js** - Salesforce OAuth, lead sync, activity logging
- **HubSpotIntegration.js** - HubSpot API, contact sync, lifecycle management
- **CRMManager.js** - Factory and orchestration for multi-CRM sync

#### 4. Analytics (`backend/src/analytics/`)
Performance metrics:
- **AgentAnalyticsService.js** - Agent metrics, performance reports, coaching recommendations
  - Call volume and duration
  - Lead conversion rates
  - Customer satisfaction
  - Peak hour analysis
  - Improvement recommendations

#### 5. Routes (`backend/src/routes/`)
API Endpoints:
- **leadRoutes.js** - CRUD operations, scoring, CRM sync, recommendations
- **analyticsRoutes.js** - Performance metrics, dashboard, market analysis

#### 6. Server (`backend/src/server.js`)
Express app setup:
- Middleware configuration
- Route mounting
- Error handling

---

## API Structure

### Lead Management
```
GET    /api/leads                    # List all leads with filters
POST   /api/leads                    # Create new lead
GET    /api/leads/:leadId            # Get lead details
PATCH  /api/leads/:leadId            # Update lead information
POST   /api/leads/:leadId/score      # Recalculate lead score
POST   /api/leads/:leadId/properties # Get property recommendations
POST   /api/leads/:leadId/crm/sync   # Sync to CRM
POST   /api/leads/:leadId/status     # Update lead status
POST   /api/leads/bulk/score         # Bulk score recalculation
POST   /api/leads/bulk/sync-crm      # Bulk CRM sync
```

### Analytics
```
GET    /api/agents/:agentId/metrics              # Agent performance
GET    /api/agents/:agentId/performance-report   # Full report
GET    /api/agents/top-performers                # Top agents
GET    /api/analytics/dashboard                  # Overall metrics
GET    /api/analytics/lead-sources               # Source analysis
GET    /api/analytics/market                     # Market insights
```

---

## Lead Scoring Algorithm

```
┌─────────────────────────────────────────────────┐
│         Lead Scoring Engine (0-100)              │
└─────────────────────────────────────────────────┘
                        ↓
        ┌───────────────┬───────────────┐
        ↓               ↓               ↓
    Budget Match   Timeline Urgency   Engagement
    (25% weight)    (20% weight)      (20% weight)
        ↓               ↓               ↓
    90: <$50k      95: Immediate     100: Recent
    80: <$150k     85: 1 month       70:  Medium
    70: <$300k     70: 3 months      30:  Low
    60: <$500k     50: 6 months
    40: >$500k     40: Flexible
        
        ┌──────────────┬──────────────┐
        ↓              ↓              ↓
     Call Quality  Follow-up Status  Tier
     (20% weight)  (15% weight)   Classification
        ↓              ↓              ↓
    100: Positive 100: <1 day     🔥 Hot (80+)
    70:  Neutral  80:  <3 days    🟠 Warm (60-79)
    30:  Negative 60:  <7 days    ❄️  Cold (40-59)
                  40:  <30 days   ☠️  Dead (<40)
                  20:  >30 days
        
        ┌─────────────────┐
        ↓                 ↓
    Recommended Action  Auto-assign
                        to Agent
```

---

## CRM Integration Flow

```
┌──────────────────────────────────────┐
│   Voice Bot Call Completed           │
└──────────────────────────────────────┘
           ↓
┌──────────────────────────────────────┐
│   Extract Call Analysis              │
│   - Intent & Keywords                │
│   - Sentiment & Engagement           │
│   - Objection Handling               │
└──────────────────────────────────────┘
           ↓
┌──────────────────────────────────────┐
│   Update Lead Record                 │
│   - Status                           │
│   - Preferences (from call)          │
│   - Interactions                     │
└──────────────────────────────────────┘
           ↓
┌──────────────────────────────────────┐
│   Calculate Lead Score               │
│   Using LeadScoringService           │
└──────────────────────────────────────┘
           ↓
┌──────────────────────────────────────┐
│   Sync to Active CRM(s)              │
│   - Create/Update Contact            │
│   - Log Activity                     │
│   - Update Lifecycle Stage           │
└──────────────────────────────────────┘
           ↓
┌──────────────────────────────────────┐
│   Trigger Follow-up Actions          │
│   - Schedule call                    │
│   - Send SMS/Email                   │
│   - Create task/reminder             │
└──────────────────────────────────────┘
           ↓
┌──────────────────────────────────────┐
│   Analytics Update                   │
│   - Agent metrics                    │
│   - Lead source tracking             │
│   - Conversion rate                  │
└──────────────────────────────────────┘
```

---

## Agent Performance Analytics

### Metrics Calculated
- **Call Metrics**: Total, completed, avg duration, completion rate
- **Lead Metrics**: Assigned, qualified, conversion rate, site visits, closed deals
- **Quality**: Customer satisfaction, talk time quality, engagement score
- **Analysis**: Top performing hours, specialization performance, improvement areas

### Coaching Recommendations
- Increase call duration (if < 5 min)
- Improve engagement (if score < 60%)
- Enhance tone/empathy (if satisfaction < 60%)
- Objection handling (if >30% unresolved)

---

## Property Matching Engine

```
Lead Preferences:
- Budget: $300k-$500k
- Type: Single Family
- Beds: 3+
- Location: Austin, TX

                ↓
        ┌───────────────┐
        │ Query Database│
        │ Apply Filters │
        └───────────────┘
                ↓
    [Property 1] [Property 2] [Property 3]
                ↓
    ┌──────────────────────────┐
    │ Calculate Relevance Score│
    │ for Each Property        │
    │ 0-100 points             │
    └──────────────────────────┘
                ↓
        Budget Budget Budget
        Match  Type   Location
        90%    100%   100%
                ↓
    ┌──────────────────────────┐
    │ Sort by Relevance Score  │
    │ Return Top 5             │
    └──────────────────────────┘
                ↓
    Rank 1: Relevance 95% ⭐⭐⭐⭐⭐
    Rank 2: Relevance 87% ⭐⭐⭐⭐
    Rank 3: Relevance 75% ⭐⭐⭐
    Rank 4: Relevance 68% ⭐⭐⭐
    Rank 5: Relevance 55% ⭐⭐
```

---

## Multi-CRM Architecture

```
┌─────────────────────────┐
│    Internal Lead Record │
└─────────────────────────┘
           ↓
    ┌──────┴──────┬──────────────┐
    ↓             ↓              ↓
Salesforce    HubSpot    Follow Up Boss
Integration   Integration  Integration
    ↓             ↓              ↓
┌──────┐      ┌──────┐       ┌──────┐
│ SFDC │      │  HubSpot     │ FUB  │
│ API  │      │ API          │ API  │
└──────┘      └──────┘       └──────┘
    ↓             ↓              ↓
┌────────────────────────────────────┐
│   All CRMs Synced & Updated        │
│   - Lead created/updated           │
│   - Status changed                 │
│   - Activity logged                │
│   - Notes added                    │
└────────────────────────────────────┘
```

---

## Database Schema

### Leads Collection
```json
{
  "id": "lead_123",
  "phone": "555-0123",
  "email": "john@example.com",
  "name": "John Doe",
  "preferences": {
    "budget_min": 300000,
    "budget_max": 500000,
    "property_types": ["single_family"],
    "timeline": "3_months"
  },
  "score": {
    "total": 82,
    "components": {
      "budget_match": 85,
      "timeline_urgency": 80,
      "engagement_level": 75,
      "response_quality": 88,
      "follow_up_status": 90
    },
    "last_calculated": "2024-06-02T10:30:00Z"
  },
  "status": "qualified",
  "assigned_agent_id": "agent_001",
  "crm_data": {
    "provider": "salesforce",
    "crm_id": "0035j00000WwBXAA3",
    "synced_at": "2024-06-02T10:30:00Z"
  },
  "interactions": [
    {
      "type": "call",
      "timestamp": "2024-06-02T10:00:00Z",
      "duration": 720,
      "sentiment": "positive",
      "call_id": "call_456"
    }
  ],
  "interested_properties": ["prop_001", "prop_002"],
  "created_at": "2024-06-01T14:00:00Z",
  "updated_at": "2024-06-02T10:30:00Z"
}
```

### Calls Collection
```json
{
  "id": "call_456",
  "agent_id": "agent_001",
  "lead_id": "lead_123",
  "status": "completed",
  "duration": 720,
  "started_at": "2024-06-02T10:00:00Z",
  "transcript": [
    {
      "role": "agent",
      "text": "Hello, I found a perfect home for you...",
      "timestamp": 0
    }
  ],
  "analysis": {
    "intent": "buying",
    "intent_confidence": 0.95,
    "keywords": ["3_bedroom", "near_school", "10_min_commute"],
    "sentiment": "positive",
    "engagement_level": "high",
    "objections": [
      {
        "objection": "Price too high",
        "response": "This is below market for the area",
        "resolved": true
      }
    ],
    "agent_performance": 88
  }
}
```

---

## Deployment Architecture

```
┌─────────────────────────────────────────┐
│         Frontend (React)                │
│   Running on Port 5173                │
│   - User Interface                      │
│   - Agent Dashboard                    │
│   - Analytics Pages                    │
└────────────┬────────────────────────────┘
             │ HTTP Requests
             ↓
┌─────────────────────────────────────────┐
│    API Gateway / Load Balancer          │
│    (nginx / AWS ALB)                    │
└────────────┬────────────────────────────┘
             │
    ┌────────┼────────┐
    ↓        ↓        ↓
  Backend   Backend   Backend
  Server 1  Server 2  Server 3
  Port 5000 Port 5001 Port 5002
  (Node.js + Express)
    │        │        │
    └────────┼────────┘
             ↓
        ┌─────────────┐
        │  Database   │
        │ MongoDB or  │
        │ PostgreSQL  │
        └─────────────┘
        
        ┌────────────────────┐
        │  External Services │
        ├────────────────────┤
        │ • Salesforce API   │
        │ • HubSpot API      │
        │ • ElevenLabs       │
        │ • Zillow/MLS APIs  │
        │ • Twilio SMS       │
        │ • SendGrid Email   │
        └────────────────────┘
```

---

## Quick Start

### 1. Frontend
```bash
cd src
npm start  # Runs on http://localhost:3000
```

### 2. Backend
```bash
cd backend
npm install
npm run dev  # Runs on http://localhost:5000
```

### 3. Configure .env
Backend `.env`:
```env
PORT=5000
NODE_ENV=development
SALESFORCE_INSTANCE_URL=...
SALESFORCE_CLIENT_ID=...
HUBSPOT_API_KEY=...
```

### 4. Test Integration
```bash
# Create a lead
curl -X POST http://localhost:5000/api/leads \
  -H "Content-Type: application/json" \
  -d '{"name":"Test","phone":"555-0123"}'

# Get metrics
curl http://localhost:5000/api/analytics/dashboard
```

---

## Feature Completeness

### ✅ Completed
- [x] Lead scoring algorithm
- [x] Lead CRUD API
- [x] Salesforce integration
- [x] HubSpot integration
- [x] CRM manager/orchestration
- [x] Property matching logic
- [x] Agent analytics service
- [x] Call analysis models
- [x] API routes and handlers

### 🔄 Ready for Database
- [ ] MongoDB/PostgreSQL connection
- [ ] Actual data persistence
- [ ] Query optimization

### ⏳ Ready for Frontend Integration
- [ ] Connect frontend to backend APIs
- [ ] Create analytics dashboard
- [ ] Add property recommendation UI
- [ ] Implement lead scoring display

### 🎯 Optional Enhancements
- [ ] Follow-up automation
- [ ] Advanced ML scoring
- [ ] Predictive analytics
- [ ] Real-time notifications
- [ ] A/B testing framework

---

## Next Steps

1. **Connect Database**: Implement MongoDB/PostgreSQL connection
2. **Test Backend**: Run Postman/curl tests for all endpoints
3. **Frontend Integration**: Connect React frontend to backend APIs
4. **Deploy**: Setup CI/CD and deploy to production
5. **Monitor**: Add logging, error tracking, performance monitoring

---

## Support & Resources

- Backend Docs: See `backend/README.md`
- Implementation Guide: See `backend/IMPLEMENTATION.md`
- API Examples: Curl commands in each route file
- Database Setup: Schema files in `backend/src/models/`

**Questions?** Contact the development team.
