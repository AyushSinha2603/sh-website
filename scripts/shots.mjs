// Makes the pictures of the game's page that come alive: a short silent loop and its first frame, for each world.
//   npm run shots -- "D:/path/to/the clips"
// The clips come from teaser/Recorder.cs. Needs ffmpeg.
import { spawn } from "node:child_process";
import { existsSync, readdirSync, rmSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const clips = process.argv[2], out = resolve(fileURLToPath(import.meta.url), "../../public/theme/red-orbit/shots");
if (!clips || !existsSync(clips)) { console.error('Give the clips: npm run shots -- "D:/clips"'); process.exit(1); }

const SHOTS = [
  { name: "dead-planet", clip: "3-7-pip-4", from: 9.0 },
  { name: "deep-wells", clip: "4-21-mira-4", from: 0.6 },
  { name: "supernova", clip: "5-2-nova-2", from: 3.2 },
  { name: "open-orbit", clip: "1-9-rook-1", from: 0.6 },
];
const SECONDS = 5.5, BLEND = 0.4;
// A bit closer than the game's camera, because the pictures are small. Same brightness and colour as the teaser.
// Resized before the colours: some builds of ffmpeg crash on a picture that was only cropped.
const LOOK = "fps=30,crop=1536:864,scale=1280:720:flags=lanczos,colorlevels=rimax=.86:gimax=.86:bimax=.86,eq=saturation=1.14:contrast=1.04,setsar=1";

const run = (args) => new Promise((done, fail) => spawn("ffmpeg", ["-y", "-v", "error", ...args], { stdio: ["ignore", "inherit", "inherit"] }).on("close", (code) => (code === 0 ? done() : fail(new Error("ffmpeg stopped")))));

await Promise.all(SHOTS.map(async ({ name, clip, from }) => {
  const film = join(out, `${name}.mp4`), first = join(out, `${name}.png`);
  // The end melts into the start, so the loop has no jump.
  await run(["-ss", String(from), "-t", String(SECONDS + BLEND), "-i", join(clips, `${clip}.mp4`), "-filter_complex",
    `[0:v]${LOOK},split[a][b];[a]trim=start=${BLEND},setpts=PTS-STARTPTS[a];[b]trim=end=${BLEND},setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=${BLEND}:offset=${SECONDS - BLEND},split[v][p];[v]scale=960:540:flags=lanczos[v]`,
    "-map", "[v]", "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-maxrate", "1000k", "-bufsize", "2000k", "-pix_fmt", "yuv420p", "-movflags", "+faststart", film,
    "-map", "[p]", "-frames:v", "1", "-update", "1", first]);
  await sharp(first).resize(1280, 720).webp({ quality: 82, effort: 5 }).toFile(join(out, `${name}.webp`));
  rmSync(first);
}));
for (const f of readdirSync(out)) console.log(f, Math.round(statSync(join(out, f)).size / 1024) + " KB");
