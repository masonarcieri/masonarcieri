import { theme, card, esc, icon, now, clock, ago, textWidth } from "../lib/look.mjs"
import { github } from "../lib/github.mjs"
import { bump } from "../lib/store.mjs"

export const config = { path: "/hero.svg" }

function mood(h) {
  if (h < 6) return ["probably asleep", false]
  if (h < 12) return ["it's morning for me", true]
  if (h < 17) return ["it's the afternoon for me", true]
  if (h < 22) return ["it's evening for me", true]
  return ["up late", true]
}

function pill(x, y, t, lead, text) {
  const w = Math.round(textWidth(text, 13) + 46)
  const out = `<rect x="${x}" y="${y}" width="${w}" height="32" rx="16" fill="${t.card}" stroke="${t.line}"/>
${lead(x + 17, y + 16)}
<text x="${x + 32}" y="${y + 20.5}" font-size="13" fill="${t.text2}">${esc(text)}</text>`
  return { w, out }
}

function face(t, time) {
  const sec = time.s * 6
  const min = time.m * 6 + time.s * 0.1
  const hour = (time.h % 12) * 30 + time.m * 0.5 + time.s / 120
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const big = i % 3 === 0
    return `<line y1="${big ? -49 : -53}" y2="-58" stroke="${t.tick}" stroke-width="${big ? 2.5 : 1.5}" stroke-linecap="round" transform="rotate(${i * 30})"/>`
  }).join("")
  const spin = (name, from, secs, timing) => `.${name} { animation: ${name} ${secs}s ${timing} infinite }
@keyframes ${name} { from { transform: rotate(${from}deg) } to { transform: rotate(${from + 360}deg) } }`
  const style = [spin("h", hour, 43200, "linear"), spin("m", min, 3600, "linear"), spin("s", sec, 60, "steps(60)")].join("\n")
  const body = `<g transform="translate(756 110)">
<circle r="66" fill="${t.card}" stroke="${t.line}"/>
${ticks}
<g class="h" transform="rotate(${hour})"><line y1="8" y2="-30" stroke="${t.text}" stroke-width="5" stroke-linecap="round"/></g>
<g class="m" transform="rotate(${min})"><line y1="10" y2="-46" stroke="${t.text}" stroke-width="3.5" stroke-linecap="round"/></g>
<g class="s" transform="rotate(${sec})"><line y1="14" y2="-52" stroke="${t.accent}" stroke-width="1.6" stroke-linecap="round"/></g>
<circle r="4" fill="${t.accent}"/>
</g>`
  return { style, body }
}

export default async (req) => {
  const t = theme(req)
  const [gh] = await Promise.all([github(), bump("views")])
  const time = now()
  const [feel, awake] = mood(time.h)
  const dial = face(t, time)

  const status = pill(36, 150, t, (x, y) => `<circle cx="${x}" cy="${y}" r="4" fill="${awake ? t.good : t.text3}"/>`, feel)
  let pills = status.out
  if (gh?.latest) {
    const text = `working on ${gh.latest.name} · pushed ${ago(gh.latest.at)}`
    pills += pill(36 + status.w + 8, 150, t, (x, y) => icon("code", x - 8, y - 8, t.text2, 16), text).out
  }

  return card(
    840,
    220,
    t,
    `<text x="36" y="76" font-size="34" font-weight="600" fill="${t.text}">mason arcieri</text>
<text x="36" y="108" font-size="17" fill="${t.text2}">visual architect</text>
${pills}
<text x="664" y="104" text-anchor="end" font-size="30" font-weight="600" fill="${t.text}">${clock(time.h, time.m)}</text>
<text x="664" y="128" text-anchor="end" font-size="13" fill="${t.text3}">${esc(time.day)} · ${esc(time.tz)}</text>
${dial.body}`,
    dial.style,
  )
}
