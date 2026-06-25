import { BarChart3, DollarSign, Zap } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Analytics</h1>
        <p className="text-muted-foreground mt-2">Usage and cost metrics across all models.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <DollarSign className="text-emerald-400 h-6 w-6" />
            <h3 className="font-medium text-foreground">Total Cost (MTD)</h3>
          </div>
          <p className="text-4xl font-bold text-foreground">$142.50</p>
          <p className="text-sm text-muted-foreground mt-2">Projected: $210.00</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Zap className="text-blue-400 h-6 w-6" />
            <h3 className="font-medium text-foreground">Total Tokens</h3>
          </div>
          <p className="text-4xl font-bold text-foreground">12.4M</p>
          <p className="text-sm text-muted-foreground mt-2">8.2M prompt / 4.2M completion</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <BarChart3 className="text-purple-400 h-6 w-6" />
            <h3 className="font-medium text-foreground">Avg Latency</h3>
          </div>
          <p className="text-4xl font-bold text-foreground">420ms</p>
          <p className="text-sm text-muted-foreground mt-2">p95: 850ms</p>
        </div>
      </div>

      <div className="bg-card border border-border rounded-xl p-6 min-h-[400px] flex items-center justify-center">
        <p className="text-muted-foreground">Detailed usage charts will be rendered here via Recharts.</p>
      </div>
    </div>
  );
}
