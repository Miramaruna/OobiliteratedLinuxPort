#!/usr/bin/env python3
"""Replace one entry of a PSBC v3 module's delta string table and fix its FNV-1a checksum.

usage: patch-psbc-string.py FILE INDEX NEW_VALUE

The header is `PSBC` + u32 version (3) + u64 format id + u64 checksum, then the module name
(varint length + UTF-8), the source (varint length + UTF-8), a flags byte (bit 2: the source is
stripped), the string table (`varint text_len`, UTF-8 text, `varint count`, `varint` end deltas)
and the rest of the module. The checksum is FNV-1a (64-bit) over every byte after the header.
"""

import struct
import sys


def read_varint(buf, pos):
    value = 0
    shift = 0
    while True:
        byte = buf[pos]
        pos += 1
        value |= (byte & 0x7F) << shift
        if not byte & 0x80:
            return value, pos
        shift += 7


def write_varint(value):
    out = bytearray()
    while True:
        byte = value & 0x7F
        value >>= 7
        if value:
            out.append(byte | 0x80)
        else:
            out.append(byte)
            return bytes(out)


def fnv1a64(data):
    h = 0xCBF29CE484222325
    for byte in data:
        h ^= byte
        h = (h * 0x100000001B3) & 0xFFFFFFFFFFFFFFFF
    return h


def main():
    if len(sys.argv) != 4:
        raise SystemExit(__doc__)
    path, index, new_value = sys.argv[1], int(sys.argv[2]), sys.argv[3]
    data = open(path, "rb").read()
    if data[:4] != b"PSBC" or struct.unpack("<I", data[4:8])[0] != 3:
        raise SystemExit(f"{path}: not a PSBC v3 module")

    pos = 24
    name_len, pos = read_varint(data, pos)
    pos += name_len
    src_len, pos = read_varint(data, pos)
    pos += src_len
    flags = data[pos]
    pos += 1
    if flags & 2:
        _, pos = read_varint(data, pos)
    table_start = pos

    text_len, pos = read_varint(data, pos)
    text = data[pos : pos + text_len]
    pos += text_len
    count, pos = read_varint(data, pos)
    ends = []
    total = 0
    for _ in range(count):
        delta, pos = read_varint(data, pos)
        total += delta
        ends.append(total)
    table_end = pos
    if not 0 <= index < count:
        raise SystemExit(f"string index {index} out of range (0..{count - 1})")

    strings = []
    start = 0
    for end in ends:
        strings.append(text[start:end])
        start = end
    old = strings[index].decode("utf-8")
    strings[index] = new_value.encode("utf-8")

    new_text = b"".join(strings)
    table = write_varint(len(new_text)) + new_text + write_varint(count)
    prev = 0
    for value in strings:
        table += write_varint(len(value))
        prev += len(value)

    payload = data[24:table_start] + table + data[table_end:]
    out = b"PSBC" + struct.pack("<I", 3) + data[8:16] + struct.pack("<Q", fnv1a64(payload)) + payload
    open(path, "wb").write(out)
    print(f"{path}: string[{index}] {old!r} -> {new_value!r}; {len(data)} -> {len(out)} bytes")


if __name__ == "__main__":
    main()
