import React from 'react';
import { Sprout } from 'lucide-react';

export default function LoadingSpinner({ message = 'Loading...', size = 'md' }) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-10 h-10',
    lg: 'w-16 h-16'
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center space-y-4">
      <div className="relative flex items-center justify-center">
        <div className={`${sizeClasses[size] || sizeClasses.md} border-4 border-agri-200 border-t-agri-600 rounded-full animate-spin`} />
        <Sprout className="w-5 h-5 text-agri-700 absolute animate-pulse" />
      </div>
      {message && (
        <p className="text-sm font-medium text-slate-600 max-w-md animate-pulse">
          {message}
        </p>
      )}
    </div>
  );
}
