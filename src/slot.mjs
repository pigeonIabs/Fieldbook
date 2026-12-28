// SPDX-License-Identifier: AGPL-3.0-only
// Read and write the retail game's uncompressed, versioned Slot00 structure.
// Members without an editor are deliberately treated as opaque bytes.
import { check, equalBytes, Reader, Writer, UNSET } from "./bytes.mjs";
import { cards, characterKeys, chapters, courses, tools } from "./catalog.mjs";

export const TITLE_ID = "0400245021D2C000";
export const SAVE_NAME = "Slot00";
export const NO_NAME = "None";
// Local wall-clock time in 100 ns units since 0001-01-01. The game saves whole seconds.
export function ticks(now = Date.now()) {
  const wallTime = +now - new Date(now).getTimezoneOffset() * 60000;
  return (BigInt(Math.floor(wallTime / 1000)) + 62135596800n) * 10000000n;
}

const worldKeys = chapters.map(c => "World" + c.number);
const cardIds = cards.map(c => c.id);
const sortedCardIds = [...cardIds].sort((a, b) => {
  const x = a.toLowerCase(), y = b.toLowerCase();
  return x < y ? -1 : x > y ? 1 : 0;
});
const canonicalExact = new Set([...cardIds, ...characterKeys, ...tools.map(t => t.id), ...worldKeys]);
const canonicalLower = new Map();
for (const name of canonicalExact) canonicalLower.set(name.toLowerCase(), name);

function canonicalize(id) {
  return canonicalExact.has(id) ? id : (canonicalLower.get(id.toLowerCase()) ?? id);
}

function table(r, label, limit, readValue, canonical = false) {
  const count = r.count(limit, label);
  const rows = new Map();
  for (let i = 0; i < count; i++) {
    const row = {};
    const id = r.text(row, "id");
    check(id.length > 0 && id.length <= 512 && !id.includes("\0"), "Invalid identifier in " + label + ".");
    const key = canonical ? canonicalize(id) : id;
    check(!rows.has(key), "Duplicate record in " + label + ".");
    readValue(row);
    rows.set(key, row);
  }
  return rows;
}
function writeTable(w, rows, writeValue) {
  w.i(rows.size);
  for (const row of rows.values()) {
    w.text(row, "id");
    writeValue(row);
  }
}
function required(map, keys, description) {
  for (let i = 0; i < keys.length; i++) {
    check(map.has(keys[i]), "This file is missing a required " + description + " record. Choose a game v1.0.2 Slot00.");
  }
}
function validateSlot(s) {
  check(s.levels.length === courses.length, "Unsupported course count.");
  for (let i = 0; i < s.levels.length; i++) {
    check(s.levels[i].eventModes.length === 8, "Unexpected course event data.");
  }
  required(s.worlds, worldKeys, "chapter");
  required(s.characters, characterKeys, "character");
  required(s.achievements, cardIds, "discovery");
  for (const row of s.achievements.values()) {
    check(row.info.has("OrderNumber") && row.info.has("ClearCount") && row.info.has("PlayerColor"),
      "This game's discovery format differs from the supported version.");
  }
  check(s.stats.length === 8 && s.worldExtra.length >= 48, "Incomplete progress fields.");
}

