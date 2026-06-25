import { Box, Check, RefreshCw } from 'lucide-react';

export default function ModelsPage() {
  const models = [
    { name: 'GPT-4o', provider: 'OpenAI', type: 'Vision, Fast', context: '128k', status: 'Available' },
    { name: 'Claude 3.5 Sonnet', provider: 'Anthropic', type: 'Coding, Reasoning', context: '200k', status: 'Available' },
    { name: 'Gemini 2.5 Pro', provider: 'Google', type: 'Long Context', context: '2M', status: 'Available' },
    { name: 'O3 Mini', provider: 'OpenAI', type: 'Deep Reasoning', context: '128k', status: 'Available' },
    { name: 'DeepSeek R1', provider: 'DeepSeek', type: 'Coding', context: '128k', status: 'Available' },
    { name: 'Llama 3 70B', provider: 'Groq', type: 'Ultra Fast', context: '8k', status: 'Available' },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Models Directory</h1>
          <p className="text-muted-foreground mt-2">Available AI models discovered across configured providers.</p>
        </div>
        <button className="flex items-center gap-2 bg-secondary text-secondary-foreground px-4 py-2 rounded-md font-medium hover:bg-secondary/80 transition">
          <RefreshCw className="h-4 w-4" />
          Refresh Registry
        </button>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="p-4 font-medium text-muted-foreground">Model Name</th>
              <th className="p-4 font-medium text-muted-foreground">Provider</th>
              <th className="p-4 font-medium text-muted-foreground">Capabilities</th>
              <th className="p-4 font-medium text-muted-foreground">Context Window</th>
              <th className="p-4 font-medium text-muted-foreground">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {models.map((model) => (
              <tr key={model.name} className="hover:bg-muted/50 transition-colors">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Box className="h-5 w-5 text-blue-400" />
                    <span className="font-medium text-foreground">{model.name}</span>
                  </div>
                </td>
                <td className="p-4 text-muted-foreground">{model.provider}</td>
                <td className="p-4">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                    {model.type}
                  </span>
                </td>
                <td className="p-4 text-muted-foreground">{model.context}</td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    <Check className="h-4 w-4 text-emerald-400" />
                    <span className="text-emerald-400 font-medium text-sm">{model.status}</span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
