/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * =====================================================================
 *  PROVIDER DISCOVERY ENGINE
 *  -------------------------------------------------------------------
 *  Adds capabilities ON TOP of the existing provider registry:
 *   - API Inspector      : detect provider/models/capabilities from a key + URL
 *   - Provider Discovery : scan configured endpoints and import what is missing
 *   - Model Sync         : merge models without duplicating or overwriting
 *   - OpenModel          : register the OpenModel gateway only if absent
 *
 *  RULES (never violated):
 *   - never recreate an existing provider
 *   - never duplicate models
 *   - never overwrite user configuration / API keys / routing
 *   - only ADD what is missing, only UPDATE what is outdated
 * =====================================================================
 */

import {
  BUILTIN_PROVIDERS,
  ProviderDefinition,
  ProviderConfig,
  ProviderProtocol,
  Capability,
  ModelInfo,
  getAllProviders,
  getProviderDefinition,
  getProviderConfig,
  saveProviderConfig,
  addUserProvider,
  isProviderConfigured,
} from './api';

// ---------------------------------------------------------------------
//  Helpers
// ---------------------------------------------------------------------
const joinUrl = (base: string, path: string): string =>
  `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`;

const hostOf = (url: string): string => {
  try {
    return new URL(url).host.toLowerCase();
  } catch {
    return '';
  }
};

/** Infer capabilities from a model id using common naming conventions. */
export const inferCapabilities = (modelId: string): Capability[] => {
  const id = modelId.toLowerCase();
  const caps = new Set<Capability>(['text']);
  if (/(vision|vl|-v\b|4o|gemini|grok-.*vision|llava|pixtral|multimodal)/.test(id)) caps.add('vision');
  if (/(o1|o3|o4|r1|reason|thinking|deepseek-r|qwq)/.test(id)) caps.add('reasoning');
  if (/(embed|embedding|bge|e5)/.test(id)) caps.add('embeddings');
  if (/(whisper|transcribe|stt)/.test(id)) caps.add('transcription');
  if (/(tts|speech|audio)/.test(id)) caps.add('speech');
  if (/(dall-e|image|flux|sdxl|stable-diffusion|imagen)/.test(id)) caps.add('image');
  return Array.from(caps);
};

const headersFor = (
  protocol: ProviderProtocol,
  apiKey: string
): Record<string, string> => {
  if (protocol === 'anthropic') {
    return {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    };
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
  };
};

// =====================================================================
//  API INSPECTOR
//  When the user enters { apiKey, baseUrl } we determine the provider,
//  its models and capabilities. We NEVER create a duplicate provider:
//  if the host matches a known provider we link to it, otherwise we
//  propose a brand-new provider.
// =====================================================================
export interface InspectionResult {
  /** Existing provider matched by host, or null when brand-new. */
  matchedProviderId: string | null;
  /** Provider id that will be used (existing or freshly generated). */
  providerId: string;
  providerName: string;
  baseUrl: string;
  protocol: ProviderProtocol;
  models: ModelInfo[];
  capabilities: Capability[];
  isNew: boolean;
}

/** Find an existing provider (built-in or user) whose host matches a URL. */
export const matchProviderByUrl = (baseUrl: string): ProviderDefinition | null => {
  const host = hostOf(baseUrl);
  if (!host) return null;
  return (
    getAllProviders().find((p) => {
      if (p.custom || !p.defaultBaseUrl) return false;
      const ph = hostOf(p.defaultBaseUrl);
      return !!ph && (ph === host || host.endsWith(ph) || ph.endsWith(host));
    }) || null
  );
};

const slugFromHost = (host: string): string =>
  host
    .replace(/^api\./, '')
    .replace(/\.(com|ai|net|io|org|cn|co|xyz|dev)(\.[a-z]+)?$/i, '')
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'custom-provider';

const titleFromHost = (host: string): string => {
  const slug = slugFromHost(host);
  return slug
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join(' ');
};

/**
 * Probe an endpoint and describe the provider behind it.
 * Detects protocol, lists models and infers capabilities.
 */
