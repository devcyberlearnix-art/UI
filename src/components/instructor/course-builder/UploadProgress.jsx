import React from 'react';
import { CheckCircle2, AlertCircle, Loader2, RefreshCw } from 'lucide-react';

export const UploadProgress = ({
  fileName,
  progress = 0,
  status = 'idle', // idle | uploading | success | error
  errorMessage,
  onRetry,
  onCancel,
}) => {
  if (status === 'idle') return null;

  return (
    <div
      className="rounded-xl border border-[#E3DCD3] dark:border-white/[0.08] bg-[#FAF7F2] dark:bg-[#151413] p-3.5 space-y-2"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {status === 'uploading' && (
            <Loader2 className="w-4 h-4 text-[#5B3E57] dark:text-[#D1A7CC] animate-spin shrink-0" />
          )}
          {status === 'success' && (
            <CheckCircle2 className="w-4 h-4 text-[#2B6747] dark:text-[#7AC49A] shrink-0" />
          )}
          {status === 'error' && (
            <AlertCircle className="w-4 h-4 text-[#9B3835] dark:text-[#E08986] shrink-0" />
          )}
          <span className="text-xs font-medium text-[#282521] dark:text-[#EDE8E1] truncate">
            {fileName || 'Uploading file...'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {status === 'uploading' && (
            <span className="text-xs font-mono font-semibold text-[#5B3E57] dark:text-[#D1A7CC]">
              {progress}%
            </span>
          )}
          {status === 'error' && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#5B3E57] dark:text-[#D1A7CC] hover:underline"
            >
              <RefreshCw className="w-3 h-3" /> Retry
            </button>
          )}
          {onCancel && status === 'uploading' && (
            <button
              type="button"
              onClick={onCancel}
              className="text-xs text-[#756E64] hover:text-[#282521] dark:hover:text-[#EDE8E1]"
            >
              Cancel
            </button>
          )}
        </div>
      </div>

      {status === 'uploading' && (
        <div className="w-full h-1.5 rounded-full bg-[#E3DCD3] dark:bg-white/[0.08] overflow-hidden">
          <div
            className="h-full bg-[#5B3E57] dark:bg-[#D1A7CC] transition-all duration-200"
            style={{ width: `${Math.min(100, Math.max(4, progress))}%` }}
          />
        </div>
      )}

      {status === 'error' && errorMessage && (
        <p className="text-xs text-[#9B3835] dark:text-[#E08986]">{errorMessage}</p>
      )}
    </div>
  );
};

export default UploadProgress;
