import { theme, image, icon, esc, short, textWidth } from "../lib/look.mjs"
import { github } from "../lib/github.mjs"
import { peek } from "../lib/store.mjs"

export const config = { path: "/stats.svg" }

function counts(t, items) {
  let x = 0
  return items
    .map(([name, value, label]) => {
      const number = short(value)
      const out = `${icon(name, x, 7, t.muted)}
<text x="${x + 22}" y="20" font-size="14" fill="${t.muted}"><tspan fill="${t.text}" font-weight="600">${number}</tspan> ${label}</text>`
      x += 22 + textWidth(number, 15) + textWidth(` ${label}`, 14) + 28
      return out
    })
    .join("\n")
}

function languages(t, list) {
  if (!list?.length) return `<text x="0" y="56" font-size="12" fill="${t.muted}">no public code yet</text>`
  const total = list.reduce((n, l) => n + l.size, 0)
  const top = list.slice(0, 6)
  const rest = total - top.reduce((n, l) => n + l.size, 0)
  const parts = rest > 0 ? [...top, { name: "Other", color: t.line, size: rest }] : top

  let x = 0
  const bar = parts
    .map((l, i) => {
      const w = (l.size / total) * 840
      const seg = `<rect x="${x.toFixed(1)}" y="40" width="${Math.max(1, w - (i < parts.length - 1 ? 2 : 0)).toFixed(1)}" height="8" fill="${l.color}"/>`
      x += w
      return seg
    })
    .join("")

  let lx = 0
  const legend = parts
    .map((l) => {
      const pct = `${((l.size / total) * 100).toFixed(1)}%`
      const out = `<circle cx="${lx + 4}" cy="74" r="4" fill="${l.color}"/>
<text x="${lx + 14}" y="78" font-size="12" fill="${t.muted}"><tspan fill="${t.text}" font-weight="600">${esc(l.name)}</tspan> ${pct}</text>`
      lx += 14 + textWidth(l.name, 13) + textWidth(` ${pct}`, 12) + 18
      return out
    })
    .join("\n")

  return `<clipPath id="bar"><rect y="40" width="840" height="8" rx="4"/></clipPath>
<g clip-path="url(#bar)">${bar}</g>
${legend}`
}

export default async (req) => {
  const t = theme(req)
  const [gh, views] = await Promise.all([github(), peek("views")])
  const items = [
    ["flame", gh?.streak, "day streak"],
    ["star", gh?.stars, gh?.stars === 1 ? "star" : "stars"],
    ["eye", views, views === 1 ? "profile view" : "profile views"],
  ].filter(([, value]) => value != null)

  return image(840, 90, t, `${counts(t, items)}\n${languages(t, gh?.languages)}`)
}
