// @bun @bytecode
var e=/^(New session|Child session) - \d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/;function cm(t){return t.title??n(t)}function Gxe(t){if(!t.title)return t.parentID?"Child session":"New session";return t.title.match(e)?.[1]??t.title}function s6(t){return t===void 0||e.test(t)}function Xee(t){return t.title===void 0||t.title===n({time:t.time})}function n(t){return`${t.parentID?"Child":"New"} session - ${new Date(t.time.created).toISOString()}`}
export{cm,Gxe,s6,Xee};
