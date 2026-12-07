import { spawn } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";

const port = process.env.PORT || "18082";
const pnpm = process.env.PNPM_BIN || "pnpm";
const cwd = new URL("..", import.meta.url);

const proc = spawn(pnpm, ["exec", "expo", "start", "--clear", "--port", port], {
  cwd,
  env: { ...process.env, CI: "1", EXPO_NO_TELEMETRY: "1" },
  stdio: ["ignore", "pipe", "pipe"],
});

let out = "";
proc.stdout.on("data", (d) => { out += d.toString(); });
proc.stderr.on("data", (d) => { out += d.toString(); });

const deadline = Date.now() + 180000;
while (Date.now() < deadline) {
  if (out.includes(`http://localhost:${port}`) || out.includes("Waiting on")) break;
  if (proc.exitCode !== null) {
    console.error(out.slice(-3000));
    throw new Error(`expo exited ${proc.exitCode}`);
  }
  await delay(1000);
}

async function get(path, headers = {}) {
  const res = await fetch(`http://localhost:${port}${path}`, { headers });
  const text = await res.text();
  return { status: res.status, type: res.headers.get("content-type") || "", text };
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

try {
  for (const platform of ["ios", "android"]) {
    const m = await get("/", {
      "expo-platform": platform,
      accept: "application/expo+json,application/json",
      "expo-client-environment": "expo-go",
    });
    console.log(`MANIFEST ${platform} status=${m.status} type=${m.type}`);
    assert(m.status === 200, `${platform} manifest status ${m.status}: ${m.text.slice(0, 400)}`);
    assert(!m.text.includes("ERR_INVALID_ARG_TYPE"), `${platform} manifest contains ERR_INVALID_ARG_TYPE`);
    assert(!m.text.includes('The "path" argument must be of type string'), `${platform} manifest contains path type error`);
    assert(m.text.includes('"launchAsset"'), `${platform} manifest missing launchAsset`);

    const match = m.text.match(/"url":"([^"]+entry\.bundle[^"]+)"/);
    assert(match, `${platform} manifest missing bundle URL`);
    const bundlePath = match[1]
      .replace(/\\u0026/g, "&")
      .replace(`http://127.0.0.1:${port}`, "")
      .replace(`http://localhost:${port}`, "");
    const b = await get(bundlePath);
    console.log(`BUNDLE ${platform} status=${b.status} bytes=${Buffer.byteLength(b.text)}`);
    assert(b.status === 200, `${platform} bundle status ${b.status}`);
    assert(Buffer.byteLength(b.text) > 100000, `${platform} bundle unexpectedly small`);
  }
  console.log("manifest-check: ok");
} finally {
  proc.kill("SIGTERM");
  await delay(1000);
  if (proc.exitCode === null) proc.kill("SIGKILL");
}
