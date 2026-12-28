// SPDX-License-Identifier: AGPL-3.0-only
// Small, bounded little-endian binary primitives for browser and Node.
export const MAX_SLOT_BYTES = 16 * 1024 * 1024;
export const UNSET = 2147483647;

export function check(condition, message) {
  if (!condition) throw new Error(message);
}

export function integer(value, min, max, name = "Value") {
  check(Number.isSafeInteger(value) && value >= min && value <= max,
    name + " must be a whole number from " + min + " to " + max + ".");
  return value;
}

export function equalBytes(a, b) {
  if (a === b) return true;
  const len = a.length;
  if (len !== b.length) return false;
  if ((a.byteOffset & 3) === 0 && (b.byteOffset & 3) === 0) {
    const n4 = len >>> 2;
    const ua = new Uint32Array(a.buffer, a.byteOffset, n4);
    const ub = new Uint32Array(b.buffer, b.byteOffset, n4);
    for (let i = 0; i < n4; i++) if (ua[i] !== ub[i]) return false;
    for (let i = n4 << 2; i < len; i++) if (a[i] !== b[i]) return false;
    return true;
  }
  for (let i = 0; i < len; i++) if (a[i] !== b[i]) return false;
  return true;
}

function decodeNarrow(d, start, count) {
  if (count <= 4096) return String.fromCharCode.apply(null, d.subarray(start, start + count));
  let text = "";
  for (let offset = 0; offset < count; offset += 4096) {
    text += String.fromCharCode.apply(null, d.subarray(start + offset, start + Math.min(count, offset + 4096)));
  }
  return text;
}

const utf16Buf = new Uint16Array(4096);
function decodeWide(d, start, count) {
  let text = "";
  for (let offset = 0; offset < count; offset += 4096) {
    const n = Math.min(4096, count - offset);
    let p = start + offset * 2;
    for (let i = 0; i < n; i++, p += 2) utf16Buf[i] = d[p] | (d[p + 1] << 8);
    text += String.fromCharCode.apply(null, n === 4096 ? utf16Buf : utf16Buf.subarray(0, n));
  }
  return text;
}

// Fast-path matcher for the four most repeated ASCII keys in Slot00 saves.
function matchHotString(d, p, len) {
  const c0 = d[p];
  if (len === 5 && c0 === 78 && d[p + 1] === 111 && d[p + 2] === 110 && d[p + 3] === 101 && d[p + 4] === 0) return "None";
  if (len === 11 && c0 === 67 && d[p + 1] === 108 && d[p + 2] === 101 && d[p + 3] === 97 && d[p + 4] === 114 &&
      d[p + 5] === 67 && d[p + 6] === 111 && d[p + 7] === 117 && d[p + 8] === 110 && d[p + 9] === 116 && d[p + 10] === 0) return "ClearCount";
  if (len === 12) {
    if (c0 === 79 && d[p + 1] === 114 && d[p + 2] === 100 && d[p + 3] === 101 && d[p + 4] === 114 && d[p + 5] === 78 &&
        d[p + 6] === 117 && d[p + 7] === 109 && d[p + 8] === 98 && d[p + 9] === 101 && d[p + 10] === 114 && d[p + 11] === 0) return "OrderNumber";
    if (c0 === 80 && d[p + 1] === 108 && d[p + 2] === 97 && d[p + 3] === 121 && d[p + 4] === 101 && d[p + 5] === 114 &&
        d[p + 6] === 67 && d[p + 7] === 111 && d[p + 8] === 108 && d[p + 9] === 111 && d[p + 10] === 114 && d[p + 11] === 0) return "PlayerColor";
  }
  return null;
}