export function decodeSlot(input) {
  const r = new Reader(input);
  if (!r.data.length) throw new Error("This Slot00 is empty. Use Create new save to begin after the introduction.");
  check(r.data.length >= 280000, "File is too short. Select Slot00 from this game's save directory.");
  check(r.i() === 1, "Unrecognized file. Open a standard Slot00, not a game package or ZIP.");
  r.tag("game");
  r.tag("play");
  const s = {
    spent: r.i(), tokens: r.i(), playFlags: r.i(), playTicks: r.long(),
    playExtra: r.i(), savedTicks: r.long(), stats: r.values(8),
    starOffset: r.i(), reserved: r.i(), levels: []
  };
  const courseCount = r.count(256, "course");
  s.levels = new Array(courseCount);
  for (let i = 0; i < courseCount; i++) {
    const flags = r.i(), flowerMask = r.i(), aux = r.i();
    const eventModes = r.take(r.count(256, "course variant"));
    s.levels[i] = {
      flags, flowerMask, aux, eventModes,
      life: r.i(), visits: r.i(), other: r.i(), seconds: r.i()
    };
  }
  r.tag("plyr");
  s.player = r.until("othe", 1, 52);
  r.tag("othe");
  s.options = r.until("wldm", 1, 6);
  r.tag("wldm");
  s.scene = r.i();
  s.mapTicks = r.long();
  s.cachedStars = r.i();
  r.text(s, "lastWorld");
  r.text(s, "lastCourse");
  r.text(s, "lastActor");
  s.events = table(r, "story flags", 32768, row => {
    row.flag = r.i();
    row.amount = r.i();
    r.text(row, "text");
  });
  r.text(s, "worldName");
  s.worldDetails = r.take(8);
  s.worlds = table(r, "worlds", 256, row => { row.flags = r.i(); }, true);
  s.worldExtra = r.until("text", 1, 48);
  r.tag("text");
  s.text = r.until("char", 1, 8);
  r.tag("char");
  s.characters = table(r, "characters", 2048, row => {
    row.flags = r.i();
    row.index = r.i();
    row.data = [r.i(), r.i()];
  }, true);
  s.aliases = table(r, "creature names", 2048, row => r.text(row, "alias"), true);
  s.characterExtra = r.until("achv");
  r.tag("achv");
  const achvCount = r.count(4096, "discoveries");
  const achievements = new Map();
  for (let i = 0; i < achvCount; i++) {
    const row = {};
    const id = r.text(row, "id");
    check(id.length > 0 && id.length <= 512 && !id.includes("\0"), "Invalid identifier in discoveries.");
    const key = canonicalize(id);
    check(!achievements.has(key), "Duplicate record in discoveries.");
    row.flags = r.i();
    row.location = r.take(32);
    r.text(row, "source");
    const infoCount = r.count(128, "discovery values");
    const info = new Map();
    for (let j = 0; j < infoCount; j++) {
      const pair = {};
      const pid = r.text(pair, "id");
      check(pid.length > 0 && pid.length <= 512 && !pid.includes("\0"), "Invalid identifier in discovery values.");
      check(!info.has(pid), "Duplicate record in discovery values.");
      pair.value = r.i();
      info.set(pid, pair);
    }
    row.info = info;
    row.extra = [r.i(), r.i(), r.i(), r.i(), r.i()];
    row.state = r.i();
    row.page = r.i();
    row.position = r.i();
    row.favoritePage = r.i();
    row.favoritePosition = r.i();
    row.rest = [r.i(), r.i()];
    achievements.set(key, row);
  }
  s.achievements = achievements;
  s.achievementExtra = r.until("pict", 2, 4);
  r.tag("pict", 2);
  s.bookFlags = r.byte();
  s.pictures = table(r, "book entries", 2048, row => {
    row.flags = r.i();
    row.order = r.i();
    row.page = r.i();
    row.position = r.i();
    row.length = r.i();
    row.lastType = r.byte();
  }, true);
  s.bookExtra = r.until("sens", 3);
  r.tag("sens", 3);
  s.items = table(r, "exploration tools", 2048, row => {
    r.text(row, "tool");
    row.x = r.i();
    row.y = r.i();
    row.unlocked = r.i();
    row.attached = r.i();
    row.date = r.long();
    row.favorite = r.i();
  }, true);
  s.itemExtra = r.until("slps");
  // Scores, race times, side activities and minigames are not recomputed.
  const trail = r.p;
  for (let i = 0; i < secondarySections.length; i++) {
    const [id, ver] = secondarySections[i];
    r.until(id, ver);
    r.tag(id, ver);
  }
  check(r.data.length - r.p === 13, "Unexpected save footer. The original file was left untouched.");
  r.take(5);
  const end = {};
  check(r.text(end, "end") === "EOF" && r.p === r.data.length, "Damaged save footer.");
  s.secondary = r.data.subarray(trail);
  validateSlot(s);
  return s;
}

