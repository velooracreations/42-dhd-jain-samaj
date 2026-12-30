import React from 'react';
import { Button } from './ui/Primitives';

interface State {
  hasError: boolean;
  isChunkError: boolean;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, isChunkError: false };

  static getDerivedStateFromError(error: Error): State {
    const msg = error?.message || '';
    const isChunk =
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('Loading chunk');
    return { hasError: true, isChunkError: isChunk };
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-[50vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm space-y-3">
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#1E3A8A]">
            {this.state.isChunkError ? 'New Version Available' : 'Something went wrong'}
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            {this.state.isChunkError
              ? 'An updated version of the platform was deployed. Reload to load the latest page cleanly.'
              : 'Please reload the page to continue safely.'}
          </p>
          <Button onClick={() => window.location.reload()}>Reload Page</Button>
        </div>
      </div>
    );
  }
}
