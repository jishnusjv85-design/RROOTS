import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import AdminUploadForm from "@/components/AdminUploadForm";
import AdminVideoList from "@/components/AdminVideoList";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({ meta: [{ title: "Admin — RootLab" }] }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = useAuth();

  if (user?.role !== "admin") {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 py-24 text-center sm:px-8">
        <ShieldAlert className="h-8 w-8 text-primary" />
        <h1 className="mt-4 font-heading text-2xl font-bold tracking-tight text-foreground">
          Admins only
        </h1>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          This console is where sessions are uploaded. Your account doesn't have admin access.
        </p>
        <Link
          to="/videos"
          className="mt-6 rounded-md bg-foreground px-4 py-2 font-mono text-xs text-background"
        >
          Browse sessions
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        // admin console
      </p>
      <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-foreground">
        Publish a session
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        Upload a recorded Linux, AWS, Cloud or DevOps session. Each video is capped at 15 minutes and
        unlocks for learners after their ₹20 payment.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:items-start">
        <AdminUploadForm />
        <AdminVideoList />
      </div>
    </div>
  );
}