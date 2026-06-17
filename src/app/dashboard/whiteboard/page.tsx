'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PenTool, Type, Square, Circle, Share2, Download, MousePointer2, Move, Undo2, Redo2 } from 'lucide-react';
import { toast } from 'sonner';

export default function WhiteboardPage() {
  const [activeTool, setActiveTool] = useState('pointer');

  const tools = [
    { id: 'pointer', icon: MousePointer2, label: 'Select' },
    { id: 'move', icon: Move, label: 'Pan' },
    { id: 'draw', icon: PenTool, label: 'Draw' },
    { id: 'text', icon: Type, label: 'Text' },
    { id: 'square', icon: Square, label: 'Rectangle' },
    { id: 'circle', icon: Circle, label: 'Circle' },
  ];

  return (
    <div className="h-[calc(100vh-2rem)] flex flex-col space-y-4">
      <div className="flex justify-between items-center bg-white border border-slate-200 p-4 rounded-2xl shadow-sm shrink-0">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-800">Team Whiteboard</h1>
        </div>
        
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
          {tools.map(tool => (
            <Button 
              key={tool.id}
              variant={activeTool === tool.id ? 'default' : 'ghost'}
              size="icon"
              className={`w-10 h-10 rounded-lg ${activeTool === tool.id ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200'}`}
              onClick={() => setActiveTool(tool.id)}
              title={tool.label}
            >
              <tool.icon className="w-5 h-5" />
            </Button>
          ))}
          <div className="w-px h-6 bg-slate-300 mx-1"></div>
          <Button variant="ghost" size="icon" className="w-10 h-10 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200">
            <Undo2 className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="w-10 h-10 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200">
            <Redo2 className="w-5 h-5" />
          </Button>
        </div>

        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl border-slate-200 shadow-sm hidden md:flex" onClick={() => toast.success('Canvas exported as PNG.')}>
            <Download className="w-4 h-4 mr-2" /> Export
          </Button>
          <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md" onClick={() => toast.success('Share link copied to clipboard.')}>
            <Share2 className="w-4 h-4 mr-2" /> Share
          </Button>
        </div>
      </div>

      <Card className="flex-1 border-slate-200 shadow-sm rounded-2xl bg-[#fafafa] relative overflow-hidden flex items-center justify-center">
        {/* Mock Canvas Background Pattern */}
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 2px, transparent 2px)', backgroundSize: '32px 32px' }}></div>
        
        <div className="text-center z-10 p-8 max-w-sm">
          <div className="w-20 h-20 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm border-4 border-white">
            <PenTool className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Interactive Canvas</h2>
          <p className="text-slate-500 mb-8">This is a placeholder for a real-time collaborative whiteboard. In a production environment, this would integrate a library like Excalidraw or Tldraw.</p>
          <Button className="w-full bg-slate-900 hover:bg-slate-800 text-white rounded-xl h-12 shadow-md">
            Start Drawing
          </Button>
        </div>
        
        {/* Mock sticky notes */}
        <div className="absolute top-20 left-32 w-48 h-48 bg-amber-100 border border-amber-200 rounded-lg shadow-sm p-4 rotate-3 opacity-80 pointer-events-none">
          <p className="font-indie-flower text-lg text-amber-900">Brainstorm new UI for mobile app! 🚀</p>
        </div>
        <div className="absolute bottom-32 right-40 w-48 h-48 bg-emerald-100 border border-emerald-200 rounded-lg shadow-sm p-4 -rotate-6 opacity-80 pointer-events-none">
          <p className="font-indie-flower text-lg text-emerald-900">Don't forget to update the database schema before deployment.</p>
        </div>
      </Card>
    </div>
  );
}
