import { Component, ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

type TErrorBoundaryProps = {
  children: ReactNode;
};

type TErrorBoundaryState = {
  hasError: boolean;
};

// React removes the whole page when a component throws an error while rendering.
// This catches the error and shows a message instead. It has to be a class, as
// hooks cannot catch render errors
export default class ErrorBoundary extends Component<
  TErrorBoundaryProps,
  TErrorBoundaryState
> {
  state: TErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): TErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex flex-1 min-h-full flex-col items-center justify-center p-6 text-center">
        <TriangleAlert className="size-16 mb-4 text-primary" />
        <h1 className="text-2xl font-bold mb-2">Something went wrong</h1>
        <p className="text-gray-600 mb-6">
          This page could not be loaded. Please try again.
        </p>
        <Button onClick={() => window.location.reload()}>Reload Page</Button>
      </div>
    );
  }
}
