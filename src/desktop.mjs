// SPDX-License-Identifier: AGPL-3.0-only
// Available only in the Windows wrapper. The web edition uses the browser's file APIs.
const bridge = globalThis.chrome?.webview;
export const desktop = !!bridge;
let pending = false, lastDirty = null;
function toB64(bytes) {
  if (bytes.toBase64) return bytes.toBase64();
  let s = "";
  for (let i = 0; i < bytes.length; i += 16384) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 16384));
  return btoa(s);
}
function fromB64(str) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(str);
  const bin = atob(str), out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
export function send(message, bytes) {
  if (!desktop || pending) return false;
  if (bytes) message += "\n" + toB64(bytes);
  pending = true;
  bridge.postMessage(message);
  return true;
}
export function detach() { bridge?.postMessage("detach"); }
export function modified(value) {
  const next = !!value;
  if (!bridge || next === lastDirty) return;
  lastDirty = next;
  bridge.postMessage(next ? "dirty" : "clean");
}
export function connect(receive) {
  if (!desktop) return;
  bridge.addEventListener("message", event => {
    pending = false;
    const raw = event.data;
    const n1 = raw.indexOf("\n");
    const action = n1 < 0 ? raw : raw.slice(0, n1);
    if (action === "notices") return receive(action, raw.slice(8));
    const n2 = n1 < 0 ? -1 : raw.indexOf("\n", n1 + 1);
    const name = n1 < 0 ? undefined : n2 < 0 ? raw.slice(n1 + 1) : raw.slice(n1 + 1, n2);
    const value = n2 < 0 ? undefined : raw.slice(n2 + 1);
    if (action === "managed") return receive(action,name,fromB64(value));
    if (action === "file") receive(action, new File([value ? fromB64(value) : new Uint8Array()], name));
    else receive(action, name, value);
  });
  bridge.postMessage("ready");
}
