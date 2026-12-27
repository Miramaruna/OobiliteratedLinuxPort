// @bun @bytecode
import{once as e}from"events";import{fstatSync as n}from"fs";import{text as i}from"stream/consumers";function bx(){return i(process.stdin)}async function gbe(r){let t=n(0);if(t.isFIFO()||t.isFile())return bx();if(await e(process.stdin,"readable",{signal:AbortSignal.timeout(r)}).then(()=>!0,()=>!1))return bx();process.stdin.destroy();return}
export{bx,gbe};
