// src/api/mockData.js
// Used when REACT_APP_API_URL is not set (demo / offline mode)

export const MOCK_SUMMARY = {
  callsToday: 38,
  avgDuration: "4:22",
  hotLeads: 11,
  conversions: 6,
  callsDelta: "+12%",
  durationDelta: "+0:34",
  hotDelta: "+3",
  convDelta: "-1",
};

export const MOCK_CALLS = [
  { id:1, name:"Rahul Kumar",   initials:"RK", color:"blue",  type:"3BHK", area:"Banjara Hills", budget:"₹1.8Cr", duration:"6:14", time:"10:42 AM", status:"hot",    agentId: 'agent_sujay_avalon' },
  { id:2, name:"Priya Sharma",  initials:"PS", color:"green", type:"2BHK", area:"Gachibowli",    budget:"₹85L",   duration:"3:08", time:"10:15 AM", status:"warm",   agentId: 'agent_sujay_avalon' },
  { id:3, name:"Arjun Mehta",   initials:"AM", color:"amber", type:"Villa",area:"Jubilee Hills",  budget:"₹4.5Cr", duration:"8:51", time:"9:38 AM",  status:"hot",    agentId: 'agent_other_1' },
  { id:4, name:"Sneha Das",     initials:"SD", color:"blue",  type:"4BHK", area:"Hitec City",     budget:"₹2.2Cr", duration:"1:22", time:"9:05 AM",  status:"cold",   agentId: 'agent_sujay_avalon' },
  { id:5, name:"Vijay Rao",     initials:"VR", color:"green", type:"2BHK", area:"Madhapur",       budget:"₹75L",   duration:"4:30", time:"8:47 AM",  status:"warm",   agentId: 'agent_other_2' },
  { id:6, name:"Nisha Kulkarni",initials:"NK", color:"amber", type:"3BHK", area:"Kondapur",       budget:"₹1.1Cr", duration:"5:55", time:"8:20 AM",  status:"closed", agentId: 'agent_sujay_avalon' },
  { id:7, name:"Kavya Reddy",   initials:"KR", color:"blue",  type:"4BHK", area:"Hitec City",     budget:"₹2.8Cr", duration:"7:10", time:"8:00 AM",  status:"hot",    agentId: 'agent_sujay_avalon' },
  { id:8, name:"Suresh Babu",   initials:"SB", color:"green", type:"3BHK", area:"Madhapur",       budget:"₹1.5Cr", duration:"5:20", time:"7:45 AM",  status:"warm",   agentId: 'agent_other_1' },
];

export const MOCK_PIPELINE = {
  new:        [{ name:"Amit Singh",  type:"2BHK", area:"Gachibowli",   budget:"₹82L",  agentId: 'agent_sujay_avalon' },
                { name:"Divya Nair",  type:"3BHK", area:"Kondapur",     budget:"₹1.2Cr", agentId: 'agent_sujay_avalon' },
                { name:"Ravi Teja",   type:"Villa", area:"Shamirpet",   budget:"₹3Cr", agentId: 'agent_other_1' }],
  interested: [{ name:"Rahul Kumar", type:"3BHK", area:"Banjara Hills",budget:"₹1.8Cr", agentId: 'agent_sujay_avalon' },
                { name:"Arjun Mehta", type:"Villa", area:"Jubilee Hills",budget:"₹4.5Cr", agentId: 'agent_other_1' },
                { name:"Priya Sharma",type:"2BHK", area:"Gachibowli",   budget:"₹85L",  agentId: 'agent_sujay_avalon' }],
  siteVisit:  [{ name:"Kavya Reddy", type:"4BHK", area:"Hitec City",   budget:"₹2.8Cr", agentId: 'agent_sujay_avalon' },
                { name:"Suresh Babu", type:"3BHK", area:"Madhapur",     budget:"₹1.5Cr", agentId: 'agent_other_1' }],
  closed:     [{ name:"Nisha Kulkarni",type:"3BHK",area:"Kondapur",    budget:"₹1.1Cr",sold:true, agentId: 'agent_sujay_avalon'},
                { name:"Vijay Rao",   type:"2BHK", area:"Madhapur",     budget:"₹78L",  sold:true, agentId: 'agent_other_2'}],
};

export const MOCK_ANALYTICS = {
  totalCalls: 412,
  conversionRate: "14.6%",
  pipeline: "₹28Cr",
  monthly:   [180, 220, 310, 350, 412],
  monthLabels:["Jan","Feb","Mar","Apr","May"],
  weekly:    [22, 28, 31, 25, 38],
  weekLabels:["Mon","Tue","Wed","Thu","Fri"],
  byLocality:[
    { name:"Gachibowli",   val:95 },
    { name:"Banjara Hills",val:82 },
    { name:"Hitec City",   val:78 },
    { name:"Kondapur",     val:65 },
    { name:"Madhapur",     val:58 },
    { name:"Jubilee Hills",val:34 },
  ],
  byType:[
    { name:"2BHK",  val:38 },
    { name:"3BHK",  val:34 },
    { name:"4BHK",  val:17 },
    { name:"Villa", val:11 },
  ],
};

export const MOCK_CHAT_RESPONSES = {
  hot:      "Today's hot leads: Rahul Kumar (3BHK, Banjara Hills, ₹1.8Cr), Arjun Mehta (Villa, Jubilee Hills, ₹4.5Cr) and Kavya Reddy (4BHK, Hitec City, ₹2.8Cr). All three have shown strong buying intent — recommend scheduling site visits within 24 hours.",
  lead:     "You have 38 total leads today — 11 hot, 14 warm, 8 cold, and 5 ready for site visit. Conversion rate is 14.6% this month, up 2.1%.",
  call:     "38 calls handled today with an average duration of 4 min 22 sec. Longest: Arjun Mehta (8:51 min). Shortest: Sneha Das (1:22 min). Top area: Gachibowli.",
  site:     "2 site visits are scheduled this week — Kavya Reddy (Hitec City 4BHK) on Thursday and Suresh Babu (Madhapur 3BHK) on Friday.",
  revenue:  "Current pipeline revenue stands at ₹28 crore — up ₹6Cr from last month. 6 deals closed this month totaling ₹3.2Cr in confirmed sales.",
  analytics:"This month: 412 total calls (↑18%), 14.6% conversion rate (↑2.1%), ₹28Cr pipeline. Top locality: Gachibowli (95 calls). Most requested: 2BHK (38%).",
  schedule: "I can note scheduling requests here, but live calendar booking requires your Callohm API to be connected. For now: Kavya Reddy is booked Thu, Suresh Babu on Fri.",
  default:  "I can help with lead summaries, call analytics, pipeline status, site visit scheduling, and revenue reports. Try: 'Show hot leads', 'Call stats today', or 'Revenue pipeline'.",
};
