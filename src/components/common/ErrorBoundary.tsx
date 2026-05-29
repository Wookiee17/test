import { Component, ErrorInfo, ReactNode } from "react";
import { captureException } from "@/utils/errorTracking";

interface ErrorBoundaryProps {
  componentName: string;
  entityId?: string;
  entityType?: "contact" | "deal" | "meeting";
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    captureException(error, {
      component_name: this.props.componentName,
      current_route: window.location.pathname,
      entity_type: this.props.entityType,
      entity_id: this.props.entityId,
      component_stack: info.componentStack,
    });
  }

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex items-center justify-center p-4 text-sm text-muted-foreground">
          Something went wrong in this section. Our team has been notified.
        </div>
      );
    }
    return this.props.children;
  }
}
