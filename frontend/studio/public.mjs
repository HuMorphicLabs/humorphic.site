export default {
  async fetch(request, env) {
    const path = new URL(request.url).pathname;
    if (!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405});
    if (path === '/cms/content' || path === '/lab-members/catalogue') {
      const data = await (await env.STORE.get('live'))?.json() || {};
      const options = {headers:{'Cache-Control':'no-store'}};
      if (path === '/cms/content') return Response.json(data,options);
      if (data.members) {
        const members = data.members.filter(m=>m.images.length);
        return Response.json({members,totalMembers:members.length,totalImages:members.reduce((n,m)=>n+m.images.length,0),updatedAt:data.updatedAt},options);
      }
    }
    if (/^\/cms\/media\/[a-f0-9-]{36}\.(jpeg|png|webp|gif|mp4|webm|glb)$/.test(path)) {
      const obj = await env.STORE.get(path.slice(5),{range:request.headers});
      if (!obj) return new Response(null,{status:404});
      const headers = new Headers({'X-Content-Type-Options':'nosniff','Cache-Control':'public,max-age=31536000,immutable','Accept-Ranges':'bytes'});
      obj.writeHttpMetadata(headers);
      const range = obj.range;
      if (range) headers.set('Content-Range','bytes '+range.offset+'-'+(range.offset+range.length-1)+'/'+obj.size);
      return new Response(obj.body,{headers,status:range?206:200});
    }
    return env.ASSETS.fetch(request);
  }
};
