'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { FileText, Search, Folder, Image as ImageIcon, MoreVertical, UploadCloud, Loader2, Download, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import Link from 'next/link';
import { useDbStore } from '@/store/dbStore';
import { useAuthStore } from '@/store/authStore';

export default function DocumentsPage() {
  const [isUploading, setIsUploading] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<any>(null);
  const [search, setSearch] = useState('');
  
  const documents = useDbStore(state => state.assets);
  const addAsset = useDbStore(state => state.addAsset);
  const currentUser = useAuthStore(state => state.user);

  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const isImage = file.type.includes('image');
      const isVideo = file.type.includes('video');
      const newDoc = {
        id: Date.now().toString(),
        name: file.name,
        type: isImage ? 'image' : isVideo ? 'video' : 'pdf',
        size: (file.size / (1024 * 1024)).toFixed(1) + ' MB',
        date: 'Just now',
        project: 'Uploaded',
        author: currentUser?.name || 'You',
        url: URL.createObjectURL(file)
      };
      addAsset(newDoc);
      toast.success(`Document uploaded successfully!`);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex justify-between items-center bg-white border border-slate-200 p-6 rounded-2xl shadow-sm">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-800">Project Documents</h1>
          <p className="text-slate-500 mt-1">Securely share and manage project assets. Click any document to preview it.</p>
        </div>
        <label className="cursor-pointer">
          <input type="file" className="hidden" onChange={handleUpload} />
          <div className="inline-flex items-center justify-center whitespace-nowrap text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 disabled:pointer-events-none disabled:opacity-50 border border-transparent bg-blue-600 shadow-md shadow-blue-500/20 hover:bg-blue-700 text-white h-10 rounded-xl px-4 shrink-0 w-36">
            <UploadCloud className="w-4 h-4 mr-2" /> Upload File
          </div>
        </label>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-white border border-slate-200 shadow-sm rounded-xl h-10" 
            placeholder="Search documents..." 
          />
        </div>
        <div className="flex gap-2">
          <Link href="/dashboard/assets">
            <Button variant="outline" className="bg-white border-slate-200 shadow-sm rounded-xl hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50">
              <Folder className="w-4 h-4 mr-2 text-blue-500" /> View All Assets
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </div>

      <Card className="bg-white border border-slate-200 shadow-sm rounded-2xl overflow-hidden">
        <CardContent className="p-0">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-sm">
                <th className="px-6 py-4 font-semibold">Name</th>
                <th className="px-6 py-4 font-semibold">Date Modified</th>
                <th className="px-6 py-4 font-semibold">Size</th>
                <th className="px-6 py-4 font-semibold">Author</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <AnimatePresence>
                {documents.filter(doc => doc.name.toLowerCase().includes(search.toLowerCase()) || doc.author.toLowerCase().includes(search.toLowerCase())).map((doc) => (
                  <motion.tr 
                    key={doc.id}
                    onClick={() => setPreviewDoc(doc)}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                  >
                    <td className="px-6 py-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                        {doc.type === 'image' ? <ImageIcon className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
                      </div>
                      <span className="font-semibold text-slate-800">{doc.name}</span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{doc.date}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{doc.size}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{doc.author}</td>
                    <td className="px-6 py-4 text-right">
                      <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity rounded-full">
                        <Download className="w-4 h-4 text-slate-400" />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </CardContent>
      </Card>

      <Dialog open={!!previewDoc} onOpenChange={() => setPreviewDoc(null)}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              {previewDoc?.name}
            </DialogTitle>
            <DialogDescription>
              Uploaded by {previewDoc?.author} • {previewDoc?.date} • {previewDoc?.size}
            </DialogDescription>
          </DialogHeader>
          <div className="bg-slate-100 flex items-center justify-center min-h-[500px]">
            {previewDoc?.url ? (
              previewDoc.type === 'image' ? (
                <img src={previewDoc.url} alt="Preview" className="max-w-full max-h-[70vh] object-contain" />
              ) : previewDoc.type === 'video' ? (
                <video src={previewDoc.url} controls className="max-w-full max-h-[70vh]" />
              ) : (
                <iframe src={previewDoc.url} className="w-full h-[70vh]" title="Document Preview" />
              )
            ) : (
              <div className="text-center text-slate-400">
                <FileText className="w-24 h-24 mx-auto mb-4 opacity-20" />
                <p>Preview not available for mock files.</p>
                <p className="text-sm">Upload a real file to see the preview.</p>
              </div>
            )}
          </div>
          <div className="flex justify-end mt-4">
            <Button onClick={() => toast.success('Download started')} className="bg-blue-600 text-white">
              <Download className="w-4 h-4 mr-2" /> Download File
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
