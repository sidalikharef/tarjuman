import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AudioLines, Download, FileText, Folder, Home, Languages, Mic, Moon, Pause, Play, Plus, Search, Settings, Square, Star, Sun, Trash2, Wand2 } from "lucide-react";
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
import logo from "./assets/logo.svg";
import { AudioPlayer } from "./components/AudioPlayer";
import { NotesEditor } from "./components/NotesEditor";

const navItems = [
  { to: "/", label: "Overview", icon: Home },
  { to: "/meetings", label: "Meetings", icon: AudioLines },
  { to: "/live", label: "Live Meeting", icon: Mic },
  { to: "/recordings", label: "Recordings", icon: FileText },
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
function useSettings() {
  return useQuery({ queryKey: ["settings"], queryFn: () => engine.request<any>("settings.get"), refetchInterval: 15000 });
}
function fmtDuration(seconds?: number) {
  if (seconds === undefined || seconds === null) return "—";
  const m = Math.floor(seconds / 60); const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2,"0")}`;
}
function StatusBadge({ state }: { state: string }) {
  const map: Record<string,string> = { recording:"bg-red-500/10 text-red-300 border-red-500/30", paused:"bg-amber-500/10 text-amber-300 border-amber-500/30", completed:"bg-emerald-500/10 text-emerald-300 border-emerald-500/30", draft:"bg-white/5 text-muted-foreground border-border", processing:"bg-blue-500/10 text-blue-300 border-blue-500/30", failed:"bg-destructive/10 text-red-300 border-destructive/30", interrupted:"bg-amber-500/10 text-amber-300 border-amber-500/30" };
  return <Badge variant="outline" className={cn("capitalize font-medium", map[state] || "")}>{state}</Badge>;
}
function fmtStamp(seconds?: number) {
  const v = Math.max(0, Math.floor(seconds || 0));
  return `${Math.floor(v/60)}:${String(v%60).padStart(2,"0")}`;
}

async function toAssetUrl(path?: string | null) {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("blob:") || path.startsWith("asset:")) return path;
  if (isBrowserPreview()) return null;
  try {
    const { convertFileSrc } = await import("@tauri-apps/api/core");
    return convertFileSrc(path);
  } catch {
    return null;
  }
}

function NewMeetingDialog({ onCreated }: { onCreated: (m: Meeting, start: boolean) => void }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ title:"", description:"", sourceLanguage:"auto", targetLanguage:"en", summaryLanguage:"default", recordAudio:true, liveTranslation:true, autoNotes:false, providerMode:"local", sourceKind:"microphone" });
  const qc = useQueryClient();
  const { data: settings } = useSettings();
  useEffect(() => {
    if (!settings) return;
    setForm((f) => ({ ...f, providerMode: settings.providerMode || f.providerMode, liveTranslation: settings.liveTranslation ?? f.liveTranslation, recordAudio: settings.recordAudio ?? f.recordAudio, autoNotes: settings.autoNotes ?? f.autoNotes }));
  }, [settings]);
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
      <DialogTrigger asChild><Button className="w-full justify-start gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_0_1px_rgba(139,92,246,.35)]"><Plus className="size-4"/>New meeting</Button></DialogTrigger>
      <DialogContent className="sm:max-w-2xl bg-[#191A2C] border-[#2A2B42] text-foreground">
        <DialogHeader>
          <DialogTitle>New meeting</DialogTitle>
          <DialogDescription>Configure capture and languages before starting. Cancel leaves no record.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><Label>Title</Label><Input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Weekly sync" className="bg-[#121321] border-[#2A2B42]" /></div>
          <div className="space-y-2 sm:col-span-2"><Label>Description</Label><Textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Optional context" className="bg-[#121321] border-[#2A2B42]" /></div>
          <div className="space-y-2"><Label>Source language</Label>
            <Select value={form.sourceLanguage} onValueChange={v=>setForm({...form,sourceLanguage:v})}><SelectTrigger className="bg-[#121321] border-[#2A2B42]"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="auto">Auto detect</SelectItem><SelectItem value="en">English</SelectItem><SelectItem value="ar">Arabic</SelectItem><SelectItem value="fr">French</SelectItem><SelectItem value="it">Italian</SelectItem><SelectItem value="zh">Chinese</SelectItem><SelectItem value="ar-dz">Algerian Darija (experimental)</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>Translation language</Label>
            <Select value={form.targetLanguage} onValueChange={v=>setForm({...form,targetLanguage:v})}><SelectTrigger className="bg-[#121321] border-[#2A2B42]"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="en">English</SelectItem><SelectItem value="ar">Arabic</SelectItem><SelectItem value="fr">French</SelectItem><SelectItem value="it">Italian</SelectItem><SelectItem value="zh">Chinese</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>Summary language</Label>
            <Select value={form.summaryLanguage} onValueChange={v=>setForm({...form,summaryLanguage:v})}><SelectTrigger className="bg-[#121321] border-[#2A2B42]"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="default">Default</SelectItem><SelectItem value="source">Source language</SelectItem><SelectItem value="en">English</SelectItem><SelectItem value="ar">Arabic</SelectItem><SelectItem value="fr">French</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>AI provider</Label>
            <Select value={form.providerMode} onValueChange={v=>setForm({...form,providerMode:v})}><SelectTrigger className="bg-[#121321] border-[#2A2B42]"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="local">Local</SelectItem><SelectItem value="cloud">Cloud</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>Audio source</Label>
            <Select value={form.sourceKind} onValueChange={v=>setForm({...form,sourceKind:v})}><SelectTrigger className="bg-[#121321] border-[#2A2B42]"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="microphone">Microphone</SelectItem><SelectItem value="system">System audio</SelectItem>
              <SelectItem value="both">Microphone + system audio</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[#2A2B42] bg-[#121321] p-3"><div><div className="text-sm font-medium">Record audio</div><div className="text-xs text-muted-foreground">Save audio when supported by the engine</div></div><Switch checked={form.recordAudio} onCheckedChange={v=>setForm({...form,recordAudio:v})}/></div>
          <div className="flex items-center justify-between rounded-lg border border-[#2A2B42] bg-[#121321] p-3"><div><div className="text-sm font-medium">Live translation</div><div className="text-xs text-muted-foreground">Translate segments as they arrive</div></div><Switch checked={form.liveTranslation} onCheckedChange={v=>setForm({...form,liveTranslation:v})}/></div>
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

function MeetingTable({ meetings, onOpen, onAction }: { meetings: Meeting[]; onOpen:(m:Meeting)=>void; onAction:(action:string,m:Meeting)=>void }) {
  return (
    <div className="rounded-xl border border-[#2A2B42] bg-[#15162A]/70 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-[#2A2B42]">
            <TableHead>Title</TableHead><TableHead>Date</TableHead><TableHead>Duration</TableHead><TableHead>Languages</TableHead><TableHead>Status</TableHead><TableHead className="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {meetings.length === 0 ? (
            <TableRow><TableCell colSpan={6} className="h-40 text-center text-muted-foreground">No meetings yet.</TableCell></TableRow>
          ) : meetings.map(m => (
            <TableRow key={m.id} className="cursor-pointer border-[#2A2B42]" onClick={()=>onOpen(m)}>
              <TableCell className="font-medium"><div className="flex items-center gap-2">{m.favorite ? <Star className="size-3.5 fill-primary text-primary"/> : null}<span className="truncate">{m.title}</span></div></TableCell>
              <TableCell className="text-muted-foreground">{new Date(m.startedAt).toLocaleString()}</TableCell>
              <TableCell className="text-muted-foreground">{fmtDuration(m.duration)}</TableCell>
              <TableCell className="text-muted-foreground text-xs">{m.sourceLanguage || "auto"} → {m.targetLanguage || "—"}</TableCell>
              <TableCell><StatusBadge state={m.state}/></TableCell>
              <TableCell onClick={(e)=>e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8"><span className="sr-only">Actions</span><span className="text-muted-foreground">…</span></Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-[#191A2C] border-[#2A2B42]">
                    <DropdownMenuItem onClick={()=>onAction("favorite",m)}><Star className="mr-2 size-4"/>{m.favorite?"Unfavorite":"Favorite"}</DropdownMenuItem>
                    <DropdownMenuItem onClick={()=>onAction("trash",m)}><Trash2 className="mr-2 size-4"/>Move to trash</DropdownMenuItem>
                    {m.deleted ? <DropdownMenuItem onClick={()=>onAction("restore",m)}><Play className="mr-2 size-4"/>Restore</DropdownMenuItem> : null}
                    {m.deleted ? <DropdownMenuItem className="text-destructive" onClick={()=>onAction("delete",m)}><Trash2 className="mr-2 size-4"/>Delete permanently</DropdownMenuItem> : null}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function Overview() {
  const nav = useNavigate();
  const { data: meetings = [] } = useMeetings(false);
  const { data: health } = useHealth();
  const active = meetings.filter(m=>!m.deleted);
  const total = active.length;
  const minutes = Math.round(active.reduce((a,m)=>a+(m.duration||0),0)/60);
  const recent = active.slice(0, 8);
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Overview</h1>
          <p className="text-sm text-muted-foreground mt-1">Meetings, transcription, and translation in one workspace.</p>
        </div>
        <NewMeetingDialog onCreated={(m)=>nav(`/meetings/${m.id}`)}/>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {[
          {label:"Total meetings", value:String(total), note:"All local records"},
          {label:"Recorded time", value:`${minutes} min`, note:"Saved meeting duration"},
          {label:"Engine", value:health?.ok?"Connected":"Offline", note:health?.version ? `v${health.version}` : "Local Python engine"},
          {label:"Mode", value:isBrowserPreview()?"Preview":"Desktop", note:isBrowserPreview()?"Mock engine":"Native Tauri runtime"},
        ].map((c)=>(
          <Card key={c.label} className="bg-[#15162A]/80 border-[#2A2B42] shadow-none">
            <CardHeader className="pb-2"><CardDescription>{c.label}</CardDescription><CardTitle className="text-3xl">{c.value}</CardTitle></CardHeader>
            <CardContent><div className="text-xs text-muted-foreground">{c.note}</div></CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card className="bg-[#15162A]/80 border-[#2A2B42] shadow-none">
          <CardHeader><CardTitle>Recent meetings</CardTitle><CardDescription>Latest local sessions.</CardDescription></CardHeader>
          <CardContent>
            <MeetingTable meetings={recent} onOpen={(m)=>nav(`/meetings/${m.id}`)} onAction={async (action,m)=>{
              try {
                if(action==='favorite') await engine.request('meetings.update',{id:m.id, favorite:!m.favorite});
                if(action==='trash') await engine.request('meetings.trash',{id:m.id});
                if(action==='restore') await engine.request('meetings.restore',{id:m.id});
                if(action==='delete') await engine.request('meetings.delete',{id:m.id});
              } catch(e:any){ toast.error(e?.message||'Action failed'); }
            }} />
          </CardContent>
        </Card>
        <Card className="bg-[#15162A]/80 border-[#2A2B42] shadow-none">
          <CardHeader><CardTitle>Workspace</CardTitle><CardDescription>Live multilingual capture and notes.</CardDescription></CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-lg border border-[#2A2B42] bg-[#10111C] p-4">Use <span className="text-foreground">New meeting</span> to choose source language, target language, and audio source before capture.</div>
            <div className="rounded-lg border border-[#2A2B42] bg-[#10111C] p-4">The meeting page shows transcript, translation, and AI notes in a three-panel workspace.</div>
            <div className="rounded-lg border border-[#2A2B42] bg-[#10111C] p-4">Local engine status: <span className={health?.ok?"text-emerald-300":"text-red-300"}>{health?.ok?"connected":"not connected"}</span>.</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MeetingsPage({ filter }: { filter?: "favorites"|"trash" }) {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data: meetings = [] } = useMeetings(filter==="trash");
  const [q, setQ] = useState("");
  const rows = meetings.filter(m => filter==="trash" ? !!m.deleted : !m.deleted).filter(m => filter==="favorites" ? !!m.favorite : true).filter(m => (m.title||"").toLowerCase().includes(q.toLowerCase()));
  const action = async (action:string,m:Meeting) => {
    try {
      if(action==='favorite') await engine.request('meetings.update',{id:m.id, favorite:!m.favorite});
      if(action==='trash') { if (["recording","paused"].includes(m.state)) { toast.error("Stop the meeting before moving it to trash."); return; } await engine.request('meetings.trash',{id:m.id}); }
      if(action==='restore') await engine.request('meetings.restore',{id:m.id});
      if(action==='delete') { if (["recording","paused"].includes(m.state)) { toast.error("Stop the meeting before deleting it."); return; } await engine.request('meetings.delete',{id:m.id}); }
      qc.invalidateQueries({queryKey:["meetings"]});
      toast.success("Updated");
    } catch(e:any){ toast.error(e?.message||'Action failed'); }
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div><h1 className="text-3xl font-semibold tracking-tight">{filter==="favorites"?"Favorites":filter==="trash"?"Trash":"All meetings"}</h1><p className="text-sm text-muted-foreground mt-1">Local meeting records.</p></div>
        {filter!=="trash" ? <NewMeetingDialog onCreated={(m)=>nav(`/meetings/${m.id}`)}/> : null}
      </div>
      <div className="flex items-center gap-2"><div className="relative w-full max-w-sm"><Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/><Input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search meetings" className="pl-9 bg-[#15162A] border-[#2A2B42]" /></div></div>
      <MeetingTable meetings={rows} onOpen={(m)=>nav(`/meetings/${m.id}`)} onAction={action} />
    </div>
  );
}

function MeetingDetail() {
  const { id="" } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { data: meeting, isLoading } = useQuery({
    queryKey: ["meeting", id],
    queryFn: () => engine.request<any>("meetings.get", { id }),
    refetchInterval: 2000,
  });
  const [liveLevel, setLiveLevel] = useState(0);
  const [liveDuration, setLiveDuration] = useState<number | null>(null);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [sourceKind, setSourceKind] = useState("microphone");
  const [seekTo, setSeekTo] = useState<number | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [activeSegmentId, setActiveSegmentId] = useState<string | null>(null);

  useEffect(() => { if (meeting?.duration != null) setLiveDuration(meeting.duration); }, [meeting?.duration]);
  useEffect(() => { setNotesDraft(meeting?.notes?.md || ""); }, [meeting?.notes?.md, meeting?.id]);
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!meeting?.audioPath && !meeting?.hasAudio) { setAudioUrl(null); return; }
      try {
        const r = await engine.request<any>("audio.path", { id: meeting.id });
        const url = await toAssetUrl(r?.path);
        if (!cancelled) setAudioUrl(url);
      } catch {
        if (!cancelled) setAudioUrl(null);
      }
    })();
    return () => { cancelled = true; };
  }, [meeting?.id, meeting?.audioPath, meeting?.hasAudio, meeting?.state]);

  useEffect(() => engine.onEvent((e:any) => {
    const p = e?.payload || {};
    const mid = p.meetingId || p.id;
    if (mid && mid !== id) return;
    if (e.type === "audio.level") setLiveLevel(Number(p.level || 0));
    if (e.type === "meeting.duration") setLiveDuration(Number(p.duration || 0));
    if (e.type === "meeting.state" || e.type === "recording.finalized" || e.type === "notes.updated" || e.type === "transcript.segment" || e.type === "translation.completed") {
      qc.invalidateQueries({queryKey:["meeting",id]}); qc.invalidateQueries({queryKey:["meetings"]});
    }
    if (e.type === "session.error" || e.type === "provider.error") { setLiveError(String(p.message || p.error || "Engine error")); toast.error(String(p.message || p.error || "Engine error")); }
  }), [id, qc]);

  const mutate = async (method:string, params:any, msg:string) => { try { await engine.request(method, params); qc.invalidateQueries({queryKey:["meeting",id]}); qc.invalidateQueries({queryKey:["meetings"]}); toast.success(msg);} catch(e:any){ toast.error(e?.message||"Action failed"); } };
  if (isLoading) return <div className="text-sm text-muted-foreground">Loading meeting...</div>;
  if (!meeting) return <div className="text-sm text-muted-foreground">Meeting not found.</div>;
  const lines = meeting.lines || [];
  const shownDuration = liveDuration ?? meeting.duration;
  const transcriptRows = lines.filter((l:any)=> (l.src||"").trim().length>0);
  const translationRows = lines.filter((l:any)=> (l.dst||"").trim().length>0);

  return (
    <div className="space-y-4 h-full">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap"><StatusBadge state={meeting.state}/><span className="text-xs text-muted-foreground">{new Date(meeting.startedAt).toLocaleString()}</span></div>
          <h1 className="text-3xl font-semibold tracking-tight">{meeting.title}</h1>
          <div className="text-sm text-muted-foreground">{meeting.sourceLanguage || "auto"} → {meeting.targetLanguage || "—"} · {fmtDuration(shownDuration)} {meeting.hasAudio ? "· audio saved" : ""}</div>
          {meeting.state === "recording" ? <div className="pt-1 flex items-center gap-2 text-xs text-muted-foreground"><span className="inline-block size-2 rounded-full bg-red-500 animate-pulse"/>Live level<div className="w-44 h-1.5 rounded bg-white/10 overflow-hidden"><div className="h-full bg-primary" style={{width: `${Math.min(100, Math.round(liveLevel*100))}%`}}/></div></div> : null}
          {liveError ? <div className="text-xs text-destructive">{liveError}</div> : null}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(meeting.state==="draft" || meeting.state==="interrupted" || meeting.state==="failed") ? (
            <Select value={sourceKind} onValueChange={setSourceKind}>
              <SelectTrigger className="w-[190px] bg-[#15162A] border-[#2A2B42]"><SelectValue placeholder="Audio source"/></SelectTrigger>
              <SelectContent>
                <SelectItem value="microphone">Microphone</SelectItem>
                <SelectItem value="system">System audio</SelectItem>
                <SelectItem value="both">Mic + system</SelectItem>
              </SelectContent>
            </Select>
          ) : null}
          {meeting.state==="recording" ? <Button variant="outline" className="border-[#2A2B42] bg-[#15162A]" onClick={()=>mutate("meetings.pause",{id},"Paused")}><Pause className="size-4 mr-2"/>Pause</Button> : null}
          {(meeting.state==="paused" || meeting.state==="draft" || meeting.state==="interrupted" || meeting.state==="failed") ? <Button onClick={()=>mutate(meeting.state==="paused"?"meetings.resume":"meetings.start",{id, sourceKind}, meeting.state==="paused"?"Resumed":"Started")}><Play className="size-4 mr-2"/>{meeting.state==="paused"?"Resume":"Start"}</Button> : null}
          {(meeting.state==="recording"||meeting.state==="paused") ? <Button variant="destructive" onClick={()=>mutate("meetings.stop",{id},"Meeting stopped")}><Square className="size-4 mr-2"/>Stop</Button> : null}
          <Button variant="outline" className="border-[#2A2B42] bg-[#15162A]" onClick={async()=>{ try { await engine.request('notes.generate', {meetingId:id}); toast.success('Notes generation requested'); } catch(e:any){ toast.error(e?.message||'Could not generate notes'); } }}><Wand2 className="size-4 mr-2"/>Generate notes</Button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#2A2B42] bg-[#121325]/80 overflow-hidden min-h-[640px]">
        <div className="border-b border-[#2A2B42] px-4 py-3 flex items-center justify-between gap-4 bg-[#14152A]/90">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Languages className="size-4 text-primary"/> Live workspace</div>
          <div className="text-xs text-muted-foreground">{transcriptRows.length} segments · {translationRows.length} translations</div>
        </div>
        <PanelGroup direction="horizontal">
          <Panel defaultSize={34} minSize={22}>
            <div className="h-full min-h-[560px] flex flex-col border-r border-[#2A2B42]">
              <div className="px-4 py-3 border-b border-[#2A2B42] flex items-center justify-between"><div className="font-medium text-sm">Transcript</div><div className="text-xs text-muted-foreground">Original</div></div>
              <div className="flex-1 overflow-auto p-4 space-y-3">
                {transcriptRows.length===0 ? <div className="h-full min-h-[420px] flex items-center justify-center text-center"><div><Mic className="size-8 text-muted-foreground/40 mx-auto mb-3"/><div className="text-sm font-medium">No transcript yet</div><div className="text-xs text-muted-foreground mt-1 max-w-xs">Transcript segments will appear here when the engine captures audio for this meeting.</div></div></div>
                : transcriptRows.map((l:any)=>(<button key={l.id} onClick={()=>{ setSeekTo(Number(l.t||0)); setActiveSegmentId(l.id); }} className={cn("w-full text-left rounded-xl border p-3 transition-colors", activeSegmentId === l.id ? "bg-primary/10 border-primary/30" : "bg-[#17182B] border-[#2A2B42] hover:bg-[#1C1D33]")}> <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5"><span className="font-mono text-primary/90">{fmtStamp(l.t)}</span><Badge variant="outline" className="capitalize text-[10px] border-[#3A3B55] bg-transparent">{l.speaker||"speaker"}</Badge></div><div className="text-sm leading-6 text-[#ECECF5]">{l.src}</div></button>))}
              </div>
            </div>
          </Panel>
          <PanelResizeHandle className="w-px bg-[#2A2B42] hover:bg-primary/50 transition-colors" />
          <Panel defaultSize={33} minSize={22}>
            <div className="h-full min-h-[560px] flex flex-col border-r border-[#2A2B42]">
              <div className="px-4 py-3 border-b border-[#2A2B42] flex items-center justify-between"><div className="font-medium text-sm">Translation</div><div className="text-xs text-muted-foreground">{meeting.targetLanguage || "Target"}</div></div>
              <div className="flex-1 overflow-auto p-4 space-y-3">
                {translationRows.length===0 ? <div className="h-full min-h-[420px] flex items-center justify-center text-center"><div><Languages className="size-8 text-muted-foreground/40 mx-auto mb-3"/><div className="text-sm font-medium">No translation yet</div><div className="text-xs text-muted-foreground mt-1 max-w-xs">Translated segments appear here when translation is available.</div></div></div>
                : translationRows.map((l:any)=>(<button key={l.id} onClick={()=>{ setSeekTo(Number(l.t||0)); setActiveSegmentId(l.id); }} className={cn("w-full text-left rounded-xl border p-3 transition-colors", activeSegmentId === l.id ? "bg-primary/10 border-primary/30" : "bg-[#17182B] border-[#2A2B42] hover:bg-[#1C1D33]")}><div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5"><span className="font-mono text-primary/90">{fmtStamp(l.t)}</span>{l.dstLang ? <Badge variant="outline" className="text-[10px] border-[#3A3B55] bg-transparent">{l.dstLang}</Badge> : null}</div><div className="text-sm leading-6 text-[#ECECF5]">{l.dst}</div></button>))}
              </div>
            </div>
          </Panel>
          <PanelResizeHandle className="w-px bg-[#2A2B42] hover:bg-primary/50 transition-colors" />
          <Panel defaultSize={33} minSize={22}>
            <div className="h-full min-h-[560px] flex flex-col">
              <div className="px-4 py-3 border-b border-[#2A2B42] flex items-center justify-between"><div className="font-medium text-sm">AI Notes</div><div className="text-xs text-muted-foreground">Editable</div></div>
              <div className="flex-1 min-h-0">
                <NotesEditor value={notesDraft} onChange={setNotesDraft} saving={savingNotes} onSave={async()=>{
                  setSavingNotes(true);
                  try { await engine.request('notes.update', { id, md: notesDraft }); qc.invalidateQueries({queryKey:['meeting',id]}); toast.success('Notes saved'); }
                  catch(e:any){ toast.error(e?.message||'Could not save notes'); }
                  finally { setSavingNotes(false); }
                }} />
              </div>
            </div>
          </Panel>
        </PanelGroup>
        <div className="border-t border-[#2A2B42] bg-[#10111D] p-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="text-sm font-medium">Recording</div>
            <div className="text-xs text-muted-foreground">{meeting.audioPath ? "Local audio file" : "No local audio file"}</div>
          </div>
          <AudioPlayer src={audioUrl} seekTo={seekTo} onTime={(t)=> {
            const closest = lines.filter((l:any)=> (l.t||0) <= t + 0.25).slice(-1)[0];
            if (closest) setActiveSegmentId((prev)=> prev===closest.id ? prev : closest.id);
          }} />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="border-[#2A2B42] bg-[#15162A]" onClick={async()=>{
              try { const p = `/tmp/tarjuman-export-${meeting.id}.md`; await engine.request('meetings.export', {id: meeting.id, format:'markdown', path: p}); toast.success(`Exported to ${p}`); } catch(e:any) { toast.error(e?.message||'Export failed'); }
            }}><Download className="size-4 mr-2"/>Export Markdown</Button>
            <Button variant="outline" size="sm" className="border-[#2A2B42] bg-[#15162A]" onClick={()=>nav('/settings')}><Settings className="size-4 mr-2"/>Settings</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LiveMeeting() {
  const nav = useNavigate();
  const { data: meetings=[] } = useMeetings(false);
  const active = meetings.find(m=>!m.deleted && (m.state === "recording" || m.state === "paused"));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Live meeting</h1>
        <p className="text-sm text-muted-foreground mt-1">Start a new capture session or return to the active one.</p>
      </div>
      {active ? (
        <Card className="bg-[#15162A]/80 border-[#2A2B42]"><CardHeader><CardTitle>Active session</CardTitle><CardDescription>{active.title}</CardDescription></CardHeader><CardContent className="flex items-center justify-between gap-4"><div className="flex items-center gap-3"><StatusBadge state={active.state}/><div className="text-sm text-muted-foreground">{fmtDuration(active.duration)}</div></div><Button onClick={()=>nav(`/meetings/${active.id}`)}>Open session</Button></CardContent></Card>
      ) : (
        <Card className="bg-[#15162A]/80 border-[#2A2B42]"><CardContent className="py-16 flex flex-col items-center justify-center text-center gap-4"><div className="size-16 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center"><Mic className="size-7 text-primary"/></div><div><div className="text-lg font-medium">No active meeting</div><div className="text-sm text-muted-foreground mt-1">Create a meeting and start recording from one place.</div></div><NewMeetingDialog onCreated={(m)=>nav(`/meetings/${m.id}`)} /></CardContent></Card>
      )}
    </div>
  );
}

function SettingsPage() {
  const qc = useQueryClient();
  const { data: health } = useHealth();
  const { data: settings } = useSettings();
  const { data: models } = useQuery({ queryKey:["models"], queryFn: ()=>engine.request<any[]>("models.list"), refetchInterval: 15000 });
  const { data: audio } = useQuery({ queryKey:["audio"], queryFn: ()=>engine.request<any>("audio.devices"), refetchInterval: 15000 });
  const [local, setLocal] = useState<any>(null);
  useEffect(()=>{ if(settings) setLocal(settings); },[settings]);
  const save = async (patch:any) => {
    const next = { ...(local||settings||{}), ...patch };
    setLocal(next);
    try { await engine.request("settings.update", next); qc.invalidateQueries({queryKey:["settings"]}); toast.success("Settings saved"); } catch(e:any){ toast.error(e?.message||"Could not save settings"); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Runtime, providers, models, and audio devices reported by the local engine.</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="bg-[#15162A]/80 border-[#2A2B42]"><CardHeader><CardTitle>Preferences</CardTitle><CardDescription>Saved in the local engine settings.</CardDescription></CardHeader><CardContent className="space-y-4">
          <div className="space-y-2"><Label>Provider mode</Label><Select value={(local?.providerMode)||"local"} onValueChange={(v)=>save({providerMode:v})}><SelectTrigger className="bg-[#121321] border-[#2A2B42]"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="local">Local</SelectItem><SelectItem value="cloud">Cloud</SelectItem><SelectItem value="hybrid">Hybrid</SelectItem></SelectContent></Select></div>
          <div className="flex items-center justify-between rounded-lg border border-[#2A2B42] p-3"><div><div className="text-sm font-medium">Live translation</div><div className="text-xs text-muted-foreground">Translate segments during capture</div></div><Switch checked={!!local?.liveTranslation} onCheckedChange={(v)=>save({liveTranslation:v})}/></div>
          <div className="flex items-center justify-between rounded-lg border border-[#2A2B42] p-3"><div><div className="text-sm font-medium">Record audio</div><div className="text-xs text-muted-foreground">Persist source audio for playback</div></div><Switch checked={!!local?.recordAudio} onCheckedChange={(v)=>save({recordAudio:v})}/></div>
          <div className="flex items-center justify-between rounded-lg border border-[#2A2B42] p-3"><div><div className="text-sm font-medium">Automatic notes</div><div className="text-xs text-muted-foreground">Generate notes when sessions end</div></div><Switch checked={!!local?.autoNotes} onCheckedChange={(v)=>save({autoNotes:v})}/></div>
        </CardContent></Card>

        <Card className="bg-[#15162A]/80 border-[#2A2B42]"><CardHeader><CardTitle>Engine</CardTitle><CardDescription>Local runtime status.</CardDescription></CardHeader><CardContent className="space-y-3 text-sm">
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Status</span><span className={health?.ok?"text-emerald-300":"text-red-300"}>{health?.ok?"Connected":"Unavailable"}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Version</span><span>{health?.version || "—"}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Python</span><span className="font-mono text-xs">{health?.python || "—"}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Session</span><span className="font-mono text-xs">{health?.session?.state || "idle"}</span></div>
          <Separator className="bg-[#2A2B42]"/>
          <div className="space-y-2">
            <div className="text-muted-foreground">Providers</div>
            {(health?.providers||[]).map((p:any)=>(<div key={p.id} className="flex items-center justify-between rounded-lg border border-[#2A2B42] p-3"><div><div className="font-medium">{p.name}</div><div className="text-xs text-muted-foreground">{p.note}</div></div><Badge variant="outline" className={p.available?"border-emerald-500/30 text-emerald-300":"border-[#3A3B55] text-muted-foreground"}>{p.available?"Available":"Unavailable"}</Badge></div>))}
          </div>
        </CardContent></Card>

        <Card className="bg-[#15162A]/80 border-[#2A2B42]"><CardHeader><CardTitle>Models</CardTitle><CardDescription>Detected local model/runtime status.</CardDescription></CardHeader><CardContent className="space-y-2">
          {(models||[]).length===0 ? <div className="text-sm text-muted-foreground">No model status reported.</div> : (models||[]).map((m:any)=>(<div key={m.id} className="flex items-center justify-between rounded-lg border border-[#2A2B42] p-3"><div><div className="font-medium">{m.name || m.id}</div><div className="text-xs text-muted-foreground">{m.kind}{m.size?` · ${m.size}`:""}</div></div><Badge variant="outline" className={m.installed?"border-emerald-500/30 text-emerald-300":"border-[#3A3B55] text-muted-foreground"}>{m.installed?"Installed":(m.status||"Not installed")}</Badge></div>))}
        </CardContent></Card>

        <Card className="bg-[#15162A]/80 border-[#2A2B42]"><CardHeader><CardTitle>Audio devices</CardTitle><CardDescription>Inputs detected by the engine/PipeWire.</CardDescription></CardHeader><CardContent className="space-y-3 text-sm">
          <div><div className="text-muted-foreground mb-2">Microphones</div><div className="space-y-2">{(audio?.microphones||[]).map((d:any)=>(<div key={d.id} className="rounded-lg border border-[#2A2B42] p-3"><div className="font-medium">{d.name}</div><div className="text-xs text-muted-foreground font-mono break-all">{d.id}</div></div>))}</div></div>
          <div><div className="text-muted-foreground mb-2">System audio sources</div><div className="space-y-2">{(audio?.systemAudio||[]).map((d:any)=>(<div key={d.id} className="rounded-lg border border-[#2A2B42] p-3"><div className="font-medium">{d.name}</div><div className="text-xs text-muted-foreground font-mono break-all">{d.id}</div></div>))}</div></div>
        </CardContent></Card>
      </div>
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const nav = useNavigate();
  const { data: health } = useHealth();
  const { theme, setTheme } = useAppStore();
  const [cmdOpen, setCmdOpen] = useState(false);
  const { data: meetings=[] } = useMeetings(false);
  useEffect(() => { document.documentElement.classList.toggle("dark", theme !== "light"); }, [theme]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmdOpen(v=>!v); } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  const crumbs = location.pathname === "/" ? ["Workspace","Overview"] : location.pathname.split("/").filter(Boolean);

  return (
    <SidebarProvider>
      <Sidebar className="border-r border-[#25263B] bg-[#11121E]" collapsible="icon" style={{"--sidebar-width":"220px"} as any}>
        <SidebarHeader className="px-4 py-4 border-b border-[#25263B]">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Tarjuman" className="size-9 rounded-lg shadow-sm" />
            <div className="group-data-[collapsible=icon]:hidden">
              <div className="font-semibold tracking-tight text-[15px]">Tarjuman</div>
              <div className="text-[11px] text-muted-foreground">Meeting intelligence</div>
            </div>
          </div>
        </SidebarHeader>
        <SidebarContent className="px-2 py-3">
          <SidebarGroup>
            <SidebarGroupLabel className="text-[#7E7E96]">Workspace</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  const active = location.pathname === item.to || (item.to !== "/" && location.pathname.startsWith(item.to));
                  return (
                    <SidebarMenuItem key={item.to}>
                      <SidebarMenuButton asChild isActive={active} className={cn("h-9 rounded-lg text-[#CFCFE0]", active && "bg-[#8B5CF6]/18 text-[#F5F5FA] border border-[#8B5CF6]/25") }>
                        <Link to={item.to}><item.icon className="size-4" /><span>{item.label}</span></Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
                <SidebarMenuItem>
                  <SidebarMenuButton asChild isActive={location.pathname==="/settings"} className={cn("h-9 rounded-lg text-[#CFCFE0]", location.pathname==="/settings" && "bg-[#8B5CF6]/18 text-[#F5F5FA] border border-[#8B5CF6]/25")}>
                    <Link to="/settings"><Settings className="size-4" /><span>Settings</span></Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-3 border-t border-[#25263B] space-y-3">
          <div className="group-data-[collapsible=icon]:hidden"><NewMeetingDialog onCreated={(m)=>nav(`/meetings/${m.id}`)} /></div>
          <div className="flex items-center justify-between rounded-lg border border-[#25263B] bg-[#15162A] px-3 py-2 text-xs text-muted-foreground">
            <div className="flex items-center gap-2"><span className={cn("size-2 rounded-full", health?.ok?"bg-[#34D399]":"bg-[#E45B70]")}/><span className="group-data-[collapsible=icon]:hidden">{health?.ok?"Engine Connected":"Engine Offline"}</span></div>
            <Button variant="ghost" size="icon" className="size-7" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun className="size-4"/>:<Moon className="size-4"/>}</Button>
          </div>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="bg-[#10111B]">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-[#25263B] bg-[#10111B]/90 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-4 bg-[#2A2B42]" />
          <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Tarjuman</Link></BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage className="capitalize">{crumbs[crumbs.length-1] || "overview"}</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
          <div className="ml-auto flex items-center gap-2">
            <Button variant="outline" className="h-9 border-[#2A2B42] bg-[#15162A] text-muted-foreground" onClick={()=>setCmdOpen(true)}><Search className="size-4 mr-2"/>Search <span className="ml-3 text-xs">⌘K</span></Button>
            <Button variant="outline" size="icon" className="border-[#2A2B42] bg-[#15162A]" onClick={()=>nav('/settings')}><Settings className="size-4"/></Button>
          </div>
        </header>
        {isBrowserPreview() ? <div className="mx-4 mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">Browser preview mode uses mock engine data. Native Tauri runtime uses the real local Python engine.</div> : null}
        <main className="flex-1 p-4 md:p-6">
          <Routes>
            <Route path="/" element={<Overview/>} />
            <Route path="/live" element={<LiveMeeting/>} />
            <Route path="/meetings" element={<MeetingsPage/>} />
            <Route path="/meetings/:id" element={<MeetingDetail/>} />
            <Route path="/favorites" element={<MeetingsPage filter="favorites" />} />
            <Route path="/trash" element={<MeetingsPage filter="trash" />} />
            <Route path="/folders" element={<div className="space-y-4"><h1 className="text-3xl font-semibold">Folders</h1><p className="text-sm text-muted-foreground">Folder organization uses meeting metadata; create folders by assigning meetings in a future update.</p></div>} />
            <Route path="/settings" element={<SettingsPage/>} />
          </Routes>
        </main>
      </SidebarInset>
      <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
        <CommandInput placeholder="Search meetings or actions..." />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          <CommandGroup heading="Meetings">
            {meetings.filter((m:any)=>!m.deleted).slice(0,8).map((m:any)=>(<CommandItem key={m.id} onSelect={()=>{ setCmdOpen(false); nav(`/meetings/${m.id}`); }}>{m.title}</CommandItem>))}
          </CommandGroup>
          <CommandGroup heading="Navigation">
            <CommandItem onSelect={()=>{ setCmdOpen(false); nav('/'); }}>Overview</CommandItem>
            <CommandItem onSelect={()=>{ setCmdOpen(false); nav('/live'); }}>Live meeting</CommandItem>
            <CommandItem onSelect={()=>{ setCmdOpen(false); nav('/settings'); }}>Settings</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  );
}

export function App() {
  return <TooltipProvider><AppShell /><Toaster richColors theme="dark" /></TooltipProvider>;
}