export async function inspectEndpoint(
  apiKey: string,
  baseUrl: string,
  protocolHint?: ProviderProtocol
): Promise<InspectionResult> {
  const cleanBase = baseUrl.trim().replace(/\/+$/, '');
  if (!cleanBase) throw new Error('Base URL مطلوب.');

  const host = hostOf(cleanBase);
  const matched = matchProviderByUrl(cleanBase);
  const protocol: ProviderProtocol =
    protocolHint ||
    matched?.protocol ||
    (host.includes('anthropic') ? 'anthropic' : 'openai');

  // Anthropic does not expose a public /models listing for browser use;
  // fall back to the matched definition's models when available.
  let models: ModelInfo[] = [];
  if (protocol === 'openai') {
    const res = await fetch(joinUrl(cleanBase, 'models'), {
      headers: headersFor(protocol, apiKey),
    });
    if (!res.ok) {
      const txt = await res.text().catch(() => '');
      if (res.status === 401 || res.status === 403) {
        throw new Error('المفتاح غير صالح أو لا يملك صلاحية الوصول.');
      }
      throw new Error(`تعذر فحص النقطة (خطأ ${res.status}): ${txt.slice(0, 140)}`);
    }
    const json = await res.json();
    const data = json.data || json.models || [];
    models = data
      .map((m: any) => ({
        id: m.id || m.name,
        provider: matched?.id || slugFromHost(host),
        contextWindow: m.context_length || m.context_window,
      }))
      .filter((m: ModelInfo) => !!m.id);
  } else if (matched) {
    models = matched.models.map((id) => ({ id, provider: matched.id }));
  }

  // Aggregate capabilities from discovered models (+ matched declaration).
  const capSet = new Set<Capability>(matched?.capabilities || ['text']);
  for (const m of models) inferCapabilities(m.id).forEach((c) => capSet.add(c));

  const providerId = matched?.id || slugFromHost(host);
  const providerName = matched?.name || titleFromHost(host);

  return {
    matchedProviderId: matched?.id ?? null,
    providerId,
    providerName,
    baseUrl: cleanBase,
    protocol,
    models,
    capabilities: Array.from(capSet),
    isNew: !matched,
  };
}

/**
 * Apply an inspection result.
 *  - existing provider  -> link the API key (preserve everything else)
 *  - new provider       -> create a user-defined provider
 * Returns the provider id that now holds the key. Never duplicates.
 */
export function applyInspection(
  result: InspectionResult,
  apiKey: string,
  preferredModel?: string
): string {
  const id = result.providerId;

  if (!result.isNew) {
    // Link the key to the existing provider WITHOUT touching base URL / model
    // unless they are currently empty (preserve user configuration).
    const cfg = getProviderConfig(id);
    saveProviderConfig(id, {
      ...cfg,
      apiKey: apiKey.trim() || cfg.apiKey,
      baseUrl: cfg.baseUrl || result.baseUrl,
      model: cfg.model || preferredModel || result.models[0]?.id || cfg.model,
    });
  } else {
    // Create a brand-new user-defined provider.
    addUserProvider({
      id,
      name: result.providerName,
      defaultBaseUrl: result.baseUrl,
      models: result.models.slice(0, 50).map((m) => m.id),
      protocol: result.protocol,
      hint: 'مزود تم اكتشافه تلقائياً عبر فاحص الـ API.',
      keysUrl: '',
      capabilities: result.capabilities,
      envVars: [],
    });
    saveProviderConfig(id, {
      apiKey: apiKey.trim(),
      baseUrl: result.baseUrl,
      model: preferredModel || result.models[0]?.id || '',
      enabled: true,
    });
  }

  // Persist the discovered models for the provider (merge, never overwrite).
  if (result.models.length) {
    syncModels(id, result.models.map((m) => m.id));
  }
  return id;
}

// =====================================================================
//  MODEL SYNCHRONIZATION
//  Discovered models are stored separately so the static catalogue and
//  any custom model names the user added are always preserved.
// =====================================================================
const SYNCED_MODELS_KEY = 'moataz-ai-synced-models';

type SyncedMap = Record<string, string[]>;

const readSynced = (): SyncedMap => {
  try {
    const raw = localStorage.getItem(SYNCED_MODELS_KEY);
    if (raw) return JSON.parse(raw) as SyncedMap;
  } catch {
    /* ignore */
  }
  return {};
};

const writeSynced = (map: SyncedMap): void =>
  localStorage.setItem(SYNCED_MODELS_KEY, JSON.stringify(map));

/** Models discovered for a provider (excludes the static catalogue). */
export const getSyncedModels = (providerId: string): string[] =>
  readSynced()[providerId] || [];

/**
 * Merge newly discovered model ids into a provider.
 * - never duplicates
 * - never removes existing entries
 * Returns how many were newly added and the total tracked.
 */
