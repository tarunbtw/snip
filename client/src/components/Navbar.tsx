import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Link as LinkIcon, LayoutDashboard, LogOut, ArrowRight } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 w-full bg-zinc-950/70 backdrop-blur-xl transition-all">
      <div className="max-w-6xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="h-8 w-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center group-hover:border-zinc-700 transition-colors shadow-sm">
            <LinkIcon className="h-4 w-4 text-zinc-100" />
          </div>
          <span className="font-semibold text-base tracking-tight text-zinc-100">
            oxlinks<span className="text-zinc-500">.</span>
          </span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              {location.pathname !== '/dashboard' && (
                <Link to="/dashboard">
                  <Button variant="ghost" size="sm" className="gap-1.5 text-zinc-300">
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </Button>
                </Link>
              )}
              <div className="flex items-center gap-2 pl-2">
                <span className="text-xs text-zinc-400 hidden sm:inline-block max-w-[120px] truncate">
                  {user.name}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="h-8 w-8 p-0 text-zinc-400 hover:text-zinc-100"
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm" className="text-zinc-300 hover:text-zinc-100">
                  Log in
                </Button>
              </Link>
              <Link to="/login">
                <Button size="sm" className="gap-1.5 bg-zinc-100 text-zinc-950 hover:bg-white shadow-sm font-medium">
                  Get Started
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
