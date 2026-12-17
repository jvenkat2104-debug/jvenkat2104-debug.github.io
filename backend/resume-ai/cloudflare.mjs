import {DurableObject} from 'cloudflare:workers';
import {gateway,consume} from './gateway.mjs';

export class DailyLimits extends DurableObject {
  async take(ip) {
    const digest = await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ip));
    const id = Array.from(new Uint8Array(digest)).join('-');
    return this.ctx.storage.transaction(async txn=>{
      const day = new Date().toISOString().slice(0,10);
      const saved = await txn.get('counts');
      const counts = saved?.day===day ? saved : {day,total:0,clients:{}};
      if (!consume(counts,id)) return false;
      await txn.put('counts',counts);
      return true;
    });
  }
}

export default {fetch(request,env,ctx){ return gateway(request,env,ctx); }};
