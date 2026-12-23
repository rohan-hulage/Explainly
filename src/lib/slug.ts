/** Turns a topic into the short name used in links and cache keys. Shared by the app and the server. */
export function toSlug(topic: string) {
  return topic.trim().toLowerCase().replaceAll(' ', '-').replace(/[^a-z0-9-]+/g, '').replace(/(^-|-$)/g, '')
}
