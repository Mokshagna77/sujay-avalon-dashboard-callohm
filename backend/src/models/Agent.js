/**
 * Agent Model - Voice bot agent performance and configuration
 */

const AgentSchema = {
  id: String,
  name: String,
  description: String,

  // Agent configuration
  specialization: String, // 'luxury', 'first_time_buyer', 'investor'
  target_buyer_types: [String],
  service_areas: [String], // Geographic areas

  // Conversation config
  conversation_config: {
    agent: {
      prompt: String,
      first_message: String,
      language: String,
      personality: String, // 'professional', 'friendly', 'high_energy'
      tone: String // 'formal', 'conversational'
    },
    tts: {
      model_id: String,
      voice_id: String,
      speed: Number // 0.5 to 2.0
    }
  },

  // Performance metrics
  metrics: {
    total_calls: Number,
    completed_calls: Number,
    avg_call_duration: Number,
    
    // Lead metrics
    qualified_leads: Number,
    conversion_rate: Number, // calls to qualified leads
    site_visits: Number,
    
    // Quality metrics
    customer_satisfaction: Number, // 0-100
    talk_time_avg: Number,
    silence_ratio: Number,
    
    // Timing
    response_time: Number, // seconds
    callback_rate: Number
  },

  // Prompt versions
  prompt_versions: [
    {
      version: Number,
      prompt: String,
      first_message: String,
      created_at: Date,
      performance_score: Number
    }
  ],

  // Status
  status: String, // 'active', 'inactive', 'training'
  created_at: Date,
  updated_at: Date,
  last_call: Date,
  
  // A/B testing
  active_tests: [
    {
      test_id: String,
      variant: String,
      started_at: Date,
      performance: Number
    }
  ]
};

module.exports = AgentSchema;
