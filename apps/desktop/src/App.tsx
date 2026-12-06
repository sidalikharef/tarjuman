import { useEffect, useMemo, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AudioLines, Folder, Home, Languages, Mic, Pause, Play, Plus, Search, Settings, Square, Star, Trash2, Moon, Sun, Monitor, MoreHorizontal, Download, Pencil, RotateCcw, FileText } from "lucide-react";
import { toast } from "sonner";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { engine, isBrowserPreview } from "./lib/engine";
import { useAppStore } from "./store";
import { cn } from "@tarjuman/ui";
import { Button } from "@tarjuman/ui/components/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@tarjuman/ui/components/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@tarjuman/ui/components/dialog";
import { Input } from "@tarjuman/ui/components/input";
import { Label } from "@tarjuman/ui/components/label";
import { Badge } from "@tarjuman/ui/components/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@tarjuman/ui/components/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@tarjuman/ui/components/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@tarjuman/ui/components/dropdown-menu";
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent, SidebarGroupLabel, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger } from "@tarjuman/ui/components/sidebar";
import { Separator } from "@tarjuman/ui/components/separator";
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@tarjuman/ui/components/breadcrumb";
import { Textarea } from "@tarjuman/ui/components/textarea";
import { Switch } from "@tarjuman/ui/components/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@tarjuman/ui/components/select";
import { TooltipProvider } from "@tarjuman/ui/components/tooltip";
import { Toaster } from "@tarjuman/ui/components/sonner";
import { CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@tarjuman/ui/components/command";
import type { Meeting } from "@tarjuman/types";

const navItems = [
  { to: "/", label: "Overview", icon: Home },
  { to: "/live", label: "Live meeting", icon: Mic },
  { to: "/meetings", label: "All meetings", icon: AudioLines },
  { to: "/favorites", label: "Favorites", icon: Star },
  { to: "/folders", label: "Folders", icon: Folder },
  { to: "/trash", label: "Trash", icon: Trash2 },
];

function useMeetings(includeDeleted=false) {
  const qc = useQueryClient();
  const q = useQuery({ queryKey: ["meetings", {includeDeleted}], queryFn: () => engine.request<Meeting[]>("meetings.list", { includeDeleted }), refetchInterval: 2500 });
  useEffect(() => engine.onEvent((e:any) => {
    if (["meeting.state","recording.finalized","notes.updated","transcript.segment","translation.completed"].includes(e?.type)) {
      qc.invalidateQueries({queryKey:["meetings"]});
    }
  }), [qc]);
  return q;
}
function useHealth() {
  return useQuery({ queryKey: ["health"], queryFn: () => engine.request<any>("engine.health"), refetchInterval: 10000 });
}
function fmtDuration(seconds?: number) {
  if (seconds === undefined || seconds === null) return "—";
  const m = Math.floor(seconds / 60); const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2,"0")}`;
}
function StatusBadge({ state }: { state: string }) {
  const map: Record<string,string> = { recording:"bg-red-500/10 text-red-600 border-red-500/20 dark:text-red-400", paused:"bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400", completed:"bg-emerald-500/10 text-emerald-700 border-emerald-500/20 dark:text-emerald-400", draft:"bg-muted text-muted-foreground border-border", processing:"bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-400", failed:"bg-destructive/10 text-destructive border-destructive/20", interrupted:"bg-amber-500/10 text-amber-700 border-amber-500/20 dark:text-amber-400" };
  return <Badge variant="outline" className={cn("capitalize font-medium", map[state] || "")}>{state}</Badge>;
}

function NewMeetingDialog({ onCreated }: { onCreated: (m: Meeting, start: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title:"", description:"", sourceLanguage:"auto", targetLanguage:"en", summaryLanguage:"default", recordAudio:true, liveTranslation:true, autoNotes:false, providerMode:"local", sourceKind:"microphone" });
  const qc = useQueryClient();
  const create = useMutation({
    mutationFn: async (start: boolean) => {
      const m = await engine.request<Meeting>("meetings.create", form);
      if (start) await engine.request("meetings.start", { id: m.id, sourceKind: form.sourceKind });
      return { m: { ...m, state: start ? "recording" : m.state } as Meeting, start };
    },
    onSuccess: ({m,start}) => { qc.invalidateQueries({queryKey:["meetings"]}); toast.success(start?"Meeting started":"Draft saved"); setOpen(false); setForm((f)=>({ ...f, title:"", description:"" })); onCreated(m,start); },
    onError: (e:any)=> toast.error(e?.message || "Could not create meeting")
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="w-full justify-start gap-2"><Plus className="size-4"/>New meeting</Button></DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>New meeting</DialogTitle>
          <DialogDescription>Configure capture and languages before starting. Cancel leaves no record.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><Label>Title</Label><Input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Weekly sync" /></div>
          <div className="space-y-2 sm:col-span-2"><Label>Description</Label><Textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Optional context" /></div>
          <div className="space-y-2"><Label>Source language</Label>
            <Select value={form.sourceLanguage} onValueChange={v=>setForm({...form,sourceLanguage:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="auto">Auto detect</SelectItem><SelectItem value="en">English</SelectItem><SelectItem value="ar">Arabic</SelectItem><SelectItem value="fr">French</SelectItem><SelectItem value="it">Italian</SelectItem><SelectItem value="zh">Chinese</SelectItem><SelectItem value="ar-dz">Algerian Darija (experimental)</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>Translation language</Label>
            <Select value={form.targetLanguage} onValueChange={v=>setForm({...form,targetLanguage:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="en">English</SelectItem><SelectItem value="ar">Arabic</SelectItem><SelectItem value="fr">French</SelectItem><SelectItem value="it">Italian</SelectItem><SelectItem value="zh">Chinese</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>Summary language</Label>
            <Select value={form.summaryLanguage} onValueChange={v=>setForm({...form,summaryLanguage:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="default">Default</SelectItem><SelectItem value="source">Source language</SelectItem><SelectItem value="en">English</SelectItem><SelectItem value="ar">Arabic</SelectItem><SelectItem value="fr">French</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>AI provider</Label>
            <Select value={form.providerMode} onValueChange={v=>setForm({...form,providerMode:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="local">Local</SelectItem><SelectItem value="cloud">Cloud</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>Audio source</Label>
            <Select value={form.sourceKind} onValueChange={v=>setForm({...form,sourceKind:v})}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="microphone">Microphone</SelectItem><SelectItem value="system">System audio</SelectItem>
              <SelectItem value="both">Microphone + system audio</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="flex items-center justify-between rounded-lg border p-3"><div><div className="text-sm font-medium">Record audio</div><div className="text-xs text-muted-foreground">Save audio when supported by the engine</div></div><Switch checked={form.recordAudio} onCheckedChange={v=>setForm({...form,recordAudio:v})}/></div>
          <div className="flex items-center justify-between rounded-lg border p-3"><div><div className="text-sm font-medium">Live translation</div><div className="text-xs text-muted-foreground">Translate segments as they arrive</div></div><Switch checked={form.liveTranslation} onCheckedChange={v=>setForm({...form,liveTranslation:v})}/></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={()=>setOpen(false)}>Cancel</Button>
          <Button variant="secondary" onClick={()=>create.mutate(false)} disabled={create.isPending}>Save draft</Button>
          <Button onClick={()=>create.mutate(true)} disabled={create.isPending}>Start meeting</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}


function Overview() {
  const { data: meetings=[] } = useMeetings();
  const { data: health } = useHealth();
  const go = useNavigate();
  const visible = meetings.filter(m=>!m.deleted);
  const active = visible.filter(m=>m.state==="recording"||m.state==="paused").length;
  const completed = visible.filter(m=>m.state==="completed").length;
  const totalMins = Math.round(visible.reduce((a,m)=>a+((m as any).duration||0),0)/60);
  const recent = visible.slice(0,6);
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
        <p className="text-sm text-muted-foreground">Your local meeting workspace.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card><CardHeader className="pb-2"><CardDescription>Total meetings</CardDescription><CardTitle className="text-3xl">{visible.length}</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">Local meeting records</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Recorded duration</CardDescription><CardTitle className="text-3xl">{totalMins}m</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">From saved session durations</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Completed</CardDescription><CardTitle className="text-3xl">{completed}</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">Finished sessions</CardContent></Card>
        <Card><CardHeader className="pb-2"><CardDescription>Engine</CardDescription><CardTitle className="text-lg flex items-center gap-2"><span className={cn("size-2 rounded-full", health?.ok?"bg-emerald-500":"bg-amber-500")}/>{health?.ok?"Connected":"Unavailable"}</CardTitle></CardHeader><CardContent className="text-xs text-muted-foreground">{active} active session{active===1?"":"s"}</CardContent></Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between"><div><CardTitle>Recent meetings</CardTitle><CardDescription>Latest sessions from the local engine.</CardDescription></div><Button variant="outline" size="sm" onClick={()=>go("/meetings")}>View all</Button></CardHeader>
          <CardContent>
            {recent.length===0 ? (
              <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-14 text-center">
                <AudioLines className="size-10 text-muted-foreground/40 mb-3" />
                <div className="font-medium">No meetings yet</div>
                <div className="text-sm text-muted-foreground mt-1 mb-4">Start a meeting to capture transcription and translation.</div>
                <Button onClick={()=>go("/live")}><Plus className="size-4 mr-2"/>New meeting</Button>
              </div>
            ) : (
              <Table>
                <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Status</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Duration</TableHead></TableRow></TableHeader>
                <TableBody>
                  {recent.map(m=>(
                    <TableRow key={m.id} className="cursor-pointer" onClick={()=>go(`/meetings/${m.id}`)}>
                      <TableCell className="font-medium">{m.title}</TableCell>
                      <TableCell><StatusBadge state={m.state}/></TableCell>
                      <TableCell className="text-muted-foreground">{new Date(m.startedAt).toLocaleString()}</TableCell>
                      <TableCell className="text-right text-muted-foreground">{fmtDuration((m as any).duration)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Engine status</CardTitle><CardDescription>Local runtime and providers.</CardDescription></CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between"><span className="text-muted-foreground">Python</span><span className="font-mono text-xs">{health?.python || "—"}</span></div>
            <div className="flex items-center justify-between"><span className="text-muted-foreground">Engine version</span><span>{health?.version || "—"}</span></div>
            <Separator/>
            <div className="space-y-2">
              {(health.data?.providers||[]).length===0 && <div className="text-muted-foreground">No providers reported.</div>}
              {(health.data?.providers||[]).map((p:any)=>(<div key={p.id} className="flex items-center justify-between gap-3"><span className="truncate">{p.name}</span><Badge variant={p.available?"secondary":"outline"}>{p.available?"Available":"Unavailable"}</Badge></div>))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


function MeetingsPage({ filter }: { filter?: "favorites"|"trash" }) {
  const { data: meetings=[] } = useMeetings(filter==="trash");
  const qc = useQueryClient();
  const go = useNavigate();
  const [q, setQ] = useState("");
  const rows = meetings.filter(m => filter==="trash" ? !!m.deleted : !m.deleted)
    .filter(m => filter==="favorites" ? !!m.favorite : true)
    .filter(m => !q || m.title.toLowerCase().includes(q.toLowerCase()));
  const act = async (fn:()=>Promise<any>, msg:string) => { try { await fn(); qc.invalidateQueries({queryKey:["meetings"]}); toast.success(msg);} catch(e:any){ toast.error(e?.message||"Action failed"); } };
  const title = filter==="trash"?"Trash":filter==="favorites"?"Favorites":"All meetings";
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold tracking-tight">{title}</h1><p className="text-sm text-muted-foreground">{rows.length} meeting{rows.length===1?"":"s"}</p></div>
        <div className="flex items-center gap-2"><Input placeholder="Search meetings..." value={q} onChange={e=>setQ(e.target.value)} className="w-64"/></div>
      </div>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Date</TableHead><TableHead>Duration</TableHead><TableHead>Status</TableHead><TableHead>Languages</TableHead><TableHead className="w-10"></TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.length===0 ? <TableRow><TableCell colSpan={6} className="h-32 text-center text-muted-foreground">No meetings found.</TableCell></TableRow> : rows.map(m=>(
                <TableRow key={m.id} className="cursor-pointer" onClick={()=>go(`/meetings/${m.id}`)}>
                  <TableCell className="font-medium"><div className="flex items-center gap-2">{m.favorite ? <Star className="size-3.5 fill-amber-400 text-amber-400"/> : null}{m.title}</div></TableCell>
                  <TableCell className="text-muted-foreground">{new Date(m.startedAt).toLocaleString()}</TableCell>
                  <TableCell className="text-muted-foreground">{fmtDuration(m.duration)}</TableCell>
                  <TableCell><StatusBadge state={m.state}/></TableCell>
                  <TableCell className="text-muted-foreground text-xs">{m.sourceLanguage || "auto"} → {m.targetLanguage || "—"}</TableCell>
                  <TableCell onClick={e=>e.stopPropagation()}>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><MoreHorizontal className="size-4"/></Button></DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={()=>go(`/meetings/${m.id}`)}><Pencil className="size-4 mr-2"/>Open</DropdownMenuItem>
                        {!m.deleted ? <DropdownMenuItem disabled={m.state==='recording'||m.state==='paused'||m.state==='processing'} onClick={()=>act(()=>engine.request("meetings.trash",{id:m.id}),"Moved to trash")}><Trash2 className="size-4 mr-2"/>Move to trash</DropdownMenuItem>
                        : <>
                          <DropdownMenuItem onClick={()=>act(()=>engine.request("meetings.restore",{id:m.id}),"Meeting restored")}><RotateCcw className="size-4 mr-2"/>Restore</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive" disabled={m.state==='recording'||m.state==='paused'||m.state==='processing'} onClick={()=>act(()=>engine.request("meetings.delete",{id:m.id}),"Meeting deleted")}><Trash2 className="size-4 mr-2"/>Delete permanently</DropdownMenuItem>
                        </>}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}


function MeetingDetail() {
  const { id="" } = useParams();
  const qc = useQueryClient();
  const { data: meeting, isLoading } = useQuery({ queryKey:["meeting",id], queryFn:()=>engine.request<any>("meetings.get",{id}), enabled:!!id, refetchInterval: 2000 });
  const [liveLevel, setLiveLevel] = useState<number>(0);
  const [liveDuration, setLiveDuration] = useState<number | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [sourceKind, setSourceKind] = useState<string>("microphone");
  useEffect(() => engine.onEvent((e:any) => {
    const p = e?.payload || {};
    const mid = p.meetingId || p.id;
    if (mid && mid !== id) return;
    if (e.type === "audio.level") { setLiveLevel(Number(p.level || 0)); if (typeof p.duration === 'number') setLiveDuration(p.duration); }
    if (e.type === "meeting.duration") { if (typeof p.duration === 'number') setLiveDuration(p.duration); }
    if (e.type === "meeting.state" || e.type === "transcript.segment" || e.type === "translation.completed" || e.type === "notes.updated" || e.type === "recording.finalized") {
      qc.invalidateQueries({queryKey:["meeting",id]}); qc.invalidateQueries({queryKey:["meetings"]});
    }
    if (e.type === "session.error" || e.type === "provider.error") { setLiveError(String(p.message || p.error || "Engine error")); toast.error(String(p.message || p.error || "Engine error")); }
  }), [id, qc]);
  const mutate = async (method:string, params:any, msg:string) => { try { await engine.request(method, params); qc.invalidateQueries({queryKey:["meeting",id]}); qc.invalidateQueries({queryKey:["meetings"]}); toast.success(msg);} catch(e:any){ toast.error(e?.message||"Action failed"); } };
  if (isLoading) return <div className="text-sm text-muted-foreground">Loading meeting...</div>;
  if (!meeting) return <div className="text-sm text-muted-foreground">Meeting not found.</div>;
  const lines = meeting.lines || [];
  const shownDuration = liveDuration ?? meeting.duration;
  return (
    <div className="space-y-4 h-full">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-2 mb-1"><StatusBadge state={meeting.state}/><span className="text-xs text-muted-foreground">{new Date(meeting.startedAt).toLocaleString()}</span></div>
          <h1 className="text-2xl font-semibold tracking-tight">{meeting.title}</h1>
          <div className="text-sm text-muted-foreground mt-1">{meeting.sourceLanguage || "auto"} → {meeting.targetLanguage || "—"} · {fmtDuration(shownDuration)}</div>
          {meeting.state === "recording" ? <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground"><span className="inline-block size-2 rounded-full bg-red-500 animate-pulse"/>Live level<div className="w-40 h-2 rounded bg-muted overflow-hidden"><div className="h-full bg-primary" style={{width: `${Math.min(100, Math.round(liveLevel*100))}%`}}/></div></div> : null}
          {liveError ? <div className="mt-2 text-xs text-destructive">{liveError}</div> : null}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(meeting.state==="draft" || meeting.state==="interrupted" || meeting.state==="failed") ? (
            <Select value={sourceKind} onValueChange={setSourceKind}>
              <SelectTrigger className="w-[190px]"><SelectValue placeholder="Audio source"/></SelectTrigger>
              <SelectContent>
                <SelectItem value="microphone">Microphone</SelectItem>
                <SelectItem value="system">System audio</SelectItem>
                <SelectItem value="both">Mic + system</SelectItem>
              </SelectContent>
            </Select>
          ) : null}
          {meeting.state==="recording" ? <Button variant="outline" onClick={()=>mutate("meetings.pause",{id},"Paused")}><Pause className="size-4 mr-2"/>Pause</Button> : null}
          {(meeting.state==="paused" || meeting.state==="draft" || meeting.state==="interrupted" || meeting.state==="failed") ? <Button onClick={()=>mutate(meeting.state==="paused"?"meetings.resume":"meetings.start",{id, sourceKind}, meeting.state==="paused"?"Resumed":"Started")}><Play className="size-4 mr-2"/>{meeting.state==="paused"?"Resume":"Start"}</Button> : null}
          {(meeting.state==="recording"||meeting.state==="paused") ? <Button variant="destructive" onClick={()=>mutate("meetings.stop",{id},"Meeting stopped")}><Square className="size-4 mr-2"/>Stop</Button> : null}
        </div>
      </div>
      <div className="rounded-xl border bg-card min-h-[560px] overflow-hidden">
        <PanelGroup direction="horizontal">
          <Panel defaultSize={50} minSize={30}>
            <div className="h-full flex flex-col">
              <div className="px-4 py-3 border-b flex items-center justify-between"><div className="font-medium text-sm">Transcript</div><div className="text-xs text-muted-foreground">{lines.length} segments</div></div>
              <div className="flex-1 overflow-auto p-4 space-y-3">
                {lines.length===0 ? <div className="h-full min-h-[420px] flex items-center justify-center text-center"><div><Mic className="size-8 text-muted-foreground/40 mx-auto mb-3"/><div className="text-sm font-medium">No transcript yet</div><div className="text-xs text-muted-foreground mt-1 max-w-xs">Transcript segments will appear here when the engine captures audio for this meeting.</div></div></div>
                : lines.map((l:any)=>(<div key={l.id} className="group rounded-lg border p-3 hover:bg-muted/30"><div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5"><span className="font-mono">{Math.floor((l.t||0)/60)}:{String(Math.floor((l.t||0)%60)).padStart(2,'0')}</span><Badge variant="outline" className="capitalize text-[10px]">{l.speaker||"speaker"}</Badge></div><div className="text-sm leading-6">{l.src}</div></div>))}
              </div>
            </div>
          </Panel>
          <PanelResizeHandle className="w-px bg-border hover:bg-primary/40 transition-colors" />
          <Panel defaultSize={50} minSize={30}>
            <div className="h-full flex flex-col">
              <Tabs defaultValue="translation" className="flex-1 flex flex-col">
                <div className="px-4 py-2 border-b flex items-center justify-between">
                  <TabsList className="h-8"><TabsTrigger value="translation" className="text-xs">Translation</TabsTrigger><TabsTrigger value="notes" className="text-xs">AI Notes</TabsTrigger><TabsTrigger value="details" className="text-xs">Details</TabsTrigger></TabsList>
                </div>
                <TabsContent value="translation" className="flex-1 overflow-auto p-4 m-0 space-y-3">
                  {lines.filter((l:any)=>l.dst).length===0 ? <div className="h-full min-h-[420px] flex items-center justify-center text-center"><div><Languages className="size-8 text-muted-foreground/40 mx-auto mb-3"/><div className="text-sm font-medium">No translations yet</div><div className="text-xs text-muted-foreground mt-1 max-w-xs">Translated segments appear here when live translation is enabled and available.</div></div></div>
                  : lines.filter((l:any)=>l.dst).map((l:any)=>(<div key={l.id} className="rounded-lg border p-3"><div className="text-xs text-muted-foreground mb-1.5 font-mono">{Math.floor((l.t||0)/60)}:{String(Math.floor((l.t||0)%60)).padStart(2,'0')}</div><div className="text-sm leading-6">{l.dst}</div></div>))}
                </TabsContent>
                <TabsContent value="notes" className="flex-1 overflow-auto p-4 m-0">
                  {meeting.notes?.md ? <pre className="whitespace-pre-wrap text-sm font-sans leading-6">{meeting.notes.md}</pre> : <div className="h-full min-h-[420px] flex items-center justify-center text-center"><div><FileText className="size-8 text-muted-foreground/40 mx-auto mb-3"/><div className="text-sm font-medium">No notes yet</div><div className="text-xs text-muted-foreground mt-1">AI notes will appear when the engine generates a summary.</div></div></div>}
                </TabsContent>
                <TabsContent value="details" className="flex-1 overflow-auto p-4 m-0 space-y-4">
                  <div className="grid gap-3 text-sm">
                    <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Meeting ID</span><span className="font-mono text-xs">{meeting.id}</span></div>
                    <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Source language</span><span>{meeting.sourceLanguage||"auto"}</span></div>
                    <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Target language</span><span>{meeting.targetLanguage||"—"}</span></div>
                    <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">State</span><StatusBadge state={meeting.state}/></div>
                  </div>
                  <div className="grid gap-2 text-sm">
                    <div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Audio</span><span className="font-mono text-xs truncate max-w-[260px]">{meeting.audioPath || (meeting.hasAudio ? "Recorded" : "—")}</span></div>
                  </div>
                  <div className="flex gap-2"><Button variant="outline" size="sm" onClick={async()=>{
                    try {
                      const p = `/tmp/tarjuman-export-${meeting.id}.md`;
                      await engine.request('meetings.export', {id: meeting.id, format:'markdown', path: p});
                      toast.success(`Exported to ${p}`);
                    } catch(e:any) { toast.error(e?.message||'Export failed'); }
                  }}><Download className="size-4 mr-2"/>Export Markdown</Button></div>
                </TabsContent>
              </Tabs>
            </div>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}


function LiveMeeting() {
  const go = useNavigate();
  const { data: meetings=[] } = useMeetings();
  const active = meetings.find(m=>!m.deleted && (m.state==="recording"||m.state==="paused")) || meetings.find(m=>!m.deleted && m.state==="draft");
  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-semibold tracking-tight">Live meeting</h1><p className="text-sm text-muted-foreground">Start a new session or return to an active one.</p></div>
      {active ? (
        <Card>
          <CardHeader><CardTitle>Active session</CardTitle><CardDescription>You have a meeting in progress.</CardDescription></CardHeader>
          <CardContent className="flex items-center justify-between gap-4">
            <div><div className="font-medium">{active.title}</div><div className="text-sm text-muted-foreground mt-1 flex items-center gap-2"><StatusBadge state={active.state}/><span>{active.sourceLanguage} → {active.targetLanguage}</span></div></div>
            <Button onClick={()=>go(`/meetings/${active.id}`)}>Open meeting</Button>
          </CardContent>
        </Card>
      ) : null}
      <Card>
        <CardContent className="py-16 flex flex-col items-center text-center">
          <div className="size-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-4"><Mic className="size-7"/></div>
          <div className="font-medium text-lg">Start a new meeting</div>
          <p className="text-sm text-muted-foreground mt-1 max-w-md">Choose languages and capture options, then start recording. Transcript and translation appear in the live workspace.</p>
          <div className="mt-5"><NewMeetingDialog onCreated={(m)=>go(`/meetings/${m.id}`)} /></div>
        </CardContent>
      </Card>
    </div>
  );
}

function SettingsPage() {
  const { theme, setTheme } = useAppStore();
  const { data: health } = useHealth();
  return (
    <div className="space-y-6 max-w-4xl">
      <div><h1 className="text-2xl font-semibold tracking-tight">Settings</h1><p className="text-sm text-muted-foreground">Appearance, providers, models, and engine diagnostics.</p></div>
      <Tabs defaultValue="appearance">
        <TabsList><TabsTrigger value="appearance">Appearance</TabsTrigger><TabsTrigger value="providers">AI providers</TabsTrigger><TabsTrigger value="models">Local models</TabsTrigger><TabsTrigger value="about">About</TabsTrigger></TabsList>
        <TabsContent value="appearance" className="mt-4 space-y-4">
          <Card><CardHeader><CardTitle>Theme</CardTitle><CardDescription>Select the interface theme.</CardDescription></CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              <Button variant={theme==="light"?"default":"outline"} onClick={()=>setTheme("light")}><Sun className="size-4 mr-2"/>Light</Button>
              <Button variant={theme==="dark"?"default":"outline"} onClick={()=>setTheme("dark")}><Moon className="size-4 mr-2"/>Dark</Button>
              <Button variant={theme==="system"?"default":"outline"} onClick={()=>setTheme("system")}><Monitor className="size-4 mr-2"/>System</Button>
            </CardContent>
          </Card>
          <Card><CardHeader><CardTitle>Language direction</CardTitle><CardDescription>Arabic and Darija workflows use right-to-left layout where appropriate. Full UI localization is managed by the shared i18n package.</CardDescription></CardHeader></Card>
        </TabsContent>
        <TabsContent value="providers" className="mt-4">
          <Card><CardHeader><CardTitle>Providers</CardTitle><CardDescription>Reported by the local engine. Cloud credentials are never stored in frontend logs.</CardDescription></CardHeader>
            <CardContent className="space-y-3">{(health.data?.providers||[]).map((p:any)=>(<div key={p.id} className="flex items-center justify-between rounded-lg border p-3 gap-4"><div><div className="font-medium">{p.name}</div><div className="text-xs text-muted-foreground">{p.note||p.kind}</div></div><Badge variant={p.available?"secondary":"outline"}>{p.available?"Available":"Unavailable"}</Badge></div>))}{(!health.data?.providers||(health.data?.providers||[]).length===0)&&<div className="text-sm text-muted-foreground">No provider status available from the engine.</div>}</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="models" className="mt-4">
          <Card><CardHeader><CardTitle>Local models</CardTitle><CardDescription>Model availability reported by the engine.</CardDescription></CardHeader>
            <CardContent className="space-y-3">{(health.data?.models||[]).map((m:any)=>(<div key={m.id} className="flex items-center justify-between rounded-lg border p-3 gap-4"><div><div className="font-medium">{m.id}</div><div className="text-xs text-muted-foreground">{m.kind}{m.size?` · ${m.size}`:""}{m.languages?` · ${m.languages.join(", ")}`:""}</div></div><Badge variant={m.installed?"secondary":"outline"}>{m.installed?"Installed":"Not installed"}</Badge></div>))}{(!health.data?.models||health.models.length===0)&&<div className="text-sm text-muted-foreground">No model status available.</div>}</CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="about" className="mt-4">
          <Card><CardHeader><CardTitle>About Tarjuman</CardTitle><CardDescription>Open-source multilingual meeting assistant.</CardDescription></CardHeader>
            <CardContent className="text-sm space-y-3"><div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Engine version</span><span>{health?.version||"—"}</span></div><div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">Python</span><span className="font-mono text-xs">{health?.python||"—"}</span></div><div className="flex justify-between py-2 border-b"><span className="text-muted-foreground">License</span><span>Apache-2.0</span></div><div className="flex justify-between py-2"><span className="text-muted-foreground">Domain</span><span>tarjumanhub.com</span></div></CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}


function AppShell() {
  const location = useLocation();
  const go = useNavigate();
  const { theme, setTheme } = useAppStore();
  const [cmdOpen, setCmdOpen] = useState(false);
  const { data: meetings=[] } = useMeetings();
  const { data: health } = useHealth();

  useEffect(() => {
    const root = document.documentElement;
    const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.classList.toggle("dark", dark);
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase()==="k") { e.preventDefault(); setCmdOpen(v=>!v); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const crumbs = useMemo(() => {
    const p = location.pathname;
    if (p==="/") return ["Overview"];
    if (p.startsWith("/meetings/")) { const m = meetings.find(x=>x.id===p.split("/")[2]); return ["Meetings", m?.title || "Meeting"]; }
    if (p==="/meetings") return ["All meetings"];
    if (p==="/live") return ["Live meeting"];
    if (p==="/favorites") return ["Favorites"];
    if (p==="/folders") return ["Folders"];
    if (p==="/trash") return ["Trash"];
    if (p==="/settings") return ["Settings"];
    return ["Tarjuman"];
  }, [location.pathname, meetings]);

  return (
    <SidebarProvider>
      <Sidebar collapsible="icon" variant="inset">
        <SidebarHeader className="border-b border-sidebar-border/60">
          <div className="flex items-center gap-2 px-2 py-2">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-semibold text-sm">T</div>
            <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
              <span className="truncate font-semibold">Tarjuman</span>
              <span className="truncate text-xs text-muted-foreground">Meeting intelligence</span>
            </div>
          </div>
          <div className="px-2 pb-2 group-data-[collapsible=icon]:hidden"><NewMeetingDialog onCreated={(m)=>go(`/meetings/${m.id}`)}/></div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton asChild isActive={location.pathname===item.to || (item.to!=="/" && location.pathname.startsWith(item.to))} tooltip={item.label}>
                      <Link to={item.to}><item.icon className="size-4"/><span>{item.label}</span></Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="border-t border-sidebar-border/60">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={location.pathname==="/settings"} tooltip="Settings">
                <Link to="/settings"><Settings className="size-4"/><span>Settings</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
          <div className="px-3 py-2 text-xs text-muted-foreground group-data-[collapsible=icon]:hidden flex items-center gap-2">
            <span className={cn("size-2 rounded-full", health.data?.ok?"bg-emerald-500":health.isError?"bg-red-500":"bg-amber-500")}/>
            {health.data?.ok ? "Engine connected" : isBrowserPreview() ? "Browser preview (mock engine)" : (health.isError ? "Engine disconnected" : "Starting engine...")}
          </div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        {isBrowserPreview() ? (
          <div className="border-b bg-amber-500/10 px-4 py-2 text-xs text-amber-700 dark:text-amber-300">
            Browser preview mode (mock engine). Native Tauri runtime is required for real engine communication.
          </div>
        ) : health.isError ? (
          <div className="border-b bg-red-500/10 px-4 py-2 text-xs text-red-700 dark:text-red-300 flex items-center justify-between gap-3">
            <span>Engine unavailable: {(health.error as Error)?.message || "Could not connect to local engine."}</span>
            <Button size="sm" variant="outline" onClick={async()=>{ try { await (engine as any).restart?.(); } catch {} await health.refetch(); }}>Retry connection</Button>
          </div>
        ) : null}
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4 bg-background/80 backdrop-blur-sm">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <Breadcrumb>
            <BreadcrumbList>
              <BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Tarjuman</Link></BreadcrumbLink></BreadcrumbItem>
              <BreadcrumbSeparator />
              <BreadcrumbItem><BreadcrumbPage>{crumbs[crumbs.length-1]}</BreadcrumbPage></BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" size="sm" className="hidden md:inline-flex text-muted-foreground h-8" onClick={()=>setCmdOpen(true)}><Search className="size-3.5 mr-2"/>Search <kbd className="ml-2 pointer-events-none rounded border bg-muted px-1.5 font-mono text-[10px]">Ctrl K</kbd></Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0"/><Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100"/><span className="sr-only">Toggle theme</span></Button></DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={()=>setTheme("light")}>Light</DropdownMenuItem>
                <DropdownMenuItem onClick={()=>setTheme("dark")}>Dark</DropdownMenuItem>
                <DropdownMenuItem onClick={()=>setTheme("system")}>System</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-6">
          <Routes>
            <Route path="/" element={<Overview/>} />
            <Route path="/live" element={<LiveMeeting/>} />
            <Route path="/meetings" element={<MeetingsPage/>} />
            <Route path="/meetings/:id" element={<MeetingDetail/>} />
            <Route path="/favorites" element={<MeetingsPage filter="favorites"/>} />
            <Route path="/folders" element={<div className="space-y-2"><h1 className="text-2xl font-semibold tracking-tight">Folders</h1><p className="text-sm text-muted-foreground">Folder organization will appear when folder metadata is created by the engine.</p><Card><CardContent className="py-12 text-center text-sm text-muted-foreground border-dashed">No folders yet.</CardContent></Card></div>} />
            <Route path="/trash" element={<MeetingsPage filter="trash"/>} />
            <Route path="/settings" element={<SettingsPage/>} />
          </Routes>
        </div>
      </SidebarInset>

      <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
        <CommandInput placeholder="Search meetings or actions..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Navigation">
            {navItems.map((item) => <CommandItem key={item.to} onSelect={()=>{ go(item.to); setCmdOpen(false); }}><item.icon className="mr-2 size-4"/>{item.label}</CommandItem>)}
            <CommandItem onSelect={()=>{ go('/settings'); setCmdOpen(false); }}><Settings className="mr-2 size-4"/>Settings</CommandItem>
          </CommandGroup>
          <CommandGroup heading="Meetings">
            {meetings.filter(m=>!m.deleted).slice(0,8).map(m => <CommandItem key={m.id} onSelect={()=>{ go(`/meetings/${m.id}`); setCmdOpen(false); }}>{m.title}</CommandItem>)}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
      <Toaster />
    </SidebarProvider>
  );
}

export function App() {
  return (
    <TooltipProvider>
      <AppShell />
    </TooltipProvider>
  );
}
