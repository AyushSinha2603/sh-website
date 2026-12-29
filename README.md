# SleepyHead Studios website

Next.js 15, plain CSS, and a small canvas engine that moves the characters. No animation library.

```
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Where things are

| Folder | What it holds |
| --- | --- |
| `content/` | The studio's words: games, news, team, awards, links. Edit these for everyday changes. |
| `theme/` | The game the site is dressed in. `theme/index.js` says which one. |
| `public/theme/<game>/` | That game's pictures and teaser. |
| `components/`, `app/` | The site. Colours, worlds and characters come from the theme. |
| `lib/stage/` | The engine: `puppet.js` (one character on joints), `flight.js` (a pilot in a world). |

## Adding news

Put a new entry at the top of `content/news.js`. The home page shows the first three.

## Dressing the site in the next game

1. Copy `theme/red-orbit/` to `theme/<game>/`. Fill in its name, colours, worlds, characters and pictures.
2. Point `theme/index.js` at it.
3. Rename `app/games/red-orbit/` and set `game.href` in the theme to match.
4. Move the old game into `content/games.js`.

Characters need parts and joints (`rigs.json`). `npm run art -- "<Unity project>"` makes them, and all
pictures, from the Red Orbit project. Both this and the teaser only read the Unity project.

The teaser is cut from real gameplay: `npm run teaser -- "<Unity project>" "<clips>"` (needs Chrome and ffmpeg).
`npm run shots -- "<clips>"` makes the pictures that come alive on the game's page from the same clips.
`scripts/teaser/cuts.json` says which moments are used. `scripts/teaser/Recorder.cs` films the clips without the HUD:
put it in `Assets/_Game/Editor` of a copy of the project and start it as its first lines say.

## Contact form

It needs three variables in `.env.local`: `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`,
`NEXT_PUBLIC_EMAILJS_PUBLIC_KEY`. The live site has them in its hosting settings. Without them the form points people to Discord.

## Fonts

Slackey (Apache 2.0), Lilita One and Baloo 2 (both SIL Open Font License).
