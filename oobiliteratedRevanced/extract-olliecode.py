#!/usr/bin/env python3
"""Extract the fork's `olliecode` Psychoscript plugin from oobliterated.exe.

The fork embeds its built-in plugins as precompiled `.psbc` bytecode (PSBC v3) in the
binary's `.rdata`. Each blob starts with the 24-byte header
`PSBC | u32 version | u64 format_id | u64 fnv1a_checksum`; the checksum is FNV-1a over the
payload that follows the header, so the blob end is found by scanning until the running
FNV-1a equals the stored checksum.

The plugin's `plugin.toml` is embedded as a plain string (`#:schema ../plugin.schema.json`
... `id = "olliecode"`). Its modules are the `.psbc` blobs located between the `olliecode`
manifest and the next plugin manifest (`pairing`).

Usage: python3 extract-olliecode.py <oobliterated.exe> <out_dir>
"""
import json
import os
import re
import struct
import sys

FNV_OFF = 0xCBF29CE484222325
FNV_PRIME = 0x100000001B3
MAGIC = b"PSBC"
VERSION = 3
HEADER = 24


def read_var(b, i):
    r = 0
    s = 0
    while True:
        x = b[i]
        i += 1
        r |= (x & 0x7F) << s
        if not x & 0x80:
            break
        s += 7
    return r, i


def find_blobs(data):
    blobs = []
    for m in re.finditer(MAGIC, data):
        o = m.start()
        if o + HEADER > len(data):
            continue
        ver = struct.unpack_from("<I", data, o + 4)[0]
        if ver != VERSION:
            continue
        fid, chk = struct.unpack_from("<QQ", data, o + 8)
        h = FNV_OFF
        end = None
        lim = min(len(data), o + HEADER + 2_000_000)
        for i in range(o + HEADER, lim):
            h ^= data[i]
            h = (h * FNV_PRIME) & 0xFFFFFFFFFFFFFFFF
            if h == chk:
                end = i + 1
                break
        if not end:
            continue
        payload = data[o + HEADER:end]
        try:
            nlen, i = read_var(payload, 0)
            name = payload[i:i + nlen].decode("utf-8", "replace")
            i += nlen
            slen, i = read_var(payload, i)
            i += slen
            flags = payload[i] if i < len(payload) else None
        except Exception:
            name, slen, flags = "?", -1, None
        blobs.append(dict(off=o, len=end - o, name=name, srclen=slen, flags=flags, format_id=fid))
    return blobs


def find_manifests(data):
    out = []
    for m in re.finditer(rb"#:schema \.\./plugin\.schema\.json", data):
        o = m.start()
        seg = data[o:o + 1200].split(b"\x00")[0].decode("utf-8", "replace")
        mid = re.search(r'id = "([^"]+)"', seg)
        out.append((o, mid.group(1) if mid else "?"))
    return out


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(2)
    exe, out = sys.argv[1], sys.argv[2]
    data = open(exe, "rb").read()
    manifests = find_manifests(data)
    idx = next(i for i, (_, pid) in enumerate(manifests) if pid == "olliecode")
    start = manifests[idx][0]
    end = manifests[idx + 1][0] if idx + 1 < len(manifests) else len(data)
    blobs = [b for b in find_blobs(data) if start < b["off"] < end]

    os.makedirs(os.path.join(out, "psbc"), exist_ok=True)
    mstart = data.rfind(b"#:schema", 0, data.find(b'id = "olliecode"'))
    mend = data.find(b"\x00", mstart)
    open(os.path.join(out, "plugin.toml"), "w").write(data[mstart:mend].decode("utf-8"))
    for b in blobs:
        open(os.path.join(out, "psbc", b["name"] + ".psbc"), "wb").write(data[b["off"]:b["off"] + b["len"]])
    print(json.dumps({"plugin": "olliecode", "manifest_at": start, "blobs": [(b["name"], b["len"]) for b in blobs]}, indent=1))


if __name__ == "__main__":
    main()
