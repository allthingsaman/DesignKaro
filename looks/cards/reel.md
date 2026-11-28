# Reel

## Feel

A channel's own home: a warm near-black ground, warm white type, a tall condensed headline face, and
no colour of its own. The creator's thumbnails, clips and stream stills bring every colour on the
page; the type and the dark only hold them. One warm paper band carries the schedule, and a small red
dot says when the stream is live. It is not a gaming template with neon edges and not a black page
with one loud accent.

## Best for

Streamers, YouTubers, gaming and esports channels, video editors, filmmakers, video podcasts, any
creator whose work is a body of videos with titles, dates and a schedule.

**Use it when the real material says so:** the creator has a real back catalogue (thumbnails with
titles and dates), a latest video worth playing in place, and often a real stream schedule. Without
real videos to show it is an empty dark page. A games studio selling one game wants Arcade; a podcast
that lives in audio and words wants Monograph.

## Type

- **Headings:** Big Shoulders Display 800 (700 for smaller heads), tracking 0, line height 0.95,
  sentence case. Capitals only where the channel's own logo or thumbnails use them. One display line
  per page at `--step-6`; section heads at `--step-4` or `--step-3`.
- **Text:** Barlow 400 at 17px, line height 1.55, in `--text-2`; 600 for strong words and controls.
  Big Shoulders never sets running text, labels or buttons.
- **Labels, dates, captions:** Barlow 400 one step smaller (`--step--1`), sentence case, `--text-3`.
- **Figures:** Barlow with `tabular-nums` for dates, times and video lengths. A channel number (views,
  subscribers) sits inside a sentence with the date it was taken. No mono.

## Colour

- `--bg` warm near-black (lightness 15) is most of the page; `--bg-2` for the player's surround and
  alternate sections; `--bg-3` for hover and pressed states.
- `--text` warm white for heads, `--text-2` for reading, `--text-3` for dates and meta.
- `--accent` is the same warm white as `--text`: there is no signal colour. The main button is a
  warm white block, `.btn { background: var(--accent); color: var(--on-accent); }`; the second
  button is a 1px `--line-2` outline. Links are warm white, underlined.
- `--band` warm paper with `--on-band` text: the schedule lives on it. One a page.
- `--live` (extra) red: only the live dot, only while the stream is really live; the word "Live"
  beside it stays warm white. Never a button, a rule, a word or a heading.
- The colour is in the thumbnails. Keep everything else neutral so they read at full strength.

## Surfaces

- Radius 4px on controls (`--radius-1`), 8px on thumbnails (`--radius-2`), 12px on the player
  (`--radius-3`). No shadows; depth is the step from `--bg` to `--bg-2`.
- Rules: 1px `--line` between schedule rows and list items; `--line-2` on outlined controls.
- Bands: the paper band and one `--bg-2` band at most.
- Pictures: the creator's real thumbnails, clips and stills, big, in a grid of two to four columns,
  each with its title and date beneath. The latest video plays in place from a poster frame, sound
  off until pressed. A video's length sits in a thumbnail's corner on a small `--bg` chip.
- No texture: no scanlines, no grain, no noise.

## Sections without photographs

- **The schedule on the paper band:** days as rows, times in the creator's time zone, the game or
  topic per row; today's row in Barlow 600 under a firm rule, the live dot on it when live.
- **One line from a video, set big:** a real quote in Big Shoulders at `--step-5`, the video's title
  and the moment it was said beneath, linked to that moment.
- **The setup as a ruled list:** camera, microphone, software, the games played; names only,
  plain rows, no product icons.
- **Work with me:** sponsorship and editing enquiries as short rows (what, how, the email), with
  real channel numbers and their dates in sentences.

## Variants

None. The look is dark by nature. For a creator who wants a light page, pick by the material:
Carnival for a live show or merch, Sticker for a maker shop.

## Motion

Quiet. One reveal: the thumbnail grid fades in once as a group, never in the first screen. Hover on a
thumbnail underlines its title; the player opens in place with a short opacity change. The live dot
is still: it never pulses. Nothing autoplays with sound.

## Not the default

Near-black with one acid green or vermilion is the 2026 creator default, and heavy condensed heads
everywhere add to it. Reel answers with no accent at all: warm white controls, a paper band, red only
for "live", and the real thumbnails as the colour. Keep Big Shoulders to the heads.

## Never

- Neon green, cyan or purple, or any glow around a thumbnail or a button.
- Glitch effects, RGB-split text or scanlines.
- Invented subscriber counts, view counts or "as seen on" logos; a number without its date.
- One coloured accent on the buttons; red anywhere but the live dot.
- A pulsing live dot, an autoplaying video with sound, or a marquee of clips.
