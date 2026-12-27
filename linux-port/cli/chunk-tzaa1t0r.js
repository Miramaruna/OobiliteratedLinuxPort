// @bun @bytecode
import{createHash as e}from"crypto";var Xs;((n)=>{function r(t){return e("sha1").update(t).digest("hex")}n.fast=r;function s(t){return e("sha256").update(t).digest("hex")}n.sha256=s})(Xs||={});
export{Xs};
