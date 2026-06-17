'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Folder, FileText, Image as ImageIcon, Video, Search, UploadCloud, MoreVertical, Download, Trash2, FileSpreadsheet } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { useDbStore } from '@/store/dbStore';
import { useAuthStore } from '@/store/authStore';

export default function AssetsPage() {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All Files');
  const myFiles = useDbStore(state => state.assets);
  const addAsset = useDbStore(state => state.addAsset);
  const deleteAsset = useDbStore(state => state.deleteAsset);
  const currentUser = useAuthStore(state => state.user);

  const [previewFile, setPreviewFile] = useState<any>(null);

  const getIconForType = (type: string) => {
    switch (type) {
      case 'image': return ImageIcon;
      case 'video': return Video;
      case 'spreadsheet': return FileSpreadsheet;
      case 'archive': return Folder;
      default: return FileText;
    }
  };

  const getColorForType = (type: string) => {
    switch (type) {
      case 'image': return 'text-blue-500';
      case 'video': return 'text-purple-500';
      case 'spreadsheet': return 'text-green-500';
      case 'archive': return 'text-amber-500';
      default: return 'text-red-500';
    }
  };

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const isImage = file.type.includes('image');
      const isVideo = file.type.includes('video');
      const newFile = {
        id: Date.now().toString(),
        name: file.name,
        type: isImage ? 'image' : isVideo ? 'video' : 'pdf',
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
        date: 'Just now',
        project: 'Uploaded',
        author: currentUser?.name || 'You',
        url: URL.createObjectURL(file)
      };
      addAsset(newFile);
      toast.success(`Uploaded ${file.name}`);
    }
  };

  const filteredFiles = myFiles.filter(f => {
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || f.project.toLowerCase().includes(search.toLowerCase());
    if (activeCategory === 'All Files') return matchesSearch;
    
    const typeMap: Record<string, string[]> = {
      'Documents': ['pdf', 'document'],
      'Images': ['image'],
      'Videos': ['video'],
      'Spreadsheets': ['spreadsheet'],
      'Archives': ['archive']
    };
    
    const allowedTypes = typeMap[activeCategory] || [];
    const matchesCategory = allowedTypes.includes(f.type);
    
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white border border-slate-200 p-6 rounded-2xl shadow-sm gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Assets Manager</h1>
          <p className="text-slate-500 mt-1">Centralized storage for all project files and documents.</p>
        </div>
        <div className="flex w-full md:w-auto gap-3">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search files..." 
              className="pl-9 rounded-xl border-slate-200 bg-slate-50"
            />
          </div>
          <label className="cursor-pointer">
            <input type="file" className="hidden" onChange={handleUpload} />
            <div className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:pointer-events-none disabled:opacity-50 border border-transparent bg-blue-600 shadow-md shadow-blue-500/20 hover:bg-blue-700 text-white h-10 rounded-xl px-4 shrink-0">
               <UploadCloud className="w-4 h-4 mr-2" /> Upload
            </div>
          </label>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-6">
        {['All Files', 'Documents', 'Images', 'Videos', 'Spreadsheets', 'Archives'].map(category => (
          <Button 
            key={category} 
            onClick={() => setActiveCategory(category)}
            variant={category === activeCategory ? 'default' : 'outline'} 
            className={`rounded-xl ${category === activeCategory ? 'bg-slate-800 hover:bg-slate-700 text-white shadow-md shadow-slate-800/20' : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-600'}`}>
            {category}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredFiles.map(file => (
          <Card key={file.id} onClick={() => setPreviewFile(file)} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow rounded-2xl group cursor-pointer">
            <CardContent className="p-5 flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-slate-50 border border-slate-100 ${getColorForType(file.type)}`}>
                {(() => { const Icon = getIconForType(file.type); return <Icon className="w-6 h-6" />; })()}
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-slate-800 truncate group-hover:text-blue-600 transition-colors" title={file.name}>{file.name}</h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 mt-1">
                  <span>{file.size}</span>
                  <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                  <span>{file.date}</span>
                </div>
                <div className="mt-2 inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-500 uppercase tracking-wider">
                  {file.project}
                </div>
              </div>
              <div className="flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" onClick={(e) => { e.stopPropagation(); toast.success('Downloading file...'); }}>
                  <Download className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg" onClick={(e) => { e.stopPropagation(); deleteAsset(file.id); toast.success('File moved to trash'); }}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      
      {filteredFiles.length === 0 && (
        <div className="text-center py-20 bg-white border border-slate-200 rounded-2xl border-dashed">
          <Folder className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-medium text-slate-800">No files found</h3>
          <p className="text-slate-500 mt-1">Try adjusting your search criteria.</p>
        </div>
      )}

      <Dialog open={!!previewFile} onOpenChange={(open) => !open && setPreviewFile(null)}>
        <DialogContent className="max-w-4xl bg-white border-0 p-0 overflow-hidden">
          <DialogHeader className="p-4 border-b border-slate-100">
            <DialogTitle>{previewFile?.name}</DialogTitle>
          </DialogHeader>
          <div className="bg-slate-100 flex items-center justify-center min-h-[500px]">
            {previewFile?.url ? (
              previewFile.type === 'image' ? (
                <img src={previewFile.url} alt="Preview" className="max-w-full max-h-[70vh] object-contain" />
              ) : previewFile.type === 'video' ? (
                <video src={previewFile.url} controls className="max-w-full max-h-[70vh]" />
              ) : (
                <iframe src={previewFile.url} className="w-full h-[70vh]" title="Document Preview" />
              )
            ) : (
              <div className="text-center text-slate-400">
                {previewFile && (() => { const Icon = getIconForType(previewFile.type); return <Icon className="w-24 h-24 mx-auto mb-4 opacity-20" />; })()}
                <p>Preview not available for mock files.</p>
                <p className="text-sm">Upload a real file to see the preview.</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
