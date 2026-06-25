/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ModelOption } from '../types';

// =====================================================================
//  Universal AI Provider System - Secure Gateway Edition
//  -------------------------------------------------------------------
//  All requests are now routed through the secure backend API gateway.
//  Direct browser-to-provider calls are removed to protect API keys.
// =====================================================================

export type ProviderProtocol = 'openai' | 'anthropic';

export type Capability =
  | 'text'
  | 'vision'
  | 'image'
  | 'embeddings'
  | 'speech'
  | 'transcription'
  | 'reasoning';

export interface ProviderDefinition {
  id: string;
  name: string;
  defaultBaseUrl: string;
  models: string[];
  protocol: ProviderProtocol;
  hint: string;
  keysUrl: string;
  capabilities: Capability[];
  envVars: string[];
  custom?: boolean;
  userDefined?: boolean;
}

const C_TEXT: Capability[] = ['text', 'reasoning'];
const C_FULL: Capability[] = ['text', 'vision', 'reasoning'];

// API Gateway Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

export const BUILTIN_PROVIDERS: ProviderDefinition[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    defaultBaseUrl: 'https://api.openai.com/v1',
    models: ['gpt-4o', 'gpt-4o-mini', 'gpt-4-turbo', 'o1', 'o1-mini'],
    protocol: 'openai',
    hint: 'نماذج GPT-4o و o1 من OpenAI عبر البوابة الآمنة.',
    keysUrl: 'https://platform.openai.com/api-keys',
    capabilities: ['text', 'vision', 'image', 'embeddings', 'speech', 'transcription', 'reasoning'],
    envVars: ['OPENAI_API_KEY'],
  },
  {
    id: 'anthropic',
    name: 'Anthropic Claude',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    models: ['claude-3-5-sonnet-20241022', 'claude-3-5-haiku-20241022', 'claude-3-opus-20240229'],
    protocol: 'anthropic',
    hint: 'نماذج Claude عبر البوابة الآمنة (لا حاجة لصلاحية المتصفح المباشرة).',
    keysUrl: 'https://console.anthropic.com/settings/keys',
    capabilities: C_FULL,
    envVars: ['ANTHROPIC_API_KEY'],
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
    models: ['gemini-2.0-flash', 'gemini-1.5-pro', 'gemini-1.5-flash'],
    protocol: 'openai',
    hint: 'نماذج Gemini عبر البوابة الآمنة.',
    keysUrl: 'https://aistudio.google.com/app/apikey',
    capabilities: ['text', 'vision', 'image', 'embeddings', 'reasoning'],
    envVars: ['GOOGLE_API_KEY', 'GEMINI_API_KEY'],
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    models: ['openai/gpt-4o', 'anthropic/claude-3.5-sonnet', 'meta-llama/llama-3.3-70b-instruct'],
    protocol: 'openai',
    hint: 'بوابة موحدة لمئات النماذج عبر البوابة الآمنة.',
    keysUrl: 'https://openrouter.ai/keys',
    capabilities: C_FULL,
    envVars: ['OPENROUTER_API_KEY'],
  },
  {
    id: 'groq',
    name: 'Groq',
    defaultBaseUrl: 'https://api.groq.com/openai/v1',
    models: ['llama-3.3-70b-versatile', 'llama-3.1-8b-instant'],
    protocol: 'openai',
    hint: 'استدلال فائق السرعة عبر البوابة الآمنة.',
    keysUrl: 'https://console.groq.com/keys',
    capabilities: C_TEXT,
    envVars: ['GROQ_API_KEY'],
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    defaultBaseUrl: 'https://api.deepseek.com/v1',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    protocol: 'openai',
    hint: 'نماذج DeepSeek عبر البوابة الآمنة.',
    keysUrl: 'https://platform.deepseek.com/api_keys',
    capabilities: C_TEXT,
    envVars: ['DEEPSEEK_API_KEY'],
  },
  {
    id: 'mistral',
    name: 'Mistral',
    defaultBaseUrl: 'https://api.mistral.ai/v1',
    models: ['mistral-large-latest', 'mistral-small-latest'],
    protocol: 'openai',
    hint: 'نماذج Mistral عبر البوابة الآمنة.',
    keysUrl: 'https://console.mistral.ai/api-keys',
    capabilities: C_FULL,
    envVars: ['MISTRAL_API_KEY'],
  },
];

