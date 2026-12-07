import React from 'react';
import { extractReadableErrorMessage } from '../types';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: extractReadableErrorMessage(
        error,
        'An unexpected error occurred while loading the marketplace.'
      ),
    };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  handleReload = (): void => {
    window.location.reload();
  };

  handleGoHome = (): void => {
    this.setState({ hasError: false, errorMessage: '' });
    window.location.hash = '#/';
  };

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
          <div className="max-w-lg w-full black-box-strong p-8 text-center relative">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-red-500"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-red-500"
            />
            <p className="text-xs font-extrabold uppercase tracking-widest text-red-400 mb-2">
              Beatrix.gl Recovery
            </p>
            <h1 className="text-2xl font-black text-white mb-3">Something went wrong</h1>
            <p className="text-sm text-white/75 mb-6 break-words">{this.state.errorMessage}</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={this.handleReload}
                className="px-5 py-2.5 text-sm font-extrabold btn-navy cursor-pointer"
              >
                Reload Page
              </button>
              <button
                type="button"
                onClick={this.handleGoHome}
                className="px-5 py-2.5 text-sm font-bold bg-black border border-white/25 text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
