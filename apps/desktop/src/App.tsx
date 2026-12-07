import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AudioLines, Download, FileText, Folder, Home, Languages, Mic, Monitor, Moon, Pause, Play, Plus, Search, Settings, Square, Star, Sun, Trash2, Wand2 } from "lucide-react";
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
import { LocaleContext, desktopLocales, desktopLocaleMeta, useDesktopI18n, useT } from "./i18n";
import { AudioPlayer } from "./components/AudioPlayer";
import { NotesEditor } from "./components/NotesEditor";

const navItems = [
  { to: "/", key: "nav.overview", icon: Home },
  { to: "/meetings", key: "nav.meetings", icon: AudioLines },
  { to: "/live", key: "nav.live", icon: Mic },
  { to: "/recordings", key: "nav.recordings", icon: FileText },
  { to: "/favorites", key: "nav.favorites", icon: Star },
  { to: "/folders", key: "nav.folders", icon: Folder },
  { to: "/trash", key: "nav.trash", icon: Trash2 },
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
  const map: Record<string,string> = { recording:"bg-red-500/10 text-destructive border-red-500/30", paused:"bg-amber-500/10 text-amber-300 border-amber-500/30", completed:"bg-emerald-500/10 text-success border-emerald-500/30", draft:"bg-white/5 text-muted-foreground border-border", processing:"bg-blue-500/10 text-blue-300 border-blue-500/30", failed:"bg-destructive/10 text-destructive border-destructive/30", interrupted:"bg-amber-500/10 text-amber-300 border-amber-500/30" };
  const { t } = useT();
  const label = t(`status.${state}`) || state;
  return <Badge variant="outline" className={cn("capitalize font-medium", map[state] || "")}>{label}</Badge>;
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
  const { t } = useT();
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
    onSuccess: ({m,start}) => { qc.invalidateQueries({queryKey:["meetings"]}); toast.success(start?t("new.started"):t("new.created")); setOpen(false); setForm((f)=>({ ...f, title:"", description:"" })); onCreated(m,start); },
    onError: (e:any)=> toast.error(e?.message || t("new.failed"))
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-[0_0_0_1px_rgba(139,92,246,.35)]"><Plus className="size-4"/>{t("app.newMeeting")}</Button></DialogTrigger>
      <DialogContent className="sm:max-w-2xl bg-card border-border text-card-foreground">
        <DialogHeader>
          <DialogTitle>{t("new.title")}</DialogTitle>
          <DialogDescription>{t("new.desc")}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-2 sm:grid-cols-2">
          <div className="space-y-2 sm:col-span-2"><Label>{t("new.meetingTitle")}</Label><Input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder={t("new.meetingTitlePh")} className="bg-background border-input" /></div>
          <div className="space-y-2 sm:col-span-2"><Label>{t("new.description")}</Label><Textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder={t("new.descriptionPh")} className="bg-background border-input" /></div>
          <div className="space-y-2"><Label>{t("new.source")}</Label>
            <Select value={form.sourceLanguage} onValueChange={v=>setForm({...form,sourceLanguage:v})}><SelectTrigger className="bg-background border-input"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="auto">{t("new.auto")}</SelectItem><SelectItem value="en">English</SelectItem><SelectItem value="ar">العربية</SelectItem><SelectItem value="fr">Français</SelectItem><SelectItem value="it">Italiano</SelectItem><SelectItem value="zh">简体中文</SelectItem><SelectItem value="ar-dz">Darija (experimental)</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>{t("new.target")}</Label>
            <Select value={form.targetLanguage} onValueChange={v=>setForm({...form,targetLanguage:v})}><SelectTrigger className="bg-background border-input"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="en">English</SelectItem><SelectItem value="ar">Arabic</SelectItem><SelectItem value="fr">French</SelectItem><SelectItem value="it">Italian</SelectItem><SelectItem value="zh">Chinese</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>{t("new.summary")}</Label>
            <Select value={form.summaryLanguage} onValueChange={v=>setForm({...form,summaryLanguage:v})}><SelectTrigger className="bg-background border-input"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="default">{t("new.default")}</SelectItem><SelectItem value="source">{t("new.sourceLangValue")}</SelectItem><SelectItem value="en">English</SelectItem><SelectItem value="ar">العربية</SelectItem><SelectItem value="fr">Français</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>{t("new.provider")}</Label>
            <Select value={form.providerMode} onValueChange={v=>setForm({...form,providerMode:v})}><SelectTrigger className="bg-background border-input"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="local">{t("new.local")}</SelectItem><SelectItem value="cloud">{t("new.cloud")}</SelectItem><SelectItem value="hybrid">{t("new.hybrid")}</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="space-y-2"><Label>{t("new.audioSource")}</Label>
            <Select value={form.sourceKind} onValueChange={v=>setForm({...form,sourceKind:v})}><SelectTrigger className="bg-background border-input"><SelectValue/></SelectTrigger><SelectContent>
              <SelectItem value="microphone">{t("new.mic")}</SelectItem><SelectItem value="system">{t("new.system")}</SelectItem>
              <SelectItem value="both">{t("new.both")}</SelectItem>
            </SelectContent></Select>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-background p-3"><div><div className="text-sm font-medium">{t("new.recordAudio")}</div><div className="text-xs text-muted-foreground">{t("new.recordAudioDesc")}</div></div><Switch checked={form.recordAudio} onCheckedChange={v=>setForm({...form,recordAudio:v})}/></div>
          <div className="flex items-center justify-between rounded-lg border border-border bg-background p-3"><div><div className="text-sm font-medium">{t("new.liveTranslation")}</div><div className="text-xs text-muted-foreground">{t("new.liveTranslationDesc")}</div></div><Switch checked={form.liveTranslation} onCheckedChange={v=>setForm({...form,liveTranslation:v})}/></div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={()=>setOpen(false)}>{t("new.cancel")}</Button>
          <Button variant="secondary" onClick={()=>create.mutate(false)} disabled={create.isPending}>{t("new.saveDraft")}</Button>
          <Button onClick={()=>create.mutate(true)} disabled={create.isPending}>{t("new.start")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function MeetingTable({ meetings, onOpen, onAction }: { meetings: Meeting[]; onOpen:(m:Meeting)=>void; onAction:(action:string,m:Meeting)=>void }) {
  const { t } = useT();
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="hover:bg-transparent border-border">
            <TableHead>{t("meetings.colTitle")}</TableHead><TableHead>{t("meetings.colDate")}</TableHead><TableHead>{t("meetings.colDuration")}</TableHead><TableHead>{t("meetings.colLang")}</TableHead><TableHead>{t("meetings.colStatus")}</TableHead><TableHead className="w-10"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {meetings.length === 0 ? (
            <TableRow><TableCell colSpan={6} className="h-40 text-center text-muted-foreground">{t("meetings.empty")}</TableCell></TableRow>
          ) : meetings.map(m => (
            <TableRow key={m.id} className="cursor-pointer border-border" onClick={()=>onOpen(m)}>
              <TableCell className="font-medium"><div className="flex items-center gap-2">{m.favorite ? <Star className="size-3.5 fill-primary text-primary"/> : null}<span className="truncate">{m.title}</span></div></TableCell>
              <TableCell className="text-muted-foreground">{new Date(m.startedAt).toLocaleString()}</TableCell>
              <TableCell className="text-muted-foreground">{fmtDuration(m.duration)}</TableCell>
              <TableCell className="text-muted-foreground text-xs">{m.sourceLanguage || "auto"} → {m.targetLanguage || "—"}</TableCell>
              <TableCell><StatusBadge state={m.state}/></TableCell>
              <TableCell onClick={(e)=>e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild><Button variant="ghost" size="icon" className="size-8 text-foreground"><span className="sr-only">{t("common.open")}</span>…</Button></DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="bg-popover border-border">
                    <DropdownMenuItem onClick={()=>onAction("favorite",m)}><Star className="mr-2 size-4"/>{m.favorite?t("meetings.unfavorite"):t("meetings.favorite")}</DropdownMenuItem>
                    <DropdownMenuItem onClick={()=>onAction("trash",m)}><Trash2 className="mr-2 size-4"/>{t("meetings.trash")}</DropdownMenuItem>
                    {m.deleted ? <DropdownMenuItem onClick={()=>onAction("restore",m)}><Play className="mr-2 size-4"/>{t("meetings.restore")}</DropdownMenuItem> : null}
                    {m.deleted ? <DropdownMenuItem className="text-destructive" onClick={()=>onAction("delete",m)}><Trash2 className="mr-2 size-4"/>{t("meetings.deleteForever")}</DropdownMenuItem> : null}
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
  const { t } = useT();
  const { data: meetings = [] } = useMeetings(false);
  const { data: health } = useHealth();
  const active = meetings.filter(m=>!m.deleted);
  const total = active.length;
  const safeDuration = (seconds?: number) => {
    const v = Number(seconds || 0);
    if (!Number.isFinite(v) || v < 0 || v > 60 * 60 * 24) return 0;
    return v;
  };
  const minutes = Math.round(active.reduce((a,m)=>a+safeDuration(m.duration),0)/60);
  const recent = active.slice(0, 8);
  return (
    <div className="space-y-6 min-w-0">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{t("overview.title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("overview.subtitle")}</p>
        </div>
        <NewMeetingDialog onCreated={(m)=>nav(`/meetings/${m.id}`)}/>
      </div>
      <div className="grid gap-4 md:grid-cols-4">
        {[
          {label:t("overview.total"), value:String(total), note:t("overview.totalNote")},
          {label:t("overview.time"), value:`${minutes} ${t("common.minutes")}`, note:t("overview.timeNote")},
          {label:t("overview.engine"), value:health?.ok?t("overview.engineOnline"):t("overview.engineOffline"), note:health?.version ? `v${health.version}` : t("overview.engineNote")},
          {label:t("overview.mode"), value:isBrowserPreview()?t("overview.modePreview"):t("overview.modeDesktop"), note:isBrowserPreview()?t("overview.modePreviewNote"):t("overview.modeDesktopNote")},
        ].map((c)=>(
          <Card key={c.label} className="bg-card border-border shadow-none">
            <CardHeader className="pb-2"><CardDescription>{c.label}</CardDescription><CardTitle className="text-3xl">{c.value}</CardTitle></CardHeader>
            <CardContent><div className="text-xs text-muted-foreground">{c.note}</div></CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <Card className="bg-card border-border shadow-none">
          <CardHeader><CardTitle>{t("overview.recent")}</CardTitle><CardDescription>{t("overview.subtitle")}</CardDescription></CardHeader>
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
        <Card className="bg-card border-border shadow-none">
          <CardHeader><CardTitle>{t("nav.settings")}</CardTitle><CardDescription>{t("settings.runtimeDesc")}</CardDescription></CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <div className="rounded-lg border border-border bg-background p-4">{t("settings.interfaceDesc")}</div>
            <div className="rounded-lg border border-border bg-background p-4">{t("settings.aiDesc")}</div>
            <div className="rounded-lg border border-border bg-background p-4">{t("overview.engine")}: <span className={health?.ok?"text-success":"text-destructive"}>{health?.ok?t("overview.engineOnline"):t("overview.engineOffline")}</span>.</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MeetingsPage({ filter }: { filter?: "favorites"|"trash" }) {
  const nav = useNavigate();
  const qc = useQueryClient();
  const { t } = useT();
  const { data: meetings = [] } = useMeetings(filter==="trash");
  const [q, setQ] = useState("");
  const rows = meetings.filter(m => filter==="trash" ? !!m.deleted : !m.deleted).filter(m => filter==="favorites" ? !!m.favorite : true).filter(m => (m.title||"").toLowerCase().includes(q.toLowerCase()));
  const action = async (action:string,m:Meeting) => {
    try {
      if(action==='favorite') await engine.request('meetings.update',{id:m.id, favorite:!m.favorite});
      if(action==='trash') { if (["recording","paused"].includes(m.state)) { toast.error(t("common.error")); return; } await engine.request('meetings.trash',{id:m.id}); }
      if(action==='restore') await engine.request('meetings.restore',{id:m.id});
      if(action==='delete') { if (["recording","paused"].includes(m.state)) { toast.error(t("common.error")); return; } await engine.request('meetings.delete',{id:m.id}); }
      qc.invalidateQueries({queryKey:["meetings"]});
      toast.success(t("settings.saved"));
    } catch(e:any){ toast.error(e?.message||t("common.error")); }
  };
  const title = filter==="favorites"?t("nav.favorites"):filter==="trash"?t("nav.trash"):t("meetings.title");
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div><h1 className="text-3xl font-semibold tracking-tight">{title}</h1><p className="text-sm text-muted-foreground mt-1">{t("meetings.subtitle")}</p></div>
        {filter!=="trash" ? <NewMeetingDialog onCreated={(m)=>nav(`/meetings/${m.id}`)}/> : null}
      </div>
      <div className="flex items-center gap-2"><div className="relative w-full max-w-sm"><Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"/><Input value={q} onChange={e=>setQ(e.target.value)} placeholder={t("app.search")} className="pl-9 bg-card border-input" /></div></div>
      <MeetingTable meetings={rows} onOpen={(m)=>nav(`/meetings/${m.id}`)} onAction={action} />
    </div>
  );
}

function MeetingDetail() {
  const { id="" } = useParams();
  const nav = useNavigate();
  const qc = useQueryClient();
  const { t } = useT();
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

  const mutate = async (method:string, params:any, msg:string) => {
    try {
      await engine.request(method, params);
      qc.invalidateQueries({queryKey:["meeting",id]});
      qc.invalidateQueries({queryKey:["meetings"]});
      toast.success(msg);
    } catch(e:any){
      const detail = e?.message || t("common.error");
      setLiveError(detail);
      toast.error(detail);
    }
  };
  if (isLoading) return <div className="text-sm text-muted-foreground">{t("common.loading")}</div>;
  if (!meeting) return <div className="text-sm text-muted-foreground">{t("common.error")}</div>;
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
          <div className="text-sm text-muted-foreground" dir="ltr">{meeting.sourceLanguage || t("new.auto")} → {meeting.targetLanguage || "—"} · {fmtDuration(shownDuration)} {meeting.hasAudio ? "· audio" : ""}</div>
          {meeting.state === "recording" ? <div className="pt-1 flex items-center gap-2 text-xs text-muted-foreground"><span className="inline-block size-2 rounded-full bg-red-500 animate-pulse"/>{t("live.recording")}<div className="w-44 h-1.5 rounded bg-white/10 overflow-hidden" dir="ltr"><div className="h-full bg-primary" style={{width: `${Math.min(100, Math.round(liveLevel*100))}%`}}/></div></div> : null}
          {liveError ? <div className="text-xs text-destructive">{liveError}</div> : null}
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(meeting.state==="draft" || meeting.state==="interrupted" || meeting.state==="failed") ? (
            <Select value={sourceKind} onValueChange={setSourceKind}>
              <SelectTrigger className="w-[190px] bg-card border-input"><SelectValue placeholder={t("new.audioSource")}/></SelectTrigger>
              <SelectContent>
                <SelectItem value="microphone">{t("new.mic")}</SelectItem>
                <SelectItem value="system">{t("new.system")}</SelectItem>
                <SelectItem value="both">{t("new.both")}</SelectItem>
              </SelectContent>
            </Select>
          ) : null}
          {meeting.state==="recording" ? <Button variant="outline" className="border-input bg-card" onClick={()=>mutate("meetings.pause",{id},t("live.paused"))}><Pause className="size-4 mr-2"/>{t("live.pause")}</Button> : null}
          {(meeting.state==="paused" || meeting.state==="draft" || meeting.state==="interrupted" || meeting.state==="failed") ? <Button onClick={()=>mutate(meeting.state==="paused"?"meetings.resume":"meetings.start",{id, sourceKind}, meeting.state==="paused"?t("live.recording"):t("live.recording"))}><Play className="size-4 mr-2"/>{meeting.state==="paused"?t("live.resume"):t("live.start")}</Button> : null}
          {(meeting.state==="recording"||meeting.state==="paused") ? <Button variant="destructive" onClick={()=>mutate("meetings.stop",{id},t("status.completed"))}><Square className="size-4 mr-2"/>{t("live.stop")}</Button> : null}
          <Button variant="outline" className="border-input bg-card" onClick={async()=>{ try { await engine.request('notes.generate', {meetingId:id}); toast.success(t("detail.generating")); } catch(e:any){ toast.error(e?.message||t("common.error")); } }}><Wand2 className="size-4 mr-2"/>{t("detail.generateNotes")}</Button>
        </div>
      </div>

      <div className="rounded-2xl border border-border bg-card/60 overflow-hidden min-h-[640px]">
        <div className="border-b border-border px-4 py-3 flex items-center justify-between gap-4 bg-card">
          <div className="flex items-center gap-2 text-sm text-muted-foreground"><Languages className="size-4 text-primary"/> {t("live.title")}</div>
          <div className="text-xs text-muted-foreground">{transcriptRows.length} / {translationRows.length}</div>
        </div>
        <PanelGroup direction="horizontal" className="min-w-0">
          <Panel defaultSize={34} minSize={22}>
            <div className="h-full min-h-[560px] flex flex-col border-r border-border">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-card/60"><div className="font-medium text-sm">{t("detail.transcript")}</div><div className="text-xs text-muted-foreground">—</div></div>
              <div className="flex-1 overflow-auto p-4 space-y-3">
                {transcriptRows.length===0 ? <div className="h-full min-h-[420px] flex items-center justify-center text-center"><div><Mic className="size-8 text-muted-foreground/40 mx-auto mb-3"/><div className="text-sm font-medium">{t("detail.noTranscript")}</div><div className="text-xs text-muted-foreground mt-1 max-w-xs">{t("live.noTranscript")}</div></div></div>
                : transcriptRows.map((l:any)=>(<button key={l.id} onClick={()=>{ setSeekTo(Number(l.t||0)); setActiveSegmentId(l.id); }} className={cn("w-full text-left rounded-xl border p-3 transition-colors", activeSegmentId === l.id ? "bg-primary/10 border-primary/30" : "bg-card border-border hover:bg-accent/40")}> <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5"><span className="font-mono text-primary" dir="ltr">{fmtStamp(l.t)}</span><Badge variant="outline" className="capitalize text-[10px] border-border bg-transparent">{l.speaker||"speaker"}</Badge></div><div className="text-sm leading-6 text-foreground">{l.src}</div></button>))}
              </div>
            </div>
          </Panel>
          <PanelResizeHandle className="w-px bg-border hover:bg-primary/50 transition-colors" />
          <Panel defaultSize={33} minSize={22}>
            <div className="h-full min-h-[560px] flex flex-col border-r border-border">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-card/60"><div className="font-medium text-sm">{t("detail.translation")}</div><div className="text-xs text-muted-foreground">{meeting.targetLanguage || "—"}</div></div>
              <div className="flex-1 overflow-auto p-4 space-y-3">
                {translationRows.length===0 ? <div className="h-full min-h-[420px] flex items-center justify-center text-center"><div><Languages className="size-8 text-muted-foreground/40 mx-auto mb-3"/><div className="text-sm font-medium">{t("detail.noTranslation")}</div><div className="text-xs text-muted-foreground mt-1 max-w-xs">{t("live.noTranslation")}</div></div></div>
                : translationRows.map((l:any)=>(<button key={l.id} onClick={()=>{ setSeekTo(Number(l.t||0)); setActiveSegmentId(l.id); }} className={cn("w-full text-left rounded-xl border p-3 transition-colors", activeSegmentId === l.id ? "bg-primary/10 border-primary/30" : "bg-card border-border hover:bg-accent/40")}><div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5"><span className="font-mono text-primary" dir="ltr">{fmtStamp(l.t)}</span>{l.dstLang ? <Badge variant="outline" className="text-[10px] border-border bg-transparent">{l.dstLang}</Badge> : null}</div><div className="text-sm leading-6 text-foreground">{l.dst}</div></button>))}
              </div>
            </div>
          </Panel>
          <PanelResizeHandle className="w-px bg-border hover:bg-primary/50 transition-colors" />
          <Panel defaultSize={33} minSize={22}>
            <div className="h-full min-h-[560px] flex flex-col">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between bg-card/60"><div className="font-medium text-sm">{t("detail.notes")}</div><div className="text-xs text-muted-foreground">{t("common.save")}</div></div>
              <div className="flex-1 min-h-0">
                <NotesEditor value={notesDraft} onChange={setNotesDraft} saving={savingNotes} placeholder={t("detail.notesPlaceholder")} labels={{bold:t("detail.bold"),bullets:t("detail.bullets"),heading:t("detail.heading"),save:t("detail.saveNotes"),saving:t("detail.savingNotes")}} onSave={async()=>{
                  setSavingNotes(true);
                  try { await engine.request('notes.update', { id, md: notesDraft }); qc.invalidateQueries({queryKey:['meeting',id]}); toast.success(t("settings.saved")); }
                  catch(e:any){ toast.error(e?.message||t("common.error")); }
                  finally { setSavingNotes(false); }
                }} />
              </div>
            </div>
          </Panel>
        </PanelGroup>
        <div className="border-t border-border bg-card p-4">
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="text-sm font-medium">{t("detail.playback")}</div>
            <div className="text-xs text-muted-foreground">{meeting.audioPath ? "Audio" : "—"}</div>
          </div>
          <AudioPlayer src={audioUrl} seekTo={seekTo} labels={{noAudio:t("detail.noAudio"),play:t("live.start"),pause:t("live.pause"),loading:t("common.loading")}} onTime={(t)=> {
            const closest = lines.filter((l:any)=> (l.t||0) <= t + 0.25).slice(-1)[0];
            if (closest) setActiveSegmentId((prev)=> prev===closest.id ? prev : closest.id);
          }} />
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="outline" size="sm" className="border-input bg-card" onClick={async()=>{
              try { const p = `/tmp/tarjuman-export-${meeting.id}.md`; await engine.request('meetings.export', {id: meeting.id, format:'markdown', path: p}); toast.success(p); } catch(e:any) { toast.error(e?.message||t("common.error")); }
            }}><Download className="size-4 mr-2"/>{t("detail.exportMd")}</Button>
            <Button variant="outline" size="sm" className="border-input bg-card" onClick={()=>nav('/settings')}><Settings className="size-4 mr-2"/>{t("nav.settings")}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function LiveMeeting() {
  const nav = useNavigate();
  const { t } = useT();
  const { data: meetings=[] } = useMeetings(false);
  const active = meetings.find(m=>!m.deleted && (m.state === "recording" || m.state === "paused"));
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("live.title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("live.subtitle")}</p>
      </div>
      {active ? (
        <Card className="bg-card border-border"><CardHeader><CardTitle>{t("live.recording")}</CardTitle><CardDescription>{active.title}</CardDescription></CardHeader><CardContent className="flex items-center justify-between gap-4"><div className="flex items-center gap-3"><StatusBadge state={active.state}/><div className="text-sm text-muted-foreground">{fmtDuration(active.duration)}</div></div><Button onClick={()=>nav(`/meetings/${active.id}`)}>{t("common.open")}</Button></CardContent></Card>
      ) : (
        <Card className="bg-card border-border"><CardContent className="py-16 flex flex-col items-center justify-center text-center gap-4"><div className="size-16 rounded-full bg-primary/15 border border-primary/30 flex items-center justify-center"><Mic className="size-7 text-primary"/></div><div><div className="text-lg font-medium">{t("live.noActive")}</div><div className="text-sm text-muted-foreground mt-1">{t("live.select")}</div></div><NewMeetingDialog onCreated={(m)=>nav(`/meetings/${m.id}`)} /></CardContent></Card>
      )}
    </div>
  );
}

function SettingsPage() {
  const qc = useQueryClient();
  const { t, locale } = useT();
  const setLocale = useAppStore((s) => s.setLocale);
  const { data: health } = useHealth();
  const { data: settings } = useSettings();
  const { data: models } = useQuery({ queryKey:["models"], queryFn: ()=>engine.request<any[]>("models.list"), refetchInterval: 15000 });
  const { data: audio } = useQuery({ queryKey:["audio"], queryFn: ()=>engine.request<any>("audio.devices"), refetchInterval: 15000 });
  const [local, setLocal] = useState<any>(null);
  useEffect(()=>{ if(settings) setLocal(settings); },[settings]);
  const save = async (patch:any) => {
    const next = { ...(local||settings||{}), ...patch };
    setLocal(next);
    try { await engine.request("settings.update", next); qc.invalidateQueries({queryKey:["settings"]}); toast.success(t("settings.saved")); } catch(e:any){ toast.error(e?.message||t("common.error")); }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{t("settings.title")}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("settings.subtitle")}</p>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card className="bg-card border-border"><CardHeader><CardTitle>{t("settings.interface")}</CardTitle><CardDescription>{t("settings.interfaceDesc")}</CardDescription></CardHeader><CardContent className="space-y-4">
          <div className="space-y-2"><Label>{t("settings.uiLanguage")}</Label>
            <Select value={locale} onValueChange={(v)=>{ setLocale(v as any); toast.success(t("settings.saved")); }}>
              <SelectTrigger className="bg-background border-input"><SelectValue/></SelectTrigger>
              <SelectContent>
                {desktopLocales.map((l)=>(<SelectItem key={l} value={l}>{desktopLocaleMeta[l].nativeName}</SelectItem>))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{t("settings.interfaceDesc")}</p>
          </div>
        </CardContent></Card>

        <Card className="bg-card border-border"><CardHeader><CardTitle>{t("settings.ai")}</CardTitle><CardDescription>{t("settings.aiDesc")}</CardDescription></CardHeader><CardContent className="space-y-4">
          <div className="space-y-2"><Label>{t("settings.provider")}</Label><Select value={(local?.providerMode)||"local"} onValueChange={(v)=>save({providerMode:v})}><SelectTrigger className="bg-background border-input"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="local">{t("new.local")}</SelectItem><SelectItem value="cloud">{t("new.cloud")}</SelectItem><SelectItem value="hybrid">{t("new.hybrid")}</SelectItem></SelectContent></Select></div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3"><div><div className="text-sm font-medium">{t("settings.liveTranslation")}</div><div className="text-xs text-muted-foreground">{t("new.liveTranslationDesc")}</div></div><Switch checked={!!local?.liveTranslation} onCheckedChange={(v)=>save({liveTranslation:v})}/></div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3"><div><div className="text-sm font-medium">{t("settings.recordAudio")}</div><div className="text-xs text-muted-foreground">{t("new.recordAudioDesc")}</div></div><Switch checked={!!local?.recordAudio} onCheckedChange={(v)=>save({recordAudio:v})}/></div>
          <div className="flex items-center justify-between rounded-lg border border-border p-3"><div><div className="text-sm font-medium">{t("settings.autoNotes")}</div><div className="text-xs text-muted-foreground">{t("settings.aiDesc")}</div></div><Switch checked={!!local?.autoNotes} onCheckedChange={(v)=>save({autoNotes:v})}/></div>
        </CardContent></Card>

        <Card className="bg-card border-border"><CardHeader><CardTitle>{t("settings.runtime")}</CardTitle><CardDescription>{t("settings.runtimeDesc")}</CardDescription></CardHeader><CardContent className="space-y-3 text-sm">
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">Status</span><span className={health?.ok?"text-success":"text-destructive"}>{health?.ok?t("overview.engineOnline"):t("overview.engineOffline")}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">{t("settings.version")}</span><span dir="ltr">{health?.version || "—"}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">{t("settings.python")}</span><span className="font-mono text-xs" dir="ltr">{health?.python || "—"}</span></div>
          <div className="flex justify-between gap-4"><span className="text-muted-foreground">{t("settings.session")}</span><span className="font-mono text-xs" dir="ltr">{health?.session?.state || "idle"}</span></div>
          <Separator className="bg-border"/>
          <div className="space-y-2">
            <div className="text-muted-foreground">{t("settings.provider")}</div>
            {(health?.providers||[]).map((p:any)=>(<div key={p.id} className="flex items-center justify-between rounded-lg border border-border p-3"><div><div className="font-medium">{p.name}</div><div className="text-xs text-muted-foreground">{p.note}</div></div><Badge variant="outline" className={p.available?"border-emerald-500/30 text-success":"border-border text-muted-foreground"}>{p.available?t("overview.engineOnline"):t("overview.engineOffline")}</Badge></div>))}
          </div>
        </CardContent></Card>

        <Card className="bg-card border-border"><CardHeader><CardTitle>{t("settings.models")}</CardTitle><CardDescription>{t("settings.runtimeDesc")}</CardDescription></CardHeader><CardContent className="space-y-2">
          {(models||[]).length===0 ? <div className="text-sm text-muted-foreground">—</div> : (models||[]).map((m:any)=>(<div key={m.id} className="flex items-center justify-between rounded-lg border border-border p-3"><div><div className="font-medium">{m.name || m.id}</div><div className="text-xs text-muted-foreground">{m.kind}{m.size?` · ${m.size}`:""}</div></div><Badge variant="outline" className={m.installed?"border-emerald-500/30 text-success":"border-border text-muted-foreground"}>{m.installed?"OK":(m.status||"—")}</Badge></div>))}
        </CardContent></Card>

        <Card className="bg-card border-border"><CardHeader><CardTitle>{t("settings.audio")}</CardTitle><CardDescription>{t("settings.audioDesc")}</CardDescription></CardHeader><CardContent className="space-y-3 text-sm">
          <div><div className="text-muted-foreground mb-2">{t("new.mic")}</div><div className="space-y-2">{(audio?.microphones||[]).map((d:any)=>(<div key={d.id} className="rounded-lg border border-border p-3"><div className="font-medium">{d.name}</div><div className="text-xs text-muted-foreground font-mono break-all">{d.id}</div></div>))}</div></div>
          <div><div className="text-muted-foreground mb-2">{t("new.system")}</div><div className="space-y-2">{(audio?.systemAudio||[]).map((d:any)=>(<div key={d.id} className="rounded-lg border border-border p-3"><div className="font-medium">{d.name}</div><div className="text-xs text-muted-foreground font-mono break-all">{d.id}</div></div>))}</div></div>
        </CardContent></Card>
      </div>
    </div>
  );
}

function AppShell() {
  const nav = useNavigate();
  const location = useLocation();
  const { t, rtl } = useT();
  const { data: meetings = [] } = useMeetings(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const { theme, setTheme } = useAppStore();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setCmdOpen(v=>!v); } };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, []);
  const crumbs = location.pathname.split("/").filter(Boolean);
  return (
    <SidebarProvider defaultOpen>
      <Sidebar side={rtl ? "right" : "left"} collapsible="icon" className="border-r border-sidebar-border bg-sidebar">
        <SidebarHeader className="gap-3 p-4">
          <div className="flex items-center gap-3 px-1">
            <img src={logo} alt="Tarjuman" className="size-9 rounded-xl" />
            <div className="group-data-[collapsible=icon]:hidden">
              <div className="font-semibold tracking-tight">Tarjuman</div>
              <div className="text-xs text-muted-foreground">{t("overview.title")}</div>
            </div>
          </div>
          <div className="group-data-[collapsible=icon]:hidden [&_button]:w-full [&_button]:justify-start"><NewMeetingDialog onCreated={(m)=>nav(`/meetings/${m.id}`)}/></div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{t("nav.meetings")}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.to}>
                    <SidebarMenuButton asChild isActive={location.pathname === item.to || (item.to !== "/" && location.pathname.startsWith(item.to))}>
                      <Link to={item.to}><item.icon className="size-4" /><span>{t(item.key)}</span></Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="p-3 gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild><Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground"><Settings className="size-4"/><span className="group-data-[collapsible=icon]:hidden">{t("nav.settings")}</span></Button></DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="bg-popover border-border">
              <DropdownMenuItem onClick={()=>setTheme("light")}><Sun className="mr-2 size-4"/>{t("app.light")}</DropdownMenuItem>
              <DropdownMenuItem onClick={()=>setTheme("dark")}><Moon className="mr-2 size-4"/>{t("app.dark")}</DropdownMenuItem>
              <DropdownMenuItem onClick={()=>setTheme("system")}><Monitor className="mr-2 size-4"/>{t("app.system")}</DropdownMenuItem>
              <DropdownMenuItem onClick={()=>nav('/settings')}><Settings className="mr-2 size-4"/>{t("nav.settings")}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="bg-background min-w-0">
        <header className="sticky top-0 z-10 flex h-14 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="h-4 bg-border" />
          <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink asChild><Link to="/">Tarjuman</Link></BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage className="capitalize">{crumbs[crumbs.length-1] || t("nav.overview")}</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>
          <div className="ms-auto flex items-center gap-2">
            <Button variant="outline" className="h-9 border-border bg-card text-muted-foreground" onClick={()=>setCmdOpen(true)}><Search className="size-4 me-2"/>{t("common.search")} <span className="ms-3 text-xs">⌘K</span></Button>
            <Button variant="outline" size="icon" className="border-input bg-card" onClick={()=>nav('/settings')}><Settings className="size-4"/></Button>
          </div>
        </header>
        {isBrowserPreview() ? <div className="mx-4 mt-4 rounded-lg border border-warning/30 bg-warning/10 px-3 py-2 text-xs text-warning">{t("overview.modePreviewNote")}</div> : null}
        <main className="flex-1 p-4 md:p-6">
          <Routes>
            <Route path="/" element={<Overview/>} />
            <Route path="/live" element={<LiveMeeting/>} />
            <Route path="/meetings" element={<MeetingsPage/>} />
            <Route path="/meetings/:id" element={<MeetingDetail/>} />
            <Route path="/favorites" element={<MeetingsPage filter="favorites" />} />
            <Route path="/trash" element={<MeetingsPage filter="trash" />} />
            <Route path="/folders" element={<div className="space-y-4"><h1 className="text-3xl font-semibold">{t("nav.folders")}</h1><p className="text-sm text-muted-foreground">{t("meetings.subtitle")}</p></div>} />
            <Route path="/settings" element={<SettingsPage/>} />
          </Routes>
        </main>
      </SidebarInset>
      <CommandDialog open={cmdOpen} onOpenChange={setCmdOpen}>
        <CommandInput placeholder={t("app.searchPlaceholder")} />
        <CommandList>
          <CommandEmpty>{t("app.noResults")}</CommandEmpty>
          <CommandGroup heading={t("nav.meetings")}>
            {meetings.filter((m:any)=>!m.deleted).slice(0,8).map((m:any)=>(<CommandItem key={m.id} onSelect={()=>{ setCmdOpen(false); nav(`/meetings/${m.id}`); }}>{m.title}</CommandItem>))}
          </CommandGroup>
          <CommandGroup heading={t("nav.settings")}>
            <CommandItem onSelect={()=>{ setCmdOpen(false); nav('/'); }}>{t("nav.overview")}</CommandItem>
            <CommandItem onSelect={()=>{ setCmdOpen(false); nav('/live'); }}>{t("nav.live")}</CommandItem>
            <CommandItem onSelect={()=>{ setCmdOpen(false); nav('/settings'); }}>{t("nav.settings")}</CommandItem>
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </SidebarProvider>
  );
}

export function App() {
  const locale = useAppStore((s) => s.locale);
  const theme = useAppStore((s) => s.theme);
  const value = useDesktopI18n(locale);
  const resolvedTheme = theme === "system" ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : theme;
  useEffect(() => {
    document.documentElement.lang = value.locale;
    document.documentElement.dir = value.dir;
  }, [value.locale, value.dir]);
  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && media.matches);
      root.classList.toggle("dark", dark);
      root.style.colorScheme = dark ? "dark" : "light";
    };
    apply();
    media.addEventListener?.("change", apply);
    return () => media.removeEventListener?.("change", apply);
  }, [theme]);
  return (
    <LocaleContext.Provider value={value}>
      <TooltipProvider><AppShell /><Toaster richColors theme={resolvedTheme} /></TooltipProvider>
    </LocaleContext.Provider>
  );
}
