/**
 * CRM Integration Framework
 * Abstract base class for CRM connectors
 */

class CRMIntegration {
  constructor(config) {
    this.config = config;
    this.provider = null;
    this.authenticated = false;
  }

  /**
   * Authenticate with CRM
   */
  async authenticate() {
    throw new Error('authenticate() must be implemented');
  }

  /**
   * Create or update a lead in CRM
   */
  async syncLead(lead) {
    throw new Error('syncLead() must be implemented');
  }

  /**
   * Fetch leads from CRM
   */
  async fetchLeads(filters = {}) {
    throw new Error('fetchLeads() must be implemented');
  }

  /**
   * Update lead status
   */
  async updateLeadStatus(leadId, status) {
    throw new Error('updateLeadStatus() must be implemented');
  }

  /**
   * Create activity/note in CRM
   */
  async createActivity(leadId, activity) {
    throw new Error('createActivity() must be implemented');
  }

  /**
   * Map internal lead format to CRM format
   */
  mapLeadToCRM(lead) {
    throw new Error('mapLeadToCRM() must be implemented');
  }

  /**
   * Map CRM lead format to internal format
   */
  mapLeadFromCRM(crmLead) {
    throw new Error('mapLeadFromCRM() must be implemented');
  }
}

module.exports = CRMIntegration;
