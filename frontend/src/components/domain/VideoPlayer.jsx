import { useEffect, useState } from 'react'
import { ExternalLink, Loader2, TriangleAlert } from 'lucide-react'
import cx from '../../lib/cx'
import { useLanguage } from '../../i18n/LanguageProvider'

const SLOW_AFTER_MS = 8000

/**
 * Click-to-load YouTube embed.
 *
 * - Uses youtube-nocookie.com
 * - Mounts lazily (the iframe only exists while a card is open)
 * - Never autoplays
 * - Keeps a 16:9 box
 * - Shows a fallback with an external link if the player does not report load
 */
export default function VideoPlayer({ youtubeId, title, watchUrl, className = '' }) {
  const { t } = useLanguage()
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    setStatus('loading')
    const timer = window.setTimeout(() => {
      setStatus((current) => (current === 'loading' ? 'unavailable' : current))
    }, SLOW_AFTER_MS)
    return () => window.clearTimeout(timer)
  }, [youtubeId])

  const src = `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1&playsinline=1`

  return (
    <div className={cx('relative aspect-video w-full overflow-hidden bg-ink', className)}>
      <iframe
        key={youtubeId}
        src={src}
        title={title}
        loading="lazy"
        className="absolute inset-0 h-full w-full border-0"
        allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        onLoad={() => setStatus('ready')}
      />

      {status !== 'ready' && (
        <div className="absolute inset-0 grid place-items-center bg-ink/90 px-4 text-center">
          {status === 'loading' ? (
            <div className="flex flex-col items-center gap-2 text-white/75">
              <Loader2 size={20} className="animate-spin" aria-hidden="true" />
              <p className="text-[11.5px]">{t('video.loading')}</p>
            </div>
          ) : (
            <div className="max-w-[280px]">
              <TriangleAlert size={20} className="mx-auto text-warn" aria-hidden="true" />
              <p className="mt-2 text-[12px] font-semibold text-white">
                {t('video.unavailableTitle')}
              </p>
              <p className="mt-1 text-[11.5px] leading-snug text-white/70">
                {t('video.unavailableDesc')}
              </p>
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[11.5px] font-semibold text-brand-700 hover:bg-brand-50"
              >
                {t('common.watchOnYouTube')}
                <ExternalLink size={12} aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
