import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import SiteLayout from "@/components/SiteLayout";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: requireSignedIn,
  errorComponent: AuthGateError,
  component: AuthedPages,
});

function AuthedPages() {
  return (
    <SiteLayout>
      <Outlet />
    </SiteLayout>
  );
}