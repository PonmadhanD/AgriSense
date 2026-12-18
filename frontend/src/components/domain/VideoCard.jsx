import { ExternalLink, Languages, Play, X } from 'lucide-react'
import Badge from '../ui/Badge'
import cx from '../../lib/cx'
import VideoPlayer from './VideoPlayer'
import { thumbUrl, watchUrl } from '../../data/organicVideos'
import { useLanguage } from '../../i18n/LanguageProvider'

/**
 * One tutorial card. Shows a thumbnail with a play button until opened, then
 * swaps in the lazy YouTube player. All markup lives here so the page never
 * repeats card structure.
 */
export default function VideoCard({ video, isActive, isRecommended, onPlay, onClose }) {
  const { t, language: activeLanguage } = useLanguage()
  const name = t(`video.names.${video.id}`)
  const description = t(`video.descriptions.${video.id}`)
  const language = t(`video.languages.${video.language}`)
  const category = t(`video.categories.${video.category}`)

  return (
    <article
      className={cx(
        'flex flex-col overflow-hidden rounded-card border bg-surface shadow-card transition-shadow',
        isRecommended ? 'border-brand-300 ring-1 ring-brand-100' : 'border-line',
      )}
    >
      <div className="relative">
        {isActive ? (
          <>
            <VideoPlayer
              youtubeId={video.youtubeId}
              title={t('video.play', { name })}
              watchUrl={watchUrl(video)}
            />
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 border-t border-line bg-canvas px-3 py-1.5">
              <span className="text-[10.5px] leading-snug text-ink-faint">
                {t('video.notPlaying')}
              </span>
              <a
                href={watchUrl(video)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-brand-700 hover:text-brand-800"
              >
                {t('common.watchOnYouTube')}
                <ExternalLink size={11} aria-hidden="true" />
              </a>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-ink/70 text-white transition-colors hover:bg-ink"
              aria-label={t('common.closePlayer')}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onPlay}
            className="group relative block aspect-video w-full overflow-hidden bg-brand-900 text-left"
            aria-label={t('video.play', { name })}
          >
            <img
              src={thumbUrl(video)}
              alt={t('video.thumbnailAlt', { name })}
              loading="lazy"
              className="h-full w-full object-cover opacity-90 transition-transform duration-300 group-hover:scale-[1.04]"
            />
            <span
              className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent"
              aria-hidden="true"
            />
            <span className="absolute inset-0 grid place-items-center">
              <span className="grid h-12 w-12 place-items-center rounded-full bg-white/95 text-brand-700 shadow-pop transition-transform duration-200 group-hover:scale-110">
                <Play size={19} className="ml-0.5" fill="currentColor" aria-hidden="true" />
              </span>
            </span>
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-ink/70 px-2 py-0.5 text-[10.5px] font-semibold text-white">
              <Languages size={11} aria-hidden="true" />
              {language}
            </span>
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <div>
          <h3 className="text-[13.5px] font-semibold leading-snug text-ink">{name}</h3>
          {activeLanguage !== 'ta' && video.tamil && (
            <p className="tamil text-[12px] text-ink-muted">{video.tamil}</p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="neutral">{category}</Badge>
          {isRecommended && (
            <Badge tone="good" dot>
              {t('common.matchesPlan')}
            </Badge>
          )}
        </div>

        <p className="text-[12px] leading-relaxed text-ink-muted">{description}</p>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-line pt-2.5">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-ink-faint">
            <Languages size={12} aria-hidden="true" />
            {language}
          </span>
          {isActive ? (
            <button
              type="button"
              onClick={onClose}
              className="text-[11.5px] font-semibold text-ink-muted hover:text-ink"
            >
              {t('common.closePlayer')}
            </button>
          ) : (
            <a
              href={watchUrl(video)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-brand-700 hover:text-brand-800"
            >
              {t('common.watchOnYouTube')}
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
