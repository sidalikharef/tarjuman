import { useEffect, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from "expo-audio";
import { Check, Mic, Pause, Play, Square, Upload, X } from "lucide-react-native";
import { Screen, Card, Title, Subtitle, Label, Field, Button, Choice } from "../../src/ui";
import { useTheme, spacing } from "../../src/theme";
import { useAuth } from "../../src/auth";
import { persistRecording, processUploadQueue, queueMeetingUpload } from "../../src/recordings";
import { saveMeeting, type LocalMeeting } from "../../src/db";
import { useI18n } from "../../src/i18n";

const languages = [
  { code: "en", name: "English" },
  { code: "fr", name: "Français" },
  { code: "ar", name: "العربية" },
  { code: "it", name: "Italiano" },
  { code: "zh", name: "中文" },
  { code: "ar-dz", name: "Darija (experimental)" },
];

type Phase = "setup" | "recording" | "consent" | "uploading" | "done";

function clock(ms: number): string {
  const total = Math.floor(ms / 1000);
  const m = Math.floor(total / 60).toString().padStart(2, "0");
  const s = (total % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

export default function RecordScreen() {
  const { t, locale, rtl } = useI18n();
  const theme = useTheme();
  const access = useAuth((s) => s.access);
  const recorder = useAudioRecorder({ ...RecordingPresets.HIGH_QUALITY, isMeteringEnabled: true });
  const status = useAudioRecorderState(recorder, 250);

  const [phase, setPhase] = useState<Phase>("setup");
  const [title, setTitle] = useState("");
  const [source, setSource] = useState("en");
  const [target, setTarget] = useState("ar");
  const [meeting, setMeeting] = useState<LocalMeeting | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState("");

  useEffect(() => {
    setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true }).catch(() => undefined);
  }, []);

  const meter = useMemo(() => {
    const m = status.metering;
    if (typeof m !== "number") return 0;
    return Math.max(0, Math.min(1, (m + 60) / 60));
  }, [status.metering]);

  async function start() {
    setError(null);
    const perm = await requestRecordingPermissionsAsync();
    if (!perm.granted) {
      setError(t("microphoneDenied"));
      return;
    }
    await recorder.prepareToRecordAsync();
    recorder.record();
    setPhase("recording");
  }

  async function stop() {
    await recorder.stop();
    const uri = recorder.uri;
    const id = `local-${Date.now()}`;
    const saved = uri ? await persistRecording(uri, id) : null;
    const m: LocalMeeting = {
      id,
      server_id: null,
      title: title.trim() || `${t("newMeeting")} ${new Date().toLocaleDateString()}`,
      state: "draft",
      source_language: source,
      target_language: target,
      created_at: new Date().toISOString(),
      duration_ms: status.durationMillis,
      local_uri: saved,
      consent: 0,
    };
    await saveMeeting(m);
    setMeeting(m);
    setPhase("consent");
  }

  async function upload() {
    if (!meeting?.local_uri) {
      setError(t("fileUnavailable"));
      return;
    }
    setPhase("uploading");
    setProgress(t("uploading"));
    await queueMeetingUpload({ ...meeting, consent: 1 }, meeting.local_uri);
    if (!access) {
      setError(t("signInToUpload"));
      setPhase("consent");
      return;
    }
    const results = await processUploadQueue(access, { ...meeting, consent: 1 }, (done, total) =>
      setProgress(`${t("processing")} ${Math.max(0, done - 1) + 1}/${total}`),
    );
    const failed = results.find((r) => !r.ok);
    if (failed) {
      setError(failed.error ?? t("uploadFailed"));
      setPhase("consent");
      return;
    }
    setPhase("done");
  }

  async function keepLocal() {
    if (!meeting) return;
    await saveMeeting({ ...meeting, state: "saved_local" });
    setPhase("done");
  }

  function reset() {
    setPhase("setup");
    setMeeting(null);
    setTitle("");
    setError(null);
    setProgress("");
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <View style={{ gap: spacing.xs }}>
          <Title>{t("newMeeting")}</Title>
          <Subtitle>{t("welcomeBody")}</Subtitle>
        </View>

        {error ? (
          <Card style={{ borderColor: theme.recording }}>
            <Text style={{ color: theme.recording, fontWeight: "600" }}>{error}</Text>
          </Card>
        ) : null}

        {phase === "setup" ? (
          <View style={{ gap: spacing.md }}>
            <View style={{ gap: spacing.xs }}>
              <Label>{t("title")}</Label>
              <Field value={title} onChangeText={setTitle} placeholder={t("newMeeting")} />
            </View>
            <View style={{ gap: spacing.xs }}>
              <Label>{t("sourceLanguage")}</Label>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
                {languages.map((l) => (
                  <Choice key={l.code} label={l.name} active={source === l.code} onPress={() => setSource(l.code)} />
                ))}
              </View>
            </View>
            <View style={{ gap: spacing.xs }}>
              <Label>{t("targetLanguage")}</Label>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
                {languages.map((l) => (
                  <Choice key={l.code} label={l.name} active={target === l.code} onPress={() => setTarget(l.code)} />
                ))}
              </View>
            </View>
            <Button label={t("startRecording")} onPress={start} icon={<Mic color="#FFFFFF" size={18} />} />
          </View>
        ) : null}

        {phase === "recording" ? (
          <Card style={{ gap: spacing.lg, alignItems: "center" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: theme.recording }} />
              <Text style={{ color: theme.recording, fontWeight: "700" }}>{status.isRecording ? "REC" : t("pause")}</Text>
            </View>
            <Text style={{ color: theme.text, fontSize: 44, fontWeight: "800", fontVariant: ["tabular-nums"] }}>
              {clock(status.durationMillis)}
            </Text>
            <View style={{ height: 8, alignSelf: "stretch", borderRadius: 4, backgroundColor: theme.elevated, overflow: "hidden" }}>
              <View style={{ width: `${meter * 100}%`, height: 8, backgroundColor: theme.primary }} />
            </View>
            <View style={{ flexDirection: "row", gap: spacing.sm }}>
              {status.isRecording ? (
                <Button label={t("pause")} variant="ghost" onPress={() => recorder.pause()} icon={<Pause color={theme.text} size={16} />} />
              ) : (
                <Button label={t("resume")} variant="ghost" onPress={() => recorder.record()} icon={<Play color={theme.text} size={16} />} />
              )}
              <Button label={t("stop")} variant="danger" onPress={stop} icon={<Square color="#FFFFFF" size={16} />} />
            </View>
          </Card>
        ) : null}

        {phase === "consent" ? (
          <Card style={{ gap: spacing.md }}>
            <Text style={{ color: theme.text, fontWeight: "800", fontSize: 17 }}>{t("consentTitle")}</Text>
            <Text style={{ color: theme.muted, lineHeight: 20 }}>{t("consentBody")}</Text>
            <Button label={t("consentAgree")} onPress={upload} icon={<Upload color="#FFFFFF" size={16} />} />
            <Button label={t("keepLocal")} variant="ghost" onPress={keepLocal} icon={<Check color={theme.text} size={16} />} />
            <Button label={t("discard")} variant="ghost" onPress={reset} icon={<X color={theme.text} size={16} />} />
          </Card>
        ) : null}

        {phase === "uploading" ? (
          <Card style={{ gap: spacing.sm, alignItems: "center" }}>
            <Text style={{ color: theme.text, fontWeight: "700" }}>{progress}</Text>
            <Text style={{ color: theme.muted }}>{t("consentBody")}</Text>
          </Card>
        ) : null}

        {phase === "done" ? (
          <Card style={{ gap: spacing.md, alignItems: "center" }}>
            <Check color={theme.success} size={36} />
            <Text style={{ color: theme.text, fontWeight: "700" }}>{t("savedLocally")}</Text>
            <Button label={t("newMeeting")} variant="ghost" onPress={reset} />
          </Card>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
