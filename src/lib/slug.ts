/** Turns a topic into the short name used in links and cache keys. Shared by the app and the server. */
export function toSlug(topic: string) {
  return topic.trim().toLowerCase().replaceAll(' ', '-').replace(/[^a-z0-9-]+/g, '').replace(/(^-|-$)/g, '')
}

/** The link that opens a lesson about any text, such as a search or a related question. */
export function topicPath(text: string, params?: Record<string, string>) {
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
  return `/learn/${slug}${params ? `?${new URLSearchParams(params)}` : ''}`
}
