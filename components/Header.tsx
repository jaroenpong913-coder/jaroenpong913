import React, { useState } from 'react';
import { Wrench, Share2, Check, Link as LinkIcon } from 'lucide-react';

export const Header: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-orange-500 p-2 rounded-lg">
            <Wrench className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 tracking-tight">ระบบแจ้งซ่อมบำรุง</h1>
            <p className="text-xs text-slate-500">ให้บริการโดย บริษัท XXX จำกัด</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <div className="text-sm font-medium text-slate-500 hidden sm:block">
            ระบบจัดการงานซ่อมภายในองค์กร
          </div>
          <button 
            onClick={handleShare}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all duration-200 border ${
              copied 
                ? 'bg-green-50 text-green-700 border-green-200' 
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:text-orange-600'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                <span>คัดลอกแล้ว!</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4" />
                <span>แชร์ลิงก์</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};