export function encodeSlot(s) {
  validateSlot(s);
  const w = new Writer();
  w.i(1).tag("game").tag("play")
    .i(s.spent).i(s.tokens).i(s.playFlags).long(s.playTicks).i(s.playExtra).long(s.savedTicks)
    .values(s.stats).i(s.starOffset).i(s.reserved).i(s.levels.length);
  for (let i = 0; i < s.levels.length; i++) {
    const v = s.levels[i];
    w.i(v.flags).i(v.flowerMask).i(v.aux).i(v.eventModes.length).raw(v.eventModes)
      .i(v.life).i(v.visits).i(v.other).i(v.seconds);
  }
  w.tag("plyr").raw(s.player).tag("othe").raw(s.options).tag("wldm")
    .i(s.scene).long(s.mapTicks).i(s.cachedStars)
    .text(s, "lastWorld").text(s, "lastCourse").text(s, "lastActor");
  writeTable(w, s.events, row => w.i(row.flag).i(row.amount).text(row, "text"));
  w.text(s, "worldName").raw(s.worldDetails);
  writeTable(w, s.worlds, row => w.i(row.flags));
  w.raw(s.worldExtra).tag("text").raw(s.text).tag("char");
  writeTable(w, s.characters, row => w.i(row.flags).i(row.index).values(row.data));
  writeTable(w, s.aliases, row => w.text(row, "alias"));
  w.raw(s.characterExtra).tag("achv");
  w.i(s.achievements.size);
  for (const row of s.achievements.values()) {
    w.text(row, "id").i(row.flags).raw(row.location).text(row, "source");
    w.i(row.info.size);
    for (const pair of row.info.values()) w.text(pair, "id").i(pair.value);
    w.values(row.extra).i(row.state).i(row.page).i(row.position)
      .i(row.favoritePage).i(row.favoritePosition).values(row.rest);
  }
  w.raw(s.achievementExtra).tag("pict", 2).byte(s.bookFlags);
  writeTable(w, s.pictures, row => w.i(row.flags).i(row.order).i(row.page).i(row.position).i(row.length).byte(row.lastType));
  w.raw(s.bookExtra).tag("sens", 3);
  writeTable(w, s.items, row => w.text(row, "tool").i(row.x).i(row.y)
    .i(row.unlocked).i(row.attached).long(row.date).i(row.favorite));
  return w.raw(s.itemExtra).raw(s.secondary).finish();
}

