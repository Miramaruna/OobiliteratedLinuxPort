// @bun @bytecode
import{pathToFileURL as t}from"url";function LS(o){return import(o)}function mS(o,e){let r=Bun.resolveSync(o,e);return r.startsWith("node:")?r:t(r).href}export{LS,mS};
