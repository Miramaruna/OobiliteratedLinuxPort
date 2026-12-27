// @bun @bytecode
function RM(e,r,n){let o=e.editBuffer.offsetToPosition(r),i=e.editBuffer.offsetToPosition(n);if(o&&i)e.deleteRange(o.row,o.col,i.row,i.col)}function qj(e){if(e.endsWith(`\r
`)){let r=e.slice(0,-2);return!r.includes(`
`)&&!r.includes("\r")?r:e}if(e.endsWith(`
`)){let r=e.slice(0,-1);return!r.includes(`
`)&&!r.includes("\r")?r:e}return e}
export{RM,qj};
