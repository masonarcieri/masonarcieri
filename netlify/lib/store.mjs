import { getStore } from "@netlify/blobs"

const memory = new Map()

function blobs() {
  try {
    return getStore("profile")
  } catch {
    return null
  }
}

async function read(key) {
  const store = blobs()
  if (!store) return memory.get(key) ?? null
  try {
    return (await store.get(key, { type: "json" })) ?? memory.get(key) ?? null
  } catch {
    return memory.get(key) ?? null
  }
}

async function write(key, value) {
  memory.set(key, value)
  const store = blobs()
  if (store) await store.setJSON(key, value).catch(() => {})
}

export async function cached(key, ttl, make) {
  const hit = await read(key)
  if (hit && Date.now() - hit.at < ttl) return hit.value
  try {
    const value = await make()
    await write(key, { at: Date.now(), value })
    return value
  } catch {
    return hit ? hit.value : null
  }
}

export async function bump(key) {
  const n = ((await read(key)) || 0) + 1
  await write(key, n)
  return n
}

export async function peek(key) {
  return (await read(key)) || 0
}
