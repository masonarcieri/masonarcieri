import { theme, card, icon, codingFor, textWidth } from "../lib/look.mjs"

export const config = { path: "/likes.svg" }

const likes = [
  ["sparkle", "TouchDesigner and visuals", ""],
  ["apps", "Windows apps and tools", ""],
  ["board", "kernel development", "(kinda)"],
]

export default async (req) => {
  const t = theme(req)
  const years = codingFor()
  const right = `coding for ${years}`
  const rows = likes
    .map(([name, title, aside], i) => {
      const y = 60 + i * 62
      return `<rect x="24" y="${y}" width="792" height="56" rx="6" fill="${t.card}" stroke="${t.line}"/>
${icon(name, 42, y + 18, t.text)}
<text x="78" y="${y + 33}" font-size="15" fill="${t.text}">${title}${aside ? ` <tspan fill="${t.text3}">${aside}</tspan>` : ""}</text>`
    })
    .join("\n")

  return card(
    840,
    266,
    t,
    `<text x="24" y="40" font-size="16" font-weight="600" fill="${t.text}">what i like to do</text>
${icon("code", Math.round(816 - textWidth(right, 13) - 24), 27, t.accent, 16)}
<text x="816" y="40" text-anchor="end" font-size="13" fill="${t.text2}">coding for <tspan fill="${t.accent}" font-weight="600">${years}</tspan></text>
${rows}`,
  )
}
