import { icons } from "./icons.mjs"

export const login = "masonarcieri"
export const zone = "America/New_York"
export const started = process.env.STARTED || "2022-12"

const themes = {
  dark: {
    text: "#f0f6fc",
    muted: "#9198a1",
    line: "#3d444d",
    subtle: "#151b23",
    accent: "#4493f8",
    good: "#3fb950",
  },
  light: {
    text: "#1f2328",
    muted: "#59636e",
    line: "#d1d9e0",
    subtle: "#f6f8fa",
    accent: "#0969da",
    good: "#1a7f37",
  },
}

export const theme = (req) => themes[new URL(req.url).searchParams.get("theme")] || themes.dark

const font = `-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif`

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])

export const textWidth = (s, size) => String(s).length * size * 0.5

export function icon(name, x, y, fill) {
  return `<path transform="translate(${x} ${y})" fill="${fill}" d="${icons[name]}"/>`
}

export function image(w, h, t, body, style = "") {
  const out = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family='${font}'>
<style>${style}</style>
${body}
</svg>`
  return new Response(out, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "no-cache, no-store, must-revalidate, max-age=0",
    },
  })
}

export function now() {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: zone,
      hourCycle: "h23",
      weekday: "long",
      hour: "numeric",
      minute: "numeric",
      second: "numeric",
      timeZoneName: "short",
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  )
  return { h: +parts.hour, m: +parts.minute, s: +parts.second, day: parts.weekday, tz: parts.timeZoneName }
}

export function clock(h, m) {
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`
}

export function ago(iso) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso)) / 60000))
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins}m ago`
  if (mins < 60 * 24) return `${Math.round(mins / 60)}h ago`
  return `${Math.round(mins / 1440)}d ago`
}

export function codingFor() {
  const [y, m] = started.split("-").map(Number)
  const d = new Date()
  const months = (d.getFullYear() - y) * 12 + (d.getMonth() + 1 - m)
  const years = Math.floor(months / 12)
  const rest = months % 12
  const yearText = `${years} year${years === 1 ? "" : "s"}`
  return rest ? `${yearText}, ${rest} month${rest === 1 ? "" : "s"}` : yearText
}

export const short = (n) => (n == null ? "—" : n >= 10000 ? `${(n / 1000).toFixed(n >= 100000 ? 0 : 1)}k` : n.toLocaleString("en-US"))
