import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Scissors, ArrowLeft, Sparkles } from 'lucide-react';

export default function Login() {
  const { user, loginWithGoogle, devLogin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  // If already logged in, redirect
  React.useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleDevLogin = async () => {
    setLoading(true);
    try {
      await devLogin('Demo User', 'demo@oxlinks.dev');
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4 py-12 relative">
      <div className="w-full max-w-sm space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 group mb-2">
            <div className="h-8 w-8 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              <Scissors className="h-4 w-4 text-zinc-100" />
            </div>
            <span className="font-semibold text-lg text-zinc-100">
              oxlinks<span className="text-zinc-500">.</span>
            </span>
          </Link>
        </div>

        <Card className="bg-zinc-900/60 border-zinc-800 shadow-2xl backdrop-blur-md">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-xl text-zinc-100">Sign in to your account</CardTitle>
            <CardDescription className="text-xs text-zinc-400">
              Manage your short links, view analytics, and generate QR codes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Google OAuth Button */}
            <Button
              onClick={loginWithGoogle}
              className="w-full h-10 bg-zinc-100 text-zinc-900 hover:bg-zinc-200 gap-3 font-medium text-xs sm:text-sm"
            >
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Continue with Google
            </Button>

            <div className="relative my-2">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-zinc-800" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase">
                <span className="bg-zinc-950 px-2 text-zinc-500 font-mono">or test locally</span>
              </div>
            </div>

            {/* Quick Demo Login */}
            <Button
              variant="outline"
              onClick={handleDevLogin}
              disabled={loading}
              className="w-full h-9 border-zinc-800 hover:bg-zinc-800/80 text-zinc-300 text-xs gap-2"
            >
              <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
              One-Click Demo Session
            </Button>

            <p className="text-[11px] text-zinc-500 text-center leading-relaxed pt-2">
              By continuing, you agree to oxlinks's terms and privacy policy. No tracking cookies or data resale.
            </p>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to home
          </Link>
        </div>
      </div>
    </div>
  );
}

