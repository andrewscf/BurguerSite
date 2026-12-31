// robots.txt gerado conforme o ambiente.
// Site principal: libera o Google (menos /pedidos e /api).
// Cópia de reserva (defina BLOQUEAR_INDEXACAO=1 nela): pede aos buscadores que não indexem, para não duplicar o site.
const SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://burguer-site.vercel.app'

export default function robots() {
  if (process.env.BLOQUEAR_INDEXACAO === '1') {
    return { rules: { userAgent: '*', disallow: '/' } }
  }
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/pedidos', '/api/'] },
    sitemap: `${SITE}/sitemap.xml`,
  }
}