export function syncModels(
  providerId: string,
  discovered: string[]
): { added: number; total: number } {
  const map = readSynced();
  const existingSynced = map[providerId] || [];
  const staticModels = getProviderDefinition(providerId).models;
  const known = new Set([...staticModels, ...existingSynced]);

  let added = 0;
  for (const id of discovered) {
    const clean = id.trim();
    if (clean && !known.has(clean)) {
      known.add(clean);
      existingSynced.push(clean);
      added += 1;
    }
  }
  map[providerId] = existingSynced;
  writeSynced(map);
  return { added, total: staticModels.length + existingSynced.length };
}

/**
 * Remove models that are no longer available (only after confirmation).
 * Static catalogue entries are never removed.
 */
export function pruneModels(providerId: string, availableIds: string[]): number {
  const map = readSynced();
  const before = map[providerId] || [];
  const available = new Set(availableIds);
  const after = before.filter((id) => available.has(id));
  map[providerId] = after;
  writeSynced(map);
  return before.length - after.length;
}

/** Full model list for a provider: static catalogue + synced, de-duplicated. */
export const getMergedModels = (providerId: string): string[] => {
  const staticModels = getProviderDefinition(providerId).models;
  const synced = getSyncedModels(providerId);
  return Array.from(new Set([...staticModels, ...synced]));
};

// =====================================================================
//  OPENMODEL INTEGRATION
//  Register the OpenModel gateway only when it is not already present.
// =====================================================================
export const OPENMODEL_DEF: ProviderDefinition = {
  id: 'openmodel',
  name: 'OpenModel',
  defaultBaseUrl: 'https://api.openmodel.ai/v1',
  models: [],
  protocol: 'openai',
  hint: 'بوابة OpenModel الموحدة — يتم استيراد النماذج تلقائياً.',
  keysUrl: 'https://openmodel.ai',
  capabilities: ['text', 'vision', 'reasoning'],
  envVars: ['OPENMODEL_API_KEY'],
};

/** True when OpenModel is already known (built-in or user-defined). */
export const openModelExists = (): boolean =>
  getAllProviders().some((p) => p.id === 'openmodel') ||
  BUILTIN_PROVIDERS.some((p) => p.id === 'openmodel');

/**
 * Ensure OpenModel exists. Adds it only if missing; preserves config when
 * it already exists. Returns true when it was newly created.
 */
export function ensureOpenModel(): boolean {
  if (openModelExists()) return false;
  addUserProvider({ ...OPENMODEL_DEF });
  return true;
}

// =====================================================================
//  AUTOMATIC PROVIDER DISCOVERY AGENT
//  Scans every configured + reachable provider and imports the models
//  that are currently missing. Existing data is always preserved.
// =====================================================================
export interface DiscoveryReport {
  providerId: string;
  providerName: string;
  added: number;
  total: number;
  ok: boolean;
  message?: string;
}

/** Run a single discovery pass over all configured providers. */
export async function runDiscovery(
  onProgress?: (report: DiscoveryReport) => void
): Promise<DiscoveryReport[]> {
  const reports: DiscoveryReport[] = [];
  const providers = getAllProviders().filter(
    (p) => !p.custom && isProviderConfigured(p.id)
  );

  for (const def of providers) {
    const cfg = getProviderConfig(def.id);
    let report: DiscoveryReport;
    try {
      const result = await inspectEndpoint(cfg.apiKey, cfg.baseUrl || def.defaultBaseUrl, def.protocol);
      const { added, total } = syncModels(def.id, result.models.map((m) => m.id));
      report = { providerId: def.id, providerName: def.name, added, total, ok: true };
    } catch (err: any) {
      report = {
        providerId: def.id,
        providerName: def.name,
        added: 0,
        total: getMergedModels(def.id).length,
        ok: false,
        message: String(err?.message || err),
      };
    }
    reports.push(report);
    onProgress?.(report);
  }
  return reports;
}

// ---------------------------------------------------------------------
//  Background discovery scheduler (opt-in).
// ---------------------------------------------------------------------
let discoveryTimer: ReturnType<typeof setInterval> | null = null;

/** Start periodic discovery (default every 30 min). Safe to call twice. */
export function startDiscoveryAgent(intervalMs = 30 * 60 * 1000): void {
  if (discoveryTimer) return;
  // Run once shortly after start, then on the interval.
  setTimeout(() => void runDiscovery(), 4000);
  discoveryTimer = setInterval(() => void runDiscovery(), intervalMs);
}

export function stopDiscoveryAgent(): void {
  if (discoveryTimer) {
    clearInterval(discoveryTimer);
    discoveryTimer = null;
  }
}
