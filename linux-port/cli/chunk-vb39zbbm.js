// @bun @bytecode
import{FA,zo,i,c,l,xe}from"./chunk-ahnmg0q2.js";function z5(e){let o=e?.provider;return s({title:"Authorization successful",body:a({status:"success",headline:"Authorization successful",message:o?`OpenCode is now connected to ${r(o)}.`:"OpenCode is now authorized.",footnote:"You can close this window."}),script:e?.autoClose===!1?void 0:m})}function Xg(e,o){let t=o?.provider;return s({title:"Authorization failed",body:a({status:"error",headline:"Authorization failed",message:t?`OpenCode couldn't finish connecting to ${r(t)}.`:"OpenCode couldn't complete authorization.",detail:e,footnote:"Close this window and try again from OpenCode."})})}function Y2e(e){return s({title:"Finishing sign-in",body:a({status:"pending",headline:"Finishing sign-in",message:e.provider?`Completing your ${r(e.provider)} authorization.`:"Completing authorization.",footnote:"You can close this window once sign-in finishes."}),script:u(e)})}function a(e){let o=e.detail?.trim();return`<main class="card" id="oc-card" data-status="${e.status}" role="status" aria-live="polite">
      <div class="brand">${w}</div>
      <div class="status" aria-hidden="true">
        <span class="icon icon-pending">${V}</span>
        <span class="icon icon-success">${v}</span>
        <span class="icon icon-error">${x}</span>
      </div>
      <h1 class="headline" id="oc-headline">${r(e.headline)}</h1>
      <p class="message" id="oc-message">${e.message}</p>
      <pre class="detail" id="oc-detail"${o?"":" hidden"}>${o?r(o):""}</pre>
      <p class="footnote" id="oc-footnote">${r(e.footnote)}</p>
    </main>`}function s(e){return`<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex" />
    <title>${r(e.title)} \xB7 OpenCode</title>
    <style>${b}</style>
  </head>
  <body>
    ${e.body}${e.script?`
    <script>${e.script}</script>`:""}
  </body>
</html>`}var m="setTimeout(function(){try{window.close()}catch(e){}},2500)";function u(e){return`var PROVIDER=${g(e.provider??"")};
var TOKEN_URL=new URL(${g(e.tokenPath)},window.location.origin).href;
(function(){
  var card=document.getElementById("oc-card"),headline=document.getElementById("oc-headline"),message=document.getElementById("oc-message"),detail=document.getElementById("oc-detail"),footnote=document.getElementById("oc-footnote");
  function fail(text){card.dataset.status="error";headline.textContent="Authorization failed";message.textContent=PROVIDER?("OpenCode couldn't finish connecting to "+PROVIDER+"."):"OpenCode couldn't complete authorization.";if(text){detail.textContent=text;detail.hidden=false}footnote.textContent="Close this window and try again from OpenCode."}
  function ok(){card.dataset.status="success";headline.textContent="Authorization successful";message.textContent=PROVIDER?("OpenCode is now connected to "+PROVIDER+"."):"OpenCode is now authorized.";detail.hidden=true;footnote.textContent="You can close this window.";setTimeout(function(){try{window.close()}catch(e){}},2500)}
  try{
    var hash=new URLSearchParams((window.location.hash||"").slice(1));
    var search=new URLSearchParams(window.location.search||"");
    var err=hash.get("error")||search.get("error");
    var errDescription=hash.get("error_description")||search.get("error_description");
    var body=err?{error:err,error_description:errDescription||""}:{access_token:hash.get("access_token")||"",expires_in:hash.get("expires_in")||"0",state:hash.get("state")||""};
    fetch(TOKEN_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)}).then(function(res){
      if(!res.ok)return res.text().catch(function(){return""}).then(function(t){throw new Error(t||("callback failed ("+res.status+")"))});
      if(err){fail(errDescription||err);return}
      ok();
    }).catch(function(e){fail(String(e&&e.message?e.message:e))});
  }catch(e){fail(String(e&&e.message?e.message:e))}
})()`}function g(e){return JSON.stringify(e).replaceAll("<","\\u003c")}function r(e){return e.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}var h=`
    --oc-bg: #f8f8f8;
    --oc-card: #fcfcfc;
    --oc-text-strong: #171717;
    --oc-text-base: #6f6f6f;
    --oc-text-weak: #8f8f8f;
    --oc-border-weak: #e5e5e5;
    --oc-icon-strong: #171717;
    --oc-icon-base: #8f8f8f;
    --oc-icon-weak: #dbdbdb;
    --oc-success: #2dba26;
    --oc-error: #ed4831;
    --oc-detail-bg: #fff8f6;
    --oc-detail-border: #fdc3b7;
    --oc-shadow: 0 16px 48px -6px rgba(0,0,0,.10), 0 6px 12px -2px rgba(0,0,0,.05), 0 1px 2px rgba(0,0,0,.06);`,f=`
    --oc-bg: #101010;
    --oc-card: #161616;
    --oc-text-strong: rgba(255,255,255,.936);
    --oc-text-base: rgba(255,255,255,.618);
    --oc-text-weak: rgba(255,255,255,.422);
    --oc-border-weak: #282828;
    --oc-icon-strong: #ededed;
    --oc-icon-base: #7e7e7e;
    --oc-icon-weak: #343434;
    --oc-success: #12c905;
    --oc-error: #fc533a;
    --oc-detail-bg: #28110c;
    --oc-detail-border: #6a1206;
    --oc-shadow: 0 16px 48px -6px rgba(0,0,0,.55), 0 6px 12px -2px rgba(0,0,0,.35), 0 1px 2px rgba(0,0,0,.4);`,b=`
  :root { color-scheme: light dark;${h}
    --oc-font-sans: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --oc-font-mono: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
  }
  @media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) {${f} } }
  :root[data-theme="dark"] {${f} }
  :root[data-theme="light"] {${h} }

  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; }
  body {
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
    background: var(--oc-bg);
    color: var(--oc-text-base);
    font-family: var(--oc-font-sans);
    line-height: 1.5;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  .card {
    width: min(100%, 28rem);
    padding: 2.25rem 2rem 1.75rem;
    background: var(--oc-card);
    border: 1px solid var(--oc-border-weak);
    border-radius: 14px;
    box-shadow: var(--oc-shadow);
    text-align: center;
  }
  .brand { display: flex; justify-content: center; margin-bottom: 1.75rem; }
  .brand svg { height: 19px; width: auto; }
  .status { display: flex; justify-content: center; margin-bottom: 1.125rem; }
  .icon { display: none; line-height: 0; }
  .icon svg { display: block; }
  .card[data-status="pending"] .icon-pending,
  .card[data-status="success"] .icon-success,
  .card[data-status="error"] .icon-error { display: block; }
  .icon-success { color: var(--oc-success); }
  .icon-error { color: var(--oc-error); }
  .icon-pending { color: var(--oc-text-weak); }
  .headline { margin: 0; font-size: 1.1875rem; font-weight: 500; line-height: 1.3; letter-spacing: -0.012em; color: var(--oc-text-strong); }
  .message { margin: 0.5rem 0 0; font-size: 0.9375rem; color: var(--oc-text-base); }
  .detail {
    margin: 1.25rem 0 0;
    padding: 0.75rem 0.875rem;
    text-align: left;
    font-family: var(--oc-font-mono);
    font-size: 0.8125rem;
    line-height: 1.55;
    color: var(--oc-text-strong);
    background: var(--oc-detail-bg);
    border: 1px solid var(--oc-detail-border);
    border-radius: 8px;
    white-space: pre-wrap;
    word-break: break-word;
    max-height: 9.5rem;
    overflow: auto;
  }
  .detail[hidden] { display: none; }
  .footnote { margin: 1.5rem 0 0; font-size: 0.8125rem; color: var(--oc-text-weak); }
  .spinner { animation: oc-spin 0.8s linear infinite; transform-origin: center; }
  @keyframes oc-spin { to { transform: rotate(360deg); } }
  @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
`,w=`<svg class="wordmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 234 42" fill="none" aria-label="olliEcode" role="img">
        <path d="M21 30H9V18H21V30Z" fill="var(--oc-icon-weak)" />
        <path d="M21 12H9V30H21V12ZM27 36H3V6H27V36Z" fill="var(--oc-icon-base)" />
        <path d="M45 30H39V24H45V30Z" fill="var(--oc-icon-weak)" />
        <path d="M33 6H39V30H45V36H33V6Z" fill="var(--oc-icon-base)" />
        <path d="M63 30H57V24H63V30Z" fill="var(--oc-icon-weak)" />
        <path d="M51 6H57V30H63V36H51V6Z" fill="var(--oc-icon-base)" />
        <path d="M72 6H78V12H72V6ZM72 15H78V36H72V15Z" fill="var(--oc-icon-base)" />
        <path d="M111 24V30H93V24H111Z" fill="var(--oc-icon-weak)" />
        <path d="M111 24H93V30H111V36H87V6H111V24ZM93 18H105V12H93V18Z" fill="var(--oc-icon-base)" />
        <path d="M141 30H123V18H141V30Z" fill="var(--oc-icon-weak)" />
        <path d="M141 12H123V30H141V36H117V6H141V12Z" fill="var(--oc-icon-strong)" />
        <path d="M165 30H153V18H165V30Z" fill="var(--oc-icon-weak)" />
        <path d="M165 12H153V30H165V12ZM171 36H147V6H171V36Z" fill="var(--oc-icon-strong)" />
        <path d="M195 30H183V18H195V30Z" fill="var(--oc-icon-weak)" />
        <path d="M195 12H183V30H195V12ZM201 36H177V6H195V0H201V36Z" fill="var(--oc-icon-strong)" />
        <path d="M231 24V30H213V24H231Z" fill="var(--oc-icon-weak)" />
        <path d="M213 12V18H225V12H213ZM231 24H213V30H231V36H207V6H231V24Z" fill="var(--oc-icon-strong)" />
      </svg>`,v='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.4 2.4 4.6-5.4" /></svg>',x='<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9" /><path d="m9 9 6 6m0-6-6 6" /></svg>',V='<svg class="spinner" viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9" opacity="0.2" /><path d="M21 12a9 9 0 0 0-9-9" /></svg>';var fN=(e)=>(o)=>Oge(o,e.state).pipe(l((t)=>("error"in t)?FA(e.callback,Error(t.error)):zo(e.callback,e.received(t.code,t.params))),xe),Oge=(e,o)=>i(function*(){let t=e.trim();if(!URL.canParse(t))return yield*c(Error("Paste the full URL from the browser's address bar"));let n=new URL(t).searchParams;if(n.get("state")!==o)return yield*c(Error("This URL belongs to a different sign-in"));let d=n.get("error_description")??n.get("error");if(d)return{params:n,error:d};let p=n.get("code");if(!p)return yield*c(Error("The URL does not contain an authorization code"));return{params:n,code:p}});
export{z5,Xg,Y2e,fN,Oge};