// Fast isolated copy of a decoded slot so edits never mutate live state or raw views.
export function cloneSlot(s) {
  const levels = s.levels.map(v => ({
    flags: v.flags, flowerMask: v.flowerMask, aux: v.aux,
    eventModes: v.eventModes.slice(), life: v.life, visits: v.visits, other: v.other, seconds: v.seconds
  }));
  const events = new Map();
  for (const [k, v] of s.events) {
    const r = { id: v.id, flag: v.flag, amount: v.amount, text: v.text };
    if (v.originalText) r.originalText = v.originalText;
    events.set(k, r);
  }
  const worlds = new Map();
  for (const [k, v] of s.worlds) {
    const r = { id: v.id, flags: v.flags };
    if (v.originalText) r.originalText = v.originalText;
    worlds.set(k, r);
  }
  const characters = new Map();
  for (const [k, v] of s.characters) {
    const r = { id: v.id, flags: v.flags, index: v.index, data: [v.data[0], v.data[1]] };
    if (v.originalText) r.originalText = v.originalText;
    characters.set(k, r);
  }
  const aliases = new Map();
  for (const [k, v] of s.aliases) {
    const r = { id: v.id, alias: v.alias };
    if (v.originalText) r.originalText = v.originalText;
    aliases.set(k, r);
  }
  const achievements = new Map();
  for (const [k, v] of s.achievements) {
    const info = new Map();
    for (const [ik, iv] of v.info) {
      const p = { id: iv.id, value: iv.value };
      if (iv.originalText) p.originalText = iv.originalText;
      info.set(ik, p);
    }
    const r = {
      id: v.id, flags: v.flags, location: v.location.slice(), source: v.source, info,
      extra: v.extra.slice(), state: v.state, page: v.page, position: v.position,
      favoritePage: v.favoritePage, favoritePosition: v.favoritePosition, rest: [v.rest[0], v.rest[1]]
    };
    if (v.originalText) r.originalText = v.originalText;
    achievements.set(k, r);
  }
  const pictures = new Map();
  for (const [k, v] of s.pictures) {
    const r = { id: v.id, flags: v.flags, order: v.order, page: v.page, position: v.position, length: v.length, lastType: v.lastType };
    if (v.originalText) r.originalText = v.originalText;
    pictures.set(k, r);
  }
  const items = new Map();
  for (const [k, v] of s.items) {
    const r = { id: v.id, tool: v.tool, x: v.x, y: v.y, unlocked: v.unlocked, attached: v.attached, date: v.date, favorite: v.favorite };
    if (v.originalText) r.originalText = v.originalText;
    items.set(k, r);
  }
  const out = {
    spent: s.spent, tokens: s.tokens, playFlags: s.playFlags, playTicks: s.playTicks,
    playExtra: s.playExtra, savedTicks: s.savedTicks, stats: s.stats.slice(),
    starOffset: s.starOffset, reserved: s.reserved, levels,
    player: s.player.slice(), options: s.options.slice(),
    scene: s.scene, mapTicks: s.mapTicks, cachedStars: s.cachedStars,
    lastWorld: s.lastWorld, lastCourse: s.lastCourse, lastActor: s.lastActor,
    events, worldName: s.worldName, worldDetails: s.worldDetails.slice(),
    worlds, worldExtra: s.worldExtra.slice(), text: s.text.slice(),
    characters, aliases, characterExtra: s.characterExtra.slice(),
    achievements, achievementExtra: s.achievementExtra.slice(),
    bookFlags: s.bookFlags, pictures, bookExtra: s.bookExtra.slice(),
    items, itemExtra: s.itemExtra.slice(), secondary: s.secondary.slice()
  };
  if (s.originalText) out.originalText = s.originalText;
  return out;
}

// Fail closed when bytes we don't understand would accidentally be normalized.
export function checkedDecode(bytes) {
  const state = decodeSlot(bytes);
  const raw = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  check(equalBytes(raw, encodeSlot(state)), "Lossless read check failed. The editor won't modify this file.");
  return state;
}
export function verifiedExport(state) {
  const bytes = encodeSlot(state);
  checkedDecode(bytes);
  return bytes;
}

const secondarySections = [
  ["slps",1], ["spdr",1], ["spdr",1], ["degr",1], ["hidr",2], ["sizr",1],
  ["hrsn",1], ["aakr",1], ["himd",1], ["ttks",1], ["scwq",2], ["kcsd",1], ["BARO",1]
];

const blankSecondaryBytes = (() => {
  const w = new Writer(512);
  w.tag("slps").i(0).i(0).i(0).byte(0).byte(0);
  for (let i = 0; i < 2; i++) w.tag("spdr").values(Array(20).fill(0));
  w.tag("degr").i(0).tag("hidr", 2).values([0,0,0,0]).byte(0);
  w.tag("sizr").i(0).tag("hrsn").i(0).tag("aakr").i(0);
  w.tag("himd").i(0).i(0).tag("ttks").i(0).i(0);
  w.tag("scwq", 2).values([0,0,0,0]).tag("kcsd").i(0);
  return w.tag("BARO").i(-1082130432).byte(255).string("EOF").finish();
})();

function emptyAchievement(id) {
  const info = new Map([
    ["OrderNumber", { id: "OrderNumber", value: -1 }],
    ["ClearCount", { id: "ClearCount", value: 0 }],
    ["PlayerColor", { id: "PlayerColor", value: 0 }]
  ]);
  return {
    id, flags: 0, location: new Uint8Array(32), source: NO_NAME, info,
    extra: [0,0,0,0,-1], state: 0, page: UNSET, position: UNSET,
    favoritePage: UNSET, favoritePosition: UNSET, rest: [0,0]
  };
}

