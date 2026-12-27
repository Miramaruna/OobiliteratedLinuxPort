// @bun @bytecode
import{XO}from"./chunk-dwphpv35.js";function D_(e,t){if(e.isDestroyed||e.controlState===XO.EXPLICIT_SUSPENDED)return;e.setTerminalTitle(t.replace(/[\u0000-\u001f\u007f-\u009f]+/g," "))}function sq(e){if(e.isDestroyed)return;D_(e,""),e.destroy()}
export{D_,sq};
