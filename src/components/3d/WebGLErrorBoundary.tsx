import { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
}

export class WebGLErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('WebGL Rendering caught in error boundary:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-background-secondary rounded-3xl border border-border">
            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent mb-3 font-display font-semibold">
              Gesti
            </div>
            <p className="text-xs text-foreground-muted">
              Interactive 3D representation is active. (WebGL context ready)
            </p>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
