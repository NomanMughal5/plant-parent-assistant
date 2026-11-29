import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import hero from '@/assets/hero-branch.jpg.asset.json';
import { meta } from '@/components/app/primitives';
import { lovable } from '@/integrations/lovable';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';

export const Route = createFileRoute('/auth')({ head: () => meta('Sign in', 'Sign in to your private plant universe.'), component: AuthPage });

function AuthPage() {
  const nav = useNavigate();
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  async function social(provider:'google'|'lovable') {
    const result=await lovable.auth.signInWithOAuth(provider,{redirect_uri:window.location.origin});
    if(result.error){toast.error(result.error.message);return;}
    if(!result.redirected) nav({to:'/dashboard',replace:true});
  }
  async function resetPassword() {
    if (!email) { toast.error('Enter your email first'); return; }
    const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset-password`});
    if(error) toast.error(error.message); else toast.success('Check your email for the reset link.');
  }
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const r = mode === 'in'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setBusy(false);
    if (r.error) { toast.error(r.error.message); return; }
    if (mode === 'up' && !r.data.session) { toast.success('Check your email to confirm your account.'); return; }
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
        <Button variant="ghost" type="button" onClick={() => setMode(mode === 'in' ? 'up' : 'in')} className="w-full text-center text-xs text-muted-foreground hover:text-foreground">
          {mode === 'in' ? 'New here? Create an account' : 'Already have an account? Sign in'}
        </Button>
        <Button variant="link" type="button" onClick={resetPassword} className="w-full text-xs">Forgot password?</Button>
        <Button variant="outline" type="button" className="w-full" onClick={()=>social('google')}><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google</Button>
        <Button variant="outline" type="button" className="w-full" onClick={()=>social('lovable')}><LovableMark/>Continue with Lovable</Button>
      </form>
    </main>
  );
}
