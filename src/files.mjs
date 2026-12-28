// SPDX-License-Identifier: AGPL-3.0-only
import { checkedDecode, decodeSlot, encodeSlot, cloneSlot, verifiedExport, SAVE_NAME, TITLE_ID } from "./slot.mjs";
import { equalBytes, check, MAX_SLOT_BYTES } from "./bytes.mjs";
import { summary, newBook } from "./editor.mjs";

function makePatch(from, to) {
  if (from.length === to.length) {
    const spans = [];
    const len = from.length;
    let i = 0;
    while (i < len) {
      while (i + 3 < len && from[i] === to[i] && from[i + 1] === to[i + 1] && from[i + 2] === to[i + 2] && from[i + 3] === to[i + 3]) i += 4;
      while (i < len && from[i] === to[i]) i++;
      if (i >= len) break;
      const start = i;
      while (i < len) {
        if (from[i] !== to[i]) { i++; continue; }
        let same = 0;
        while (i + same < len && from[i + same] === to[i + same] && same < 16) same++;
        if (same >= 16 || i + same >= len) break;
        i += same;
      }
      spans.push([start, from.slice(start, i)]);
    }
    return { spans };
  }
  const minLen = Math.min(from.length, to.length);
  let start = 0;
  while (start < minLen && from[start] === to[start]) start++;
  let fEnd = from.length, tEnd = to.length;
  while (fEnd > start && tEnd > start && from[fEnd - 1] === to[tEnd - 1]) { fEnd--; tEnd--; }
  return { start, suffix: from.length - fEnd, data: from.slice(start, fEnd) };
}
function patchBytes(patch) {
  if (!patch.spans) return patch.data.byteLength;
  let total = 0;
  for (let i = 0; i < patch.spans.length; i++) total += patch.spans[i][1].byteLength + 16;
  return total;
}
function applyPatch(current, patch) {
  if (patch.spans) {
    const out = current.slice();
    for (let i = 0; i < patch.spans.length; i++) out.set(patch.spans[i][1], patch.spans[i][0]);
    return out;
  }
  const tailStart = current.length - patch.suffix;
  const out = new Uint8Array(patch.start + patch.data.length + patch.suffix);
  out.set(current.subarray(0, patch.start), 0);
  out.set(patch.data, patch.start);
  out.set(current.subarray(tailStart), patch.start + patch.data.length);
  return out;
}

// Snapshot history stores compact byte diffs against immutable serialized copies.
export class Session {
  constructor(initial = newBook(), source = null) {
    const bytes = verifiedExport(initial);
    this.reset(bytes, source);
  }
  reset(bytes, source = null) {
    const input = new Uint8Array(bytes);
    const state = checkedDecode(input);
    this.source = source;
    this.state = state;
    this.undoStack = [];
    this.redoStack = [];
    this.original = this.bytes = this.saved = input;
    this.start = summary(state);
  }
  get dirty() { return !equalBytes(this.saved, this.bytes); }
  apply(label, action) {
    const candidate = cloneSlot(this.state);
    action(candidate);
    return this.replace(label,candidate);
  }
  replace(label,candidate) {
    const bytes = encodeSlot(candidate);
    if (equalBytes(this.bytes, bytes)) return false;
    this.undoStack.push({ label, patch: makePatch(this.bytes, bytes) });
    // Keep a long undo history while bounding total memory on large bulk edits.
    let retained = 0;
    for (let i = this.undoStack.length - 1; i >= 0; i--) {
      retained += patchBytes(this.undoStack[i].patch) + 64;
      if (retained > 32 * 1024 * 1024 || this.undoStack.length - i > 60) {
        this.undoStack.splice(0, i + 1);
        break;
      }
    }
    this.redoStack = [];
    this.bytes = bytes;
    this.state = candidate;
    return true;
  }
  step(reverse = true) {
    const [past, next] = reverse ? [this.undoStack, this.redoStack] : [this.redoStack, this.undoStack];
    if (!past.length) return "";
    const entry = past.pop();
    const restored = applyPatch(this.bytes, entry.patch);
    next.push({ label: entry.label, patch: makePatch(this.bytes, restored) });
    this.state = decodeSlot(restored);
    this.bytes = restored;
    return entry.label;
  }
  export() {
    const output = verifiedExport(this.state);
    check(equalBytes(output, this.bytes), "This edit could not be verified. Undo it before exporting.");
    return output;
  }
}

export async function readSave(file) {
  check(file && Number.isSafeInteger(file.size) && file.size >= 0 && file.size <= MAX_SLOT_BYTES,
    "Select a Slot00 save smaller than 16 MiB. Game packages are not needed.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  check(bytes.length === file.size, "This file changed during reading. Close the game and try again.");
  return bytes;
}
async function tryFile(dir, name) {
  try { return await dir.getFileHandle(name); }
  catch (e) { if (e.name === "NotFoundError") return null; throw e; }
}
async function writeChecked(handle, bytes) {
  const stream = await handle.createWritable();
  try { await stream.write(bytes); await stream.close(); }
  catch (e) { try { await stream.abort(); } catch {} throw e; }
  const result = await readSave(await handle.getFile());
  check(equalBytes(bytes, result), "Written file differs from its preview. Check the backup before you play.");
}
// Call only in direct response to approval in the export dialog.
export async function install(dir, bytes, now = new Date()) {
  check(dir.name.toUpperCase() === TITLE_ID, "Select the game folder named " + TITLE_ID + " in Lichii’s save directory.");
  checkedDecode(bytes);
  let handle = await tryFile(dir, SAVE_NAME);
  const before = handle ? await readSave(await handle.getFile()) : null;
  if (before && equalBytes(before, bytes)) return { unchanged: true, backup: "" };
  let backup = "";
  if (before) {
    const stem = "Fieldbook-" + now.toISOString().replace(/[.:]/g, "-");
    backup = stem + ".bak";
    for (let n = 1; await tryFile(dir, backup); n++) {
      check(n < 100, "Choose another time to save. There are too many backups with the same name.");
      backup = stem + "-" + n + ".bak";
    }
    await writeChecked(await dir.getFileHandle(backup, { create: true }), before);
    const current = await readSave(await (await dir.getFileHandle(SAVE_NAME)).getFile());
    check(equalBytes(before, current), "Slot00 changed during backup. Close the game and reopen its save.");
  } else {
    check(!await tryFile(dir, SAVE_NAME), "A new Slot00 appeared. Close the game and check its save.");
    handle = await dir.getFileHandle(SAVE_NAME, { create: true });
  }
  try { await writeChecked(handle, bytes); }
  catch (e) {
    throw new Error(e.message + (backup ? " The original is in " + backup + "." : ""));
  }
  return { unchanged: false, backup };
}

export function download(bytes, name = SAVE_NAME) {
  const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
