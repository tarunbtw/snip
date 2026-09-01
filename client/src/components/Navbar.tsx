import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Scissors, LayoutDashboard, LogOut, ArrowRight } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-900 bg-zinc-950/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto flex h-14 items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="h-7 w-7 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center group-hover:border-zinc-700 transition-colors">
            <Scissors className="h-3.5 w-3.5 text-zinc-100" />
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
              <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
                <span className="text-xs text-zinc-400 hidden sm:inline-block max-w-[120px] truncate">
                  {user.name}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="h-8 px-2 text-zinc-400 hover:text-zinc-100"
                  title="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5" />
                </Button>
              </div>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm" className="text-zinc-300">
                  Log in
                </Button>
              </Link>
              <Link to="/login">
                <Button size="sm" className="gap-1 bg-zinc-100 text-zinc-900 hover:bg-zinc-200">
                  Get Started
                  <ArrowRight className="h-3 w-3" />
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

