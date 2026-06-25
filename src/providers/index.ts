/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Provider SDK layer.
 * Each provider exposes: initialize(), listModels(), testConnection(), chat().
 * Use `getAdapter(id)` for any provider (built-in or user-defined).
 */
import { createAdapter, ProviderAdapter } from './universal';
import { openai } from './openai';
import { claude } from './claude';
import { gemini } from './gemini';
import { groq } from './groq';
import { openrouter } from './openrouter';

export type { ProviderAdapter } from './universal';
export { createAdapter } from './universal';
export { openai, claude, gemini, groq, openrouter };

const cache = new Map<string, ProviderAdapter>([
  ['openai', openai],
  ['anthropic', claude],
  ['gemini', gemini],
  ['groq', groq],
  ['openrouter', openrouter],
]);

/** Return a ready-to-use adapter for any provider id. */
export const getAdapter = (id: string): ProviderAdapter => {
  let adapter = cache.get(id);
  if (!adapter) {
    adapter = createAdapter(id);
    cache.set(id, adapter);
  }
  return adapter;
};
