/**
 * Backend Server Setup
 * Express app configuration and route mounting
 */

const express = require('express');
const cors = require('cors');
const LeadRoutes = require('./routes/leadRoutes');
const AgentAnalyticsRoutes = require('./routes/analyticsRoutes');

const MOCK_CALLS = [
  { id:1, name:'Rahul Kumar', initials:'RK', color:'blue', type:'3BHK', area:'Banjara Hills', budget:'₹1.8Cr', duration:'6:14', time:'10:42 AM', status:'hot' },
  { id:2, name:'Priya Sharma', initials:'PS', color:'green', type:'2BHK', area:'Gachibowli', budget:'₹85L', duration:'3:08', time:'10:15 AM', status:'warm' },
  { id:3, name:'Arjun Mehta', initials:'AM', color:'amber', type:'Villa', area:'Jubilee Hills', budget:'₹4.5Cr', duration:'8:51', time:'9:38 AM', status:'hot' },
  { id:4, name:'Sneha Das', initials:'SD', color:'blue', type:'4BHK', area:'Hitec City', budget:'₹2.2Cr', duration:'1:22', time:'9:05 AM', status:'cold' },
  { id:5, name:'Vijay Rao', initials:'VR', color:'green', type:'2BHK', area:'Madhapur', budget:'₹75L', duration:'4:30', time:'8:47 AM', status:'warm' },
  { id:6, name:'Nisha Kulkarni', initials:'NK', color:'amber', type:'3BHK', area:'Kondapur', budget:'₹1.1Cr', duration:'5:55', time:'8:20 AM', status:'closed' },
  { id:7, name:'Kavya Reddy', initials:'KR', color:'blue', type:'4BHK', area:'Hitec City', budget:'₹2.8Cr', duration:'7:10', time:'8:00 AM', status:'hot' },
  { id:8, name:'Suresh Babu', initials:'SB', color:'green', type:'3BHK', area:'Madhapur', budget:'₹1.5Cr', duration:'5:20', time:'7:45 AM', status:'warm' },
];

const MOCK_SUMMARY = {
  callsToday: 38,
  avgDuration: '4:22',
  hotLeads: 11,
  conversions: 6,
  callsDelta: '+12%',
  durationDelta: '+0:34',
  hotDelta: '+3',
  convDelta: '-1',
};

const MOCK_ANALYTICS = {
  totalCalls: 412,
  conversionRate: '14.6%',
  pipeline: '₹28Cr',
  monthly: [180, 220, 310, 350, 412],
  monthLabels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
  weekly: [22, 28, 31, 25, 38],
  weekLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
  byLocality: [
    { name:'Gachibowli', val:95 },
    { name:'Banjara Hills', val:82 },
    { name:'Hitec City', val:78 },
    { name:'Kondapur', val:65 },
    { name:'Madhapur', val:58 },
    { name:'Jubilee Hills', val:34 },
  ],
  byType: [
    { name:'2BHK', val:38 },
    { name:'3BHK', val:34 },
    { name:'4BHK', val:17 },
    { name:'Villa', val:11 },
  ],
};

class BackendServer {
  constructor(port = 5000) {
    this.app = express();
    this.port = port;
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupMiddleware() {
    this.app.use(cors());
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // Request logging
    this.app.use((req, res, next) => {
      console.log(`${req.method} ${req.path}`);
      next();
    });
  }

  setupRoutes() {
    // Health check
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', timestamp: new Date() });
    });

    // Lead endpoints
    this.app.get('/api/leads', (req, res) => LeadRoutes.getLeads(req, res));
    this.app.post('/api/leads', (req, res) => LeadRoutes.createLead(req, res));
    this.app.get('/api/leads/:leadId', (req, res) => LeadRoutes.getLead(req, res));
    this.app.patch('/api/leads/:leadId', (req, res) => LeadRoutes.updateLead(req, res));
    this.app.post('/api/leads/:leadId/score', (req, res) => LeadRoutes.recalculateScore(req, res));
    this.app.post('/api/leads/:leadId/properties', (req, res) => LeadRoutes.getPropertyRecommendations(req, res));
    this.app.post('/api/leads/:leadId/crm/sync', (req, res) => LeadRoutes.syncToCRM(req, res));
    this.app.post('/api/leads/:leadId/status', (req, res) => LeadRoutes.updateLeadStatus(req, res));
    this.app.post('/api/leads/bulk/score', (req, res) => LeadRoutes.bulkRecalculateScores(req, res));
    this.app.post('/api/leads/bulk/sync-crm', (req, res) => LeadRoutes.bulkSyncToCRM(req, res));

    // Analytics endpoints
    this.app.get('/api/agents/:agentId/metrics', (req, res) => AgentAnalyticsRoutes.getAgentMetrics(req, res));
    this.app.get('/api/agents/:agentId/performance-report', (req, res) => AgentAnalyticsRoutes.getPerformanceReport(req, res));
    this.app.get('/api/agents/top-performers', (req, res) => AgentAnalyticsRoutes.getTopPerformers(req, res));
    this.app.get('/api/analytics/dashboard', (req, res) => AgentAnalyticsRoutes.getDashboardMetrics(req, res));
    this.app.get('/api/analytics/lead-sources', (req, res) => AgentAnalyticsRoutes.getLeadSourceAnalytics(req, res));
    this.app.get('/api/analytics/market', (req, res) => AgentAnalyticsRoutes.getMarketAnalytics(req, res));

    // Legacy & frontend expected endpoints
    this.app.get('/api/calls', (req, res) => {
      res.json({ calls: MOCK_CALLS });
    });

    this.app.get('/api/dashboard/summary', (req, res) => {
      res.json(MOCK_SUMMARY);
    });

    this.app.get('/api/analytics', (req, res) => {
      res.json(MOCK_ANALYTICS);
    });

    this.app.post('/api/chat', (req, res) => {
      const { message } = req.body;
      res.json({ reply: `You said: ${message}. This is a demo response from Callohm backend.` });
    });

    // 404 handler
    this.app.use((req, res) => {
      res.status(404).json({ error: 'Not found' });
    });

    // Error handler
    this.app.use((err, req, res, next) => {
      console.error(err);
      res.status(500).json({ error: err.message });
    });
  }

  start() {
    this.app.listen(this.port, () => {
      console.log(`🚀 Backend server running on port ${this.port}`);
      console.log(`📊 API available at http://localhost:${this.port}/api`);
      console.log(`💚 Health check at http://localhost:${this.port}/health`);
    });
  }
}

// Start server if this is the main module
if (require.main === module) {
  const server = new BackendServer(process.env.PORT || 5000);
  server.start();
}

module.exports = BackendServer;
