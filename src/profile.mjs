// SPDX-License-Identifier: AGPL-3.0-only
import { integer, check } from "./bytes.mjs";
export const colors = ["Green","Blue","Light blue","Orange","Pink","Purple","Red","Yellow"];
export const swatches = ["#45995c","#3158b0","#7acbe8","#f28a39","#e588a8","#905bbb","#d94435","#f2ce59"];
export function profileColor(s) {
  const v = new DataView(s.worldExtra.buffer,s.worldExtra.byteOffset,32);
  const order = colors.map((_,i) => v.getInt32(i*4,true));
  if (new Set(order).size !== 8 || order.some(c=>c<0||c>7) || order[0] !== s.player[13]) return -1;
  return order[0];
}
export function setColor(s,c) {
  integer(c,0,7,"Color");
  const old = profileColor(s);
  check(old !== -1, "This slot uses an unfamiliar color order. Color editing is disabled.");
  // Both of these may be views into the original buffer. Copy before writing.
  s.player = new Uint8Array(s.player);
  s.worldExtra = new Uint8Array(s.worldExtra);
  const v = new DataView(s.worldExtra.buffer);
  for (let i=0; i<8; i++) if (v.getInt32(i*4,true) === c) {
    v.setInt32(i*4,old,true);
    break;
  }
  v.setInt32(0,c,true);
  s.player[13] = c;
}
export function stat(s,i,value) {
  integer(i,0,7,"Record");
  s.stats[i] = integer(value,0,9999,"Record");
}
export function courseValue(s,c,field,value) {
  const ranges = { life:[0,10], visits:[0,100], other:[0,100], seconds:[0,2147483647] };
  check(Object.hasOwn(ranges,field),"Unknown course field.");
  s.levels[c.slot][field] = integer(value,...ranges[field],field);
  const r = s.levels[c.slot];
  if (field === "other" && r.visits < value) r.visits = value;
  if (field === "visits" && r.other > value) r.other = value;
}
export const controller = [
  ["Controls",["A","B","C"]],
  ["Egg toss",["Patient","Hasty"]],
  ["Rumble",["Strong","Default","Gentle","Off"]]
];
export function controlValue(s,i) {
  integer(i,0,2,"Control");
  if (i===0) return s.player[8];
  return new DataView(s.player.buffer,s.player.byteOffset,s.player.length).getInt32(i===1?9:18,true);
}
export function setControl(s,i,value) {
  integer(i,0,2,"Control");
  integer(value,0,controller[i][1].length-1,controller[i][0]);
  s.player = new Uint8Array(s.player);
  if (i===0) s.player[8] = value;
  else new DataView(s.player.buffer).setInt32(i===1?9:18,value,true);
}
export const extras = [
  ["Show bookmarks",["Hidden","Visible"]],
  ["Pause opens",["Pause menu","Last page"]],
  ["Mr. E’s dialogue",["Automatic","Button press"]]
];
export function optionValue(s,i) {
  integer(i,0,2,"Option");
  return s.options[i===0?0:i+3];
}
export function setOption(s,i,value) {
  integer(i,0,2,"Option");
  integer(value,0,1,extras[i][0]);
  s.options = new Uint8Array(s.options);
  s.options[i===0?0:i+3] = value;
}
export function setPlaySeconds(s,seconds) {
  const time = BigInt(integer(seconds,0,359999999,"Play time")) * 10000000n;
  const sinceEntry = s.playTicks - s.mapTicks;
  s.playTicks = time;
  s.mapTicks = sinceEntry > time ? 0n : sinceEntry < 0n ? time : time - sinceEntry;
}
