import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Database } from '@/integrations/supabase/types';
export type Plant = Database['public']['Tables']['plants']['Row'];
export type PlantInput = Database['public']['Tables']['plants']['Insert'];
export type Task = Database['public']['Tables']['tasks']['Row'];
export type Growth = Database['public']['Tables']['growth_entries']['Row'];
export const today = () => new Date().toISOString().slice(0,10);
export const dayAfter = (days:number) => { const d=new Date(); d.setDate(d.getDate()+days); return d.toISOString().slice(0,10); };
export const collectionQuery = queryOptions({queryKey:['collection'], queryFn:async()=>{
 const [{data:plants,error},{data:tasks,error:te},{data:activities},{data:entries},{data:scans},{data:issues},{data:settings},{data:profiles}]=await Promise.all([
 supabase.from('plants').select('*').order('created_at',{ascending:false}),supabase.from('tasks').select('*').order('due_date'),supabase.from('activities').select('*').order('created_at',{ascending:false}),supabase.from('growth_entries').select('*').order('recorded_on'),supabase.from('scans').select('*').order('created_at',{ascending:false}),supabase.from('health_issues').select('*'),supabase.from('settings').select('*'),supabase.from('profiles').select('*')]);
 if(error||te) throw new Error(error?.message??te?.message);
 return {plants:plants??[],tasks:tasks??[],activities:activities??[],entries:entries??[],scans:scans??[],issues:issues??[],settings:settings?.[0],profile:profiles?.[0]};
}});
export async function uploadPhoto(dataUrl:string){
 const {data,error}=await supabase.auth.getUser(); if(error||!data.user) throw new Error('Sign in to save photos.');
 const blob=await fetch(dataUrl).then(r=>r.blob()); const path=`${data.user.id}/${crypto.randomUUID()}.jpg`;
 const r=await supabase.storage.from('plant-photos').upload(path,blob,{contentType:'image/jpeg'}); if(r.error) throw r.error; return path;
}
export async function photoUrl(path:string){if(path.startsWith('data:')||path.startsWith('http')||path.startsWith('/')) return path; const r=await supabase.storage.from('plant-photos').createSignedUrl(path,3600); return r.data?.signedUrl??'';}
