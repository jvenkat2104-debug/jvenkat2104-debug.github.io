const pages = 'https://jvenkat2104-debug.github.io';
const learn = 'https://learn.sumahaa.com';

// Both addresses read the same Pages deployment. Never forward cookies or credentials.
export async function serve(request, send = fetch) {
  const url = new URL(request.url);
  if (url.origin !== learn) return new Response(null,{status:404});
  if (!['GET','HEAD'].includes(request.method)) {
    return new Response(null,{status:405,headers:{Allow:'GET, HEAD'}});
  }
  const upstream = new URL(pages);
  upstream.pathname = url.pathname;
  upstream.search = url.search;
  const headers = new Headers();
  for (const field of ['Range','If-None-Match','If-Modified-Since','If-Range']) {
    if (request.headers.has(field)) headers.set(field,request.headers.get(field));
  }
  const original = await send(upstream.href,{method:request.method,headers,redirect:'manual'});
  const response = new Response(original.body,original);
  response.headers.delete('Set-Cookie');
  const location = response.headers.get('Location');
  if (location) {
    const next = new URL(location,upstream);
    if (next.hostname === upstream.hostname) {
      next.protocol = url.protocol;
      next.host = url.host;
      response.headers.set('Location',next.href);
    }
  }
  return response;
}

export default {fetch(request) { return serve(request); }};
