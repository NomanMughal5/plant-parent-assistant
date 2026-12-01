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
 supabase.from('plants').select('*').limit(500).order('created_at',{ascending:false}),supabase.from('tasks').select('*').limit(500).order('due_date'),supabase.from('activities').select('*').limit(500).order('created_at',{ascending:false}),supabase.from('growth_entries').select('*').limit(500).order('recorded_on'),supabase.from('scans').select('*').limit(500).order('created_at',{ascending:false}),supabase.from('health_issues').select('*').limit(500),supabase.from('settings').select('*').limit(1),supabase.from('profiles').select('*').limit(1)]);
 if(error||te) throw new Error(error?.message??te?.message);
 return {plants:plants??[],tasks:tasks??[],activities:activities??[],entries:entries??[],scans:scans??[],issues:issues??[],settings:settings?.[0],profile:profiles?.[0]};
}});
export async function uploadPhoto(dataUrl:string){
 const {data,error}=await supabase.auth.getUser(); if(error||!data.user) throw new Error('Sign in to save photos.');
 const blob=await fetch(dataUrl).then(r=>r.blob()); const path=`${data.user.id}/${crypto.randomUUID()}.jpg`;
 const r=await supabase.storage.from('plant-photos').upload(path,blob,{contentType:'image/jpeg'}); if(r.error) throw r.error; return path;
}
export async function photoUrl(path:string){if(path.startsWith('data:')||path.startsWith('http')||path.startsWith('/')) return path; const r=await supabase.storage.from('plant-photos').createSignedUrl(path,3600); return r.data?.signedUrl??'';}
import { suggestSchedule, nextDue, recordsWatering } from './care';
import { findSpecies } from './species';
export async function createPlant(input: PlantInput) {
  const { data, error } = await supabase.from('plants').insert(input).select().single();
  if (error) throw error;
  const sp = findSpecies(input.scientific_name) ?? findSpecies(input.common_name);
  const sched = suggestSchedule({ waterDays: sp?.waterDays ?? 7, environment: input.environment ?? 'indoor', potSize: input.pot_size ?? null, drainage: input.drainage ?? null, month: new Date().getMonth() });
  const tasks=await supabase.from('tasks').insert(sched.map((t) => ({ plant_id: data.id, title: t.title, type: t.type, due_date: dayAfter(t.inDays), recurrence_days: t.recurrenceDays })));
  if(tasks.error) throw new Error(`Plant saved, but schedule could not be saved: ${tasks.error.message}`);
  const activity=await supabase.from('activities').insert({ plant_id: data.id, type: 'added', note: 'Plant added to collection' });
  if(activity.error) throw activity.error;
  return data;
}
export async function completeTask(t: Task) {
  const { error } = await supabase.from('tasks').update({ completed_at: new Date().toISOString() }).eq('id', t.id);
  if (error) throw error;
  if (t.recurrence_days) {const next=await supabase.from('tasks').insert({ plant_id: t.plant_id, title: t.title, type: t.type, priority: t.priority, recurrence_days: t.recurrence_days, due_date: nextDue(t.due_date, t.recurrence_days) });if(next.error)throw next.error;}
  const activity=await supabase.from('activities').insert({ plant_id: t.plant_id, type: t.type, note: `Completed: ${t.title}` });
  if(activity.error)throw activity.error;
  if (t.plant_id && recordsWatering(t.type)) {const plant=await supabase.from('plants').update({ last_watered: today() }).eq('id', t.plant_id);if(plant.error)throw plant.error;}
}
export async function logActivity(plant_id: string, type: string, note: string) {
  const { error } = await supabase.from('activities').insert({ plant_id, type, note });
  if (error) throw error;
}
