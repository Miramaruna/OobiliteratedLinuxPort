// @bun @bytecode
import{Dt,r8,le,ke,na}from"./chunk-ahnmg0q2.js";var Sw=(i,t)=>le((e)=>i.plugin.list({location:{directory:t}},{signal:e})).pipe(na({until:(e)=>e.data.length>0,schedule:Dt("25 millis").pipe(r8({duration:"5 seconds"}))}),ke);
export{Sw};
