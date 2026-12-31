// components/instagram-embeds.tsx
'use client'

import Script from 'next/script'
import { useEffect } from 'react'

const TIKTOK_VIDEO = 'https://www.tiktok.com/@kijanicurlcare/video/7713456513016171794'

const EMBEDS = [
  {
    type: 'instagram' as const,
    url: 'https://www.instagram.com/p/DhH2I7jps0d/',
  },
  {
    type: 'tiktok' as const,
    url: TIKTOK_VIDEO,
    videoId: '7713456513016171794',
  },
  {
    type: 'instagram' as const,
    url: 'https://www.instagram.com/p/DgKKVd_xBwT/',
  },
]

declare global {
  interface Window {
    instgrm?: {
      Embeds: {
        process: () => void
      }
    }
  }
}

export default function InstagramEmbeds() {
  useEffect(() => {
    if (window.instgrm) {
      window.instgrm.Embeds.process()
    }
  }, [])

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        {EMBEDS.map((embed) =>
          embed.type === 'instagram' ? (
            <blockquote
              key={embed.url}
              className="instagram-media"
              data-instgrm-permalink={embed.url}
              data-instgrm-version="14"
              style={{
                background: '#FFF',
                border: 0,
                borderRadius: 12,
                boxShadow: '0 0 1px 0 rgba(0,0,0,0.5), 0 1px 10px 0 rgba(0,0,0,0.15)',
                margin: 0,
                maxWidth: '100%',
                minWidth: 0,
                padding: 0,
                width: '100%',
              }}
            />
          ) : (
            <div key={embed.url} className="rounded-xl overflow-hidden bg-card border border-border">
              <blockquote
                className="tiktok-embed"
                cite={embed.url}
                data-video-id={embed.videoId}
                style={{ maxWidth: '100%', minWidth: 0, margin: 0 }}
              >
                <section>
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={embed.url}
                    className="block p-4 text-primary underline"
                  >
                    Watch on TikTok
                  </a>
                </section>
              </blockquote>
            </div>
          )
        )}
      </div>

      <Script
        src="https://www.instagram.com/embed.js"
        strategy="lazyOnload"
        onLoad={() => window.instgrm?.Embeds.process()}
      />
      <Script src="https://www.tiktok.com/embed.js" strategy="lazyOnload" />
    </>
  )
}