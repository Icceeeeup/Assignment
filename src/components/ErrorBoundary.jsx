import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

/**
 * Top-level ErrorBoundary so runtime errors show a clear diagnostic card
 * instead of a silent blank page.
 */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[RetroVerse] Render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#07080f] p-6 text-slate-100">
          <div className="w-full max-w-lg rounded-2xl border border-[#ff2e93]/50 bg-[#141729] p-6 shadow-2xl">
            <div className="flex items-center gap-3 text-[#ff2e93]">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h1 className="font-display text-xl font-bold">RetroVerse Encountered an Error</h1>
            </div>
            <p className="mt-3 rounded-xl border border-[#232846] bg-[#07080f] p-3 font-mono text-xs text-slate-300 break-words">
              {this.state.error?.message || String(this.state.error)}
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#00f0ff] px-4 py-2 font-display text-sm font-bold text-[#07080f] hover:bg-[#5df7ff]"
              >
                <RotateCcw className="h-4 w-4" />
                Reload Page
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem('retroverse_state_v1');
                    localStorage.removeItem('retroverse_demo_session_user');
                  } catch {
                    // ignore
                  }
                  window.location.href = '/';
                }}
                className="rounded-xl border border-[#232846] bg-[#0e101c] px-4 py-2 font-mono text-xs text-slate-300 hover:text-white"
              >
                Reset Local Cache
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
