// @bun @bytecode
import{Je}from"./chunk-dxcdjc2a.js";import{R1e}from"./chunk-ymj0s4ce.js";import{ZH}from"./chunk-21rcqnck.js";import{Kc}from"./chunk-mw5bj2w1.js";var h1e=Je.make("openai-compatible"),gCe=[R1e],JQ=(e)=>{let o=e.provider??"openai-compatible",{provider:r,baseURL:t,apiKey:i,auth:d,...p}=e,n=R1e.with({...p,provider:o,endpoint:{baseURL:t},auth:Kc(e,[])});return{id:Je.make(o),model:(s)=>n.model({id:s}),configure:JQ}},_Ce={id:h1e,configure:JQ},MCe=(e,{provider:o,...r})=>JQ({...ZH(r),provider:o}).model(e);
export{h1e,gCe,JQ,_Ce,MCe};
