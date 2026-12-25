import { Outlet, useLocation } from "react-router";
import ErrorBoundary from "@/components/error/error-boundary";
import { Sidebar, Topbar } from "@/system/components";

export default function SystemLayout() {
  const { pathname } = useLocation();

  return (
    <div className="flex h-dvh">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <Topbar />
        {/* The key clears the error once the user goes to another page */}
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </div>
    </div>
  );
}
