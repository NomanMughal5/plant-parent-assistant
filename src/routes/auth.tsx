import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import hero from '@/assets/hero-branch.jpg.asset.json';
import { meta } from '@/components/app/primitives';

export const Route = createFileRoute('/auth')({ head: () => meta('Sign in', 'Sign in to your private plant universe.'), component: AuthPage });

function AuthPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = mode === 'in'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (r.error) return toast.error(r.error.message);
    if (mode === 'up' && !r.data.session) return toast.success('Check your email to confirm your account.');
    nav({ to: '/dashboard', replace: true });
  }
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-hero px-4">
      <img src={hero.url} alt="" className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-[1100px] max-w-none animate-float-slow mix-blend-multiply opacity-90" />
      <form onSubmit={submit} className="glass relative z-10 mt-40 w-full max-w-sm space-y-4 rounded-4xl p-8">
        <p className="text-xs uppercase text-lime">Plant Parent Assistant</p>
        <h1 className="text-3xl">{mode === 'in' ? 'Welcome back' : 'Create your space'}</h1>
        <Input type="email" required placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <Input type="password" required minLength={6} placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <Button disabled={busy} className="w-full">{busy ? 'Please wait…' : mode === 'in' ? 'Sign in' : 'Create account'}</Button>
        <button type="button" onClick={() => setMode(mode === 'in' ? 'up' : 'in')} className="w-full text-center text-xs text-muted-foreground hover:text-foreground">
          {mode === 'in' ? 'New here? Create an account' : 'Already have an account? Sign in'}
        </button>
      </form>
    </main>
  );
}