const USER_PROVIDERS_KEY = 'moataz-ai-user-providers';

const readUserProviders = (): ProviderDefinition[] => {
  try {
    const raw = localStorage.getItem(USER_PROVIDERS_KEY);
    if (raw) return JSON.parse(raw) as ProviderDefinition[];
  } catch { /* ignore */ }
  return [];
};

export const getAllProviders = (): ProviderDefinition[] => [
  ...BUILTIN_PROVIDERS,
  ...readUserProviders(),
];

export const getProviderDefinition = (id: string): ProviderDefinition =>
  getAllProviders().find((p) => p.id === id) || BUILTIN_PROVIDERS[0];

// ---------------------------------------------------------------------
//  Per-provider configuration (localStorage).
// ---------------------------------------------------------------------
export interface ProviderConfig {
  apiKey: string;
  baseUrl: string;
  model: string;
  enabled?: boolean;
}

const SETTINGS_KEY = 'moataz-ai-provider-settings';
const ACTIVE_KEY = 'moataz-ai-active-provider';
const ROUTER_KEY = 'moataz-ai-router';

const readSettings = (): Record<string, ProviderConfig> => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return {};
};

const writeSettings = (settings: Record<string, ProviderConfig>): void => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

export const getActiveProviderId = (): string =>
  localStorage.getItem(ACTIVE_KEY) || 'openai';

export const setActiveProviderId = (id: string): void => {
  localStorage.setItem(ACTIVE_KEY, id);
};

export const getProviderConfig = (id: string): ProviderConfig => {
  const def = getProviderDefinition(id);
  const stored = readSettings()[id];
  return {
    apiKey: stored?.apiKey ?? '',
    baseUrl: stored?.baseUrl ?? def.defaultBaseUrl,
    model: stored?.model ?? def.models[0] ?? '',
    enabled: stored?.enabled ?? true,
  };
};

export const saveProviderConfig = (id: string, config: ProviderConfig): void => {
  const settings = readSettings();
  settings[id] = {
    apiKey: config.apiKey.trim(),
    baseUrl: config.baseUrl.trim(),
    model: config.model.trim(),
    enabled: config.enabled ?? true,
  };
  writeSettings(settings);
};

export const isProviderConfigured = (id: string): boolean => {
  // In the new system, providers are "configured" if they exist in the backend
  // or if the user has provided a local key (optional if backend has it).
  return true; 
};

export const isProviderEnabled = (id: string): boolean => {
  const cfg = readSettings()[id];
  return cfg?.enabled ?? true;
};

// ---------------------------------------------------------------------
//  Smart router settings.
// ---------------------------------------------------------------------
export interface RouterSettings {
  auto: boolean;
  strategy: 'fastest' | 'cheapest' | 'largest' | 'reasoning';
  failover: boolean;
}

