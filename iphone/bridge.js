// The link to the Mac or Android app around the page. See SPEC.md.
const Native={n:0,wait:new Map(),
  has:!!(window.webkit?.messageHandlers?.native||window.AndroidNative),
  post(o){try{window.AndroidNative?window.AndroidNative.post(JSON.stringify(o)):window.webkit?.messageHandlers?.native?.postMessage(o)}catch{}},
  ask(url,body){return new Promise(ok=>{
    const id=++this.n,end=setTimeout(()=>{this.wait.delete(id);ok({status:0,body:''})},35000);
    this.wait.set(id,r=>{clearTimeout(end);this.wait.delete(id);ok(r)});this.post({type:'http',id,url,body:JSON.stringify(body)});
  })}};
