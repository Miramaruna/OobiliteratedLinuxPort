"""IDAPython: декомпилировать функции по одной в C-файл (Hex-Rays), не весь бинарь разом.

Запуск в IDA Pro с открытой базой oobliterated.exe:
  File -> Script file... (Alt+F7) -> выбрать этот файл
или в Python-консоли IDA:
  exec(open("/home/mirtemir/WORKSTUFF/OOBILITERATEDLINUXPORT/linux-port/windows-payload/script.py").read())

Результат: oobliterated.exe.decomp.c рядом с базой (дописывается, можно прерывать и запускать снова —
уже записанные функции пропускаются по списку в oobliterated.exe.decomp.done).
Огромные функции (больше MAX_INSNS инструкций) пропускаются: именно на них Hex-Rays съедает память.
"""
import os
import ida_hexrays
import ida_funcs
import ida_auto
import ida_kernwin

OUT = "/home/mirtemir/WORKSTUFF/OOBILITERATEDLINUXPORT/linux-port/windows-payload/oobliterated.exe.decomp.c"
DONE = OUT + ".done"
MAX_INSNS = 20000  # функции длиннее — пропускать (можно уменьшить, если всё равно падает)

ida_auto.auto_wait()
if not ida_hexrays.init_hexrays_plugin():
    ida_kernwin.msg("script.py: Hex-Rays decompiler недоступен\n")
else:
    done = set()
    if os.path.exists(DONE):
        with open(DONE) as f:
            done = set(line.strip() for line in f if line.strip())
    out = open(OUT, "a")
    donef = open(DONE, "a")
    funcs = list(ida_funcs.Functions())
    total = len(funcs)
    skipped = 0
    for i, ea in enumerate(funcs):
        name = ida_funcs.get_func_name(ea) or ("sub_%X" % ea)
        key = "%X" % ea
        if key in done:
            continue
        fn = ida_funcs.get_func(ea)
        if fn is not None and fn.size() > MAX_INSNS * 8:
            skipped += 1
            out.write("// %s (0x%X) skipped: too big (%d bytes)\n\n" % (name, ea, fn.size()))
            donef.write(key + "\n")
            continue
        try:
            cf = ida_hexrays.decompile(ea)
            if cf:
                out.write("// %s (0x%X)\n%s\n\n" % (name, ea, str(cf)))
            else:
                out.write("// %s (0x%X) decompile returned None\n\n" % (name, ea))
        except Exception as e:
            out.write("// %s (0x%X) failed: %s\n\n" % (name, ea, e))
        out.flush()
        donef.write(key + "\n")
        donef.flush()
        if i % 50 == 0:
            ida_kernwin.msg("script.py: %d/%d (skipped big: %d)\n" % (i, total, skipped))
    out.close()
    donef.close()
    ida_kernwin.msg("script.py: готово, %d функций -> %s\n" % (total, OUT))
