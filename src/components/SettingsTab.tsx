/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect } from 'react';
import {
  Key,
  ShieldCheck,
  Check,
  Eye,
  EyeOff,
  Zap,
  Save,
  Activity,
  Loader2,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Gauge,
  Network,
  Sparkles,
} from 'lucide-react';
import {
  getAllProviders,
  getProviderDefinition,
  getProviderConfig,
  saveProviderConfig,
  getActiveProviderId,
  setActiveProviderId,
  testConnection,
  listModels,
  getRouterSettings,
  saveRouterSettings,
  RouterSettings,
  ProviderConfig,
  ModelInfo,
} from '../lib/api';
import { ProviderIcon } from './ProviderIcon';

interface SettingsTabProps {
  onKeyChange: () => void;
}

type TestState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; ok: boolean; message: string; latency?: number };

export const SettingsTab: React.FC<SettingsTabProps> = ({ onKeyChange }) => {
  const [providers] = useState(getAllProviders());
  const [activeProvider, setActiveProvider] = useState(getActiveProviderId());
  const [config, setConfig] = useState<ProviderConfig>(getProviderConfig(getActiveProviderId()));
  const [isSaved, setIsSaved] = useState(false);
  const [test, setTest] = useState<TestState>({ status: 'idle' });
  const [router, setRouter] = useState<RouterSettings>(getRouterSettings());
  const [availableModels, setAvailableModels] = useState<ModelInfo[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(false);

  const def = getProviderDefinition(activeProvider);

  useEffect(() => {
    setConfig(getProviderConfig(activeProvider));
    setTest({ status: 'idle' });
    fetchModels(activeProvider);
  }, [activeProvider]);

  const fetchModels = async (id: string) => {
    setIsLoadingModels(true);
    try {
      const models = await listModels(id);
      setAvailableModels(models);
    } catch (e) {
      setAvailableModels([]);
    } finally {
      setIsLoadingModels(false);
    }
  };

  const handleSave = () => {
    saveProviderConfig(activeProvider, config);
    saveRouterSettings(router);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
    onKeyChange();
  };

  const handleTest = async () => {
    setTest({ status: 'loading' });
    const res = await testConnection(activeProvider);
    setTest({ status: 'done', ok: res.ok, message: res.message, latency: res.latency });
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Provider List */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-2 px-2">
            <Network className="w-4 h-4" /> مزودي الخدمة
          </h3>
          <div className="bg-white/50 backdrop-blur-xl border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            {providers.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setActiveProvider(p.id);
                  setActiveProviderId(p.id);
                }}
                className={`w-full flex items-center gap-3 px-5 py-4 text-right transition-all hover:bg-white/80 ${
                  activeProvider === p.id ? 'bg-white shadow-sm' : ''
                }`}
              >
                <ProviderIcon id={p.id} className="w-6 h-6" />
                <div className="flex-1">
                  <div className="font-medium text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-500 truncate">{p.hint}</div>
                </div>
                {activeProvider === p.id && <Check className="w-4 h-4 text-blue-600" />}
              </button>
            ))}
          </div>
        </div>

        {/* Settings Form */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white border border-slate-200 rounded-[32px] p-8 shadow-sm space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shadow-sm">
                  <ProviderIcon id={activeProvider} className="w-7 h-7" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{def.name}</h2>
                  <p className="text-slate-500 text-sm">إعدادات الاتصال الآمن</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-medium border border-green-100 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> بوابة آمنة
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Model Selection */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center gap-2 px-1">
                  <Sparkles className="w-4 h-4 text-blue-500" /> النموذج الافتراضي
                </label>
                <div className="relative">
                  <select
                    value={config.model}
                    onChange={(e) => setConfig({ ...config, model: e.target.value })}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-3.5 text-slate-900 focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all appearance-none"
                  >
                    {isLoadingModels ? (
                      <option>جاري تحميل النماذج...</option>
                    ) : availableModels.length > 0 ? (
                      availableModels.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.id}
                        </option>
                      ))
                    ) : (
                      def.models.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))
                    )}
                  </select>
                </div>
              </div>

              {/* Router Settings */}
              <div className="p-6 bg-blue-50/50 border border-blue-100 rounded-3xl space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center">
                      <Zap className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-bold text-slate-900">التوجيه الذكي (Smart Routing)</div>
                      <div className="text-xs text-slate-500">تبديل تلقائي للمزودين عند الفشل</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setRouter({ ...router, failover: !router.failover })}
                    className={`w-12 h-6 rounded-full transition-all relative ${
                      router.failover ? 'bg-blue-600' : 'bg-slate-300'
                    }`}
                  >
                    <div
                      className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${
                        router.failover ? 'right-7' : 'right-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-4 pt-4">
                <button
                  onClick={handleSave}
                  disabled={isSaved}
                  className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold transition-all shadow-lg shadow-blue-500/20 ${
                    isSaved ? 'bg-green-600 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {isSaved ? (
                    <>
                      <CheckCircle2 className="w-5 h-5" /> تم الحفظ بنجاح
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" /> حفظ الإعدادات
                    </>
                  )}
                </button>
                <button
                  onClick={handleTest}
                  disabled={test.status === 'loading'}
                  className="px-8 py-4 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition-all flex items-center gap-2"
                >
                  {test.status === 'loading' ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <Activity className="w-5 h-5" />
                  )}
                  اختبار
                </button>
              </div>

              {/* Test Result */}
              {test.status === 'done' && (
                <div
                  className={`p-5 rounded-2xl border flex items-start gap-4 animate-in fade-in slide-in-from-top-2 ${
                    test.ok ? 'bg-green-50 border-green-100 text-green-800' : 'bg-red-50 border-red-100 text-red-800'
                  }`}
                >
                  {test.ok ? (
                    <CheckCircle2 className="w-6 h-6 text-green-600 shrink-0" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-600 shrink-0" />
                  )}
                  <div className="flex-1">
                    <div className="font-bold">{test.ok ? 'نجاح الاتصال' : 'فشل الاتصال'}</div>
                    <div className="text-sm opacity-90">{test.message}</div>
                    {test.latency && (
                      <div className="mt-2 flex items-center gap-3 text-xs font-medium">
                        <span className="flex items-center gap-1 bg-white/50 px-2 py-0.5 rounded-full border border-current/10">
                          <Gauge className="w-3 h-3" /> {test.latency}ms
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
