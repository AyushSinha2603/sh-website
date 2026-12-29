// Films flights of Red Orbit without the HUD, 1920x1080 at 60 frames. Use it in a COPY of the project, never in the real one.
//   Unity.exe -batchmode -projectPath "D:/copy" -executeMethod RedOrbit.EditorTools.Recorder.Film -out "D:/clips" -takes "1-9:rook:1:16:scatter,3-10:boulder:1:26:needler"
// A take is level:pilot:luck:seconds:gun:closeness. Gun and closeness (5.2) can be left out. Needs ffmpeg.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using Unity.Collections;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using Debug = UnityEngine.Debug;
using Object = UnityEngine.Object;

namespace RedOrbit.EditorTools
{
    /// <summary>Films real flights for the website, without any interface. Exists only in the capture copy.</summary>
    public static class Recorder
    {
        const int Rate = 60;
        static int W = 1920, H = 1080;
        static readonly Queue<string[]> takes = new();
        static string folder;
        static RunController run;
        static Camera cam;
        static RenderTexture target;
        static Texture2D page;
        static Process film;
        static StreamWriter notes;
        static string[] take;
        static int lastFrame, frames, wait, missed;
        static float limit;
        static bool over;
        static double overAt;

        sealed class Hands : IPilot
        {
            public RunController run;
            public PracticePilot pilot;
            public PilotCommand Read() => pilot.Next(run.State);
        }

        static string Arg(string name)
        {
            string[] all = Environment.GetCommandLineArgs();
            int i = Array.IndexOf(all, name);
            return i < 0 ? null : all[i + 1];
        }

        // -takes "1-9:rook:7:30,2-8:juno:3:30"  level:pilot:luck:seconds
        public static void Film()
        {
            folder = Arg("-out");
            Directory.CreateDirectory(folder);
            foreach (string t in Arg("-takes").Split(',')) takes.Enqueue(t.Split(':'));
            EditorSceneManager.OpenScene("Assets/_Game/Scenes/Flight.unity");
            AudioListener.volume = 0f;
            EditorApplication.update += Step;
            wait = 0;
            EditorApplication.EnterPlaymode();
        }

        static void Step()
        {
            try { Tick(); }
            catch (Exception e)
            {
                Debug.LogError("RECORDER " + e);
                Finish();
                EditorApplication.Exit(3);
            }
        }

        static void Tick()
        {
            if (!EditorApplication.isPlaying) return;
            EditorApplication.QueuePlayerLoopUpdate();
            if (Time.frameCount == lastFrame) return;
            if (film != null && Time.frameCount != lastFrame + 1) missed++;
            lastFrame = Time.frameCount;
            AudioListener.volume = 0f;
            if (run == null)
            {
                if (++wait < 20) return;
                run = Object.FindAnyObjectByType<RunController>();
                cam = Object.FindAnyObjectByType<FlightCamera>().View;
                target = new RenderTexture(W, H, 24, RenderTextureFormat.ARGB32) { antiAliasing = 4 };
                page = new Texture2D(W, H, TextureFormat.RGBA32, false);
                cam.targetTexture = target;
                Session.Open(run.Data, Path.Combine(folder, "save"));
                run.Happened += e => notes?.WriteLine($"{frames / (float)Rate:0.00} {e.type}");
                run.RunEnded += o => { over = true; overAt = frames; notes?.WriteLine($"{frames / (float)Rate:0.00} END delivered={o.delivered}"); };
                Time.captureFramerate = Rate;
                return;
            }
            if (take == null)
            {
                if (takes.Count == 0)
                {
                    Debug.Log($"RECORDER done, missed {missed}");
                    EditorApplication.Exit(0);
                    return;
                }
                Begin(takes.Dequeue());
                return;
            }
            if (++wait < 3) return;
            Shoot();
            if (frames >= limit * Rate || over && frames - overAt > 1.5 * Rate) Finish();
        }

