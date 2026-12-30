// Revanced: oobliterated's split dock.
//
// The Windows fork draws this dock from its own Rust desktop code (`draft-split-dock` under the
// composer, `home-dock` on the home screen). Upstream Rune only renders the plugin
// `new-session.composer.after` / `home.main` slots, and the `olliecode` plugin's own renderers
// for those slots are stubs that return null. This bridge plugin draws the dock (Freebuff,
// FreeCode, FreePi, Qoder on the left; Network Shield, Auto JB, Updates on the right) and wires
// every button to the `olliecode` command that opens its dialog (`olliecode.<id>`).

const plugin = require("@opencode/plugin");
const ui = require("@opencode/ui");

const PROVIDERS = [
    { key: "fb", label: "Freebuff", path: "/_olliecode/freebuff", command: "olliecode.freebuff", help: "Freebuff account — stack logins, rotate on limits" },
    { key: "fc", label: "FreeCode", path: "/_olliecode/freecode", command: "olliecode.freecode", help: "FreeCode account (freecode.sh)" },
    { key: "fp", label: "FreePi", path: "/_olliecode/freepi", command: "olliecode.freepi", help: "FreePi account (freepi.ai)" },
    { key: "qd", label: "Qoder", path: "/_olliecode/qoder", command: "olliecode.qoder", help: "Qoder account" },
];

