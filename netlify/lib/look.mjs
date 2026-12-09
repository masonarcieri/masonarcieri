import { icons } from "./icons.mjs"

export const login = "masonarcieri"
export const zone = "America/New_York"
export const started = process.env.STARTED || "2022-12"

const themes = {
  dark: {
    bg: "#202020",
    line: "#303030",
    card: "#2b2b2b",
    text: "#ffffff",
    text2: "rgba(255, 255, 255, .786)",
    text3: "rgba(255, 255, 255, .544)",
    accent: "#60cdff",
    good: "#6ccb5f",
    tick: "rgba(255, 255, 255, .45)",
  },
  light: {
    bg: "#fbfbfb",
    line: "#e5e5e5",
    card: "#f3f3f3",
    text: "rgba(0, 0, 0, .896)",
    text2: "rgba(0, 0, 0, .606)",
    text3: "rgba(0, 0, 0, .446)",
    accent: "#005fb8",
    good: "#0f7b0f",
    tick: "rgba(0, 0, 0, .4)",
  },
}

export const theme = (req) => themes[new URL(req.url).searchParams.get("theme")] || themes.dark

const font = `"Segoe UI Variable Display", "Segoe UI", -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif`

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])

export const textWidth = (s, size) => String(s).length * size * 0.5

export function icon(name, x, y, fill, size = 20) {
  return `<path transform="translate(${x} ${y}) scale(${size / 20})" fill="${fill}" d="${icons[name]}"/>`
}

export function card(w, h, t, body, style = "") {
  const out = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family='${font}'>
<style>${style}</style>
<rect x=".5" y=".5" width="${w - 1}" height="${h - 1}" rx="12" fill="${t.bg}" stroke="${t.line}"/>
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
