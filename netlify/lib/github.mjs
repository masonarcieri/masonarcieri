import { cached } from "./store.mjs"
import { login } from "./look.mjs"

const query = `query($login: String!) {
  user(login: $login) {
    followers { totalCount }
    repositories(ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC, first: 100, orderBy: { field: PUSHED_AT, direction: DESC }) {
      nodes {
        name
        stargazerCount
        pushedAt
        languages(first: 8, orderBy: { field: SIZE, direction: DESC }) { edges { size node { name color } } }
      }
    }
    contributionsCollection {
      contributionCalendar { totalContributions weeks { contributionDays { date contributionCount } } }
    }
  }
}`

const colors = {
  Go: "#00ADD8",
  JavaScript: "#f1e05a",
  TypeScript: "#3178c6",
  Python: "#3572A5",
  "C++": "#f34b7d",
  C: "#555555",
  "C#": "#178600",
  HTML: "#e34c26",
  CSS: "#663399",
  Java: "#b07219",
  Rust: "#dea584",
  Lua: "#000080",
  Luau: "#00A2FF",
  Shell: "#89e051",
  PowerShell: "#012456",
  GLSL: "#5686a5",
}

export function github() {
  return cached("github", 10 * 60 * 1000, () => (process.env.GITHUB_TOKEN ? withToken() : withoutToken()))
}

function streak(days) {
  let i = days.length - 1
  if (i >= 0 && days[i].contributionCount === 0) i--
  let n = 0
  while (i >= 0 && days[i].contributionCount > 0) {
    n++
    i--
  }
  return n
}

function summary(repos, langs, extra) {
  return {
    repos: repos.length,
    stars: repos.reduce((n, r) => n + r.stars, 0),
    latest: repos[0] ? { name: repos[0].name, at: repos[0].pushedAt } : null,
    languages: Object.values(langs).sort((a, b) => b.size - a.size),
    ...extra,
  }
}

async function withToken() {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `bearer ${process.env.GITHUB_TOKEN}`,
      "Content-Type": "application/json",
      "User-Agent": login,
    },
    body: JSON.stringify({ query, variables: { login } }),
  })
  if (!res.ok) throw new Error(`github ${res.status}`)
  const user = (await res.json()).data.user
  const repos = user.repositories.nodes
    .filter((r) => r.name !== login)
    .map((r) => ({ name: r.name, stars: r.stargazerCount, pushedAt: r.pushedAt, langs: r.languages.edges }))
  const langs = {}
  for (const r of repos) {
    for (const { size, node } of r.langs) {
      langs[node.name] ??= { name: node.name, color: node.color || colors[node.name] || "#8b8b8b", size: 0 }
      langs[node.name].size += size
    }
  }
  const calendar = user.contributionsCollection.contributionCalendar
  return summary(repos, langs, {
    followers: user.followers.totalCount,
    contributions: calendar.totalContributions,
    streak: streak(calendar.weeks.flatMap((w) => w.contributionDays)),
  })
}

async function withoutToken() {
  const get = async (path) => {
    const res = await fetch(`https://api.github.com${path}`, {
      headers: { Accept: "application/vnd.github+json", "User-Agent": login },
    })
    if (!res.ok) throw new Error(`github ${res.status}`)
    return res.json()
  }
  const [user, list] = await Promise.all([get(`/users/${login}`), get(`/users/${login}/repos?per_page=100&sort=pushed`)])
  const repos = list
    .filter((r) => !r.fork && r.name !== login)
    .map((r) => ({ name: r.name, stars: r.stargazers_count, pushedAt: r.pushed_at, language: r.language, size: r.size }))
  const langs = {}
  for (const r of repos) {
    if (!r.language) continue
    langs[r.language] ??= { name: r.language, color: colors[r.language] || "#8b8b8b", size: 0 }
    langs[r.language].size += r.size
  }
  return summary(repos, langs, { followers: user.followers, contributions: null, streak: null })
}