module.exports = plugin.defineWindow((ctx) => {
    const Server = ctx.GetService("Server");
    const Commands = ctx.GetService("Commands");
    const Theme = ctx.GetService("Theme");
    const changed = ctx.CreateSignal();
    const state = { fb: null, fc: null, fp: null, qd: null, egress: null, abliterated: null };
    let snapshot = "";

    async function status(path) {
        try {
            const res = await Server.RequestAsync("GET", path);
            if (res && res.ok && res.json) {
                return res.json;
            }
        } catch (e) {}
        return null;
    }

    async function refresh() {
        if (!Server.IsLive()) {
            return;
        }
        const results = await Promise.all(
            PROVIDERS.map((p) => status(p.path)).concat([status("/_olliecode/egress"), status("/_olliecode/abliterated")])
        );
        const next = {
            fb: results[0],
            fc: results[1],
            fp: results[2],
            qd: results[3],
            egress: results[4],
            abliterated: results[5],
        };
        const serialized = JSON.stringify(next);
        if (serialized === snapshot) {
            return;
        }
        snapshot = serialized;
        state.fb = next.fb;
        state.fc = next.fc;
        state.fp = next.fp;
        state.qd = next.qd;
        state.egress = next.egress;
        state.abliterated = next.abliterated;
        changed.Fire();
    }

    task.spawn(async () => {
        while (true) {
            await refresh();
            await task.wait(15);
        }
    });

    function run(command) {
        try {
            Commands.Run(command);
        } catch (e) {}
    }

    function connectedOf(s) {
        if (!s || s.ok === false) {
            return false;
        }
        if (s.connected === true) {
            return true;
        }
        if (typeof s.stackCount === "number" && s.stackCount > 0) {
            return true;
        }
        if (Array.isArray(s.accounts) && s.accounts.length > 0) {
            return true;
        }
        return typeof s.email === "string" && s.email.length > 0;
    }

    function accountCount(s) {
        if (!s) {
            return 0;
        }
        if (typeof s.stackCount === "number") {
            return s.stackCount;
        }
        if (Array.isArray(s.accounts)) {
            return s.accounts.length;
        }
        return 0;
    }

    function autoJbOn() {
        const a = state.abliterated;
        return !!(a && (a.enabled === true || a.alwaysAdopt === true) && a.enabled !== false);
    }

    function shieldOn() {
        const e = state.egress;
        if (!e) {
            return false;
        }
        const cfg = e.config || {};
        const st = e.state || {};
        const method = st.method || st.mode || cfg.method || cfg.mode;
        if (typeof method === "string") {
            return method !== "direct" && method !== "off" && method !== "none";
        }
        if (typeof cfg.enabled === "boolean") {
            return cfg.enabled;
        }
        if (typeof st.enabled === "boolean") {
            return st.enabled;
        }
        return false;
    }

    function renderDock(v, prefix) {
        const dark = Theme.IsDark();
        const version = [changed.Version(), dark ? "dark" : "light", Theme.Current().id, Server.IsLive() ? "live" : "off"].join(":");
        return v.Memo("oob-" + prefix + "-dock", version, () => {
            function dockButton(key, label, sub, dot, onPress, help) {
                const children = [
                    ui.box({ key: key + "-dot", w: 6, h: 6, radius: 3, fill: dot }),
                    ui.text(label, {
                        key: key + "-label",
                        size: 12,
                        weight: "medium",
                        lineHeight: 16,
                        color: "text-strong",
                        noWrap: true,
                        dir: "ltr",
                    }),
                ];
                if (sub) {
                    children.push(
                        ui.text(sub, {
                            key: key + "-sub",
                            size: 11,
                            lineHeight: 14,
                            color: "text-weak",
                            noWrap: true,
                            dir: "ltr",
                        })
                    );
                }
                return ui.row(
                    {
                        key,
                        role: "button",
                        label: sub ? label + " · " + sub : label,
                        help,
                        helpSide: "top",
                        minH: 28,
                        px: 10,
                        py: 4,
                        radius: 8,
                        gap: 6,
                        align: "center",
                        border: "border-base",
                        borderWidth: 1,
                        fill: "bg-weak",
                        hover: "surface-hover",
                        press: "surface-press",
                        hoverTransition: "instant",
                        onPress,
                    },
                    children
                );
            }

            const left = PROVIDERS.map((p) => {
                const s = state[p.key];
                const connected = connectedOf(s);
                const count = accountCount(s);
                const sub = connected ? (count > 1 ? String(count) : "") : "Sign in";
                return dockButton(
                    prefix + "-" + p.key,
                    p.label,
                    sub,
                    connected ? "status-success" : "icon-weaker",
                    () => run(p.command),
                    p.help
                );
            });

            left.push(
                dockButton(
                    prefix + "-skills",
                    "Skills",
                    "",
                    "icon-weaker",
                    () => run("skills.open"),
                    "Open the Oobliterated Skill Vault"
                )
            );

            const right = [
                dockButton(
                    prefix + "-shield",
                    "Shield",
                    "",
                    shieldOn() ? "status-success" : "icon-weaker",
                    () => run("olliecode.shield"),
                    "Network Shield & WARP proxy"
                ),
                dockButton(
                    prefix + "-autojb",
                    "Auto JB",
                    autoJbOn() ? "On" : "Off",
                    autoJbOn() ? "status-success" : "icon-weaker",
                    () => run("olliecode.auto-jb"),
                    "Toggle Auto JB"
                ),
                dockButton(
                    prefix + "-updates",
                    "Updates",
                    "",
                    "icon-weaker",
                    () => run("olliecode.r2-updates"),
                    "Check for optional oobliterated updates"
                ),
            ];

            return ui.row(
                {
                    key: "oob-" + prefix + "-dock-row",
                    w: "full",
                    gap: 6,
                    align: "center",
                    justify: "between",
                    wrap: true,
                },
                [
                    ui.row({ key: "oob-" + prefix + "-dock-left", gap: 6, align: "center", wrap: true }, left),
                    ui.row({ key: "oob-" + prefix + "-dock-right", gap: 6, align: "center", wrap: true }, right),
                ]
            );
        });
    }

    const App = ctx.GetService("App");
    if (App.Arg("oobdock-selftest")) {
        task.delay(2, () => {
            const ok = Commands.Run("olliecode.freebuff");
            console.log("oobdock selftest freebuff:", ok);
        });
    }


    // oobliterated's sidebar footer brand links: the Discord invite and ojailbreaks.com, as the
    // fork draws them in `renderSidebarFooter` (`plugin-sidebar-footer`, `sidebar-brand-links`,
    // `sidebar-discord-btn`, `sidebar-website-btn`).
    const System = ctx.GetService("System");
    function brandLink(v, key, label, url, glyphFill) {
        const dark = Theme.IsDark();
        return v.Memo("oob-brand-" + key, [changed.Version(), dark ? "dark" : "light", Theme.Current().id].join(":"), () =>
            ui.row(
                {
                    key,
                    role: "button",
                    label,
                    help: url,
                    helpSide: "top",
                    minH: 28,
                    px: 8,
                    py: 4,
                    radius: 8,
                    gap: 6,
                    align: "center",
                    border: "border-base",
                    borderWidth: 1,
                    fill: "bg-weak",
                    hover: "surface-hover",
                    press: "surface-press",
                    hoverTransition: "instant",
                    onPress: () => {
                        try {
                            System.OpenExternal(url);
                        } catch (e) {}
                    },
                },
                [
                    ui.box({ key: key + "-glyph", w: 8, h: 8, radius: 4, fill: glyphFill }),
                    ui.text(label, {
                        key: key + "-label",
                        size: 12,
                        weight: "medium",
                        lineHeight: 16,
                        color: "text-strong",
                        noWrap: true,
                        dir: "ltr",
                    }),
                ]
            )
        );
    }

    ctx.AddSlot({
        id: "sidebar-footer",
        at: "sidebar.section",
        order: 100,
        render: (v) =>
            v.Memo("oob-sidebar-footer", [changed.Version(), Theme.IsDark() ? "dark" : "light", Theme.Current().id].join(":"), () =>
                ui.col({ key: "plugin-sidebar-footer", w: "full", px: 8, py: 8, gap: 6 }, [
                    ui.row({ key: "sidebar-brand-links", gap: 6, align: "center", wrap: true }, [
                        brandLink(v, "sidebar-discord-btn", "Discord", "https://discord.gg/ojailbreaks", "accent"),
                        brandLink(v, "sidebar-website-btn", "ojailbreaks", "https://ojailbreaks.com", "status-success"),
                        v.Memo("oob-brand-whats-new", [changed.Version(), Theme.IsDark() ? "dark" : "light", Theme.Current().id].join(":"), () =>
                            ui.row(
                                {
                                    key: "sidebar-whats-new-btn",
                                    role: "button",
                                    label: "What's new",
                                    help: "What's new in oobliterated",
                                    helpSide: "top",
                                    minH: 28,
                                    px: 8,
                                    py: 4,
                                    radius: 8,
                                    gap: 6,
                                    align: "center",
                                    border: "border-base",
                                    borderWidth: 1,
                                    fill: "bg-weak",
                                    hover: "surface-hover",
                                    press: "surface-press",
                                    hoverTransition: "instant",
                                    onPress: () => run("news.open"),
                                },
                                [
                                    ui.box({ key: "sidebar-whats-new-glyph", w: 8, h: 8, radius: 4, fill: "status-success" }),
                                    ui.text("What's new", {
                                        key: "sidebar-whats-new-label",
                                        size: 12,
                                        weight: "medium",
                                        lineHeight: 16,
                                        color: "text-strong",
                                        noWrap: true,
                                        dir: "ltr",
                                    }),
                                ]
                            )
                        ),
                    ]),
                ])
            ),
    });

    ctx.AddSlot({
        id: "split-dock",
        at: "new-session.composer.after",
        order: 10,
        render: (v) => renderDock(v, "split"),
    });

});
