/**
 * Lead Scoring Service
 * Calculates lead quality score based on multiple factors
 */

class LeadScoringService {
  /**
   * Calculate comprehensive lead score (0-100)
   */
  static calculateLeadScore(lead, callData = null) {
    const components = {
      budget_match: LeadScoringService.scoreBudgetMatch(lead),
      timeline_urgency: LeadScoringService.scoreTimeline(lead),
      engagement_level: LeadScoringService.scoreEngagement(lead),
      response_quality: callData ? LeadScoringService.scoreCallQuality(callData) : 0,
      follow_up_status: LeadScoringService.scoreFollowUp(lead)
    };

    // Weighted average
    const weights = {
      budget_match: 0.25,
      timeline_urgency: 0.20,
      engagement_level: 0.20,
      response_quality: 0.20,
      follow_up_status: 0.15
    };

    const totalScore = Object.keys(components).reduce((sum, key) => {
      return sum + (components[key] * weights[key]);
    }, 0);

    return {
      total: Math.round(totalScore),
      components,
      last_calculated: new Date(),
      confidence: 0.85
    };
  }

  /**
   * Budget match scoring: How well lead budget matches available properties
   */
  static scoreBudgetMatch(lead) {
    if (!lead.preferences.budget_min || !lead.preferences.budget_max) {
      return 50; // Unknown budget = neutral
    }

    const budgetRange = lead.preferences.budget_max - lead.preferences.budget_min;
    
    // Larger range = less serious (but flexible), smaller range = more qualified
    if (budgetRange < 50000) return 90; // Very specific budget
    if (budgetRange < 150000) return 80;
    if (budgetRange < 300000) return 70;
    if (budgetRange < 500000) return 60;
    return 40; // Very wide range = less serious
  }

  /**
   * Timeline scoring: How urgent the purchase timeline is
   */
  static scoreTimeline(lead) {
    const timeline = lead.preferences.timeline;
    const scores = {
      'immediate': 95,
      'urgent': 85,
      '1_month': 80,
      '3_months': 70,
      '6_months': 50,
      'flexible': 40,
      'no_timeline': 30
    };
    return scores[timeline] || 40;
  }

  /**
   * Engagement scoring: Call frequency and response patterns
   */
  static scoreEngagement(lead) {
    if (!lead.interactions || lead.interactions.length === 0) {
      return 30; // No interactions = low engagement
    }

    const interactions = lead.interactions;
    const recentInteractions = interactions.filter(i => 
      new Date() - new Date(i.timestamp) < 7 * 24 * 60 * 60 * 1000 // Last 7 days
    );

    const interactionScore = Math.min(recentInteractions.length * 20, 100);

    // Check positive sentiments
    const positiveSentiments = interactions.filter(i => i.sentiment === 'positive').length;
    const sentimentBonus = (positiveSentiments / interactions.length) * 30;

    return Math.min(interactionScore + sentimentBonus, 100);
  }

  /**
   * Call quality scoring: Based on call analysis
   */
  static scoreCallQuality(callData) {
    if (!callData.analysis) return 50;

    let score = 0;

    // Intent clarity (25 points)
    if (callData.analysis.intent_confidence > 0.8) score += 25;
    else if (callData.analysis.intent_confidence > 0.6) score += 15;
    else score += 5;

    // Sentiment (25 points)
    if (callData.analysis.overall_sentiment === 'positive') score += 25;
    else if (callData.analysis.overall_sentiment === 'neutral') score += 15;
    else score += 5;

    // Engagement (25 points)
    const engagementScore = {
      'high': 25,
      'medium': 15,
      'low': 5
    };
    score += engagementScore[callData.analysis.engagement_level] || 5;

    // Objection handling (25 points)
    if (callData.analysis.objections) {
      const resolvedRatio = callData.analysis.objections.filter(o => o.resolved).length / 
                           (callData.analysis.objections.length || 1);
      score += resolvedRatio * 25;
    }

    return score;
  }

  /**
   * Follow-up readiness scoring
   */
  static scoreFollowUp(lead) {
    if (!lead.last_contacted) return 50; // Never contacted

    const daysSinceContact = (new Date() - new Date(lead.last_contacted)) / (1000 * 60 * 60 * 24);
    
    if (daysSinceContact < 1) return 100; // Just contacted
    if (daysSinceContact < 3) return 80;
    if (daysSinceContact < 7) return 60;
    if (daysSinceContact < 30) return 40;
    return 20; // Stale lead
  }

  /**
   * Get lead quality tier
   */
  static getLeadTier(score) {
    if (score >= 80) return 'hot';
    if (score >= 60) return 'warm';
    if (score >= 40) return 'cold';
    return 'dead';
  }

  /**
   * Get recommended action
   */
  static getRecommendedAction(lead, score) {
    if (score >= 80) {
      return 'immediate_follow_up'; // Call within 1 hour
    } else if (score >= 60) {
      return 'schedule_follow_up'; // Call within 24 hours
    } else if (score >= 40) {
      return 'send_property_recommendations'; // Email/SMS
    } else {
      return 'nurture_or_disqualify'; // Long-term nurture
    }
  }
}

module.exports = LeadScoringService;
