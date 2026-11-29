import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect,useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { meta } from '@/components/app/primitives';
import { toast } from 'sonner';
export const Route=createFileRoute('/reset-password')({head:()=>meta('Reset password','Set a new password for your plant collection.'),component:Reset});
function Reset(){const [password,setPassword]=useState('');const [ready,setReady]=useState(false);const nav=useNavigate();useEffect(()=>{setReady(window.location.hash.includes('type=recovery'))},[]);return <main className="flex min-h-screen items-center justify-center px-4"><form className="glass w-full max-w-sm space-y-4 rounded-3xl p-8" onSubmit={async e=>{e.preventDefault();const {error}=await supabase.auth.updateUser({password});if(error){toast.error(error.message);return;}toast.success('Password updated');nav({to:'/dashboard'});}}><h1 className="text-3xl">Reset password</h1>{ready?<><Input type="password" minLength={8} required placeholder="New password" value={password} onChange={e=>setPassword(e.target.value)}/><Button className="w-full">Set password</Button></>:<p className="text-sm text-muted-foreground">Open this page from your password reset email.</p>}</form></main>}