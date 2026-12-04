import {Component, type ErrorInfo, type ReactNode} from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

/**
 * Global React Error Boundary catching unexpected rendering errors and providing
 * a user-friendly recovery action.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
    };
  }

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'An unexpected interface error occurred.',
    };
  }

  public override componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('PathPilot ErrorBoundary caught error:', error, info.componentStack);
  }

  private handleRecover = (): void => {
    this.setState({hasError: false, errorMessage: ''});
    this.props.onReset?.();
  };

  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="mx-auto my-12 max-w-xl rounded-xl border border-rose-200 bg-white p-8 shadow-sm"
        >
          <h2 className="text-xl font-semibold text-slate-900">Something went wrong</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            PathPilot encountered an unexpected error while rendering this view. Your saved progress
            remains safe.
          </p>
          <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 font-mono text-xs text-rose-700">
            {this.state.errorMessage}
          </p>
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={this.handleRecover}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Try again
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
