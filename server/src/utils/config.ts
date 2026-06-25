import dotenv from 'dotenv';
dotenv.config();

export interface ProviderConfig {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string | undefined;
  protocol: 'openai' | 'anthropic';
}

export const getProvidersConfig = (): Record<string, ProviderConfig> => {
  return {
    openai: {
      id: 'openai',
      name: 'OpenAI',
      baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
      apiKey: process.env.OPENAI_API_KEY,
      protocol: 'openai'
    },
    anthropic: {
      id: 'anthropic',
      name: 'Anthropic Claude',
      baseUrl: process.env.ANTHROPIC_BASE_URL || 'https://api.anthropic.com/v1',
      apiKey: process.env.ANTHROPIC_API_KEY,
      protocol: 'anthropic'
    },
    gemini: {
      id: 'gemini',
      name: 'Google Gemini',
      baseUrl: process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/openai',
      apiKey: process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY,
      protocol: 'openai'
    },
    groq: {
      id: 'groq',
      name: 'Groq',
      baseUrl: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1',
      apiKey: process.env.GROQ_API_KEY,
      protocol: 'openai'
    },
    openrouter: {
      id: 'openrouter',
      name: 'OpenRouter',
      baseUrl: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
      apiKey: process.env.OPENROUTER_API_KEY,
      protocol: 'openai'
    },
    deepseek: {
      id: 'deepseek',
      name: 'DeepSeek',
      baseUrl: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
      apiKey: process.env.DEEPSEEK_API_KEY,
      protocol: 'openai'
    },
    mistral: {
      id: 'mistral',
      name: 'Mistral',
      baseUrl: process.env.MISTRAL_BASE_URL || 'https://api.mistral.ai/v1',
      apiKey: process.env.MISTRAL_API_KEY,
      protocol: 'openai'
    }
  };
};

export const getProviderConfig = (providerId: string): ProviderConfig | undefined => {
  const configs = getProvidersConfig();
  return configs[providerId];
};
