(function(){
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
$$("header,header *,main,main *,footer,footer *,.sticky-call").forEach((e,i)=>e.dataset.c="c"+i);
const el=id=>$(`[data-c="${id}"]`);
const css=v=>String(v).replace(/[{}<>;]/g,"");
const okUrl=u=>/^(https?:|tel:|mailto:|#)/i.test(u);
const rules=(o)=>Object.entries(o||{}).filter(([,v])=>v).map(([k,v])=>`${k}:${css(v)}!important`).join(";");
function meta(attr,name,val){if(!val)return;let m=$(`meta[${attr}="${name}"]`);if(!m){m=document.createElement("meta");m.setAttribute(attr,name);document.head.append(m)}m.content=val}
function apply(d={}){
  (d.dups||[]).forEach(([id,src])=>{const s=el(src);if(!s)return;const n=s.cloneNode(true);
    [n,...$$("*",n)].forEach(x=>{if(x.dataset.c)x.dataset.c=id+"-"+x.dataset.c;x.removeAttribute("id")});s.after(n)});
  let style="";
  Object.entries(d.e||{}).forEach(([id,o])=>{const x=el(id);if(!x)return;
    if(o.del)return x.remove();
    Object.entries(o.t||{}).forEach(([i,v])=>{if(x.childNodes[i])x.childNodes[i].textContent=v});
    if(o.href&&okUrl(o.href))x.setAttribute("href",o.href);
    if(o.src&&/^https:/.test(o.src))x.src=o.src;
    if(o.alt!=null)x.alt=o.alt;
    if(o.opts&&x.tagName==="SELECT")x.replaceChildren(...o.opts.split("\n").filter(Boolean).map((t,i)=>new Option(t,i?t:"")));
    if(o.req!=null)x.required=o.req;
    const q=`[data-c="${id}"]`;
    if(o.hide){style+=q+"{display:none!important}";$$("input,select,textarea",x).forEach(i=>i.required=false)}
    style+=`${q}{${rules(o.css)}}@media(max-width:900px){${q}{${rules(o.mcss)}}}`});
  const m=$("#main");(d.order||[]).forEach(id=>{const s=el(id);if(s&&s.parentNode===m)m.append(s)});
  (d.rep||"").split("\n").map(l=>l.split("=>").map(s=>s.trim())).filter(p=>p.length===2&&p[0]&&p[1]).forEach(([a,b])=>{
    const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
    while(n=w.nextNode())if(!/SCRIPT|STYLE/.test(n.parentNode.nodeName))n.data=n.data.split(a).join(b);
    const bare=s=>s.replace(/\s/g,"");
    $$("a[href]").forEach(l=>{const h=l.getAttribute("href"),f=/^tel:/.test(h)?bare:s=>s;l.setAttribute("href",h.split(f(a)).join(f(b)))})});
  Object.entries(d.vars||{}).forEach(([k,v])=>v&&document.documentElement.style.setProperty(k,v));
  const g=d.g||{};
  [["headFont","h1,h2,h3"],["bodyFont","body,input,select,textarea,button"]].forEach(([k,sel])=>{if(!g[k])return;
    const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?display=swap&family="+encodeURIComponent(g[k]);document.head.append(l);
    style+=`${sel}{font-family:"${css(g[k])}",sans-serif!important}`});
  style+=`.btn{${rules({"background-color":g.btnBg,color:g.btnColor,"border-radius":g.btnRadius,"border-color":g.btnBg})}}`;
  document.head.append(Object.assign(document.createElement("style"),{textContent:style}));
  const s=d.seo||{};
  if(s.title){document.title=s.title;meta("property","og:title",s.title);meta("name","twitter:title",s.title)}
  meta("name","description",s.desc);meta("property","og:description",s.desc);
  meta("property","og:image",s.og);meta("name","twitter:image",s.og);
  if(s.noindex)meta("name","robots","noindex,nofollow");
  if(s.favicon){$$('link[rel*="icon"]').forEach(x=>x.remove());document.head.append(Object.assign(document.createElement("link"),{rel:"icon",href:s.favicon}))}
  const f=d.form||{};window.CMSFORM=f;if(f.key)CONFIG.ACCESS_KEY=f.key;
}
const {url,key}=window.SB||{},live=url&&!url.includes("YOUR_"),preview=/[?&]preview/.test(location.search);
window.CMS={apply};
window.saveLead=fd=>{if(!live||preview)return;const data=Object.fromEntries(fd);delete data.website;
  fetch(url+"/rest/v1/submissions",{method:"POST",headers:{apikey:key,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify({data})}).catch(console.warn)};
if(live&&!preview)fetch(url+"/rest/v1/site_docs?key=eq.published&select=data",{headers:{apikey:key},cache:"no-store"})
  .then(r=>r.ok?r.json():Promise.reject(r.status)).then(r=>r[0]&&apply(r[0].data)).catch(e=>console.warn("CMS",e));
})();
