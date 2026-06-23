/**
 * Salesforce CRM Integration
 */

const CRMIntegration = require('./CRMIntegration');

class SalesforceIntegration extends CRMIntegration {
  constructor(config) {
    super(config);
    this.provider = 'salesforce';
    this.baseUrl = config.instance_url;
    this.apiVersion = 'v58.0';
  }

  /**
   * Authenticate with Salesforce using OAuth
   */
  async authenticate() {
    try {
      const response = await fetch(`${this.baseUrl}/services/oauth2/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'password',
          client_id: this.config.client_id,
          client_secret: this.config.client_secret,
          username: this.config.username,
          password: this.config.password
        })
      });

      const data = await response.json();
      this.accessToken = data.access_token;
      this.authenticated = true;
      return true;
    } catch (error) {
      console.error('Salesforce authentication failed:', error);
      return false;
    }
  }

  /**
   * Sync lead to Salesforce
   */
  async syncLead(lead) {
    if (!this.authenticated) await this.authenticate();

    const salesforceLead = this.mapLeadToCRM(lead);

    try {
      const endpoint = lead.crm_data?.crm_id
        ? `${this.baseUrl}/services/data/${this.apiVersion}/sobjects/Lead/${lead.crm_data.crm_id}`
        : `${this.baseUrl}/services/data/${this.apiVersion}/sobjects/Lead`;

      const method = lead.crm_data?.crm_id ? 'PATCH' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Authorization': `Bearer ${this.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(salesforceLead)
      });

      if (response.ok) {
        const data = await response.json();
        return {
          success: true,
          crm_id: data.id,
          synced_at: new Date()
        };
      }

      return { success: false, error: response.statusText };
    } catch (error) {
      console.error('Salesforce sync error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Fetch leads from Salesforce
   */
  async fetchLeads(filters = {}) {
    if (!this.authenticated) await this.authenticate();

    try {
      const query = `SELECT Id, FirstName, LastName, Phone, Email, Company, Status, LeadSource FROM Lead`;
      const endpoint = `${this.baseUrl}/services/data/${this.apiVersion}/query?q=${encodeURIComponent(query)}`;

      const response = await fetch(endpoint, {
        headers: { 'Authorization': `Bearer ${this.accessToken}` }
      });

      const data = await response.json();
      return data.records.map(record => this.mapLeadFromCRM(record));
    } catch (error) {
      console.error('Salesforce fetch error:', error);
      return [];
    }
  }

  /**
   * Update lead status in Salesforce
   */
  async updateLeadStatus(leadId, status) {
    if (!this.authenticated) await this.authenticate();

    const statusMap = {
      'new': 'Open - Not Contacted',
      'contacted': 'Open - Not Contacted',
      'qualified': 'Qualified',
      'unqualified': 'Unqualified',
      'closed': 'Closed - Converted'
    };

    try {
      const response = await fetch(
        `${this.baseUrl}/services/data/${this.apiVersion}/sobjects/Lead/${leadId}`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            Status: statusMap[status] || status
          })
        }
      );

      return response.ok;
    } catch (error) {
      console.error('Salesforce status update error:', error);
      return false;
    }
  }

  /**
   * Create activity/task in Salesforce
   */
  async createActivity(leadId, activity) {
    if (!this.authenticated) await this.authenticate();

    try {
      const response = await fetch(
        `${this.baseUrl}/services/data/${this.apiVersion}/sobjects/Task`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            WhoId: leadId,
            Subject: activity.subject,
            Description: activity.description,
            ActivityDate: activity.due_date
          })
        }
      );

      return response.ok;
    } catch (error) {
      console.error('Salesforce activity error:', error);
      return false;
    }
  }

  /**
   * Map internal lead to Salesforce format
   */
  mapLeadToCRM(lead) {
    return {
      FirstName: lead.name?.split(' ')[0] || '',
      LastName: lead.name?.split(' ').slice(1).join(' ') || '',
      Phone: lead.phone,
      Email: lead.email,
      Company: 'Not Specified',
      Status: this.mapStatus(lead.status),
      LeadSource: lead.source?.channel || 'Web',
      Description: `Budget: $${lead.preferences?.budget_min} - $${lead.preferences?.budget_max}\nTimeline: ${lead.preferences?.timeline}`
    };
  }

  /**
   * Map Salesforce lead to internal format
   */
  mapLeadFromCRM(salesforceLead) {
    return {
      id: salesforceLead.Id,
      name: `${salesforceLead.FirstName} ${salesforceLead.LastName}`,
      phone: salesforceLead.Phone,
      email: salesforceLead.Email,
      crm_data: {
        provider: 'salesforce',
        crm_id: salesforceLead.Id,
        synced_at: new Date()
      }
    };
  }

  mapStatus(internalStatus) {
    const statusMap = {
      'new': 'Open - Not Contacted',
      'contacted': 'Open - Not Contacted',
      'qualified': 'Qualified',
      'unqualified': 'Unqualified',
      'closed': 'Closed - Converted'
    };
    return statusMap[internalStatus] || 'Open - Not Contacted';
  }
}

module.exports = SalesforceIntegration;
