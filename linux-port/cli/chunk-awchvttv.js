// @bun @bytecode
import{Gr}from"./chunk-v73gs7bb.js";import{I6}from"./chunk-584far6c.js";import{A}from"./chunk-dyefb7r9.js";var o=A(function(c){Object.defineProperty(c,"__esModule",{value:!0});c.getMachineId=void 0;var i=I6(),n=Gr();async function u(){try{let t=(await i.execAsync('ioreg -rd1 -c "IOPlatformExpertDevice"')).stdout.split(`
`).find((d)=>d.includes("IOPlatformUUID"));if(!t)return;let r=t.split('" = "');if(r.length===2)return r[1].slice(0,-1)}catch(e){n.diag.debug(`error reading machine id: ${e}`)}return}c.getMachineId=u});export default o();
