// VentiunGo: ventiungo.ar toma las páginas directamente de GitHub (las actualiza Claude).
const GH = 'https://anibalrossia-spec.github.io';
const RAW = 'https://raw.githubusercontent.com/anibalrossia-spec/ventiungo/main';
const APPS = { turnos: 'peluquerias', cafe: 'socio-cafe', tienda: 'flor-del-ceibo', heladeria: 'flor-del-ceibo', redpro: 'redpro', cartera: 'cartera', vendedores: 'vendedores' };
const VIEJOS = { peluquerias: 'turnos', 'socio-cafe': 'cafe', 'flor-del-ceibo': 'tienda' };
const TIPOS = { html: 'text/html; charset=utf-8', js: 'application/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  svg: 'image/svg+xml', ico: 'image/x-icon', txt: 'text/plain; charset=utf-8', xml: 'application/xml' };
const TEXTO = /\.(html|js|webmanifest|json|xml|txt|css)$/;
function reescribir(t) {
  for (const [nuevo, repo] of Object.entries(APPS)) t = t.split(GH + '/' + repo + '/').join('https://ventiungo.ar/' + nuevo + '/');
  return t.split('"/peluquerias/portal-socios"').join('"/turnos/portal-socios"');
}
export default {
  async fetch(req) {
    const url = new URL(req.url);
    if (url.hostname !== 'ventiungo.ar' || url.protocol !== 'https:') return Response.redirect('https://ventiungo.ar' + url.pathname + url.search, 301);
    const seg = url.pathname.split('/');
    const primero = seg[1] || '';
    if (VIEJOS[primero]) return Response.redirect('https://ventiungo.ar/' + VIEJOS[primero] + '/' + seg.slice(2).join('/') + url.search, 301);
    let origen, ruta;
    if (APPS[primero]) {
      if (seg.length === 2) return Response.redirect('https://ventiungo.ar/' + primero + '/' + url.search, 301);
      ruta = seg.slice(2).join('/') || 'index.html';
      if (ruta.endsWith('/')) ruta += 'index.html';
      origen = GH + '/' + APPS[primero] + '/' + ruta;
    } else {
      ruta = url.pathname.slice(1) || 'index.html';
      if (ruta.endsWith('/')) ruta += 'index.html';
      if (ruta === 'sitemap.xml') return new Response(SITEMAP, { headers: { 'content-type': TIPOS.xml } });
      origen = RAW + '/' + ruta;
    }
    const r = await fetch(origen, { cf: { cacheTtl: 60, cacheEverything: true } });
    if (!r.ok) return new Response('Página no encontrada', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    const ext = (ruta.split('.').pop() || 'html').toLowerCase();
    const h = new Headers();
    h.set('content-type', TIPOS[ext] || r.headers.get('content-type') || 'application/octet-stream');
    h.set('cache-control', /^(html|webmanifest)$/.test(ext) || ruta.endsWith('sw.js') ? 'no-cache, must-revalidate' : 'public, max-age=3600');
    h.set('x-content-type-options', 'nosniff');
    if (TEXTO.test(ruta)) return new Response(reescribir(await r.text()), { status: 200, headers: h });
    return new Response(r.body, { status: 200, headers: h });
  }
};
const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://ventiungo.ar/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>
  <url><loc>https://ventiungo.ar/turnos/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://ventiungo.ar/cafe/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://ventiungo.ar/tienda/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://ventiungo.ar/heladeria/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://ventiungo.ar/redpro/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://ventiungo.ar/cartera/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>https://ventiungo.ar/vendedores/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
</urlset>
`;
