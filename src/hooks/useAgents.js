// src/hooks/useAgents.js
import { useState, useEffect } from "react";
import { MOCK_MODE } from "../api/callohm";
import * as mock from "../api/mockData";
import * as api from "../api/agents";

// Mock agent data for demo mode
export const MOCK_AGENTS = [
  {
    agent_id: "agent_7301kre8092ze8atcgjza3bf04kk",
    name: "Real Estate Specialist",
    description: "Expert in property sales and client consultations",
    conversation_config: {
      agent: {
        prompt: "You are a professional real estate agent helping clients find their dream home. You specialize in {property_type} properties in {location} with budget range {budget}.",
        first_message: "Hello! I'm your real estate specialist. How can I help you find your perfect property today?",
        language: "en"
      },
      tts: {
        model_id: "eleven_multilingual_v2",
        voice_id: "EXAVITQu4vr4xnSDxMaL"
      }
    },
    created_at_unix: 1716892800,
    updated_at_unix: 1716979200
  },
  {
    agent_id: "agent_contacts_support_123",
    name: "Customer Support Bot",
    description: "Handles customer inquiries and support tickets",
    conversation_config: {
      agent: {
        prompt: "You are a helpful customer support agent for a real estate company. You help clients with {inquiry_type} questions about our services.",
        first_message: "Hi there! How can I assist you with our real estate services today?",
        language: "en"
      },
      tts: {
        model_id: "eleven_multilingual_v2",
        voice_id: "TX3LPaxmHKxFdv7VOQHJ"
      }
    },
    created_at_unix: 1716806400,
    updated_at_unix: 1716892800
  },
  {
    agent_id: "agent_lead_qualifier_456",
    name: "Lead Qualifier",
    description: "Qualifies and scores incoming leads based on criteria",
    conversation_config: {
      agent: {
        prompt: "You are a lead qualification specialist for a real estate firm. You gather information about {lead_needs} to determine if they are a qualified prospect.",
        first_message: "Hello! I'm here to help you find the right property. Could you tell me what you're looking for in a home?",
        language: "en"
      },
      tts: {
        model_id: "eleven_multilingual_v2",
        voice_id: "YoZ0q6MxZVGoOUQv1BWZ"
      }
    },
    created_at_unix: 1716720000,
    updated_at_unix: 1716806400
  }
];

function useAsync(asyncFn, mockValue, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const run = MOCK_MODE
      ? Promise.resolve(mockValue)
      : asyncFn();
    run
      .then((d) => { if (!cancelled) { setData(d); setLoading(false); } })
      .catch((e) => { if (!cancelled) { setError(e.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, deps);

  return { data, loading, error };
}

export function useAgents() {
  return useAsync(api.listAllAgents, { agents: MOCK_AGENTS });
}

export function useAgent(agentId) {
  return useAsync(() => api.getAgent(agentId), null, [agentId]);
}