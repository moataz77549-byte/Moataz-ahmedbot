import { Activity, Server, Cpu, Database } from 'lucide-react';

export default function DashboardOverview() {
  const stats = [
    { name: 'Total Requests', value: '1.2M', icon: Activity, change: '+12%', changeType: 'positive' },
    { name: 'Active Agents', value: '24', icon: Cpu, change: '+4', changeType: 'positive' },
    { name: 'Provider Health', value: '100%', icon: Server, change: 'All systems operational', changeType: 'neutral' },
    { name: 'Vector Memory', value: '45GB', icon: Database, change: '+2GB', changeType: 'positive' },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Overview of your AI platform operations.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-card border border-border rounded-xl p-6 flex flex-col">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">{stat.name}</span>
              <stat.icon className="h-5 w-5 text-muted-foreground" />
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-3xl font-semibold tracking-tight text-foreground">{stat.value}</span>
            </div>
            <span className={`text-sm mt-2 ${
              stat.changeType === 'positive' ? 'text-emerald-400' : 'text-muted-foreground'
            }`}>
              {stat.change} from last month
            </span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-lg font-medium text-foreground mb-4">Active Providers</h3>
          <div className="space-y-4">
            {['OpenAI', 'Anthropic', 'Gemini', 'Groq'].map((provider) => (
              <div key={provider} className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">{provider}</span>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                  <span className="text-sm font-medium text-foreground">Healthy</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="text-lg font-medium text-foreground mb-4">Recent Agent Tasks</h3>
          <div className="space-y-4">
            {['Code Review', 'Data Analysis', 'Web Search', 'Document Summary'].map((task, i) => (
              <div key={task} className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-foreground">{task}</span>
                  <span className="text-xs text-muted-foreground">{i + 1} minutes ago</span>
                </div>
                <span className="px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded text-xs font-medium">
                  Completed
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