export function pictureEntry(id, flags = 3) {
  return { id, flags, order: -1, page: UNSET, position: UNSET, length: -1, lastType: 0 };
}
export function eventEntry(id, flag = false) {
  return { id, flag: Number(flag), amount: 0, text: NO_NAME };
}

// Construct a complete new slot field by field. No saved game or game package is embedded.
export function createSlot(now = Date.now()) {
  const savedTicks = ticks(now);
  const levels = courses.map(() => ({
    flags: 0, flowerMask: 0, aux: 0, eventModes: new Uint8Array(8),
    life: 0, visits: 0, other: 0, seconds: 0
  }));
  const first = courses[0];
  levels[first.slot].visits = 1;
  levels[first.slot].life = 10;
  const player = new Writer(64).i(0).i(2).i(0).byte(0).byte(0).i(1).i(1).i(0)
    .string("").i(0).byte(0).byte(6).i(1).i(1).i(0).i(0).finish();
  const options = new Writer(8).i(1).byte(0).byte(0).finish();
  const worldDetails = new Writer(8).i(0).i(1065353216).finish();
  const worldExtra = new Writer(48).values([0,1,2,7,4,5,6,3]).long(savedTicks).long(0n).finish();
  const text = new Writer(64).i(0).i(1).string("WorldName").string("World1_Name").finish();
  const characters = new Map(characterKeys.map(id => [id, {
    id, flags: id === first.actor ? 2 : id === "GokurakuCho" ? 1 : 0,
    index: UNSET, data: [0,0]
  }]));
  const worlds = new Map(chapters.map(({number:n}) => ["World" + n, {
    id: "World" + n, flags: n === 1 ? 6 : n <= 6 ? 4 : 0
  }]));
  const startingFlags = {
    FLAG_Outline_Begin: 0, IsOutlineTutorial: 0, IsEnableOutline: 0, IsEnableExtraMode: 0,
    FLAG_Appear_PansySan: 1, FLAG_Opening_End: 1, IsEnableFavorite: 0, IsEnableIndex: 0,
    FLAG_WiseMan_FirstMeeting: 1, FLAG_Discovery_PansySan: 1, IsExtraModeTutorial: 0,
    IsExtraModeCourseIn: 0, FLAG_FirstHint: 1, CoursePauseScene_IsAnyAchievementUpdated: 0,
    FLAG_Uma_IsUpdate: 1, FLAG_World10_Clear: 0, FLAG_World12_Clear: 0
  };
  const events = new Map(Object.entries(startingFlags).map(([id,v]) => [id,eventEntry(id,v)]));
  const achievements = new Map(sortedCardIds.map(id => [id, emptyAchievement(id)]));
  const firstGoal = achievements.get("PansySan_BigFlowerBloom");
  firstGoal.flags = 16;
  firstGoal.info.get("OrderNumber").value = 0;
  firstGoal.state = 2;
  firstGoal.page = 1;
  firstGoal.position = 0;
  const pictures = new Map([
    ["GokurakuCho",pictureEntry("GokurakuCho",8)],
    [first.actor,{ ...pictureEntry(first.actor), length: 2, lastType: 1 }]
  ]);
  return {
    spent: 0, tokens: 0, playFlags: 0, playTicks: 0n, playExtra: 0, savedTicks,
    stats: Array(8).fill(0), starOffset: 0, reserved: 0, levels, player, options,
    scene: 1, mapTicks: 0n, cachedStars: 0, lastWorld: "World1", lastCourse: NO_NAME,
    lastActor: NO_NAME, events, worldName: NO_NAME, worldDetails, worlds, worldExtra,
    text, characters, aliases: new Map(), characterExtra: new Uint8Array(), achievements,
    achievementExtra: new Uint8Array(4), bookFlags: 0, pictures, bookExtra: new Uint8Array(),
    items: new Map(), itemExtra: new Uint8Array(), secondary: blankSecondaryBytes.slice()
  };
}
