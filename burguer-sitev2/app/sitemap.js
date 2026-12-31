const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://burguer-site.vercel.app'

export default function sitemap() {
  if (process.env.BLOQUEAR_INDEXACAO === '1') return []
  return [{ url: `${SITE}/`, changeFrequency: 'weekly', priority: 1 }]
}
