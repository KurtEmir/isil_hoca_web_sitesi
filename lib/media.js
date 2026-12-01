const YOUTUBE_PATTERNS = [
  /youtu\.be\/([\w-]{11})/,
  /youtube(?:-nocookie)?\.com\/.*[?&]v=([\w-]{11})/,
  /youtube(?:-nocookie)?\.com\/(?:embed|shorts|live)\/([\w-]{11})/,
]

export function youtubeIdFrom(value) {
  const input = String(value ?? '').trim()
  if (!input) return null
  if (/^[\w-]{11}$/.test(input)) return input

  for (const pattern of YOUTUBE_PATTERNS) {
    const match = input.match(pattern)
    if (match) return match[1]
  }
  return null
}

export function youtubeThumbnail(id) {
  return { src: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`, remote: true }
}
