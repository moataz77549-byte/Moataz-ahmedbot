/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import {
  ProviderConfig,
  StreamPayload,
  StreamErrorType,
  ProviderError,
  getProviderConfig,
  listModels as coreListModels,
  testConnection as coreTestConnection,
  executeStream as coreExecuteStream,
} from '../lib/api';

export interface ProviderAdapter {
  id: string;
  initialize: () => ProviderConfig;
  listModels: () => Promise<any[]>;
  testConnection: () => Promise<any>;
  chat: (
    payload: StreamPayload,
    onChunk: (t: string) => void,
    onComplete: (full: string) => void,
    onError: (type: StreamErrorType, message: string, error?: ProviderError) => void
  ) => Promise<void>;
}

export const createAdapter = (id: string): ProviderAdapter => ({
  id,
  initialize: () => getProviderConfig(id),
  listModels: () => coreListModels(id),
  testConnection: () => coreTestConnection(id),
  chat: (payload, onChunk, onComplete, onError) =>
    coreExecuteStream(payload, onChunk, onComplete, onError),
});