export const getRouterSettings = (): RouterSettings => {
  try {
    const raw = localStorage.getItem(ROUTER_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  return { auto: false, strategy: 'fastest', failover: true };
};

export const saveRouterSettings = (settings: RouterSettings): void => {
  localStorage.setItem(ROUTER_KEY, JSON.stringify(settings));
};

// ---------------------------------------------------------------------
//  API Gateway Calls
// ---------------------------------------------------------------------

export interface ModelInfo {
  id: string;
  provider: string;
}

export async function listModels(id: string): Promise<ModelInfo[]> {
  const res = await fetch(`${API_BASE_URL}/models/${id}`);
  if (!res.ok) throw new Error(`خطأ في جلب النماذج: ${res.status}`);
  const json = await res.json();
  return (json.data || []).map((m: any) => ({ id: m.id, provider: id }));
}

export interface StreamPayload {
  model?: string;
  messages: { role: string; content: string | any[] }[];
  temperature?: number;
}

export type StreamErrorType = 'unauthorized' | 'ratelimit' | 'server' | 'network' | 'timeout' | 'error' | 'no_provider';

export interface ProviderError {
  type: StreamErrorType;
  message: string;
  status?: number;
}

export const ERROR_META: Record<string, { label: string; hint: string }> = {
  unauthorized: { label: 'مفتاح غير صالح', hint: 'تحقق من إعدادات الخادم.' },
  ratelimit: { label: 'تجاوز الحد', hint: 'انتظر قليلاً أو بدّل المزود.' },
  server: { label: 'خطأ خادم', hint: 'مشكلة في المزود أو البوابة.' },
  network: { label: 'خطأ شبكة', hint: 'تأكد من اتصالك بالإنترنت.' },
  timeout: { label: 'انتهت المهلة', hint: 'الخادم استغرق وقتاً طويلاً.' },
  error: { label: 'خطأ غير معروف', hint: 'أعد المحاولة لاحقاً.' },
};

export const errorLabel = (type: string) => ERROR_META[type]?.label || 'خطأ';
export const errorHint = (type: string) => ERROR_META[type]?.hint || '';

export async function executeStream(
  payload: StreamPayload,
  onChunk: (t: string) => void,
  onComplete: (full: string) => void,
  onError: (type: StreamErrorType, message: string, error?: ProviderError) => void
): Promise<void> {
  const providerId = getActiveProviderId();
  const router = getRouterSettings();
  
  try {
    const response = await fetch(`${API_BASE_URL}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        providerId,
        failover: router.failover,
        ...payload
      }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({ error: 'Unknown error' }));
      onError('server', err.error || `HTTP ${response.status}`);
      return;
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    let fullText = '';

    if (!reader) throw new Error('No reader');

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      
      const chunk = decoder.decode(value);
      const lines = chunk.split('\n');
      
      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const data = line.slice(6);
          if (data === '[DONE]') continue;
          try {
            const json = JSON.parse(data);
            const content = json.choices?.[0]?.delta?.content || 
                           (json.type === 'content_block_delta' ? json.delta?.text : '');
            if (content) {
              fullText += content;
              onChunk(content);
            }
          } catch (e) { /* ignore partial JSON */ }
        }
      }
    }
    onComplete(fullText);
  } catch (err: any) {
    onError('network', err.message);
  }
}

export async function testConnection(providerId: string): Promise<{ ok: boolean; message: string; latency?: number }> {
  const start = Date.now();
  try {
    const res = await fetch(`${API_BASE_URL}/test/${providerId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const latency = Date.now() - start;
    if (res.ok) return { ok: true, message: 'تم الاتصال بنجاح عبر البوابة الآمنة', latency };
    const err = await res.json();
    return { ok: false, message: err.error || 'فشل الاتصال', latency };
  } catch (err: any) {
    return { ok: false, message: err.message };
  }
}

// Re-export constants for UI
export const AVAILABLE_MODELS: ModelOption[] = [
  { id: 'gpt-4o', name: 'GPT-4o', arabicName: 'جي بي تي 4o', description: 'النموذج الأكثر ذكاءً', badge: 'ذكي', maxTokensText: '128K' },
  { id: 'claude-3-5-sonnet-20241022', name: 'Claude 3.5 Sonnet', arabicName: 'كلود 3.5 سونيت', description: 'الإبداع والدقة', badge: 'رائد', maxTokensText: '200K' }
];

export const hasEnvKey = (id: string) => true; // Always true in the gateway model
export const addUserProvider = () => {};
export const deleteUserProvider = () => {};
