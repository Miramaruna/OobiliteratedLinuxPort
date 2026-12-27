// @bun @bytecode
import{D,$e}from"./chunk-ahnmg0q2.js";var mj=(e)=>({remaining:e,dropped:0}),$j=(e)=>{if(e.remaining<=0)return e.dropped+=1,!1;return e.remaining-=1,!0},bX=(e,r,n)=>e.dropped===0?D:$e(`${r}: dropped ${e.dropped} cache breakpoint(s); the API allows at most ${n} per request.`),CE=()=>{let e=mj(4);return(r)=>{if(r===void 0||!$j(e))return;return{type:"ephemeral",ttl:r.ttl}}},PX=(e)=>{if(e===void 0)return{};if(e==="24h")return{prompt_cache_retention:e};return{prompt_cache_options:{ttl:e}}};
export{mj,$j,bX,CE,PX};
