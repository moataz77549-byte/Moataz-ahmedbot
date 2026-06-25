import { Bot, Play, Settings } from 'lucide-react';

export default function AgentsPage() {
  const agents = [
    { name: 'ResearchAgent', description: 'Deep web research and synthesis', status: 'Idle', tools: 4 },
    { name: 'CodingAgent', description: 'Code generation and review', status: 'Running', tools: 2 },
    { name: 'DataAgent', description: 'Data extraction and analysis', status: 'Idle', tools: 5 },
    { name: 'WritingAgent', description: 'Content creation and editing', status: 'Error', tools: 1 },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Agents</h1>
          <p className="text-muted-foreground mt-2">Manage and monitor autonomous AI agents.</p>
        </div>
        <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition">
          Create Agent
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent) => (
          <div key={agent.name} className="bg-card border border-border rounded-xl p-6 flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Bot className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">{agent.name}</h3>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    agent.status === 'Running' ? 'bg-emerald-500/10 text-emerald-400' :
                    agent.status === 'Error' ? 'bg-destructive/10 text-destructive-foreground' :
                    'bg-secondary text-muted-foreground'
                  }`}>
                    {agent.status}
                  </span>
                </div>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground flex-1">{agent.description}</p>
            
            <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
              <span className="text-xs text-muted-foreground">{agent.tools} tools equipped</span>
              <div className="flex gap-2">
                <button className="p-2 hover:bg-accent rounded-md text-muted-foreground hover:text-foreground transition">
                  <Settings className="h-4 w-4" />
                </button>
                <button className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-md transition">
                  <Play className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
