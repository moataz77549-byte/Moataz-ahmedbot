/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Server, Plus } from 'lucide-react';

interface ProviderIconProps {
  id: string;
  className?: string;
}

/** Brand colours used for the monogram fallback. */
const MONOGRAM: Record<string, { label: string; bg: string }> = {
  deepseek: { label: 'DS', bg: '#4D6BFE' },
  cohere: { label: 'Co', bg: '#39594D' },
  together: { label: 'T', bg: '#0F6FFF' },
  fireworks: { label: 'Fw', bg: '#5019C5' },
  perplexity: { label: 'Px', bg: '#20808D' },
  xai: { label: 'X', bg: '#000000' },
  nvidia: { label: 'N', bg: '#76B900' },
  qwen: { label: 'Qw', bg: '#615CED' },
  glm: { label: 'GLM', bg: '#3859FF' },
  moonshot: { label: 'Ms', bg: '#16191E' },
  ai21: { label: 'A21', bg: '#E8472B' },
  novita: { label: 'Nv', bg: '#15CD96' },
  sambanova: { label: 'SN', bg: '#EE3766' },
  inference: { label: 'inf', bg: '#111827' },
  huggingface: { label: 'HF', bg: '#FFD21E' },
  azure: { label: 'Az', bg: '#0078D4' },
  openmodel: { label: 'OM', bg: '#0EA5E9' },
};

const Monogram: React.FC<{ id: string; className: string }> = ({ id, className }) => {
  const m = MONOGRAM[id];
  if (!m) return <Server className={className} />;
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md font-extrabold leading-none ${className}`}
      style={{
        backgroundColor: m.bg,
        color: m.bg === '#FFD21E' ? '#16191E' : '#ffffff',
        fontSize: '0.55em',
      }}
      aria-hidden="true"
    >
      {m.label}
    </span>
  );
};

/**
 * Brand marks for each supported provider. Vector logos use `currentColor`
 * where appropriate; the rest fall back to a branded monogram badge.
 */
export const ProviderIcon: React.FC<ProviderIconProps> = ({ id, className = 'w-5 h-5' }) => {
  switch (id) {
    case 'openai':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646zM2.34 7.896a4.485 4.485 0 0 1 2.366-1.973V11.6a.766.766 0 0 0 .388.676l5.815 3.355-2.02 1.168a.076.076 0 0 1-.071.006l-4.83-2.786A4.504 4.504 0 0 1 2.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 0 1 .071-.005l4.83 2.791a4.494 4.494 0 0 1-.676 8.105v-5.678a.79.79 0 0 0-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 0 0-.785 0L9.409 9.23V6.897a.066.066 0 0 1 .028-.061l4.83-2.787a4.5 4.5 0 0 1 6.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 0 1-.038-.057V6.075a4.5 4.5 0 0 1 7.375-3.453l-.142.08L8.704 5.46a.795.795 0 0 0-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
        </svg>
      );
    case 'anthropic':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M16.765 3h-3.278l5.97 18h3.278zM7.235 3 .793 21h3.34l1.318-3.815h6.74l1.318 3.815h3.34L10.4 3zm-.71 11.36L8.73 7.99l2.205 6.37z" />
        </svg>
      );
    case 'mistral':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <path d="M3 3h3.6v3.6H3zm14.4 0H21v3.6h-3.6z" fill="#000" />
          <path d="M3 6.6h3.6v3.6H3zm14.4 0H21v3.6h-3.6z" fill="#F7D046" />
          <path d="M3 10.2h18v3.6H3z" fill="#F2A73B" />
          <path d="M3 13.8h3.6v3.6H3zm7.2 0h3.6v3.6h-3.6zm7.2 0H21v3.6h-3.6z" fill="#EE792F" />
          <path d="M6.6 17.4h3.6V21H6.6zm7.2 0h3.6V21h-3.6z" fill="#EB5829" />
          <path d="M3 17.4h3.6V21H3zm14.4 0H21V21h-3.6z" fill="#EA3326" />
        </svg>
      );
    case 'gemini':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 0c.36 6.36 5.64 11.64 12 12-6.36.36-11.64 5.64-12 12-.36-6.36-5.64-11.64-12-12C6.36 11.64 11.64 6.36 12 0z" />
        </svg>
      );
    case 'groq':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M12 2a7 7 0 0 0-7 7v6a7 7 0 0 0 12.9 3.78l-1.7-1.2A4.9 4.9 0 0 1 12 19.9 4.9 4.9 0 0 1 7.1 15V9A4.9 4.9 0 0 1 12 4.1 4.9 4.9 0 0 1 16.9 9v3.5h-3.4v2.1h5.5V9a7 7 0 0 0-7-7z" />
        </svg>
      );
    case 'openrouter':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
          <path d="M2 12h3.5l2-2h4l-2.2 2 2.2 2h-4l-2-2H2zm9.3 0c0-2.5 2-4.5 4.5-4.5H22v2.4h-6.2a2.1 2.1 0 0 0 0 4.2H22V16h-6.2a4.5 4.5 0 0 1-4.5-4z" />
        </svg>
      );
    case 'custom':
      return <Plus className={className} />;
    default:
      return <Monogram id={id} className={className} />;
  }
};
