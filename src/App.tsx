/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  MessageSquare, 
  Files, 
  History, 
  Settings, 
  LayoutGrid,
  Menu,
  X,
  Clock,
  User,
  Bot,
  Plus,
  Search,
  FolderOpen,
  Star,
  ChevronLeft,
  ChevronRight,
  Database
} from 'lucide-react';

import { TabId } from './types';
import { getStoredApiKey } from './lib/api';

// Component Module import statements
import { ChatTab } from './components/ChatTab';
import { PdfTab } from './components/PdfTab';
import { LiteratureTab } from './components/LiteratureTab';
import { PptxTab } from './components/PptxTab';
import { VisionTab } from './components/VisionTab';
import { CodeTab } from './components/CodeTab';
import { SettingsTab } from './components/SettingsTab';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('chat');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [currentTime, setCurrentTime] = useState<string>('');
  const [toast, setToast] = useState<{ message: string; visible: boolean }>({ message: '', visible: false });

  const refreshKeyStatus = () => {
    const key = getStoredApiKey();
    setHasApiKey(!!key);
  };

  useEffect(() => {
    refreshKeyStatus();
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }));
    };
    updateTime();
    const clockTimer = setInterval(updateTime, 60000);
    return () => clearInterval(clockTimer);
  }, []);

  const triggerToast = (message: string, duration = 4000) => {
    setToast({ message, visible: true });
    setTimeout(() => setToast(prev => ({ ...prev, visible: false })), duration);
  };

  const navItems = [
    { id: 'chat', label: 'الدردشة الذكية', icon: MessageSquare },
    { id: 'pdf', label: 'إدارة الملفات', icon: Files },
    { id: 'literature', label: 'السجل والتاريخ', icon: History },
    { id: 'settings', label: 'الإعدادات والمزودين', icon: Settings },
  ];

  return (
    <div className="h-full flex flex-col md:flex-row bg-[#F8FAFC] text-[#0F172A] font-sans overflow-hidden" dir="rtl">
      
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-30 md:hidden animate-fade-in" 
          onClick={() => setIsSidebarOpen(false)} 
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed md:sticky top-0 right-0 h-screen bg-white border-l border-slate-200 shadow-sm flex flex-col z-40 transition-all duration-300 ease-in-out ${
          isSidebarCollapsed ? 'w-20' : 'w-72'
        } ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}
      >
        {/* Header */}
        <div className="p-6 flex items-center justify-between border-b border-slate-100">
          {!isSidebarCollapsed && (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">Moataz AI</h1>
                <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">Platform v1.0</p>
              </div>
            </div>
          )}
          {isSidebarCollapsed && (
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white mx-auto">
              <Bot className="w-6 h-6" />
            </div>
          )}
          <button 
            onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
            className="hidden md:flex p-1.5 hover:bg-slate-50 rounded-lg text-slate-400 transition-colors"
          >
            {isSidebarCollapsed ? <ChevronLeft className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <div className={`mb-4 px-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest ${isSidebarCollapsed ? 'text-center' : ''}`}>
            {isSidebarCollapsed ? '•••' : 'القائمة الرئيسية'}
          </div>
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id as TabId); setIsSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 p-3 rounded-16 smooth-transition ${
                activeTab === item.id 
                  ? 'bg-indigo-50 text-indigo-600 font-semibold' 
                  : 'text-slate-600 hover:bg-slate-50'
              } ${isSidebarCollapsed ? 'justify-center' : ''}`}
              title={item.label}
            >
              <item.icon className={`w-5 h-5 shrink-0 ${activeTab === item.id ? 'text-indigo-600' : 'text-slate-400'}`} />
              {!isSidebarCollapsed && <span className="text-sm">{item.label}</span>}
            </button>
          ))}
          
          <div className="pt-4 mt-4 border-t border-slate-100">
            <div className={`mb-4 px-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest ${isSidebarCollapsed ? 'text-center' : ''}`}>
              {isSidebarCollapsed ? '•••' : 'المجلدات والمفضلات'}
            </div>
            <button className={`w-full flex items-center gap-3 p-3 rounded-16 text-slate-600 hover:bg-slate-50 smooth-transition ${isSidebarCollapsed ? 'justify-center' : ''}`}>
              <FolderOpen className="w-5 h-5 text-slate-400" />
              {!isSidebarCollapsed && <span className="text-sm">مشاريع خاصة</span>}
            </button>
            <button className={`w-full flex items-center gap-3 p-3 rounded-16 text-slate-600 hover:bg-slate-50 smooth-transition ${isSidebarCollapsed ? 'justify-center' : ''}`}>
              <Star className="w-5 h-5 text-slate-400" />
              {!isSidebarCollapsed && <span className="text-sm">المحادثات المميزة</span>}
            </button>
          </div>
        </nav>

        {/* Footer */}
        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
          {!isSidebarCollapsed && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {currentTime}
                </span>
                <span className={`flex items-center gap-1.5 font-medium ${hasApiKey ? 'text-emerald-600' : 'text-amber-600'}`}>
                  <Database className="w-3.5 h-3.5" />
                  {hasApiKey ? 'متصل' : 'غير متصل'}
                </span>
              </div>
              <div className="text-center">
                <p className="text-[11px] font-bold text-slate-700">برمجة وتطوير معتز العلقمي</p>
                <p className="text-[9px] text-slate-400 mt-1">© 2026 Moataz AI Platform</p>
              </div>
            </div>
          )}
          {isSidebarCollapsed && (
            <div className="flex flex-col items-center gap-4">
               <div className={`w-2 h-2 rounded-full ${hasApiKey ? 'bg-emerald-500' : 'bg-amber-500'}`} />
               <User className="w-5 h-5 text-slate-400" />
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
              {activeTab === 'chat' && 'الدردشة الذكية المتقدمة'}
              {activeTab === 'pdf' && 'إدارة المستندات والملفات'}
              {activeTab === 'literature' && 'سجل المحادثات والتاريخ'}
              {activeTab === 'settings' && 'إعدادات المنصة والمزودين'}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center bg-slate-100 rounded-full px-3 py-1.5 border border-slate-200">
              <Search className="w-3.5 h-3.5 text-slate-400 ml-2" />
              <input 
                type="text" 
                placeholder="بحث..." 
                className="bg-transparent border-none text-xs focus:ring-0 w-24 md:w-40 text-right"
              />
            </div>
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-full shadow-md shadow-indigo-100 flex items-center gap-2 transition-all">
              <Plus className="w-4 h-4" />
              محادثة جديدة
            </button>
          </div>
        </header>

        {/* Tab Content */}
        <div className="flex-1 overflow-hidden bg-[#F8FAFC] p-4 md:p-6">
          <div className="h-full max-w-6xl mx-auto">
            {activeTab === 'chat' && <ChatTab onRateLimit={triggerToast} />}
            {activeTab === 'pdf' && <PdfTab onRateLimit={triggerToast} />}
            {activeTab === 'literature' && <LiteratureTab onRateLimit={triggerToast} />}
            {activeTab === 'pptx' && <PptxTab onRateLimit={triggerToast} />}
            {activeTab === 'vision' && <VisionTab onRateLimit={triggerToast} />}
            {activeTab === 'code' && <CodeTab onRateLimit={triggerToast} />}
            {activeTab === 'settings' && <SettingsTab onKeyChange={refreshKeyStatus} />}
          </div>
        </div>

        {/* Toast */}
        {toast.visible && (
          <div className="fixed bottom-6 left-6 z-50 animate-slide-up">
            <div className="bg-slate-900 text-white px-6 py-3 rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10">
              <span className="text-sm font-medium">{toast.message}</span>
              <button onClick={() => setToast({ ...toast, visible: false })}>
                <X className="w-4 h-4 text-slate-400 hover:text-white" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
