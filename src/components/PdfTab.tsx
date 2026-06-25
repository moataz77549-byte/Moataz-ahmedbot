/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  X, 
  Check, 
  Loader, 
  Plus, 
  File, 
  Trash2, 
  Eye, 
  ArrowUpCircle,
  AlertCircle,
  FileCode,
  FileImage,
  Table
} from 'lucide-react';

interface FileItem {
  id: string;
  file: File;
  progress: number;
  status: 'uploading' | 'completed' | 'error';
  type: string;
}

interface PdfTabProps {
  onRateLimit: (seconds: number) => void;
}

export const PdfTab: React.FC<PdfTabProps> = ({ onRateLimit }) => {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files) {
      Array.from(e.dataTransfer.files).forEach(addFile);
    }
  };

  const addFile = (file: File) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newFile: FileItem = {
      id,
      file,
      progress: 0,
      status: 'uploading',
      type: file.type
    };
    setFiles(prev => [newFile, ...prev]);

    // Simulate upload progress
    let p = 0;
    const interval = setInterval(() => {
      p += Math.random() * 30;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setFiles(prev => prev.map(f => f.id === id ? { ...f, progress: 100, status: 'completed' } : f));
      } else {
        setFiles(prev => prev.map(f => f.id === id ? { ...f, progress: Math.floor(p) } : f));
      }
    }, 400);
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const getFileIcon = (type: string) => {
    if (type.includes('pdf')) return <FileText className="w-8 h-8 text-red-500" />;
    if (type.includes('image')) return <FileImage className="w-8 h-8 text-blue-500" />;
    if (type.includes('sheet') || type.includes('csv')) return <Table className="w-8 h-8 text-emerald-500" />;
    if (type.includes('word')) return <File className="w-8 h-8 text-indigo-500" />;
    return <FileCode className="w-8 h-8 text-slate-500" />;
  };

  return (
    <div className="h-full flex flex-col gap-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-800">إدارة المستندات والملفات</h3>
          <p className="text-sm text-slate-500 mt-1">قم برفع وتحليل ملفات PDF، Word، الصور، والجداول</p>
        </div>
        <button 
          onClick={() => fileInputRef.current?.click()}
          className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-6 py-2.5 rounded-xl shadow-lg shadow-indigo-100 flex items-center gap-2 transition-all"
        >
          <Plus className="w-4 h-4" />
          رفع ملفات جديدة
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 overflow-hidden">
        {/* Upload Area */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`relative flex-1 min-h-[300px] border-2 border-dashed rounded-3xl flex flex-col items-center justify-center p-12 transition-all ${
              dragActive ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-slate-50/50'
            }`}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              multiple 
              className="hidden" 
              onChange={(e) => e.target.files && Array.from(e.target.files).forEach(addFile)}
            />
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-600 mb-6">
              <Upload className="w-10 h-10" />
            </div>
            <h4 className="text-lg font-bold text-slate-800 mb-2">اسحب الملفات وأفلتها هنا</h4>
            <p className="text-sm text-slate-500 text-center max-w-xs leading-relaxed">
              يدعم PDF, DOCX, TXT, CSV, XLSX, PPTX والصور. الحد الأقصى لحجم الملف 50 ميجابايت.
            </p>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="mt-8 px-8 py-3 bg-white border border-slate-200 text-slate-700 font-bold text-sm rounded-xl hover:bg-slate-50 transition-all shadow-sm"
            >
              تصفح الملفات من جهازك
            </button>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed font-medium">
              سيتم تحليل محتوى الملفات المرفوعة تلقائياً ودمجها في سياق المحادثة عند الطلب. يتم تشفير جميع الملفات أثناء الرفع وحذفها فور انتهاء الجلسة.
            </p>
          </div>
        </div>

        {/* Files List Sidebar */}
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex items-center justify-between">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              <FileText className="w-4 h-4 text-indigo-500" />
              قائمة المرفقات ({files.length})
            </h4>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {files.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">
                <File className="w-12 h-12 mb-4" />
                <p className="text-xs font-bold">لا توجد ملفات مرفوعة</p>
              </div>
            )}
            {files.map((f) => (
              <div key={f.id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl group transition-all hover:bg-white hover:border-indigo-100">
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-white rounded-xl shadow-sm">
                    {getFileIcon(f.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-xs font-bold text-slate-800 truncate mb-1">{f.file.name}</h5>
                    <p className="text-[10px] text-slate-400 font-medium">{(f.file.size / 1024 / 1024).toFixed(2)} MB</p>
                    
                    {f.status === 'uploading' && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-[9px] font-bold text-indigo-600 mb-1">
                          <span>جاري الرفع...</span>
                          <span>{f.progress}%</span>
                        </div>
                        <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
                          <div className="h-full bg-indigo-600 transition-all duration-300" style={{ width: `${f.progress}%` }}></div>
                        </div>
                      </div>
                    )}

                    {f.status === 'completed' && (
                      <div className="mt-3 flex items-center gap-2">
                        <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Check className="w-3 h-3" /> جاهز للتحليل
                        </span>
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => removeFile(f.id)}
                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="p-6 bg-slate-50/50 border-t border-slate-100">
            <button 
              disabled={files.length === 0}
              className="w-full bg-slate-900 text-white py-3 rounded-xl text-xs font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <ArrowUpCircle className="w-4 h-4" />
              تحليل كافة الملفات
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
