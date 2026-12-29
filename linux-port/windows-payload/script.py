#!/usr/bin/env python3
"""Headless per-function C export for IDA (idat) — oobliterated.exe.

Run from the exe's directory (IDA GUI must be closed so the database is not locked):

    cd /home/mirtemir/WORKSTUFF/OOBILITERATEDLINUXPORT/linux-port/windows-payload
    /home/mirtemir/ida-pro-9.4/idat -A -L/tmp/idat_log.txt -S"script.py" oobliterated.exe

Optional arguments go inside the -S string:

    -S"script.py /tmp/out.c 25"      # first 25 functions into /tmp/out.c (smoke test)
    -S"script.py /tmp/out.c"         # all functions into /tmp/out.c

Defaults: output = <db>.decomp.c next to the database (oobliterated.exe.i64 -> oobliterated.exe.decomp.c).

What it does:
  - opens the existing database (.i64) as saved by IDA, does not rebuild analysis;
  - loads the Hex-Rays decompiler plugin manually (idat does not load it for -S scripts);
  - decompiles one function at a time, streams pseudocode to the .c file;
  - skips huge functions (more than MAX_INSNS instructions) — they are what makes Hex-Rays eat RAM;
  - survives per-function failures, prints progress + ETA to stdout;
  - resumable: already exported functions are skipped via the <out>.done list (append mode).
"""
import gc
import os
import time

import ida_auto
import ida_funcs
import ida_hexrays
import ida_idp
import ida_loader
import ida_pro
import idautils
import idc

MAX_INSNS = 20000  # functions bigger than this are skipped (lower it if idat still runs out of memory)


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


def default_out_path(db_path):
    for suffix in (".i64", ".idb"):
        if db_path.lower().endswith(suffix):
            return db_path[: -len(suffix)] + ".decomp.c"
    return db_path + ".decomp.c"


def main():
    args = list(idc.ARGV)
    log("ARGV: %s" % args)
    db_path = ida_loader.get_path(ida_loader.PATH_TYPE_IDB)
    out_path = default_out_path(db_path)
    max_funcs = None
    start = 0
    if len(args) >= 2 and args[1]:
        out_path = args[1]
    if len(args) >= 3 and args[2]:
        try:
            max_funcs = int(args[2])
        except ValueError:
            log("WARNING: could not parse max_funcs %r, ignoring" % args[2])
    if len(args) >= 4 and args[3]:
        try:
            start = int(args[3])
        except ValueError:
            log("WARNING: could not parse start %r, ignoring" % args[3])

    done_path = out_path + ".done"
    done = set()
    if os.path.exists(done_path):
        with open(done_path) as f:
            done = set(line.strip() for line in f if line.strip())
    skip_path = out_path + ".skip"
    skip = set()
    if os.path.exists(skip_path):
        with open(skip_path) as f:
            skip = set(line.strip().upper() for line in f if line.strip())

    log("Database : %s" % db_path)
    log("Output   : %s" % out_path)
    log("Resume   : %d functions already done" % len(done))
    if max_funcs:
        log("Limit    : first %s functions" % max_funcs)

    t0 = time.time()
    try:
        if not ida_auto.auto_is_ok():
            log("auto-analysis queue non-empty - proceeding with the loaded database")
    except Exception as e:
        log("WARNING: auto-analysis check failed (%s) - continuing" % e)

    if not init_hexrays():
        log("FATAL: decompiler init failed - aborting")
        ida_pro.qexit(1)

    funcs = list(idautils.Functions())
    total = len(funcs)
    log("Functions in database: %s" % total)
    if total == 0:
        log("FATAL: no functions found - aborting")
        ida_pro.qexit(1)
    if max_funcs:
        total = min(total, max_funcs)
    if start:
        log("Start    : function index %d" % start)

    ok = 0
    failed = 0
    skipped = 0
    outfile = open(out_path, "a", buffering=256 * 1024)
    donefile = open(done_path, "a")
    try:
        for i in range(start, total):
            ea = funcs[i]
            key = "%X" % ea
            if key in done:
                continue
            name = ida_funcs.get_func_name(ea) or "sub_%X" % ea
            if key in skip:
                skipped += 1
                outfile.write("// ======================================================================\n")
                outfile.write("// SKIPPED {ea:#X}  {name}  (in skip list: Hex-Rays hangs)\n\n".format(ea=ea, name=name))
                donefile.write(key + "\n")
                continue
            fn = ida_funcs.get_func(ea)
            if fn is not None and fn.size() > MAX_INSNS * 8:
                skipped += 1
                outfile.write("// ======================================================================\n")
                outfile.write("// SKIPPED {ea:#X}  {name}  (too big: {size} bytes)\n\n".format(ea=ea, name=name, size=fn.size()))
                donefile.write(key + "\n")
                continue
            try:
                with open(out_path + ".current", "w") as cur:
                    cur.write("%s %X %s\n" % (key, ea, name))
                cf = ida_hexrays.decompile(ea)
                if cf is None:
                    raise RuntimeError("decompile returned nullptr")
                text = str(cf)
                ok += 1
            except Exception as e:
                failed += 1
                outfile.write("// ======================================================================\n")
                outfile.write("// FAILED {ea:#X}  {name}  ({err})\n\n".format(ea=ea, name=name, err=e))
                donefile.write(key + "\n")
                if i % 500 == 0:
                    outfile.flush()
                    donefile.flush()
                continue
            finally:
                cf = None

            outfile.write("// ======================================================================\n")
            outfile.write("// {ea:#X}  {name}\n".format(ea=ea, name=name))
            outfile.write(text)
            outfile.write("\n\n")
            donefile.write(key + "\n")

            if (i + 1) % 50 == 0 or (i + 1) == total:
                outfile.flush()
                donefile.flush()
                gc.collect()
                dt = time.time() - t0
                processed = ok + failed + skipped
                rate = processed / dt if dt > 0 else 0
                eta = (total - i - 1) / rate if rate > 0 else 0
                log("[{done}/{total}] {ok} ok / {fail} failed / {skip} skipped  elapsed={dt:.0f}s  eta={eta:.0f}s".format(
                    done=i + 1, total=total, ok=ok, fail=failed, skip=skipped, dt=dt, eta=eta))

        outfile.write("// ======================================================================\n")
        outfile.write("// DONE: %s ok / %s failed / %s skipped\n" % (ok, failed, skipped))
    finally:
        outfile.close()
        donefile.close()

    log("DONE: %s ok / %s failed / %s skipped in %.0fs" % (ok, failed, skipped, time.time() - t0))
    ida_pro.qexit(0)


main()
