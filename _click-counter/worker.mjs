const siteOrigin = 'https://lecturedesk.github.io'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    const mainButton = pathname === '/download-button'
    const footerLink = pathname === '/footer-link'
    if (!mainButton && !footerLink) return new Response(null, { status: 404 })
    if (request.method !== 'POST') {
      return new Response(null, { status: 405, headers: { Allow: 'POST' } })
    }

    if (request.headers.get('Origin') !== siteOrigin) {
      return new Response(null, { status: 403 })
    }

    if (request.headers.get('Sec-GPC') !== '1') {
      await env.CLICKS.prepare(
        'INSERT INTO daily_download_clicks (date_utc, download_button, footer_link) ' +
        "VALUES (date('now'), ?1, ?2) " +
        'ON CONFLICT (date_utc) DO UPDATE SET ' +
        'download_button = download_button + excluded.download_button, ' +
        'footer_link = footer_link + excluded.footer_link'
      ).bind(Number(mainButton), Number(footerLink)).run()
    }

    return new Response(null, {
      status: 204,
      headers: {
        'Access-Control-Allow-Origin': siteOrigin,
        'Cache-Control': 'no-store',
      },
    })
  },
}
