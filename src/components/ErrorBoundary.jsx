import React from 'react';
import { ShieldAlert, RefreshCw, Terminal } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('EVHAM Terminal Runtime Error Caught:', error, errorInfo);
    this.setState({ errorInfo });
  }

  handleReload = () => {
    localStorage.clear();
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // If a custom fallback UI was provided by the parent, render it (panel-level isolation)
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Global crash screen (top-level boundary only)
      return (
        <div className="min-h-screen bg-[#05070a] text-green-400 font-mono flex items-center justify-center p-4">
          <div className="max-w-xl w-full border border-red-500/80 bg-black/90 p-6 rounded shadow-[0_0_30px_rgba(255,42,85,0.4)] space-y-4">
            <div className="flex items-center gap-2.5 text-red-400 border-b border-red-900/60 pb-3">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
              <h1 className="text-base font-bold tracking-wider">EVHAM SİBER TERMİNAL // ÇALIŞMA ZAMANI KURTARMA KONSOLU</h1>
            </div>

            <p className="text-xs text-gray-300">
              Arayüz render edilirken beklenmeyen bir durum yakalandı. Terminal otonom kurtarma mekanizması devreye girdi.
            </p>

            <div className="bg-[#03060a] p-3 rounded border border-white/10 text-[11px] text-red-300 overflow-x-auto max-h-40">
              <code>{this.state.error?.toString() || 'Bilinmeyen Hata'}</code>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={this.handleReload}
                className="flex items-center gap-2 px-4 py-2 bg-red-950 border border-red-500 hover:bg-red-900 text-red-200 font-bold text-xs rounded transition-all cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                <span>ÖNBELLEĞİ TEMİZLE & YENİDEN BAŞLAT</span>
              </button>

              <button
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 px-4 py-2 bg-black border border-emerald-500 hover:bg-emerald-950 text-emerald-300 font-bold text-xs rounded transition-all cursor-pointer"
              >
                <Terminal className="w-4 h-4" />
                <span>YENİLE</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