export class Reader {
  constructor(input) {
    this.data = input instanceof Uint8Array ? input : new Uint8Array(input);
    check(this.data.byteLength <= MAX_SLOT_BYTES, "This file is too large. Choose Slot00 from the save folder.");
    this.view = new DataView(this.data.buffer, this.data.byteOffset, this.data.byteLength);
    this.p = 0;
  }
  take(size) {
    const p = this.p;
    check(Number.isInteger(size) && size >= 0 && p + size <= this.data.length,
      "Incomplete save at byte " + p + ". Choose a complete Slot00.");
    this.p = p + size;
    return this.data.subarray(p, this.p);
  }
  i() {
    const p = this.p;
    if (p + 4 > this.data.length) throw new Error("The save ends inside a number.");
    this.p = p + 4;
    return this.view.getInt32(p, true);
  }
  byte() {
    const p = this.p;
    check(p < this.data.length, "Incomplete save at byte " + p + ". Choose a complete Slot00.");
    this.p = p + 1;
    return this.data[p];
  }
  long() {
    const start = this.p;
    check(start + 8 <= this.data.length, "Incomplete save at byte " + start + ". Choose a complete Slot00.");
    this.p = start + 8;
    return this.view.getBigInt64(start, true);
  }
  count(max, name) {
    const v = this.i();
    check(v >= 0 && v <= max, "Unsupported " + name + " count at byte " + (this.p - 4) + ".");
    return v;
  }
  values(count) {
    const out = new Array(count);
    for (let i = 0; i < count; i++) out[i] = this.i();
    return out;
  }
  // Preserve noncanonical encodings per field, including wide Latin names.
  text(row, field) {
    const start = this.p;
    const length = this.i();
    if (length === 0) return (row[field] = "");
    const d = this.data;
    if (length > 0) {
      check(length <= 262144, "Invalid text length at byte " + start + ".");
      const p = this.p;
      const end = p + length;
      check(end <= d.length, "Incomplete save at byte " + p + ". Choose a complete Slot00.");
      this.p = end;
      if (length === 5 || length === 11 || length === 12) {
        const hot = matchHotString(d, p, length);
        if (hot !== null) return (row[field] = hot);
      }
      check(d[end - 1] === 0, "Unterminated save text at byte " + start + ".");
      const chars = length - 1;
      let mask = 0;
      for (let i = p, stop = end - 1; i < stop; i++) mask |= d[i];
      const value = chars ? decodeNarrow(d, p, chars) : "";
      if (length === 1 || (mask & 128)) {
        (row.originalText ??= Object.create(null))[field] =
          { value, bytes: d.subarray(start, end) };
      }
      row[field] = value;
      return value;
    }
    const count = -length;
    check(count <= 262144, "Invalid text length at byte " + start + ".");
    const p = this.p;
    const byteLen = count * 2;
    const end = p + byteLen;
    check(end <= d.length, "Incomplete save at byte " + p + ". Choose a complete Slot00.");
    this.p = end;
    check(d[end - 1] === 0 && d[end - 2] === 0, "Unterminated save text at byte " + start + ".");
    const value = count > 1 ? decodeWide(d, p, count - 1) : "";
    (row.originalText ??= Object.create(null))[field] =
      { value, bytes: d.subarray(start, end) };
    row[field] = value;
    return value;
  }
  tag(label, version = 1) {
    const at = this.p;
    const d = this.data;
    check(at + 8 <= d.length, "Incomplete save at byte " + at + ". Choose a complete Slot00.");
    const ok = d[at] === label.charCodeAt(3) && d[at + 1] === label.charCodeAt(2) &&
      d[at + 2] === label.charCodeAt(1) && d[at + 3] === label.charCodeAt(0) &&
      this.view.getInt32(at + 4, true) === version;
    this.p = at + 8;
    check(ok, "Expected the " + label + " section (v" + version + ") at byte " + at + ". This save format is unsupported.");
  }
  // Keep opaque data between sections untouched. Only accept the complete versioned tag.
  until(label, version = 1, min = 0) {
    const b0 = label.charCodeAt(3), b1 = label.charCodeAt(2), b2 = label.charCodeAt(1), b3 = label.charCodeAt(0);
    const d = this.data;
    const limit = d.length - 8;
    let start = this.p + min;
    while (start <= limit) {
      const p = d.indexOf(b0, start);
      if (p < 0 || p > limit) break;
      if (d[p + 1] === b1 && d[p + 2] === b2 && d[p + 3] === b3 && this.view.getInt32(p + 4, true) === version) {
        return this.take(p - this.p);
      }
      start = p + 1;
    }
    throw new Error("No compatible " + label + " section was found. Choose an intact save.");
  }
}

export class Writer {
  constructor(size = 356000) {
    this.data = new Uint8Array(size);
    this.view = new DataView(this.data.buffer);
    this.p = 0;
  }
  space(size) {
    const p = this.p;
    const next = p + size;
    if (next > this.data.length) {
      check(next <= MAX_SLOT_BYTES, "Save would exceed the supported file size.");
      const fresh = new Uint8Array(Math.min(MAX_SLOT_BYTES, Math.max(next, this.data.length * 2)));
      fresh.set(this.data);
      this.data = fresh;
      this.view = new DataView(fresh.buffer);
    }
    this.p = next;
    return p;
  }
  raw(data) {
    const p = this.space(data.length);
    this.data.set(data, p);
    return this;
  }
  i(n) {
    if (!Number.isInteger(n) || n < -2147483648 || n > 2147483647) throw new Error("Invalid signed 32-bit value.");
    const p = this.space(4);
    this.view.setInt32(p, n, true);
    return this;
  }
  byte(n) {
    const p = this.space(1);
    this.data[p] = integer(n, 0, 255, "Byte");
    return this;
  }
  long(n) {
    const p = this.space(8);
    check(typeof n === "bigint" && BigInt.asIntN(64, n) === n, "Timestamp out of range.");
    this.view.setBigInt64(p, n, true);
    return this;
  }
  values(values) {
    const len = values.length;
    for (let i = 0; i < len; i++) this.i(values[i]);
    return this;
  }
  string(value) {
    check(typeof value === "string" && value.length < 262144, "Invalid text field.");
    const len = value.length;
    if (!len) return this.i(0);
    const count = len + 1;
    const base = this.p;
    const p = this.space(4 + count);
    this.view.setInt32(p, count, true);
    const d = this.data;
    const s = p + 4;
    for (let i = 0; i < len; i++) {
      const c = value.charCodeAt(i);
      if (c > 127) {
        this.p = base;
        const wp = this.space(4 + count * 2);
        const v = this.view;
        v.setInt32(wp, -count, true);
        const ws = wp + 4;
        for (let j = 0; j < len; j++) v.setUint16(ws + j * 2, value.charCodeAt(j), true);
        v.setUint16(ws + len * 2, 0, true);
        return this;
      }
      d[s + i] = c;
    }
    d[s + len] = 0;
    return this;
  }
  text(row, field) {
    const old = row.originalText?.[field];
    return old && old.value === row[field] ? this.raw(old.bytes) : this.string(row[field]);
  }
  tag(label, version = 1) {
    check(label.length === 4, "Invalid section name.");
    const p = this.space(8);
    const d = this.data;
    d[p] = label.charCodeAt(3);
    d[p + 1] = label.charCodeAt(2);
    d[p + 2] = label.charCodeAt(1);
    d[p + 3] = label.charCodeAt(0);
    this.view.setInt32(p + 4, version, true);
    return this;
  }
  finish() { return this.data.slice(0, this.p); }
}
