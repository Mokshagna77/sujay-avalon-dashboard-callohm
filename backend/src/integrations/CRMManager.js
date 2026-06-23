/**
 * CRM Manager
 * Factory and manager for CRM integrations
 */

const SalesforceIntegration = require('./SalesforceIntegration');
const HubSpotIntegration = require('./HubSpotIntegration');

class CRMManager {
  constructor() {
    this.integrations = {};
  }

  /**
   * Initialize a CRM integration
   */
  initializeIntegration(provider, config) {
    let integration;

    switch (provider.toLowerCase()) {
      case 'salesforce':
        integration = new SalesforceIntegration(config);
        break;
      case 'hubspot':
        integration = new HubSpotIntegration(config);
        break;
      case 'follow_up_boss':
        // TODO: Implement FollowUpBossIntegration
        throw new Error('Follow Up Boss integration not yet implemented');
      default:
        throw new Error(`Unknown CRM provider: ${provider}`);
    }

    this.integrations[provider] = integration;
    return integration;
  }

  /**
   * Get active integration
   */
  getIntegration(provider) {
    return this.integrations[provider];
  }

  /**
   * Sync lead across all active integrations
   */
  async syncLeadToAllCRMs(lead) {
    const results = {};

    for (const [provider, integration] of Object.entries(this.integrations)) {
      try {
        results[provider] = await integration.syncLead(lead);
      } catch (error) {
        results[provider] = { success: false, error: error.message };
      }
    }

    return results;
  }

  /**
   * Fetch leads from a specific CRM
   */
  async fetchLeadsFromCRM(provider, filters = {}) {
    const integration = this.getIntegration(provider);
    if (!integration) throw new Error(`No integration for ${provider}`);

    return await integration.fetchLeads(filters);
  }

  /**
   * Sync lead status across all CRMs
   */
  async updateLeadStatusInAllCRMs(lead, status) {
    const results = {};

    for (const [provider, integration] of Object.entries(this.integrations)) {
      if (lead.crm_data && lead.crm_data.provider === provider) {
        try {
          results[provider] = await integration.updateLeadStatus(lead.crm_data.crm_id, status);
        } catch (error) {
          results[provider] = false;
        }
      }
    }

    return results;
  }

  /**
   * Create activity across all CRMs
   */
  async createActivityInAllCRMs(lead, activity) {
    const results = {};

    for (const [provider, integration] of Object.entries(this.integrations)) {
      if (lead.crm_data && lead.crm_data.provider === provider) {
        try {
          results[provider] = await integration.createActivity(lead.crm_data.crm_id, activity);
        } catch (error) {
          results[provider] = false;
        }
      }
    }

    return results;
  }

  /**
   * Get sync status for a lead across all CRMs
   */
  getSyncStatus(lead) {
    return {
      lead_id: lead.id,
      last_synced: lead.crm_data?.synced_at,
      synced_to: lead.crm_data?.provider,
      status: lead.crm_data ? 'synced' : 'not_synced'
    };
  }
}

module.exports = new CRMManager();
