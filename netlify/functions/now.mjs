import { theme, image, esc, icon, now, clock, ago, codingFor } from "../lib/look.mjs"
import { github } from "../lib/github.mjs"
import { bump } from "../lib/store.mjs"

export const config = { path: "/now.svg" }

function mood(h) {
  if (h < 6) return ["probably asleep", false]
  if (h < 12) return ["it's morning for me", true]
  if (h < 17) return ["it's the afternoon for me", true]
  if (h < 22) return ["it's evening for me", true]
  return ["up late", true]
}

function dial(t, time) {
  const sec = time.s * 6
  const min = time.m * 6 + time.s * 0.1
  const hour = (time.h % 12) * 30 + time.m * 0.5 + time.s / 120
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const big = i % 3 === 0
    return `<line y1="${big ? -32 : -35}" y2="-39" stroke="${t.muted}" stroke-width="${big ? 2 : 1}" stroke-linecap="round" transform="rotate(${i * 30})"/>`
  }).join("")
  const spin = (name, from, secs, timing) => `.${name} { animation: ${name} ${secs}s ${timing} infinite }
@keyframes ${name} { from { transform: rotate(${from}deg) } to { transform: rotate(${from + 360}deg) } }`
  const style = [spin("h", hour, 43200, "linear"), spin("m", min, 3600, "linear"), spin("s", sec, 60, "steps(60)")].join("\n")
  const body = `<g transform="translate(48 52)">
<circle r="44" fill="${t.subtle}" stroke="${t.line}"/>
${ticks}
<g class="h" transform="rotate(${hour})"><line y1="5" y2="-20" stroke="${t.text}" stroke-width="3.5" stroke-linecap="round"/></g>
<g class="m" transform="rotate(${min})"><line y1="6" y2="-30" stroke="${t.text}" stroke-width="2.4" stroke-linecap="round"/></g>
<g class="s" transform="rotate(${sec})"><line y1="9" y2="-34" stroke="${t.accent}" stroke-width="1.2" stroke-linecap="round"/></g>
<circle r="2.8" fill="${t.accent}"/>
</g>`
  return { style, body }
}

export default async (req) => {
  const t = theme(req)
  const [gh] = await Promise.all([github(), bump("views")])
  const time = now()
  const [feel, awake] = mood(time.h)
  const face = dial(t, time)

  const lines = [
    [`<circle cx="8" cy="-4.5" r="4" fill="${awake ? t.good : t.muted}"/>`, `<tspan fill="${t.text}">${feel}</tspan>`],
  ]
  if (gh?.latest) {
    lines.push([
      icon("code", 0, -12.5, t.muted),
      `working on <tspan fill="${t.text}" font-weight="600">${esc(gh.latest.name)}</tspan> · pushed ${ago(gh.latest.at)}`,
    ])
  }
  lines.push([icon("history", 0, -12.5, t.muted), `coding for <tspan fill="${t.text}" font-weight="600">${codingFor()}</tspan>`])

  const top = lines.length === 3 ? 28 : 41
  const column = lines
    .map(([lead, text], i) => `<g transform="translate(300 ${top + i * 26})">${lead}<text x="24" font-size="14" fill="${t.muted}">${text}</text></g>`)
    .join("\n")

  return image(
    720,
    104,
    t,
    `${face.body}
<text x="112" y="50" font-size="26" font-weight="600" fill="${t.text}">${clock(time.h, time.m)}</text>
<text x="112" y="74" font-size="14" fill="${t.muted}">${esc(time.day)} · ${esc(time.tz)}</text>
${column}`,
    face.style,
  )
}
