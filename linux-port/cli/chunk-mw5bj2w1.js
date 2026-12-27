// @bun @bytecode
import{R9e,N9e,_A}from"./chunk-dxcdjc2a.js";var cx=(e,t,r)=>{if("auth"in e&&e.auth)return e.auth;let i="apiKey"in e?e.apiKey:void 0;if(i===!1)return _A;return r((Array.isArray(t)?t:[t]).reduce((n,o)=>n.orElse(N9e(o)),R9e(i,"apiKey")))},Kc=(e,t)=>cx(e,t,(r)=>r.bearer());
export{cx,Kc};
