import { getContent } from '@/lib/content'
import { resolveImage } from '@/lib/images'
import { youtubeIdFrom, youtubeThumbnail } from '@/lib/media'
import MediaGallery from '@/components/MediaGallery'

function toEntry(item, meta) {
  const videoId = youtubeIdFrom(item.videoId) ?? youtubeIdFrom(item.url)
  const image   = resolveImage(item.image) ?? (videoId ? youtubeThumbnail(videoId) : null)

  return {
    title:       item.title,
    mark:        item.source || item.title,
    meta:        meta.filter(Boolean).join(' · '),
    description: item.description ?? '',
    url:         item.url ?? '',
    videoId,
    image,
  }
}

export default async function Media() {
  const media    = await getContent('media')
  const f        = media.featured ?? {}
  const featured = f.title ? toEntry(f, [f.source, f.host]) : null
  const press    = (media.press ?? [])
    .filter(p => p.title)
    .map(p => toEntry(p, [p.source, p.type, p.date]))

  if (!featured && press.length === 0) return null

  return (
    <section className="section surface-black media" id="media" aria-labelledby="media-title">
      <div className="container">
        <div className="section-head">
          <h2 className="t-heading" id="media-title">{media.title}</h2>
        </div>

        <MediaGallery
          featured={featured}
          press={press}
          labels={{
            badge:       media.featuredBadge,
            placeholder: media.videoPlaceholder,
            listTitle:   media.listTitle,
            open:        media.openLabel,
            close:       media.closeLabel,
          }}
        />
      </div>
    </section>
  )
}
