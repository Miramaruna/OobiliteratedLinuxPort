// @bun @bytecode
function iq(n,r){if(n.length<=r)return n;let e=n.charCodeAt(r-1);return n.slice(0,e>=55296&&e<=56319?r-1:r)}function rq(n,r){if(n.length<=r)return n;let e=n.length-r,o=n.charCodeAt(e);return n.slice(o>=56320&&o<=57343?e+1:e)}function uBe(n,r){if(n.length<=r)return d.decode(n);let e=n.length-r,o=Math.min(n.length,e+3),c=e;while(c<o&&(n[c]&192)===128)c++;return d.decode(n.subarray(c))}var d=new TextDecoder("utf-8",{ignoreBOM:!0});
export{iq,rq,uBe};
