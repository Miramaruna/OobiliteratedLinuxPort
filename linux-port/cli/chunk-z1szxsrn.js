// @bun @bytecode
import{wW}from"./chunk-a90x52ta.js";import{pF,kK,Poe}from"./chunk-mc454rhp.js";import{OK,lme,yt,Ime,JK,G2,Woe,Mm,gme}from"./chunk-qyzd3nj6.js";import{Q2}from"./chunk-8jea11kf.js";import{Ut,nH,Ho,gH,GH,Ma,lH,nL,Xe,ae,s,I,D,ie,l,u,k,pH,Me,Ct,to,p}from"./chunk-ahnmg0q2.js";import{oH,r,Kf}from"./chunk-qc83rtgv.js";import{S}from"./chunk-dyefb7r9.js";var FTe={};S(FTe,{layer:()=>M,layerCdn:()=>P});var OTe={};S(OTe,{annotate:()=>W,annotateMerge:()=>K,apiKey:()=>N,basic:()=>z,bearer:()=>jTe,http:()=>q});var RTe={};S(RTe,{layer:()=>Q});var NTe={};S(NTe,{groups:()=>Z});var F=/</g,J=/[\u2028\u2029]/g;function g(t){return JSON.stringify(t).replace(F,"\\u003c").replace(J,(e)=>e==="\u2028"?"\\u2028":"\\u2029")}function E(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function y(t){return E(t).replace(/"/g,"&quot;").replace(/'/g,"&#39;")}var _=(t)=>{let e=Kf((n)=>{let o=pF(n),{customFetch:i,...f}=t.scalar??{},v={_integration:"html",...f},A=t.source._tag==="Cdn"?`<script src="${y(`https://cdn.jsdelivr.net/npm/@scalar/api-reference@${encodeURIComponent(t.source.version??"latest")}/dist/browser/standalone.min.js`)}" crossorigin></script>`:`<script>${t.source.source}</script>`;return OK(`<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <title>${E(o.info.title)}</title>
    ${!o.info.description?"":`<meta name="description" content="${y(o.info.description)}"/>`}
    ${!o.info.description?"":`<meta name="og:description" content="${y(o.info.description)}"/>`}
    <meta
      name="viewport"
      content="width=device-width, initial-scale=1" />
  </head>
  <body>
    <div id="api-reference-container"></div>
    ${A}
    <script>
      window.Scalar.createApiReference(document.getElementById('api-reference-container'), {
        ...${g(v)},
        content: ${g(o)}${i===void 0?"":`,
        customFetch: ${i}`}
      })
    </script>
  </body>
</html>`)});return I(()=>e(t.api))},M=(t,e)=>Mm(p(function*(n){let{javascript:o}=yield*ae(()=>import("./chunk-fqhsxqbh.js")),i=_({api:t,source:{_tag:"Inline",source:o},scalar:e?.scalar});yield*n.add("GET",e?.path??"/docs",i)})),P=(t,e)=>Mm(p(function*(n){let o=_({api:t,source:{_tag:"Cdn",version:e?.version},scalar:e?.scalar});yield*n.add("GET",e?.path??"/docs",o)}));var U="~effect/http-api/HttpApiSecurity",x={[U]:U,pipe(){return oH(this,arguments)}},q=(t)=>Object.assign(Object.create(x),{_tag:"Http",scheme:t.scheme,schemeLength:t.scheme.length,annotations:Ut()}),jTe=q({scheme:"Bearer"}),N=(t)=>Object.assign(Object.create(x),{_tag:"ApiKey",key:t.key,in:t.in??"header",annotations:Ut()}),z=Object.assign(Object.create(x),{_tag:"Basic",annotations:Ut()}),K=r(2,(t,e)=>Object.assign(Object.create(x),{...t,annotations:Ho(t.annotations,e)})),W=r(3,(t,e,n)=>Object.assign(Object.create(x),{...t,annotations:nH(t.annotations,e,n)}));var Y=(t)=>{let e=Kf((n)=>{let o=pF(n);return OK(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${E(o.info.title)} Documentation</title>
  <style>${t.css}</style>
</head>
<body>
  <div id="swagger-ui"></div>
  <script id="swagger-spec" type="application/json">
    ${g(o)}
  </script>
  <script>
    ${t.javascript}
    window.onload = () => {
      window.ui = SwaggerUIBundle({
        spec: JSON.parse(document.getElementById("swagger-spec").textContent),
        dom_id: "#swagger-ui",
      });
    };
  </script>
</body>
</html>`)});return I(()=>e(t.api))},Q=(t,e)=>Mm(p(function*(n){let{css:o,javascript:i}=yield*ae(()=>import("./chunk-bhh99av5.js")),f=Y({api:t,javascript:i,css:o});yield*n.add("GET",e?.path??"/docs",f)}));var Z=p(function*(t,e,n){let o=yield*pH(),i=t.groups;for(let d in i){let a=i[d];if(e.includes(d))continue;let H=new Map,h=[];for(let c in a.endpoints){let C={endpoint:a.endpoints[c],handler:()=>ie(Error(`Unhandled endpoint: ${c}`)),isRaw:!1,uninterruptible:!1};H.set(c,C),h.push(Poe(t,a,C,o))}o=nH(o,a,{handlers:H,routes:h})}let f=kK(t).pipe(Xe(nL(o))),v=yield*gme(f),A=yield*Ct,B=Q2((d)=>{let a=Ma(A),H=Ime(d),h=new JK,R=!1;return v.pipe(l((c)=>{let m=h.preResponseHandler;return m===void 0?s(c):m(H,c)}),u((c)=>{let m=Woe(c);return R=m!==c,lme(m,{request:d})}),Me(yt,H),Me(G2,h),Me(GH,a),k,to((c)=>R&&gH(c)?D:lH(a,c)))});return yield*wW(t,{httpClient:B,baseUrl:n?.baseUrl??"http://localhost:3000"})});export{FTe,jTe,OTe,RTe,NTe};
