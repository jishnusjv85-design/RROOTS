import { Link } from "@tanstack/react-router";
import { LogOut, Terminal } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { CATEGORIES, PRICE_INR } from "@/lib/catalog";

function Header() {
  const { user, isLoadingAuth, logout, navigateToLogin } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-2 font-heading text-base font-bold tracking-tight text-foreground">
          <span className="flex h-7 w-7 items-center justify-center rounded bg-foreground text-background">
            <Terminal className="h-4 w-4" />
          </span>
          rootlab<span className="text-primary">_</span>
        </Link>

        <nav className="hidden items-center gap-7 font-mono text-[13px] text-muted-foreground sm:flex">
          <Link to="/videos" className="transition-colors hover:text-foreground">
            Sessions
          </Link>
          <Link to="/" hash="pricing" className="transition-colors hover:text-foreground">
            Pricing
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {isLoadingAuth ? (
            <div className="h-9 w-20 animate-pulse rounded-md bg-muted" aria-hidden="true" />
          ) : user ? (
            <>
              <Link
                to="/my-videos"
                className="font-mono text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                My library
              </Link>
              {user.role === "admin" ? (
                <Link
                  to="/admin"
                  className="hidden font-mono text-xs text-muted-foreground transition-colors hover:text-foreground sm:inline"
                >
                  Admin
                </Link>
              ) : null}
              <span className="hidden max-w-[180px] truncate font-mono text-xs text-muted-foreground lg:inline">
                {user.full_name || user.email}
              </span>
              <Button variant="outline" size="sm" onClick={() => logout()} className="font-mono text-xs">
                <LogOut className="mr-1.5 h-3.5 w-3.5" />
                Sign out
              </Button>
            </>
          ) : (
            <Button size="sm" onClick={() => navigateToLogin()} className="font-mono text-xs font-semibold">
              Sign in
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-foreground text-background">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2 font-heading text-base font-bold tracking-tight">
            <span className="flex h-7 w-7 items-center justify-center rounded bg-background text-foreground">
              <Terminal className="h-4 w-4" />
            </span>
            rootlab<span className="text-primary">_</span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-background/70">
            Short, focused sessions on Linux, AWS, Cloud and DevOps. One video, {PRICE_INR} rupees, fifteen
            minutes or less.
          </p>
          <div className="mt-6 rounded-md border border-background/15 bg-background/5 p-4 font-mono text-xs leading-relaxed text-background/75">
            <p className="text-background/50"># system status</p>
            <p>
              <span className="text-emerald-400">●</span> catalog: linux · aws · cloud · devops
            </p>
            <p>session cap: 15:00 · price: ₹{PRICE_INR} / session</p>
          </div>
        </div>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-background/50">Directories</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.name}>
                <Link
                  to="/videos"
                  search={{ category: c.name }}
                  className="font-mono text-background/80 transition-colors hover:text-primary"
                >
                  {c.path}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-background/50">Platform</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/videos" className="text-background/80 transition-colors hover:text-primary">
                All sessions
              </Link>
            </li>
            <li>
              <Link to="/" hash="pricing" className="text-background/80 transition-colors hover:text-primary">
                Pricing
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-background/10">
        <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-2 px-5 py-5 font-mono text-[11px] text-background/50 sm:flex-row sm:px-8">
          <span>© 2026 RootLab. Built for engineers who ship.</span>
          <span>pay per session · watch anytime</span>
        </div>
      </div>
    </footer>
  );
}

export default function SiteLayout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}