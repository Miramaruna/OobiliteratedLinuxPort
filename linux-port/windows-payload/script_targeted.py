#!/usr/bin/env python3
"""Headless targeted C export for IDA (idat): only functions that touch fork-specific strings.

Instead of decompiling all 448k functions, this collects functions that reference strings
mentioning the fork's features (olliecode, agentkit, freebuff, oobliterated, ojailbreaks,
draft-split-dock, freecode, freepi, qoder, abliterated, warp, ...) and decompiles only those.

Usage (IDA GUI closed):
    cd /home/mirtemir/WORKSTUFF/OOBILITERATEDLINUXPORT/linux-port/windows-payload
    /home/mirtemir/ida-pro-9.4/idat -A -L/tmp/oob_fork_idat.log -S"script_targeted.py" oobliterated.exe
    # optional: -S"script_targeted.py /tmp/fork.c"
"""
import gc
import time

import ida_funcs
import ida_hexrays
import ida_idp
import ida_loader
import ida_pro
import idautils
import idc

KEYWORDS = [
    "olliecode", "agentkit", "freebuff", "oobliterated", "ojailbreaks", "draft-split-dock",
    "freecode", "freepi", "qoder", "abliterated", "warp", "oob-", "sidebar-brand-links",
    "plugin-sidebar-footer", "olliecodeuiv2", "oobliterated-whisper", "freebuff_wire",
    "oob-at", "oob-sort", "oob-ring", "oob-discord", "oob-opens-out", "oobliterated-voice",
    "olliecode-", "oobliterated-", "freebuff-", "agentkit_", "agentkit-",
]


def log(msg):
    print(msg, flush=True)


def init_hexrays():
    decompilers = {
        ida_idp.PLFM_386: "hexx64",
        ida_idp.PLFM_ARM: "hexarm",
        ida_idp.PLFM_PPC: "hexppc",
        ida_idp.PLFM_MIPS: "hexmips",
        ida_idp.PLFM_RISCV: "hexrv",
    }
    name = decompilers.get(ida_idp.ph.id)
    if not name:
        log("No known decompiler for processor id %d" % ida_idp.ph.id)
        return False
    if not ida_loader.load_plugin(name):
        log("Could not load plugin '%s'" % name)
        return False
    if not ida_hexrays.init_hexrays_plugin():
        log("Could not initialize decompiler '%s'" % name)
        return False
    return True


def main():
    args = list(idc.ARGV)
    log("ARGV: %s" % args)
    db_path = ida_loader.get_path(ida_loader.PATH_TYPE_IDB)
    out_path = db_path[:-4] + ".fork.c" if db_path.lower().endswith(".i64") else db_path + ".fork.c"
    if len(args) >= 2 and args[1]:
        out_path = args[1]
    log("Database : %s" % db_path)
    log("Output   : %s" % out_path)

    t0 = time.time()
    if not init_hexrays():
        log("FATAL: decompiler init failed - aborting")
        ida_pro.qexit(1)

    # Collect functions referencing fork strings.
    funcs = {}
    strings = 0
    matched = 0
    for s in idautils.Strings():
        strings += 1
        try:
            text = str(s).lower()
        except Exception:
            continue
        if not any(k in text for k in KEYWORDS):
            continue
        matched += 1
        for x in idautils.XrefsTo(s.ea):
            f = ida_funcs.get_func(x.frm)
            if f is not None:
                funcs[f.start_ea] = True
    log("Strings: %d, fork strings: %d, functions referencing them: %d (%.1fs)" % (
        strings, matched, len(funcs), time.time() - t0))

    ealist = sorted(funcs.keys())
    outfile = open(out_path, "w", buffering=256 * 1024)
    ok = failed = 0
    try:
        outfile.write("// Targeted decompilation: functions referencing fork-specific strings\n")
        outfile.write("// source: %s\n// functions: %d\n\n" % (db_path, len(ealist)))
        for i, ea in enumerate(ealist):
            name = ida_funcs.get_func_name(ea) or ("sub_%X" % ea)
            try:
                cf = ida_hexrays.decompile(ea)
                if cf is None:
                    raise RuntimeError("decompile returned nullptr")
                text = str(cf)
                ok += 1
            except Exception as e:
                failed += 1
                outfile.write("// ======================================================================\n")
                outfile.write("// FAILED {ea:#X}  {name}  ({err})\n\n".format(ea=ea, name=name, err=e))
                continue
            finally:
                cf = None
            outfile.write("// ======================================================================\n")
            outfile.write("// {ea:#X}  {name}\n".format(ea=ea, name=name))
            outfile.write(text)
            outfile.write("\n\n")
            if (i + 1) % 25 == 0 or (i + 1) == len(ealist):
                outfile.flush()
                gc.collect()
                log("[{done}/{total}] {ok} ok / {fail} failed  elapsed={dt:.0f}s".format(
                    done=i + 1, total=len(ealist), ok=ok, fail=failed, dt=time.time() - t0))
        outfile.write("// DONE: %s ok / %s failed\n" % (ok, failed))
    finally:
        outfile.close()
    log("DONE: %s ok / %s failed in %.0fs" % (ok, failed, time.time() - t0))
    ida_pro.qexit(0)


main()
