/**
 * Call Model - Voice bot call records with analysis
 */

const CallSchema = {
  id: String,
  agent_id: String,
  lead_id: String,

  // Call metadata
  status: String, // 'completed', 'missed', 'error', 'transferred'
  duration: Number, // seconds
  started_at: Date,
  ended_at: Date,
  timestamp: Date,

  // Transcript
  transcript: [
    {
      role: String, // 'agent', 'caller'
      text: String,
      timestamp: Number, // offset in seconds
      confidence: Number // 0-1
    }
  ],

  // Analysis results
  analysis: {
    // Intent classification
    intent: String, // 'buying', 'selling', 'refinancing', 'inquiry'
    intent_confidence: Number,

    // Keyword extraction
    keywords: [String],
    extracted_preferences: {
      budget: { min: Number, max: Number },
      property_type: [String],
      location: [String],
      timeline: String
    },

    // Sentiment
    overall_sentiment: String, // 'positive', 'neutral', 'negative'
    sentiment_score: Number, // -1 to 1
    sentiment_trend: [Number], // Over time

    // Objection handling
    objections: [
      {
        objection: String,
        response: String,
        resolved: Boolean
      }
    ],

    // Call quality
    engagement_level: String, // 'high', 'medium', 'low'
    agent_performance: Number, // 0-100
    call_quality_score: Number // 0-100
  },

  // Outcomes
  lead_status_before: String,
  lead_status_after: String,
  properties_mentioned: [String], // Property IDs
  next_action_recommended: String,
  follow_up_required: Boolean,
  follow_up_date: Date,

  // Audio
  recording_url: String,
  duration_seconds: Number,

  // Metadata
  phone_number: String,
  created_at: Date,
  updated_at: Date
};

module.exports = CallSchema;
