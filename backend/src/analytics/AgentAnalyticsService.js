/**
 * Agent Analytics Service
 * Calculates agent performance metrics and insights
 */

class AgentAnalyticsService {
  /**
   * Calculate comprehensive agent metrics
   */
  static calculateAgentMetrics(agent, calls, leads) {
    const callIds = calls.map(c => c.id);
    const agentCalls = calls.filter(c => c.agent_id === agent.id);
    const agentLeads = leads.filter(l => l.assigned_agent_id === agent.id);

    return {
      agent_id: agent.id,
      
      // Call metrics
      total_calls: agentCalls.length,
      completed_calls: agentCalls.filter(c => c.status === 'completed').length,
      avg_call_duration: AgentAnalyticsService.averageCallDuration(agentCalls),
      call_completion_rate: AgentAnalyticsService.getCompletionRate(agentCalls),
      
      // Lead conversion metrics
      leads_assigned: agentLeads.length,
      qualified_leads: agentLeads.filter(l => l.status === 'qualified').length,
      conversion_rate: AgentAnalyticsService.getConversionRate(agentCalls, agentLeads),
      site_visits: agentLeads.filter(l => l.status === 'site_visit').length,
      closed_deals: agentLeads.filter(l => l.status === 'closed').length,
      
      // Quality metrics
      customer_satisfaction: AgentAnalyticsService.calculateSatisfaction(agentCalls),
      talk_time_quality: AgentAnalyticsService.getTalkTimeQuality(agentCalls),
      engagement_score: AgentAnalyticsService.getEngagementScore(agentCalls),
      
      // Performance insights
      top_performing_hours: AgentAnalyticsService.getTopPerformingHours(agentCalls),
      specialization_performance: AgentAnalyticsService.getSpecializationPerformance(agent, agentCalls),
      improvement_areas: AgentAnalyticsService.getImprovementAreas(agentCalls),
      
      calculated_at: new Date()
    };
  }

  /**
   * Calculate average call duration in seconds
   */
  static averageCallDuration(calls) {
    if (calls.length === 0) return 0;
    const total = calls.reduce((sum, call) => sum + (call.duration || 0), 0);
    return Math.round(total / calls.length);
  }

  /**
   * Get call completion rate percentage
   */
  static getCompletionRate(calls) {
    if (calls.length === 0) return 0;
    const completed = calls.filter(c => c.status === 'completed').length;
    return Math.round((completed / calls.length) * 100);
  }

  /**
   * Calculate conversion rate from calls to qualified leads
   */
  static getConversionRate(calls, leads) {
    if (calls.length === 0) return 0;
    const qualifiedLeads = leads.filter(l => l.status === 'qualified').length;
    return Math.round((qualifiedLeads / calls.length) * 100);
  }

  /**
   * Calculate customer satisfaction (0-100)
   */
  static calculateSatisfaction(calls) {
    if (calls.length === 0) return 50;
    
    const sentiments = calls.map(c => {
      const analysis = c.analysis || {};
      const sentiment = analysis.overall_sentiment || 'neutral';
      return sentiment === 'positive' ? 100 : sentiment === 'neutral' ? 50 : 0;
    });

    return Math.round(sentiments.reduce((a, b) => a + b, 0) / sentiments.length);
  }

  /**
   * Evaluate talk time quality (optimal vs too much/too little)
   */
  static getTalkTimeQuality(calls) {
    if (calls.length === 0) return 50;
    
    const optimalDuration = 600; // 10 minutes ideal
    const durations = calls.map(c => c.duration || 0);
    
    const qualityScores = durations.map(duration => {
      const diff = Math.abs(duration - optimalDuration);
      return Math.max(0, 100 - (diff / optimalDuration) * 50);
    });

    return Math.round(qualityScores.reduce((a, b) => a + b, 0) / qualityScores.length);
  }

  /**
   * Calculate engagement score based on call interactions
   */
  static getEngagementScore(calls) {
    if (calls.length === 0) return 50;

    const scores = calls.map(call => {
      const analysis = call.analysis || {};
      const levels = {
        'high': 100,
        'medium': 70,
        'low': 30
      };
      return levels[analysis.engagement_level] || 50;
    });

    return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  }

  /**
   * Identify peak performing hours
   */
  static getTopPerformingHours(calls) {
    const hourlyScores = {};
    
    calls.forEach(call => {
      const hour = new Date(call.started_at).getHours();
      if (!hourlyScores[hour]) hourlyScores[hour] = { calls: 0, quality: 0 };
      
      hourlyScores[hour].calls++;
      const analysis = call.analysis || {};
      hourlyScores[hour].quality += (analysis.agent_performance || 50);
    });

    // Sort by quality score
    return Object.entries(hourlyScores)
      .map(([hour, stats]) => ({
        hour: parseInt(hour),
        call_count: stats.calls,
        avg_quality: Math.round(stats.quality / stats.calls)
      }))
      .sort((a, b) => b.avg_quality - a.avg_quality)
      .slice(0, 3); // Top 3 hours
  }

  /**
   * Get performance by specialization
   */
  static getSpecializationPerformance(agent, calls) {
    if (!agent.specialization) return null;

    const conversions = calls.filter(c => {
      const analysis = c.analysis || {};
      return analysis.engagement_level === 'high';
    }).length;

    return {
      specialization: agent.specialization,
      calls: calls.length,
      high_engagement: conversions,
      engagement_rate: Math.round((conversions / calls.length) * 100)
    };
  }

  /**
   * Identify areas for improvement
   */
  static getImprovementAreas(calls) {
    const improvements = [];

    const avgDuration = AgentAnalyticsService.averageCallDuration(calls);
    if (avgDuration < 300) improvements.push('Increase call duration - allow more discovery');
    if (avgDuration > 900) improvements.push('Reduce call duration - be more efficient');

    const avgEngagement = AgentAnalyticsService.getEngagementScore(calls);
    if (avgEngagement < 60) improvements.push('Improve engagement - ask better questions');

    const avgSatisfaction = AgentAnalyticsService.calculateSatisfaction(calls);
    if (avgSatisfaction < 60) improvements.push('Improve tone and empathy');

    // Objection handling
    const handleObjections = calls.filter(c => {
      const analysis = c.analysis || {};
      return analysis.objections && analysis.objections.some(o => !o.resolved);
    }).length;

    if (handleObjections > calls.length * 0.3) {
      improvements.push('Improve objection handling techniques');
    }

    return improvements;
  }

  /**
   * Generate performance report
   */
  static generatePerformanceReport(agent, metrics) {
    return {
      agent_id: agent.id,
      agent_name: agent.name,
      report_date: new Date(),
      
      summary: {
        overall_rating: Math.round((metrics.engagement_score + metrics.customer_satisfaction) / 2),
        status: 'performing_well', // Would calculate based on metrics
      },

      metrics,

      recommendations: {
        training_focus: AgentAnalyticsService.getImprovementAreas([]), // Would pass actual calls
        best_practices: AgentAnalyticsService.getBestPractices(metrics)
      }
    };
  }

  /**
   * Get best practices (what's working well)
   */
  static getBestPractices(metrics) {
    const practices = [];

    if (metrics.conversion_rate > 50) {
      practices.push('Strong lead qualification - maintain current approach');
    }

    if (metrics.engagement_score > 80) {
      practices.push('Excellent engagement - could mentor other agents');
    }

    if (metrics.customer_satisfaction > 80) {
      practices.push('Great customer rapport - highly empathetic communication');
    }

    return practices;
  }
}

module.exports = AgentAnalyticsService;