        static void Begin(string[] t)
        {
            take = t;
            GameData data = run.Data;
            LevelDef level = data.Level(t[0]);
            PilotInfo pilot = data.PilotOf(t[1]);
            int luck = int.Parse(t[2]);
            limit = float.Parse(t[3]);
            Loadout gear = data.Crewed(data.LoadoutFor(level), pilot, 3);
            string gun = t.Length > 4 ? t[4] : "";
            close = t.Length > 5 ? float.Parse(t[5]) : 5.2f;
            if (gun != "") gear.gunA = new GunSlot { place = Array.FindIndex(data.guns, g => g.id == gun) + 1, level = 3 };
            Object.FindAnyObjectByType<FlightDesk>(FindObjectsInactive.Include)?.SetOpen(false);
            run.Begin(new RunSetup { level = level, gear = gear, pilot = pilot.Picture(""), cargo = Cargo.Fill(data.minerals, Mathf.Min(level.world, 4), gear.bagKg * 0.9f), test = true });
            var skill = new PilotSkill { name = "film", reaction = 0.1f, think = 0.12f, look = 2.1f, error = 0.25f, slip = 0f, room = 1.2f, shoots = 1f };
            run.Pilot = new Hands { run = run, pilot = PracticePilot.Hire(run.Rules, skill, luck) };
            UnityEngine.Random.InitState(luck);
            string name = $"{t[0]}-{t[1]}-{t[2]}";
            notes = new StreamWriter(Path.Combine(folder, name + ".txt")) { AutoFlush = true };
            film = Process.Start(new ProcessStartInfo("ffmpeg", $"-y -v error -f rawvideo -pix_fmt rgba -s {W}x{H} -r {Rate} -i - -vf vflip -c:v libx264 -preset ultrafast -crf 15 -pix_fmt yuv420p \"{Path.Combine(folder, name + ".mp4")}\"") { UseShellExecute = false, RedirectStandardInput = true, CreateNoWindow = true });
            (frames, wait, over) = (0, 0, false);
        }

        static readonly HashSet<string> Guides = new() { "Aim", "Path Line", "Health", "Health Back", "icon_fuel", "ui_ring" };

        static Vector2 eye;
        static float close, shownClose;

        /// <summary>A film camera: near the pilot, a little ahead of the flight. A boss is always in the picture.</summary>
        static void Frame()
        {
            ref readonly RunState s = ref run.State;
            Vector2 pilot = run.ShownPosition, aim = pilot + Vector2.ClampMagnitude(s.velocity * 0.32f, 2.6f) + Vector2.right * 0.8f;
            float size = close;
            if (run.Rules.BossAlive(s))
            {
                Vector2 boss = run.Rules.BossPlace(s);
                float gap = Vector2.Distance(boss, pilot);
                if (gap < 26f)
                {
                    aim = Vector2.Lerp(pilot, boss, 0.5f);
                    size = Mathf.Clamp(Mathf.Max(Mathf.Abs(boss.x - pilot.x) / 2f / 1.7778f + 2.9f, Mathf.Abs(boss.y - pilot.y) / 2f + 3.4f), close, 11f);
                }
            }
            if (frames == 0) (eye, shownClose) = (aim, size);
            eye = Vector2.Lerp(eye, aim, 1f - Mathf.Exp(-3.4f / Rate));
            shownClose = Mathf.Lerp(shownClose, size, 1f - Mathf.Exp(-2f / Rate));
        }

        /// <summary>No words and no aiming help: only the world.</summary>
        static void Hide()
        {
            foreach (TMPro.TextMeshPro word in Object.FindObjectsByType<TMPro.TextMeshPro>(FindObjectsInactive.Exclude)) word.GetComponent<Renderer>().enabled = false;
            foreach (Renderer r in Object.FindObjectsByType<Renderer>(FindObjectsInactive.Exclude))
                if (Guides.Contains(r.name) || r.transform.parent != null && Guides.Contains(r.transform.parent.name)) r.enabled = false;
        }

        static void Shoot()
        {
            Hide();
            if (frames == 60) File.WriteAllLines(Path.Combine(folder, "scene.txt"), Object.FindObjectsByType<Renderer>(FindObjectsInactive.Exclude).Select(r => Way(r.transform)).Distinct().OrderBy(x => x));
            Frame();
            cam.targetTexture = target;
            Transform lens = cam.transform, sky = lens.Find("Backdrop");
            (Vector3 oldPlace, float oldSize, Vector3 oldScale) = (lens.position, cam.orthographicSize, sky.localScale);
            lens.position = new Vector3(eye.x, eye.y, oldPlace.z);
            cam.orthographicSize = shownClose;
            sky.localScale = oldScale * (shownClose / oldSize);
            cam.Render();
            (lens.position, cam.orthographicSize, sky.localScale) = (oldPlace, oldSize, oldScale);
            RenderTexture.active = target;
            page.ReadPixels(new Rect(0, 0, W, H), 0, 0, false);
            RenderTexture.active = null;
            NativeArray<byte> raw = page.GetRawTextureData<byte>();
            film.StandardInput.BaseStream.Write(raw.AsReadOnlySpan());
            frames++;
        }

        static string Way(Transform t) => t.parent == null ? t.name : Way(t.parent) + "/" + t.name;

        static void Finish()
        {
            if (film != null)
            {
                film.StandardInput.Close();
                film.WaitForExit();
                film = null;
            }
            notes?.Dispose();
            notes = null;
            Debug.Log($"RECORDER take {string.Join(":", take ?? new string[0])} {frames} frames");
            take = null;
            wait = 0;
        }
    }
}
