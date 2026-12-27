// @bun @bytecode
import{yH}from"./chunk-24cn9azs.js";import{sV,Hi,Ha}from"./chunk-zbr143qh.js";import{V,Y,I,i,X,xe}from"./chunk-ahnmg0q2.js";var jge=sV({type:"sdk.plugin.updated",schema:{}});class xC extends V()("@opencode/SdkPlugins"){}var r=Y(xC,i(function*(){let t=yield*Hi,e=new Map,n=0;return xC.of({register:(o)=>I(()=>{e.set(o.id,{...o,revision:String(++n),source:{type:"sdk"}})}).pipe(X(t.publish(jge,{},{global:!0})),xe),all:()=>[...e.values()]})})),GY=yH({service:xC,layer:r,deps:[Ha]});
export{jge,xC,GY};
