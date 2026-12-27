// @bun @bytecode
import{bu}from"./chunk-j0c85em9.js";import r from"path";function wj(o){let e=process.env.OPENCODE_DB??(["latest","dev","beta","next","prod"].includes(bu)||process.env.OPENCODE_DISABLE_CHANNEL_DB==="1"||process.env.OPENCODE_DISABLE_CHANNEL_DB==="true"?"opencode.db":`opencode-${bu.replace(/[^a-zA-Z0-9._-]/g,"-")}.db`);return e===":memory:"?e:r.resolve(o,e)}
export{wj};
