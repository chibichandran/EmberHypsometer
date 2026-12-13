import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
  onRecover?: () => void;
  recoverLabel?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

/**
 * Prevents unexpected UI or lazy-chunk loading errors from crashing the whole viewport.
 * Never exposes internal stack traces to players and preserves localStorage state.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Ember Hypsometer UI boundary caught recoverable error:', error.message, info.componentStack);
  }

  private handleRecover = (): void => {
    this.setState({ hasError: false });
    this.props.onRecover?.();
  };

  private handleReload = (): void => {
    window.location.reload();
  };

  public render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        role="alert"
        className="pointer-events-auto flex items-center justify-center w-full h-full bg-[#090807]/95 p-6 text-stone-200"
      >
        <div className="max-w-md w-full bg-forged-panel border-2 border-[#C5A059] p-6 shadow-2xl space-y-4">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.2em] text-[#FF6B35] font-semibold">
            Display Recovery
          </p>
          <h2 className="font-display text-xl font-bold text-stone-50">
            {this.props.fallbackTitle ?? 'Interface Interrupted'}
          </h2>
          <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
            A panel failed to load or render cleanly. Your saved progress and player records remain safe in local browser storage.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {this.props.onRecover && (
              <button
                type="button"
                onClick={this.handleRecover}
                className="min-h-[38px] px-4 py-1.5 bg-[#FF6B35] hover:bg-[#F5822E] text-stone-950 text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                {this.props.recoverLabel ?? 'Return to Safe View'}
              </button>
            )}
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[38px] px-4 py-1.5 bg-[#1D1815] hover:bg-[#2A221D] border border-stone-700 text-stone-200 text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              Reload Game
            </button>
          </div>
        </div>
      </div>
    );
  }
}
