'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { GitBranch, MessageSquare, Kanban, PenTool, Mail, Calendar, Video, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState([
    { id: 'slack', name: 'Slack', description: 'Send project updates and notifications directly to Slack channels.', icon: MessageSquare, connected: true, category: 'Communication', color: 'text-rose-500', bg: 'bg-rose-50' },
    { id: 'github', name: 'GitHub', description: 'Link commits and pull requests to tasks automatically.', icon: GitBranch, connected: false, category: 'Development', color: 'text-slate-800', bg: 'bg-slate-100' },
    { id: 'figma', name: 'Figma', description: 'Embed live design files directly into project assets.', icon: PenTool, connected: false, category: 'Design', color: 'text-purple-500', bg: 'bg-purple-50' },
    { id: 'gcal', name: 'Google Calendar', description: 'Sync task deadlines and project milestones to your calendar.', icon: Calendar, connected: true, category: 'Productivity', color: 'text-blue-500', bg: 'bg-blue-50' },
    { id: 'zoom', name: 'Zoom', description: 'Generate video meeting links instantly for calendar events.', icon: Video, connected: false, category: 'Communication', color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'jira', name: 'Jira Software', description: 'Two-way sync for issues, epics, and sprints.', icon: Kanban, connected: false, category: 'Development', color: 'text-blue-700', bg: 'bg-blue-50' },
    { id: 'gmail', name: 'Gmail', description: 'Create tasks directly from your email inbox.', icon: Mail, connected: false, category: 'Productivity', color: 'text-red-500', bg: 'bg-red-50' },
  ]);

  const toggleIntegration = (id: string) => {
    setIntegrations(prev => prev.map(int => {
      if (int.id === id) {
        const nextState = !int.connected;
        if (nextState) {
          toast.success(`Connected to ${int.name}`);
        } else {
          toast.info(`Disconnected from ${int.name}`);
        }
        return { ...int, connected: nextState };
      }
      return int;
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Integrations</h1>
          <p className="text-slate-500 mt-1">Connect your workspace with the tools you use every day.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {integrations.map(integration => (
          <Card key={integration.id} className={`border-slate-200 shadow-sm transition-all rounded-2xl overflow-hidden ${integration.connected ? 'border-blue-200 shadow-blue-100' : 'hover:shadow-md'}`}>
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${integration.bg} ${integration.color}`}>
                  <integration.icon className="w-6 h-6" />
                </div>
                <Switch 
                  checked={integration.connected} 
                  onCheckedChange={() => toggleIntegration(integration.id)} 
                />
              </div>
              
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                {integration.name}
                {integration.connected && <CheckCircle2 className="w-4 h-4 text-green-500" />}
              </h3>
              <p className="text-sm text-slate-500 mt-2 h-10">{integration.description}</p>
              
              <div className="mt-6 flex justify-between items-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-1 rounded">{integration.category}</span>
                <Button 
                  variant={integration.connected ? 'outline' : 'default'}
                  className={integration.connected ? 'text-slate-600 border-slate-200' : 'bg-slate-900 hover:bg-slate-800 text-white shadow-md'}
                  onClick={() => toggleIntegration(integration.id)}
                >
                  {integration.connected ? 'Configure' : 'Connect'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
