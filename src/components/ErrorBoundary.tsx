import React from 'react';
import { Button } from './ui/Primitives';

interface State {
  hasError: boolean;
  isChunkError: boolean;
}

const RELOAD_GUARD_KEY = '42dhd_chunk_reload_at';

function tryAutoReloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_GUARD_KEY) || 0);
    if (Date.now() - last > 15000) {
      sessionStorage.setItem(RELOAD_GUARD_KEY, String(Date.now()));
      const url = new URL(window.location.href);
      url.searchParams.set('_v', String(Date.now()));
      window.location.replace(url.toString());
      return true;
    }
  } catch {
    // Fallback to manual reload button below
  }
  return false;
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

  componentDidCatch(error: Error) {
    const msg = error?.message || '';
    const isChunk =
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('Loading chunk');
    if (isChunk) {
      tryAutoReloadOnce();
    }
  }

  handleHardReload = () => {
    try {
      sessionStorage.removeItem(RELOAD_GUARD_KEY);
    } catch {
      // ignore
    }
    const url = new URL(window.location.href);
    url.searchParams.set('_v', String(Date.now()));
    window.location.replace(url.toString());
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="min-h-[50vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full rounded-xl border border-[#E2E8F0] bg-white p-6 text-center shadow-sm space-y-3">
          <h1 className="font-display text-xl sm:text-2xl font-semibold text-[#263B8C]">
            {this.state.isChunkError ? 'New Version Available' : 'Something went wrong'}
          </h1>
          <p className="text-sm text-[#475569] leading-relaxed">
            {this.state.isChunkError
              ? 'An updated version of the platform was deployed. Reload to load the latest page cleanly.'
              : 'Please reload the page to continue safely.'}
          </p>
          <Button onClick={this.handleHardReload}>Reload Page</Button>
        </div>
      </div>
    );
  }
}
