// @bun @bytecode
import{S}from"./chunk-dyefb7r9.js";var UW={};S(UW,{Rpc:()=>UW,define:()=>ate});function ate(t){let r=Object.values(t.methods).flatMap((e)=>Object.keys(e.errors??{})).find((e)=>e.startsWith("rpc."));if(r)throw Error(`RPC error names starting with "rpc." are reserved: ${r}`);return t}
export{ate,UW};
