import styles from './PartnerPullQuote.module.css'

export function PartnerPullQuote({
  quote,
  attribution,
  source,
  sourceUrl,
}: {
  quote: string
  attribution?: string
  source?: string
  sourceUrl?: string
}) {
  if (!quote.trim()) return null

  const sourceTitle = source ? `“${source}”` : null

  return (
    <figure className={styles.quote} data-partner-reveal>
      <blockquote className={styles.blockquote} cite={sourceUrl}>
        <p className={styles.text}>{quote}</p>
      </blockquote>
      {attribution ? (
        <figcaption className={styles.caption}>
          <span className={styles.attribution}>{attribution}</span>
          {sourceTitle ? (
            <>
              <span aria-hidden className={styles.divider}>
                ·
              </span>
              {sourceUrl ? (
                <a href={sourceUrl} className={styles.source} target="_blank" rel="noopener noreferrer">
                  {sourceTitle}
                </a>
              ) : (
                <span className={styles.source}>{sourceTitle}</span>
              )}
            </>
          ) : null}
        </figcaption>
      ) : null}
    </figure>
  )
}
