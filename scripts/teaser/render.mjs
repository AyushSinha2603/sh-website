// Cuts the teaser film from filmed flights and the game's music.
//   npm run teaser -- "D:/path/to/the Unity project" "D:/path/to/the clips"
// The clips come from Recorder.cs, next to this file. cuts.json says which moments are used.
// Needs Chrome and ffmpeg. Set CHROME to the program if it is somewhere else.
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(fileURLToPath(import.meta.url), "../../.."), [unity, clips] = process.argv.slice(2);
const music = unity && join(unity, "Assets/_Game/Audio/Music/orbitChase.wav"), dest = join(root, "public/theme/red-orbit");
if (!music || !existsSync(music) || !clips || !existsSync(clips)) { console.error('Give the Unity project and the clips: npm run teaser -- "D:/project" "D:/clips"'); process.exit(1); }
const chromePath = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".webp": "image/webp", ".jpg": "image/jpeg", ".ttf": "font/ttf" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const bar = (60 / 122) * 4, cuts = JSON.parse(readFileSync(join(root, "scripts/teaser/cuts.json"))), seconds = bar * cuts.reduce((n, c) => n + c.bars, 0);
const work = mkdtempSync(join(tmpdir(), "teaser-"));
// Takes the pictures out, half a second early for the wipe, and gives them the brightness and colour of the game on a phone.
const cutOut = (c, i) => new Promise((done, fail) => {
  const dir = join(work, "cuts", String(i)), early = Math.min(0.5, c.from);
  mkdirSync(dir, { recursive: true });
  spawn("ffmpeg", ["-y", "-v", "error", "-ss", String(c.from - early), "-i", join(clips, c.clip + ".mp4"), "-t", String(c.bars * bar + early), "-vf",
    `fps=30,tpad=start_duration=${0.5 - early}:start_mode=clone,scale=1600:-2:flags=lanczos,colorlevels=rimax=.86:gimax=.86:bimax=.86,eq=saturation=1.14:contrast=1.04${c.title ? ",gblur=9" : ""}`, "-q:v", "2", join(dir, "%04d.jpg")], { stdio: ["ignore", "inherit", "inherit"] })
    .on("close", (code) => { c.frames = readdirSync(dir).length; if (code || !c.frames) fail(new Error("No pictures from " + c.clip)); else done(); });
});
for (let i = 0; i < cuts.length; i += 3) await Promise.all(cuts.slice(i, i + 3).map((c, k) => cutOut(c, i + k)));

const film = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-i", music, "-t", String(seconds),
  "-af", `afade=t=out:st=${seconds - 0.6}:d=0.6`, "-c:v", "libx264", "-preset", "medium", "-crf", "25", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", join(dest, "teaser.mp4")], { stdio: ["pipe", "inherit", "inherit"] });
const server = createServer(async (req, res) => {
  if (req.method === "POST") {
    const parts = []; for await (const p of req) parts.push(p);
    if (!film.stdin.write(Buffer.concat(parts))) await new Promise((r) => film.stdin.once("drain", r));
    return res.end();
  }
  const url = decodeURIComponent(req.url.split("?")[0]);
  if (url === "/cuts.json") { res.setHeader("content-type", types[".json"]); return res.end(JSON.stringify(cuts)); }
  const file = [join(work, url), join(root, url), join(root, "public", url)].find((f) => (f.startsWith(root) || f.startsWith(work)) && existsSync(f));
  if (!file) { res.statusCode = 404; return res.end(); }
  res.setHeader("content-type", types[extname(file)] || "application/octet-stream");
  res.end(readFileSync(file));
}).listen(0, "127.0.0.1");
await new Promise((r) => server.once("listening", r));

const profile = join(work, "chrome"), port = 9200 + Math.floor(Math.random() * 90);
const chrome = spawn(chromePath, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--mute-audio", "--no-first-run", `http://127.0.0.1:${server.address().port}/scripts/teaser/teaser.html`], { stdio: "ignore" });
let page; for (let i = 0; i < 60 && !page; i++) { await sleep(200); try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); } catch {} }
const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const open = new Map();
ws.onmessage = (e) => { const m = JSON.parse(e.data); open.get(m.id)?.(m); open.delete(m.id); };
const js = (expression) => new Promise((r) => { open.set(++id, r); ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } })); }).then((m) => { if (m.result.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description); return m.result.result.value; });
let code = 0;
try {
  for (let i = 0; !(await js("window.ready === true")); i++) { if (i > 80) throw new Error("The page did not get ready"); await sleep(200); }
  const total = await js("window.total");
  await js(`(async () => { for (let n = 0; n < ${total}; n++) await window.shoot(n); })()`);
  film.stdin.end();
  code = await new Promise((r) => film.on("close", r));
  console.log(`${total} frames, ${seconds.toFixed(1)} s`);
} catch (e) { console.error(e.message); film.kill(); code = 1; }
ws.close(); chrome.kill(); server.close(); await sleep(500);
try { rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
if (!code) await new Promise((r) => spawn("ffmpeg", ["-y", "-v", "error", "-ss", String(bar * 6.8), "-i", join(dest, "teaser.mp4"), "-frames:v", "1", "-quality", "86", join(dest, "teaser.webp")], { stdio: "inherit" }).on("close", r));
process.exit(code);
