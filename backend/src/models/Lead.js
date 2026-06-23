/**
 * Lead Model - Core data structure for real estate leads
 * Tracks lead information, interaction history, and conversion metrics
 */

const LeadSchema = {
  id: String,
  phone: String,
  email: String,
  name: String,
  
  // Lead source and classification
  source: {
    channel: String, // 'voice_bot', 'website', 'referral', 'phone'
    campaign: String,
    timestamp: Date
  },

  // Property preferences
  preferences: {
    budget_min: Number,
    budget_max: Number,
    property_types: [String], // 'single_family', 'condo', 'commercial'
    bedrooms: Number,
    bathrooms: Number,
    locations: [String], // Geographic areas
    timeline: String, // 'immediate', '3_months', '6_months', 'flexible'
  },

  // Lead status and lifecycle
  status: String, // 'new', 'contacted', 'qualified', 'unqualified', 'site_visit', 'offer', 'closed', 'lost'
  sub_status: String, // 'interested', 'not_interested', 'follow_up_needed'
  
  // Lead scoring
  score: {
    total: Number, // 0-100
    components: {
      budget_match: Number,
      timeline_urgency: Number,
      engagement_level: Number,
      response_quality: Number,
      follow_up_status: Number
    },
    last_calculated: Date
  },

  // Agent assignment
  assigned_agent_id: String,
  assigned_timestamp: Date,
  
  // Interaction tracking
  interactions: [
    {
      type: String, // 'call', 'sms', 'email', 'site_visit'
      timestamp: Date,
      duration: Number, // seconds (for calls)
      sentiment: String, // 'positive', 'neutral', 'negative'
      notes: String,
      call_id: String
    }
  ],

  // Properties viewed/interested
  interested_properties: [String], // Property IDs
  saved_properties: [String],
  viewed_properties: [
    {
      property_id: String,
      viewed_at: Date,
      interest_level: String // 'high', 'medium', 'low'
    }
  ],

  // CRM integration
  crm_data: {
    provider: String, // 'salesforce', 'hubspot', 'follow_up_boss'
    crm_id: String,
    synced_at: Date,
    last_sync: Date
  },

  // Metadata
  tags: [String],
  notes: String,
  created_at: Date,
  updated_at: Date,
  last_contacted: Date,
  next_followup: Date
};

module.exports = LeadSchema;
