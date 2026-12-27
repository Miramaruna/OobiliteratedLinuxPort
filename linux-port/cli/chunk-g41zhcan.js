// @bun @bytecode
function kV(e){let r=e.lastIndexOf("#");if(r<=0)return{base:e};let n=e.slice(r+1).match(/^(\d+)(?:-(\d*))?$/);if(!n)return{base:e};let s=Number(n[1]),i=n[2]&&s<Number(n[2])?Number(n[2]):void 0;return{base:e.slice(0,r),lineRange:{startLine:s,endLine:i}}}function Gj(e){return kV(e).base}function DI(e,r=/[ \t\n]/){if(!e.startsWith("/"))return;let n=e.slice(1).search(r);if(n===-1)return{name:e.slice(1),arguments:"",end:e.length};let s=n+1;return{name:e.slice(1,s),arguments:e.slice(s+1),end:s}}
export{kV,Gj,DI};
