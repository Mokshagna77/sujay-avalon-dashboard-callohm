/**
 * HubSpot CRM Integration
 */

const CRMIntegration = require('./CRMIntegration');

class HubSpotIntegration extends CRMIntegration {
  constructor(config) {
    super(config);
    this.provider = 'hubspot';
    this.baseUrl = 'https://api.hubapi.com';
    this.apiKey = config.api_key;
    this.authenticated = !!config.api_key;
  }

  /**
   * Sync lead to HubSpot
   */
  async syncLead(lead) {
    const hubspotContact = this.mapLeadToCRM(lead);

    try {
      const endpoint = lead.crm_data?.crm_id
        ? `${this.baseUrl}/crm/v3/objects/contacts/${lead.crm_data.crm_id}`
        : `${this.baseUrl}/crm/v3/objects/contacts`;

      const method = lead.crm_data?.crm_id ? 'PATCH' : 'POST';

      const response = await fetch(endpoint, {
        method,
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          properties: hubspotContact
        })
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
      console.error('HubSpot sync error:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Fetch leads from HubSpot
   */
  async fetchLeads(filters = {}) {
    try {
      const response = await fetch(
        `${this.baseUrl}/crm/v3/objects/contacts?limit=100&properties=firstname,lastname,phone,email`,
        {
          headers: { 'Authorization': `Bearer ${this.apiKey}` }
        }
      );

      const data = await response.json();
      return data.results.map(contact => this.mapLeadFromCRM(contact));
    } catch (error) {
      console.error('HubSpot fetch error:', error);
      return [];
    }
  }

  /**
   * Update lead status in HubSpot
   */
  async updateLeadStatus(leadId, status) {
    const statusMap = {
      'new': 'subscriber',
      'contacted': 'lead',
      'qualified': 'qualified_lead',
      'unqualified': 'disqualified_lead',
      'closed': 'customer'
    };

    try {
      const response = await fetch(
        `${this.baseUrl}/crm/v3/objects/contacts/${leadId}`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            properties: {
              lifecyclestage: statusMap[status] || status
            }
          })
        }
      );

      return response.ok;
    } catch (error) {
      console.error('HubSpot status update error:', error);
      return false;
    }
  }

  /**
   * Create activity/note in HubSpot
   */
  async createActivity(leadId, activity) {
    try {
      const response = await fetch(
        `${this.baseUrl}/crm/v3/objects/notes`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            properties: {
              hs_note_body: activity.description
            },
            associations: [
              {
                types: [{ associationCategory: 'HUBSPOT_DEFINED', associationTypeId: 202 }],
                id: leadId
              }
            ]
          })
        }
      );

      return response.ok;
    } catch (error) {
      console.error('HubSpot activity error:', error);
      return false;
    }
  }

  /**
   * Map internal lead to HubSpot format
   */
  mapLeadToCRM(lead) {
    return {
      firstname: lead.name?.split(' ')[0] || '',
      lastname: lead.name?.split(' ').slice(1).join(' ') || '',
      phone: lead.phone,
      email: lead.email,
      lifecyclestage: this.mapStatus(lead.status),
      hs_lead_status: lead.status,
      notes_next_activity_date: lead.next_followup?.toISOString()
    };
  }

  /**
   * Map HubSpot contact to internal format
   */
  mapLeadFromCRM(hubspotContact) {
    const props = hubspotContact.properties;
    return {
      id: hubspotContact.id,
      name: `${props.firstname?.value || ''} ${props.lastname?.value || ''}`,
      phone: props.phone?.value,
      email: props.email?.value,
      crm_data: {
        provider: 'hubspot',
        crm_id: hubspotContact.id,
        synced_at: new Date()
      }
    };
  }

  mapStatus(internalStatus) {
    const statusMap = {
      'new': 'subscriber',
      'contacted': 'lead',
      'qualified': 'qualified_lead',
      'unqualified': 'disqualified_lead',
      'closed': 'customer'
    };
    return statusMap[internalStatus] || 'lead';
  }
}

module.exports = HubSpotIntegration;
