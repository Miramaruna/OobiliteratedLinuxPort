// @bun @bytecode
import{eo,Bn}from"./chunk-v1fyp7cj.js";import{Vr,Gi,ar}from"./chunk-gq5p97kr.js";import{s,l}from"./chunk-ahnmg0q2.js";import{r}from"./chunk-qc83rtgv.js";import{S}from"./chunk-dyefb7r9.js";var HWe={};S(HWe,{decode:()=>D3,decodeUnknown:()=>ek,duplex:()=>p,duplexUnknown:()=>rie,encode:()=>og,encodeUnknown:()=>f});var og=(o)=>()=>{let e=Gi(ar(o));return eo((n,c)=>s(l(n,(t)=>e(t))))},f=og,D3=(o,e)=>()=>{let n=Vr(ar(o),e);return eo((c,t)=>s(l(c,(a)=>n(a))))},ek=D3,p=r(2,(o,e)=>og(e.inputSchema)().pipe(Bn(o),Bn(D3(e.outputSchema)()))),rie=p;
export{og,D3,ek,rie,HWe};
