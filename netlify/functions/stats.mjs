import { theme, card, icon, esc, short, textWidth } from "../lib/look.mjs"
import { github } from "../lib/github.mjs"
import { peek } from "../lib/store.mjs"

export const config = { path: "/stats.svg" }

function languages(t, list) {
  if (!list?.length) return `<text x="24" y="178" font-size="13" fill="${t.text3}">no public code yet</text>`
  const total = list.reduce((n, l) => n + l.size, 0)
  const top = list.slice(0, 5)
  const rest = total - top.reduce((n, l) => n + l.size, 0)
  const parts = rest > 0 ? [...top, { name: "other", color: t.text3, size: rest }] : top

  let x = 24
  const bar = parts
    .map((l, i) => {
      const w = (l.size / total) * 792
      const seg = `<rect x="${x.toFixed(1)}" y="160" width="${Math.max(1, w - (i < parts.length - 1 ? 2 : 0)).toFixed(1)}" height="8" fill="${l.color}"/>`
      x += w
      return seg
    })
    .join("")

  let lx = 24
  const legend = top
    .map((l) => {
      const label = `${l.name} ${Math.max(1, Math.round((l.size / total) * 100))}%`
      const out = `<circle cx="${lx + 4}" cy="195" r="4" fill="${l.color}"/><text x="${lx + 14}" y="199.5" font-size="12" fill="${t.text2}">${esc(label)}</text>`
      lx += textWidth(label, 12) + 34
      return out
    })
    .join("")

  return `<clipPath id="bar"><rect x="24" y="160" width="792" height="8" rx="4"/></clipPath>
<g clip-path="url(#bar)">${bar}</g>
${legend}`
}

export default async (req) => {
  const t = theme(req)
  const [gh, views] = await Promise.all([github(), peek("views")])
  const tiles = [
    ["chart", "contributions", gh?.contributions],
    ["fire", "day streak", gh?.streak],
    ["star", "stars", gh?.stars],
    ["book", "repos", gh?.repos],
    ["eye", "profile views", views],
  ]
  const w = (792 - 4 * 10) / 5
  const row = tiles
    .map(([name, label, value], i) => {
      const x = 24 + i * (w + 10)
      return `<rect x="${x}" y="58" width="${w}" height="80" rx="6" fill="${t.card}" stroke="${t.line}"/>
${icon(name, x + 14, 72, t.text2, 16)}
<text x="${x + 37}" y="84.5" font-size="12" fill="${t.text2}">${label}</text>
<text x="${x + 14}" y="122" font-size="26" font-weight="600" fill="${t.text}">${short(value)}</text>`
    })
    .join("\n")

  return card(
    840,
    222,
    t,
    `<text x="24" y="40" font-size="16" font-weight="600" fill="${t.text}">on github</text>
<text x="816" y="40" text-anchor="end" font-size="13" fill="${t.text3}">last 12 months</text>
${row}
${languages(t, gh?.languages)}`,
  )
}
