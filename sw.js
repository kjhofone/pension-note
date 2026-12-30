// No runtime cache. Only handle normal app navigations, never API or sign-in callbacks.
const scope = new URL(self.registration.scope)
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))
self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || request.mode !== 'navigate') return
  const url = new URL(request.url)
  if (url.search || url.origin !== scope.origin ||
      ![scope.pathname, scope.pathname + 'index.html'].includes(url.pathname)) return
  event.respondWith(fetch(request).catch(() => new Response(`<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>연금노트 · 인터넷 연결 확인</title>
<style>
:root{color-scheme:light dark}body{margin:0;display:grid;place-items:center;min-height:100svh;font:16px/1.6 system-ui}
main{padding:24px;text-align:center;word-break:keep-all}h1{font-size:23px}
button{background:#6035cc;color:white;font:inherit;font-weight:bold;border:none;border-radius:14px;padding:14px 46px}
</style></head><body><main><b>연금노트</b><h1>인터넷 연결을 확인해 주세요</h1>
<p>가족 기록과 ETF 시세를 불러오려면<br>인터넷 연결이 필요합니다.</p>
<button onclick="location.reload()">다시 시도</button></main></body></html>`, {
    headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store'}
  })))
})
