import { Link, useNavigate, useRouterState } from '@tanstack/react-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Bell, Search, Settings, LogOut, Sprout, LayoutGrid, Leaf, ScanLine, BookOpen, CalendarCheck, HeartPulse, Camera, BarChart3 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { collectionQuery, today } from '@/lib/plant-data';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

const NAV = [
  ['/dashboard', 'Dashboard', LayoutGrid], ['/plants', 'My Plants', Leaf], ['/scanner', 'Scanner', ScanLine], ['/encyclopedia', 'Encyclopedia', BookOpen],
  ['/tasks', 'Care Tasks', CalendarCheck], ['/health', 'Health', HeartPulse], ['/journal', 'Journal', Camera], ['/analytics', 'Analytics', BarChart3],
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data } = useQuery(collectionQuery);
  const [q, setQ] = useState('');
  const preferences = data?.profile?.preferences as {notifyTasks?:boolean} | undefined;
  const due = preferences?.notifyTasks === false ? [] : (data?.tasks ?? []).filter((t) => !t.completed_at && t.due_date <= today());
  async function signOut() {
    await qc.cancelQueries(); qc.clear();
    await supabase.auth.signOut();
    nav({ to: '/auth', replace: true });
  }
  return (
    <div className="min-h-screen pb-24 md:pb-0">
      <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6">
        <div className="glass mx-auto flex max-w-[1500px] items-center gap-3 rounded-full px-4 py-2">
          <Link to="/dashboard" className="flex items-center gap-2 pr-2 font-display text-sm"><Sprout className="size-5 text-lime" /> <span className="hidden xl:inline">Plant Parent</span></Link>
          <nav className="no-scrollbar hidden flex-1 items-center gap-1 overflow-x-auto lg:flex">
            {NAV.map(([to, label]) => (
              <Link key={to} to={to} className={`whitespace-nowrap rounded-full px-3 py-1.5 text-xs transition-colors ${path.startsWith(to) ? 'bg-lime text-lime-foreground' : 'text-muted-foreground hover:text-foreground'}`}>{label}</Link>
            ))}
          </nav>
          <form className="ml-auto flex items-center gap-2 rounded-full bg-secondary px-3 py-1.5" onSubmit={(e) => { e.preventDefault(); nav({ to: '/plants', search: { q } }); }}>
            <Search className="size-3.5 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search plants" className="w-24 bg-transparent text-xs outline-none md:w-36" aria-label="Search plants" />
          </form>
          <Popover>
            <PopoverTrigger className="relative rounded-full p-2 hover:bg-secondary" aria-label="Notifications">
              <Bell className="size-4" />{due.length > 0 && <span className="absolute right-1.5 top-1.5 size-2 animate-pulse rounded-full bg-lime" />}
            </PopoverTrigger>
            <PopoverContent className="glass w-80 rounded-3xl border-0">
              <p className="mb-3 text-sm font-medium">Notifications</p>
              {due.length === 0 ? <p className="text-xs text-muted-foreground">You're all caught up.</p> : due.slice(0, 6).map((t) => (
                <div key={t.id} className="mb-2 rounded-2xl bg-secondary p-3 text-xs"><p>{t.title}</p><p className="mt-1 text-muted-foreground">{t.due_date < today() ? 'Overdue' : 'Due today'} · {data?.plants.find((p) => p.id === t.plant_id)?.nickname ?? 'General'}</p></div>
              ))}
            </PopoverContent>
          </Popover>
          <Link to="/settings" className="rounded-full p-2 hover:bg-secondary" aria-label="Settings"><Settings className="size-4" /></Link>
          <Link to="/settings" className="flex size-8 items-center justify-center overflow-hidden rounded-full bg-botanic text-xs text-lime-foreground" aria-label="Profile">
            {data?.profile?.avatar_url ? <img src={data.profile.avatar_url} alt="" className="size-full object-cover" /> : (data?.profile?.display_name ?? 'P').slice(0, 1)}
          </Link>
          <Button variant="ghost" size="icon" onClick={signOut} title="Sign out" aria-label="Sign out"><LogOut className="size-4" /></Button>
        </div>
      </header>
      <main className="pt-20">{children}</main>
      <nav className="glass fixed inset-x-3 bottom-3 z-40 flex justify-around rounded-full p-2 lg:hidden">
        {NAV.filter((_, i) => [0, 1, 2, 4, 5].includes(i)).map(([to, label, Icon]) => (
          <Link key={to} to={to} className={`flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] ${path.startsWith(to) ? 'bg-lime text-lime-foreground' : 'text-muted-foreground'}`}><Icon className="size-4" />{label.split(' ')[0]}</Link>
        ))}
        <Popover><PopoverTrigger asChild><Button variant="ghost" size="icon" aria-label="More pages"><LayoutGrid/></Button></PopoverTrigger><PopoverContent className="glass w-48 rounded-3xl">{NAV.filter((_,i)=>[3,6,7].includes(i)).map(([to,label,Icon])=><Link key={to} to={to} className="flex items-center gap-2 rounded-full px-3 py-2 text-sm"><Icon className="size-4"/>{label}</Link>)}</PopoverContent></Popover>
      </nav>
    </div>
  );
}
