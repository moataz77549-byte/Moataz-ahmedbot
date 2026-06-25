/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  User, 
  Bot, 
  Copy, 
  Check, 
  Trash2, 
  RefreshCw, 
  Edit3, 
  Pin, 
  MoreHorizontal,
  Paperclip,
  Smile,
  Mic,
  Clock,
  Hash
} from 'lucide-react';
import { ChatMessage, SystemPromptPreset } from '../types';
import {
  executeStream,
  getActiveConfig,
  getProviderDefinition,
} from '../lib/api';
import { ProviderIcon } from './ProviderIcon';

const SYSTEM_PROMPTS: SystemPromptPreset[] = [
  {
    id: 'general',
    name: 'المساعد الذكي',
    icon: '💡',
    prompt: 'أنت مساعد ذكي ومستشار موضوعي فائق الذكاء، تُجيب باللغة العربية الفصحى الأنيقة وتوفر حلولاً مرقمة ومخرجات مرتبة دقيقة.'
  },
  {
    id: 'coder',
    name: 'المبرمج المحترف',
    icon: '💻',
    prompt: 'أنت مهندس برمجيات ومطور حلول خبير. تقدم شروحات فنية عميقة وتوفر أكواد برمجية نظيفة.'
  }
];

interface ChatTabProps {
  onRateLimit: (seconds: number) => void;
}

