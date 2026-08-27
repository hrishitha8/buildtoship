import React from 'react';
import { AlertCircle, XCircle } from 'lucide-react';

export default function ErrorAlert({ title = 'Error', message, details = [], onClose }) {
  if (!message) return null;

  return (
    <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 mb-6 shadow-sm relative">
      <div className="flex items-start space-x-3">
        <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
        <div className="flex-1 text-sm">
          <h4 className="font-semibold text-rose-900 mb-1">{title}</h4>
          <p>{message}</p>
          {details && details.length > 0 && (
            <ul className="mt-2 text-xs list-disc list-inside space-y-1 text-rose-700">
              {details.map((item, idx) => (
                <li key={idx}>
                  <span className="font-medium">{item.field}:</span> {item.message}
                </li>
              ))}
            </ul>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-rose-400 hover:text-rose-600 transition-colors"
          >
            <XCircle className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
}
