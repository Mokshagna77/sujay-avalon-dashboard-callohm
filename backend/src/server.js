const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

/**
 * Backend Server Setup
 * Express app configuration and route mounting
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const xlsx = require('xlsx');
const LeadRoutes = require('./routes/leadRoutes');
const AgentAnalyticsRoutes = require('./routes/analyticsRoutes');

const DEFAULT_AGENT_ID = 'agent_sujay_avalon';

const MOCK_CALLS = [
  { id:1, name:'Rahul Kumar', initials:'RK', color:'blue', type:'3BHK', area:'Banjara Hills', budget:'₹1.8Cr', duration:'6:14', time:'10:42 AM', status:'hot', agentId: DEFAULT_AGENT_ID },
  { id:2, name:'Priya Sharma', initials:'PS', color:'green', type:'2BHK', area:'Gachibowli', budget:'₹85L', duration:'3:08', time:'10:15 AM', status:'warm', agentId: DEFAULT_AGENT_ID },
  { id:3, name:'Arjun Mehta', initials:'AM', color:'amber', type:'Villa', area:'Jubilee Hills', budget:'₹4.5Cr', duration:'8:51', time:'9:38 AM', status:'hot', agentId: 'agent_other_1' },
  { id:4, name:'Sneha Das', initials:'SD', color:'blue', type:'4BHK', area:'Hitec City', budget:'₹2.2Cr', duration:'1:22', time:'9:05 AM', status:'cold', agentId: DEFAULT_AGENT_ID },
  { id:5, name:'Vijay Rao', initials:'VR', color:'green', type:'2BHK', area:'Madhapur', budget:'₹75L', duration:'4:30', time:'8:47 AM', status:'warm', agentId: 'agent_other_2' },
  { id:6, name:'Nisha Kulkarni', initials:'NK', color:'amber', type:'3BHK', area:'Kondapur', budget:'₹1.1Cr', duration:'5:55', time:'8:20 AM', status:'closed', agentId: DEFAULT_AGENT_ID },
  { id:7, name:'Kavya Reddy', initials:'KR', color:'blue', type:'4BHK', area:'Hitec City', budget:'₹2.8Cr', duration:'7:10', time:'8:00 AM', status:'hot', agentId: DEFAULT_AGENT_ID },
  { id:8, name:'Suresh Babu', initials:'SB', color:'green', type:'3BHK', area:'Madhapur', budget:'₹1.5Cr', duration:'5:20', time:'7:45 AM', status:'warm', agentId: 'agent_other_1' },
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
    this.contacts = [
      { id:1, name:"Vamsi",    initials:"VM", color:"blue",   phone:"+91637614657",   created:"19 May 2026", status:"active"  },
      { id:2, name:"Siva",     initials:"SV", color:"green",  phone:"+918186878842",  created:"19 May 2026", status:"active"  },
      { id:3, name:"Seemanth", initials:"SM", color:"amber",  phone:"+918919568249",  created:"19 May 2026", status:"active"  },
      { id:4, name:"Sanjeev",  initials:"SJ", color:"purple", phone:"+918637277817",  created:"19 May 2026", status:"inactive"},
      { id:5, name:"Manoj",    initials:"MJ", color:"blue",   phone:"+917972707874",  created:"12 May 2026", status:"active"  },
      { id:6, name:"Mani",     initials:"MN", color:"green",  phone:"+919052657967",  created:"12 May 2026", status:"active"  },
      { id:7, name:"Bhavani",  initials:"BH", color:"amber",  phone:"+919876543210",  created:"12 May 2026", status:"active"  },
      { id:8, name:"Shashi",   initials:"SK", color:"purple", phone:"+917032703081",  created:"19 May 2026", status:"active"  },
    ];
    this.nextContactId = 9;
    this.numbers = [
      { id:1, number:"+91 98765 43210", label:"Main Line",    status:"active",   calls:245 },
      { id:2, number:"+91 87654 32109", label:"Support",      status:"active",   calls:128 },
      { id:3, number:"+91 76543 21098", label:"Sales",        status:"active",   calls:86  },
      { id:4, number:"+91 65432 10987", label:"After Hours",  status:"inactive", calls:0   },
    ];
    this.nextNumberId = 5;
    this.upload = multer({ storage: multer.memoryStorage() });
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
    const prefix = process.env.API_PREFIX || '/api';

    // Health check
    this.app.get(`${prefix}/health`, (req, res) => {
      res.json({ status: 'ok', timestamp: new Date() });
    });

    // Lead endpoints
    this.app.get(`${prefix}/leads`, (req, res) => LeadRoutes.getLeads(req, res));
    this.app.post(`${prefix}/leads`, (req, res) => LeadRoutes.createLead(req, res));
    this.app.get(`${prefix}/leads/:leadId`, (req, res) => LeadRoutes.getLead(req, res));
    this.app.patch(`${prefix}/leads/:leadId`, (req, res) => LeadRoutes.updateLead(req, res));
    this.app.post(`${prefix}/leads/:leadId/score`, (req, res) => LeadRoutes.recalculateScore(req, res));
    this.app.post(`${prefix}/leads/:leadId/properties`, (req, res) => LeadRoutes.getPropertyRecommendations(req, res));
    this.app.post(`${prefix}/leads/:leadId/crm/sync`, (req, res) => LeadRoutes.syncToCRM(req, res));
    this.app.post(`${prefix}/leads/:leadId/status`, (req, res) => LeadRoutes.updateLeadStatus(req, res));
    this.app.post(`${prefix}/leads/bulk/score`, (req, res) => LeadRoutes.bulkRecalculateScores(req, res));
    this.app.post(`${prefix}/leads/bulk/sync-crm`, (req, res) => LeadRoutes.bulkSyncToCRM(req, res));

    // Analytics endpoints
    this.app.get(`${prefix}/agents/:agentId/metrics`, (req, res) => AgentAnalyticsRoutes.getAgentMetrics(req, res));
    this.app.get(`${prefix}/agents/:agentId/performance-report`, (req, res) => AgentAnalyticsRoutes.getPerformanceReport(req, res));
    this.app.get(`${prefix}/agents/top-performers`, (req, res) => AgentAnalyticsRoutes.getTopPerformers(req, res));
    this.app.get(`${prefix}/analytics/dashboard`, (req, res) => AgentAnalyticsRoutes.getDashboardMetrics(req, res));
    this.app.get(`${prefix}/analytics/lead-sources`, (req, res) => AgentAnalyticsRoutes.getLeadSourceAnalytics(req, res));
    this.app.get(`${prefix}/analytics/market`, (req, res) => AgentAnalyticsRoutes.getMarketAnalytics(req, res));

    // Legacy & frontend expected endpoints
    this.app.get(`${prefix}/calls`, (req, res) => {
      const agentId = req.query.agentId;
      const calls = agentId ? MOCK_CALLS.filter(c => c.agentId === agentId) : MOCK_CALLS;
      res.json({ calls });
    });

    // Contacts endpoints
    this.app.get(`${prefix}/contacts`, (req, res) => {
      res.json({ contacts: this.contacts });
    });
    this.app.post(`${prefix}/contacts`, (req, res) => {
      const { name, phone, status } = req.body || {};
      if (!name || !phone) return res.status(400).json({ success:false, error:'Name and phone are required' });
      const word = (s) => (s || '?').trim().split(/\s+/)[0] || '?';
      const initials = [word(name), word('')].join('').slice(0, 2).toUpperCase();
      const now = new Date();
      const created = now.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
      const colors = ['blue','green','amber','purple','red','teal'];
      const contact = { id: this.nextContactId++, name, initials, color: colors[Math.floor(Math.random()*colors.length)], phone, created, status: status || 'active' };
      this.contacts.push(contact);
      res.json({ success:true, contact });
    });

    this.app.get(`${prefix}/contacts/template`, (req, res) => {
      const ws = xlsx.utils.json_to_sheet([{ Name:'John Doe', Phone:'+91 98765 43210', Status:'active' }]);
      ws['!cols'] = [{ wch: 24 }, { wch: 20 }, { wch: 10 }];
      const wb = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(wb, ws, 'Contacts');
      const buf = xlsx.write(wb, { type:'buffer', bookType:'xlsx' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="contacts_template.xlsx"');
      res.send(buf);
    });

    this.app.post(`${prefix}/contacts/upload`, this.upload.single('file'), (req, res) => {
      try {
        if (!req.file) return res.status(400).json({ success:false, error:'No file uploaded' });
        const wb = xlsx.read(req.file.buffer, { type:'buffer' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = xlsx.utils.sheet_to_json(ws);
        console.log('Contacts upload - headers:', rows.length > 0 ? Object.keys(rows[0]) : 'no rows');
        const added = [];
        rows.forEach(r => {
          const keys = Object.keys(r);
          const vals = Object.values(r).map(v => String(v || '').trim()).filter(v => v);
          if (vals.length === 0) return;

          const text = JSON.stringify(r).toLowerCase();
          let name = '', phone = '', statusRaw = 'active';

          const phoneMatch = (s) => /phone|mobile|contact|number|telephone/.test(s);
          const nameMatch = (s) => /name|contact|salutation/.test(s);
          const statusMatch = (s) => /^status$/ .test(s);

          const matchedPhoneKey = keys.find(k => phoneMatch(k.toLowerCase()));
          const matchedNameKeys = keys.filter(k => nameMatch(k.toLowerCase()));
          const matchedStatusKey = keys.find(k => statusMatch(k.toLowerCase()));

          if (matchedPhoneKey) phone = String(r[matchedPhoneKey] || '').trim();
          name = matchedNameKeys.map(k => String(r[k] || '').trim()).filter(v => v).join(' ') || vals[0] || '';
          if (matchedStatusKey) statusRaw = String(r[matchedStatusKey] || '').trim().toLowerCase();

          if (!name && vals.length > 0) name = vals[0];
          if (!phone && vals.length > 1) phone = vals[1];
          if (!phone && vals.length > 0) phone = vals[0];

          const clean = (s) => (s || '').replace(/[^a-zA-Z0-9\s+()-]/g, '').trim();
          const word = (s) => (s || '?').trim().split(/\s+/)[0] || '?';
          const initials = [word(name), word('')].join('').slice(0, 2).toUpperCase();
          const now = new Date();
          const created = now.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
          const colors = ['blue','green','amber','purple','red','teal'];
          const status = statusRaw === 'inactive' ? 'inactive' : 'active';
          const contact = { id: this.nextContactId++, name: clean(name), initials, color: colors[Math.floor(Math.random()*colors.length)], phone: clean(phone), created, status };
          this.contacts.push(contact);
          added.push(contact);
        });
        res.json({ success:true, count: added.length, contacts: added });
      } catch (e) {
        console.error(e);
        res.status(500).json({ success:false, error:'Failed to parse Excel file' });
      }
    });

    this.app.post(`${prefix}/contacts/:id`, (req, res) => {
      const idx = this.contacts.findIndex(c => c.id == req.params.id);
      if (idx === -1) return res.status(404).json({ success:false, error:'Contact not found' });
      const updated = { ...this.contacts[idx], ...req.body };
      if (req.body.name) updated.initials = (req.body.name).split(' ').map(w => w[0]?.toUpperCase() || '').slice(0,2).join('');
      this.contacts[idx] = updated;
      res.json({ success:true, contact: updated });
    });
    this.app.post(`${prefix}/contacts/:id/delete`, (req, res) => {
      this.contacts = this.contacts.filter(c => c.id != req.params.id);
      res.json({ success:true, message:'Contact deleted' });
    });

    // Phone Numbers endpoints
    this.app.get(`${prefix}/phone-numbers`, (req, res) => {
      res.json({ numbers: this.numbers });
    });
    this.app.post(`${prefix}/phone-numbers`, (req, res) => {
      const { number, label, status } = req.body || {};
      if (!number) return res.status(400).json({ success:false, error:'Number is required' });
      const now = new Date();
      const created = now.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
      const record = { id: this.nextNumberId++, number, label: label || 'Unassigned', status: status || 'active', calls: 0, created };
      this.numbers.push(record);
      res.json({ success:true, number: record });
    });

    this.app.get(`${prefix}/phone-numbers/template`, (req, res) => {
      const ws = xlsx.utils.json_to_sheet([{ Number:'+91 98765 43210', Label:'Main Line', Status:'active' }]);
      ws['!cols'] = [{ wch: 18 }, { wch: 18 }, { wch: 10 }];
      const wb = xlsx.utils.book_new();
      xlsx.utils.book_append_sheet(wb, ws, 'PhoneNumbers');
      const buf = xlsx.write(wb, { type:'buffer', bookType:'xlsx' });
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="phone_numbers_template.xlsx"');
      res.send(buf);
    });
    this.app.post(`${prefix}/phone-numbers/upload`, this.upload.single('file'), (req, res) => {
      try {
        if (!req.file) return res.status(400).json({ success:false, error:'No file uploaded' });
        const wb = xlsx.read(req.file.buffer, { type:'buffer' });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rows = xlsx.utils.sheet_to_json(ws);
        console.log('Phone numbers upload - headers:', rows.length > 0 ? Object.keys(rows[0]) : 'no rows');
        const added = [];
        rows.forEach(r => {
          const keys = Object.keys(r);
          const vals = Object.values(r).map(v => String(v || '').trim()).filter(v => v);
          if (vals.length === 0) return;

          const matchedPhoneKey = keys.find(k => /phone|number|contact|telephone/.test(k.toLowerCase()));
          const matchedLabelKeys = keys.filter(k => /label|name|description|type/.test(k.toLowerCase()));
          const matchedStatusKey = keys.find(k => /^status$/ .test(k.toLowerCase()));

          const phone = matchedPhoneKey ? String(r[matchedPhoneKey] || '').trim() : vals[0] || '';
          const label = matchedLabelKeys.map(k => String(r[k] || '').trim()).filter(v => v).join(' - ') || 'Unassigned';
          const statusRaw = matchedStatusKey ? String(r[matchedStatusKey] || '').trim().toLowerCase() : 'active';

          const clean = (s) => (s || '').replace(/[^a-zA-Z0-9\s+()-]/g, '').trim();
          const now = new Date();
          const created = now.toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' });
          const record = { id: this.nextNumberId++, number: clean(phone), label, status: statusRaw === 'inactive' ? 'inactive' : 'active', calls: 0, created };
          this.numbers.push(record);
          added.push(record);
        });
        res.json({ success:true, count: added.length, numbers: added });
      } catch (e) {
        console.error(e);
        res.status(500).json({ success:false, error:'Failed to parse Excel file' });
      }
    });

    // Inbound Calls endpoints
    this.app.get(`${prefix}/inbound`, (req, res) => {
      const agentId = req.query.agentId;
      const base = [
        { id:1, from:"+918186878842", to:"+919876543210", duration:"4:32", time:"10:42 AM", date:"19 May 2026", status:"completed", recording:true, agentId: DEFAULT_AGENT_ID },
        { id:2, from:"+918919568249", to:"+919876543210", duration:"2:18", time:"09:15 AM", date:"19 May 2026", status:"completed", recording:true, agentId: DEFAULT_AGENT_ID },
        { id:3, from:"+91637614657",  to:"+919876543210", duration:"6:50", time:"08:00 AM", date:"19 May 2026", status:"missed",    recording:false, agentId: DEFAULT_AGENT_ID },
        { id:4, from:"+918637277817", to:"+919876543210", duration:"3:44", time:"Yesterday", date:"18 May 2026", status:"completed", recording:true, agentId: 'agent_other_1' },
      ];
      const calls = agentId ? base.filter(c => c.agentId === agentId) : base;
      res.json({ calls });
    });

    // Outbound Calls endpoints
    this.app.get(`${prefix}/outbound`, (req, res) => {
      const agentId = req.query.agentId;
      const base = [
        { id:1, to:"+918186878842", from:"+919876543210", duration:"5:20", time:"11:30 AM", date:"19 May 2026", status:"completed", agent:"Sujay Avalon", agentId: DEFAULT_AGENT_ID },
        { id:2, to:"+918919568249", from:"+919876543210", duration:"3:10", time:"10:05 AM", date:"19 May 2026", status:"completed", agent:"Sujay Avalon", agentId: DEFAULT_AGENT_ID },
        { id:3, to:"+91637614657",  from:"+919876543210", duration:"0:45", time:"09:00 AM", date:"18 May 2026", status:"no-answer",  agent:"Other Agent", agentId: 'agent_other_2' },
      ];
      const calls = agentId ? base.filter(c => c.agentId === agentId) : base;
      res.json({ calls });
    });
    this.app.post(`${prefix}/outbound/call`, (req, res) => {
      res.json({ success:true, message:"Outbound call initiated (mock)" });
    });

    // Plivo transfer endpoint (as per your docs reference)
    this.app.post(`${prefix}/plivo/call/:callId/transfer`, (req, res) => {
      res.json({ success:true, message:"Call transfer initiated (mock)" });
    });

    this.app.get(`${prefix}/dashboard/summary`, (req, res) => {
      const agentId = req.query.agentId;
      const base = { ...MOCK_SUMMARY };
      if (agentId === DEFAULT_AGENT_ID) {
        base.callsToday = 22;
        base.avgDuration = '4:45';
        base.hotLeads = 7;
        base.conversions = 4;
        base.callsDelta = '+8%';
        base.durationDelta = '+0:22';
        base.hotDelta = '+2';
        base.convDelta = '+1';
      } else if (agentId && agentId !== DEFAULT_AGENT_ID) {
        base.callsToday = 10;
        base.avgDuration = '3:30';
        base.hotLeads = 3;
        base.conversions = 1;
        base.callsDelta = '+2%';
        base.durationDelta = '-0:10';
        base.hotDelta = '-1';
        base.convDelta = '0';
      }
      res.json(base);
    });

    this.app.get(`${prefix}/analytics`, (req, res) => {
      const agentId = req.query.agentId;
      const base = { ...MOCK_ANALYTICS };
      if (agentId === DEFAULT_AGENT_ID) {
        base.totalCalls = 156;
        base.conversionRate = '16.2%';
        base.pipeline = '₹18Cr';
        base.monthly = [80, 95, 110, 125, 156];
        base.weekly = [18, 22, 24, 20, 28];
        base.byLocality = [
          { name:'Gachibowli', val:55 },
          { name:'Banjara Hills', val:48 },
          { name:'Hitec City', val:42 },
          { name:'Kondapur', val:35 },
          { name:'Madhapur', val:30 },
          { name:'Jubilee Hills', val:18 },
        ];
        base.byType = [
          { name:'2BHK', val:22 },
          { name:'3BHK', val:28 },
          { name:'4BHK', val:10 },
          { name:'Villa', val:6 },
        ];
      } else if (agentId && agentId !== DEFAULT_AGENT_ID) {
        base.totalCalls = 48;
        base.conversionRate = '10.5%';
        base.pipeline = '₹6Cr';
        base.monthly = [20, 25, 30, 28, 48];
        base.weekly = [6, 8, 10, 7, 12];
        base.byLocality = [
          { name:'Gachibowli', val:20 },
          { name:'Banjara Hills', val:15 },
          { name:'Hitec City', val:12 },
          { name:'Kondapur', val:8 },
          { name:'Madhapur', val:10 },
          { name:'Jubilee Hills', val:5 },
        ];
        base.byType = [
          { name:'2BHK', val:12 },
          { name:'3BHK', val:10 },
          { name:'4BHK', val:4 },
          { name:'Villa', val:3 },
        ];
      }
      res.json(base);
    });

    this.app.post(`${prefix}/chat`, (req, res) => {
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
      console.log(`📊 API available at http://localhost:${this.port}${process.env.API_PREFIX || '/api'}`);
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