export const ChatTab: React.FC<ChatTabProps> = ({ onRateLimit }) => {
  const activeConfig = getActiveConfig();
  const activeProvider = getProviderDefinition(activeConfig.providerId);
  const providerModels =
    activeProvider.models.length > 0
      ? activeProvider.models
      : activeConfig.model
        ? [activeConfig.model]
        : [];
  const [selectedModel, setSelectedModel] = useState(
    activeConfig.model || providerModels[0] || ''
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  useEffect(() => {
    const saved = localStorage.getItem('moataz-chat-history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setMessages(parsed.map((m: any) => ({
          ...m,
          timestamp: new Date(m.timestamp)
        })));
      } catch (e) {}
    }
  }, []);

  const saveChatHistory = (newMsgs: ChatMessage[]) => {
    localStorage.setItem('moataz-chat-history', JSON.stringify(newMsgs));
  };

  const handleCopyText = (text: string, msgId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSend = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const promptText = inputMessage.trim();
    if (!promptText || isStreaming) return;

    const userMsg: ChatMessage = {
      id: `m-${Date.now()}-u`,
      role: 'user',
      content: promptText,
      timestamp: new Date()
    };

    const updated = [...messages, userMsg];
    setMessages(updated);
    saveChatHistory(updated);
    setInputMessage('');
    setIsStreaming(true);
    setStreamingMessage('');

    const payloadMessages = [
      { role: 'system', content: SYSTEM_PROMPTS[0].prompt },
      ...updated.map(m => ({ role: m.role, content: m.content }))
    ];

    let accumulatedText = '';
    try {
      await executeStream(
        { model: selectedModel, messages: payloadMessages },
        (chunk) => {
          accumulatedText += chunk;
          setStreamingMessage(accumulatedText);
        },
        (fullText) => {
          const assistantMsg: ChatMessage = {
            id: `m-${Date.now()}-a`,
            role: 'assistant',
            content: fullText,
            timestamp: new Date(),
            modelUsed: selectedModel
          };
          const finalMsgs = [...updated, assistantMsg];
          setMessages(finalMsgs);
          saveChatHistory(finalMsgs);
          setStreamingMessage('');
          setIsStreaming(false);
        },
        (errType, errMsg) => {
          setIsStreaming(false);
          setStreamingMessage('');
          if (errType === 'ratelimit') onRateLimit(60);
        }
      );
    } catch (error) {
      setIsStreaming(false);
      setStreamingMessage('');
    }
  };

  const renderMarkdown = (text: string) => {
    try {
      const globalMarked = (window as any).marked;
      if (globalMarked && typeof globalMarked.parse === 'function') {
        return { __html: globalMarked.parse(text) };
      }
    } catch (e) {}
    return { __html: text.replace(/\n/g, '<br />') };
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
      {/* Chat Header */}
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
            <ProviderIcon id={activeConfig.providerId} className="w-3.5 h-3.5 text-indigo-500" />
            {providerModels.length > 0 ? (
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="text-xs font-bold text-slate-700 bg-transparent border-none focus:ring-0 cursor-pointer"
              >
                {providerModels.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            ) : (
              <span className="text-xs font-bold text-slate-400">لم يُحدد نموذج</span>
            )}
          </div>
          <div className="h-4 w-[1px] bg-slate-200"></div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Hash className="w-3.5 h-3.5" />
            <span>{activeProvider.name}</span>
          </div>
        </div>
        <button 
          onClick={() => { if(confirm('مسح السجل؟')) { setMessages([]); localStorage.removeItem('moataz-chat-history'); } }}
          className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 scroll-smooth" ref={scrollContainerRef}>
        {messages.length === 0 && !streamingMessage && (
          <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
            <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
              <Sparkles className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-800">كيف يمكنني مساعدتك اليوم؟</h3>
              <p className="text-sm text-slate-500 mt-2">اسأل عن أي شيء، من كتابة الكود إلى تلخيص الملفات</p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''} group animate-fade-in`}>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
              msg.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-600 border border-slate-200'
            }`}>
              {msg.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>
            <div className={`flex flex-col space-y-2 max-w-[85%] ${msg.role === 'user' ? 'items-end' : ''}`}>
              <div className="flex items-center gap-2 px-1">
                <span className="text-[11px] font-bold text-slate-400">
                  {msg.role === 'user' ? 'أنت' : 'Moataz AI'}
                </span>
                <span className="text-[10px] text-slate-300 font-medium flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {msg.timestamp.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <div className={`p-4 rounded-2xl shadow-sm border ${
                msg.role === 'user' 
                  ? 'bg-indigo-600 text-white border-indigo-500 rounded-tl-none' 
                  : 'bg-white text-slate-800 border-slate-100 rounded-tr-none'
              }`}>
                <div 
                  className={`prose-rtl text-sm leading-relaxed ${msg.role === 'user' ? 'text-white' : 'text-slate-800'}`}
                  dangerouslySetInnerHTML={renderMarkdown(msg.content)}
                />
              </div>
              <div className={`flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <button 
                  onClick={() => handleCopyText(msg.content, msg.id)}
                  className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all"
                  title="نسخ"
                >
                  {copiedId === msg.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                {msg.role === 'assistant' && (
                  <button className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all" title="إعادة توليد">
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                )}
                <button className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all" title="تعديل">
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-md transition-all" title="تثبيت">
                  <Pin className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {streamingMessage && (
          <div className="flex gap-4 animate-fade-in">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 border border-slate-200 flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div className="flex flex-col space-y-2 max-w-[85%]">
              <div className="flex items-center gap-2 px-1">
                <span className="text-[11px] font-bold text-slate-400">Moataz AI</span>
                <div className="typing-indicator"><span></span><span></span><span></span></div>
              </div>
              <div className="p-4 rounded-2xl bg-white text-slate-800 border border-slate-100 shadow-sm rounded-tr-none">
                <div 
                  className="prose-rtl text-sm leading-relaxed"
                  dangerouslySetInnerHTML={renderMarkdown(streamingMessage)}
                />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-6 bg-slate-50/50 border-t border-slate-100">
        <form onSubmit={handleSend} className="relative max-w-4xl mx-auto">
          <div className="relative flex items-end gap-2 bg-white border border-slate-200 rounded-2xl p-2 shadow-sm focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/5 transition-all">
            <button type="button" className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
              <Paperclip className="w-5 h-5" />
            </button>
            <textarea
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
              placeholder="اكتب رسالتك هنا..."
              className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2.5 px-2 resize-none max-h-40 min-h-[44px] text-right"
              rows={1}
            />
            <div className="flex items-center gap-1">
              <button type="button" className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <Smile className="w-5 h-5" />
              </button>
              <button type="button" className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <Mic className="w-5 h-5" />
              </button>
              <button 
                type="submit"
                disabled={!inputMessage.trim() || isStreaming}
                className={`p-2.5 rounded-xl transition-all ${
                  inputMessage.trim() && !isStreaming 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700' 
                    : 'bg-slate-100 text-slate-400'
                }`}
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
          <p className="text-[10px] text-slate-400 text-center mt-3 font-medium">
            Moataz AI قد يرتكب أخطاء، يرجى التحقق من المعلومات المهمة.
          </p>
        </form>
      </div>
    </div>
  );
};
