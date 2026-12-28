// SPDX-License-Identifier: AGPL-3.0-only
import { check, integer, UNSET } from "./bytes.mjs";
import { chapters, courses, byLevel, byCard, byTool, cards, tools } from "./catalog.mjs";
import { createSlot, pictureEntry, eventEntry, NO_NAME } from "./slot.mjs";
import { repack, hintLevel, isDone } from "./layout.mjs";
import { appearances, discoveryLevels, variantFlags, seenScenes, chapterVariants, chapterScenes } from "./data.mjs";

export const LIMITS = Object.freeze({
  tokens: 99999, stars: cards.reduce((n,c) => n+c.stars,0),
  flowers: courses.reduce((n,c) => n+c.flowers,0), records: 9999
});
export const records = [
  "Happy moments", "Times hurt", "Creatures carried", "Creatures thrown",
  "Rides taken", "Times eaten", "Times buried", "Creatures eaten"
];
export const features = [
  ["IsEnableOutline", "Chapter overview"],
  ["IsEnableIndex", "Book index"],
  ["IsEnableFavorite", "Bookmarks"],
  ["IsEnableExtraMode", "Discovery events"],
  ["FLAG_SensorCollection_Open", "Exploration Tools menu"],
  ["IsSensorCollectionEnabled", "Display equipped tools"],
  ["FLAG_Tsuchinoko_Open", "Mystery creature search"]
];
export const milestones = [
  ["FLAG_Opening_End","Opening finished"],
  ["FLAG_WiseMan_FirstMeeting","Met Mr. E"],
  ["FLAG_WelcomeBack","Welcome back scene seen"],
  ["FLAG_WiseMan_LetsSee","First chapter introduction seen"],
  ["FLAG_PansySan_Clear_Tutorial","First habitat tutorial finished"],
  ["FLAG_Outline_Begin","Overview introduced"],
  ["FLAG_Index_Begin","Index introduced"],
  ["FLAG_FirstHint","First prediction received"],
  ["FLAG_Hint_Tutorial","Hint tutorial finished"],
  ["FLAG_EventTutorial_World","Discovery events introduced"],
  ["FLAG_UMA_Begin","Mystery creature story begun"],
  ["FLAG_Tsuchinoko_World","Mystery search introduced on the map"],
  ["FLAG_GuwaGuwaDori_Tutorial_Page","Event page introduced"],
  ["FLAG_MicroWatageSan_OpenW1","Miniworld meeting in the Wildwoods"],
  ["FLAG_World6_Clear","First ending"],
  ["FLAG_SensorCollection_MainMenuTalk","Tools introduced on the menu"],
  ["MES_SensorCollection_Tutorial_001","Flower exchange introduced"],
  ["MES_SensorCollection_Tutorial_002","Tool placement introduced"],
  ["MES_SensorCollection_Tutorial_003","Tools tutorial finished"],
  ["MES_SensorCollection_Complete","All inventions acknowledged"],
  ["FLAG_World10_Rotator","Moon rotation unlocked"],
  ["FLAG_World10_MoonDemo","Moon scene seen"],
  ["FLAG_World10_MoonCamera","Moon camera event seen"],
  ["FLAG_World10_Clear","Moon ending"],
  ["FLAG_ReturnEnding_World10","Returned from the Moon ending"],
  ["FLAG_WorldShow_W11_12","Bonus chapters revealed"],
  ["FLAG_World1112_Open","Bonus chapter introduction finished"],
  ["FLAG_World11_Clear","Special Studies finished"],
  ["FLAG_World12_Clear","Mr. E’s Challenges finished"]
];
const symbols = c => (appearances[c.actor] ?? [c.actor]).map(key => "FLAG_Appear_" + key);
export const eventKeys = Array.from(new Set([
  ...variantFlags, ...seenScenes,
  ...features.map(f => f[0]), ...milestones.map(m => m[0]),
  ...chapters.flatMap(c => [c.number > 1 ? "FLAG_World" + c.number + "_Begin" : "",
    "FLAG_World" + c.number + "_Clear"]).filter(Boolean),
  ...courses.flatMap(c => [...symbols(c), "FLAG_Discovery_" + c.actor])
]));

const mask = (flags, bits, on) => on ? flags | bits : flags & ~bits;
const need = (item, description) => {
  check(item, "Unknown " + description + ".");
  return item;
};
export function hasFlag(s, key) { return Boolean(s.events.get(key)?.flag); }
function eventKey(key) {
  check(typeof key === "string" && key.length > 0 && key.length <= 512 && !key.includes("\0"), "Invalid event key.");
}
export function setFlag(s, key, on) {
  eventKey(key);
  check(typeof on === "boolean", "Flag state must be true or false.");
  if (!s.events.has(key)) {
    if (!on) return;
    s.events.set(key, eventEntry(key));
  }
  s.events.get(key).flag = on ? 1 : 0;
}
export function setNumber(s, key, value) {
  eventKey(key);
  integer(value,-2147483648,UNSET,"Event counter");
  if (!s.events.has(key)) s.events.set(key,eventEntry(key));
  s.events.get(key).amount = value;
}
export function setEventText(s, key, text) {
  const event = need(s.events.get(key), "event");
  check(typeof text === "string" && !text.includes("\0") && text.length <= 1024, "Invalid event text.");
  event.text = text;
}
export function chapterState(s, n) {
  const flags = need(s.worlds.get("World" + n),"chapter").flags;
  return (flags & 6) === 6 ? 2 : (flags & 4) ? 1 : 0;
}
export function setChapterState(s, n, state) {
  integer(state,0,2,"Chapter state");
  const w = need(s.worlds.get("World" + n),"chapter");
  w.flags = (w.flags & ~14) | [0,4,6][state];
}
export function levelOpen(s, c) {
  return Boolean(s.pictures.get(c.actor)?.flags & 1);
}
export function levelNamed(s,c) { return Boolean(s.characters.get(c.actor).flags & 1); }
export function levelCleared(s,c) { return Boolean(s.levels[c.slot].flags & 1); }
export function setCleared(s,c,on) {
  const row = s.levels[c.slot];
  row.flags = mask(row.flags,1,on);
}
function ensurePicture(s,c) {
  if (!s.pictures.has(c.actor)) s.pictures.set(c.actor,pictureEntry(c.actor,0));
  return s.pictures.get(c.actor);
}
export function setNamed(s,c,on) {
  const char = s.characters.get(c.actor);
  char.flags = mask(char.flags,1,on);
  const picture = ensurePicture(s,c);
  picture.flags = mask(picture.flags, 8, on);
}
export function aliasKey(c) { return c.actor === "BossPansySan" ? "PansySan" : c.actor; }
export function setAlias(s,c,value) {
  check(typeof value === "string" && value.length <= 10 && !/[\x00-\x1f\x7f-\x9f\u2028\u2029]/.test(value),
    "Use up to 10 characters on one line.");
  const id = aliasKey(c);
  const alias = value.trim();
  for (const [key,row] of s.aliases) {
    check(!alias || key === id || row.alias.toLowerCase() !== alias.toLowerCase(), "Another creature already has this nickname.");
  }
  if (!alias) { s.aliases.delete(id); return; }
  s.aliases.set(id,{id,alias});
  setNamed(s,c,true);
  if (id !== c.actor) setNamed(s,byLevel.get("1-1"),true);
}
export function setLevel(s,c,on,navigate=true) {
  const char = s.characters.get(c.actor);
  char.flags = mask(char.flags,2,on);
  for (const key of symbols(c)) setFlag(s,key,on);
  setFlag(s, "FLAG_Discovery_" + c.actor, on);
  if (on) {
    setChapterState(s,c.chapter,2);
    if (c.chapter > 1) setFlag(s, "FLAG_World" + c.chapter + "_Begin", true);
    if (navigate && c.id !== "1-1") {
      enableNavigation(s);
    }
    const pic = ensurePicture(s,c);
    pic.flags |= 3;
  } else if (s.pictures.has(c.actor)) {
    s.pictures.get(c.actor).flags &= ~3;
  }
}
export function enableNavigation(s) {
  for (const id of ["IsEnableOutline","FLAG_Outline_Begin","IsEnableIndex","FLAG_Index_Begin",
    "FLAG_WiseMan_LetsSee","FLAG_WelcomeBack","FLAG_PansySan_Clear_Tutorial","FLAG_World1_Clear"]) setFlag(s,id,true);
  for (const id of ["IsOutlineTutorial","IsIndexTutorial","IsIndexTutorial_Patch"]) setFlag(s,id,false);
}
export function unlockLevels(s, list = courses) {
  for (const c of list) setLevel(s,c,true);
  if (list.length === courses.length) {
    setFlag(s,"IsEnableFavorite",true);
    setFlag(s,"IsEnableExtraMode",true);
  }
}

export function flowersHere(s,c) {
  const field = s.levels[c.slot].flowerMask;
  let count = 0;
  for (let i = 0; i < c.flowers; i++) count += (field >>> i) & 1;
  return count;
}
export function flowerTotal(s) { return courses.reduce((n,c) => n + flowersHere(s,c),0); }
export function flowerBalance(s) { return flowerTotal(s) - s.spent; }
function guardBalance(s) {
  const owned = flowerTotal(s);
  s.spent = Math.min(owned, Math.max(owned-LIMITS.flowers, s.spent));
}
export function setFlower(s,c,i,on) {
  integer(i,0,c.flowers-1,"Flower index");
  const row = s.levels[c.slot];
  row.flowerMask = mask(row.flowerMask, 1 << i, on);
  guardBalance(s);
}
export function setCourseFlowers(s,c,on) {
  const row = s.levels[c.slot];
  row.flowerMask = mask(row.flowerMask, (1 << c.flowers)-1, on);
  guardBalance(s);
}
export function setFlowerTotal(s, value) {
  let diff = integer(value, 0, LIMITS.flowers, "Smiley Flowers") - flowerTotal(s);
  // Preserve the player's picks. Fill the next missing slots in book order.
  const add = diff > 0;
  for (const c of add ? courses : [...courses].reverse()) {
    const row = s.levels[c.slot];
    for (let j = 0; j < c.flowers && diff; j++) {
      const bit = 1 << (add ? j : c.flowers - j - 1);
      if (Boolean(row.flowerMask & bit) !== add) {
        row.flowerMask = mask(row.flowerMask,bit,add);
        diff += add ? -1 : 1;
      }
    }
  }
  guardBalance(s);
}
export function setBalance(s,n) {
  // This is a signed deduction. Extra flower credit does not award collectibles.
  s.spent = flowerTotal(s) - integer(n,0,LIMITS.flowers,"Available flowers");
}
export function earnedStars(s) {
  let total = 0;
  for (const card of cards) if (isDone(s.achievements.get(card.id))) total += card.stars;
  return total;
}
export function visibleStars(s) { return Math.max(0, earnedStars(s) - s.starOffset); }
export function setStars(s,value) {
  s.cachedStars = integer(value,0,LIMITS.stars,"Stars");
  s.starOffset = earnedStars(s) - value;
}
export function useEarnedStars(s) {
  s.starOffset = 0;
  s.cachedStars = earnedStars(s);
}
export function setResource(s, key, value) {
  switch (key) {
    case "tokens": s.tokens = integer(value,0,LIMITS.tokens,"Tokens"); break;
    case "stars": setStars(s,value); break;
    case "flowers": setFlowerTotal(s,value); break;
    case "balance": setBalance(s,value); break;
    default: throw new Error("Unknown resource.");
  }
}

export function discoveryLevel(card) {
  return byLevel.get(discoveryLevels[card.id]) ?? card.course;
}
function changeCard(s,card,patch) {
  const row = s.achievements.get(card.id);
  let changed = false;
  if (patch.done !== undefined && isDone(row) !== patch.done) {
    check(typeof patch.done === "boolean", "Discovery completion must be true or false.");
    changed = true;
    row.flags = mask(row.flags,1,patch.done);
    if (patch.done) {
      // A manually earned discovery has no recorded position in the level.
      if (row.source === NO_NAME || !row.source) {
        row.source = discoveryLevel(card).actor + "_Course";
        row.flags |= 32;
      }
      if (card.target) row.info.get("ClearCount").value = Math.max(row.info.get("ClearCount").value,card.target);
    } else {
      row.flags &= ~(32 | 4);
      row.favoritePage = row.favoritePosition = UNSET;
      row.location = new Uint8Array(32);
      row.source = NO_NAME;
      row.info.get("ClearCount").value = 0;
    }
  }
  if (patch.hint !== undefined && hintLevel(row) !== patch.hint) {
    const level = integer(patch.hint,0,2,"Hint level");
    row.flags = (row.flags & ~18) | [0,16,18][level];
    changed = true;
  }
  if (changed) row.state = isDone(row) ? 5 : hintLevel(row) ? 2 : 0;
  return changed;
}
export function changeDiscoveries(s, ids, patch) {
  check(patch && typeof patch === "object", "Specify a discovery change.");
  if (patch.done !== undefined) check(typeof patch.done === "boolean", "Discovery completion must be true or false.");
  if (patch.hint !== undefined) integer(patch.hint,0,2,"Hint level");
  const selected = Array.from(ids, id => need(byCard.get(id),"discovery"));
  const touched = new Set();
  for (const card of selected) {
    if (changeCard(s,card,patch)) touched.add(card.course);
  }
  if (!touched.size) return;
  for (const c of touched) repack(s,c);
  if (patch.done !== undefined) {
    const earned = earnedStars(s);
    s.cachedStars = Math.min(LIMITS.stars, Math.max(0,earned-s.starOffset));
    s.starOffset = earned - s.cachedStars;
  }
}
export function courseEventReady(s,c) {
  return !!c.requires.length && hasFlag(s,"IsEnableExtraMode") &&
    c.requires.every(key => isDone(s.achievements.get(key)));
}
export function enableEvent(s,c) {
  check(c.requires.length, "This course doesn't have a discovery event.");
  setLevel(s,c,true);
  setFlag(s,"IsEnableExtraMode",true);
  for (const id of c.requires) setLevel(s,byCard.get(id).course,true);
  changeDiscoveries(s,c.requires,{ done:true });
}
export function setTool(s,id,on) {
  need(byTool.get(id),"tool");
  let item = s.items.get(id);
  if (!item && !on) return;
  if (!item) {
    // The acquisition clock measures elapsed play time.
    item = { id, tool:id, x:0, y:0, unlocked:1, attached:0, date:s.playTicks, favorite:0 };
    s.items.set(id,item);
  }
  if (on && !item.unlocked) item.date = s.playTicks;
  item.unlocked = on ? 1 : 0;
  if (!on) { item.attached = 0; item.favorite = 0; }
}
export function unlockShop(s) {
  for (const event of ["FLAG_SensorCollection_Open","IsSensorCollectionEnabled",
    "FLAG_SensorCollection_MainMenuTalk","MES_SensorCollection_Tutorial_001",
    "MES_SensorCollection_Tutorial_002","MES_SensorCollection_Tutorial_003"]) setFlag(s,event,true);
}
export function fullStory(s) {
  for (const [id] of [...features,...milestones]) setFlag(s,id,true);
  for (const c of chapters) {
    setChapterState(s,c.number,2);
    if (c.number !== 1) setFlag(s,"FLAG_World" + c.number + "_Begin",true);
    setFlag(s,"FLAG_World" + c.number + "_Clear",true);
  }
  enableNavigation(s);
  unlockShop(s);
  setNumber(s,"WorldClearIntCount",99);
  for (const id of ["IsExtraModeCourseIn","IsExtraModeTutorial","IsAchievementsHintTutorial","IsFumuFumuTutorial",
    "FLAG_Uma_IsUpdate","IsPlayingBasicTutorial"]) setFlag(s,id,false);
  for (const id of ["IsPlayedSwapAchievementsTutorial","IsSwapAchievementsCompletedTutorial",
    "IsFavoriteAchievementsTutorial","IsAchievementsGachaTutorial",
    "FLAG_Hint_LastPageTutorial","FLAG_Hint_LastPageTutorial_2",
    "FLAG_GuwaGuwaDori_Tutorial_Page","FLAG_GuwaGuwaDori_Tutorial_End","FLAG_Tsuchinoko_World",
    "FLAG_Tsuchinoko_Tutorial_End","FLAG_UMA_FindFirst_inAchievement","FLAG_MicroWatageSan_OpenW1"]) setFlag(s,id,true);
}
function fillBook(s,discoveryPatch) {
  unlockLevels(s);
  for (const c of courses) {
    setCleared(s,c,true);
    setNamed(s,c,true);
    ensurePicture(s,c).flags |= 4;
    const progress = s.levels[c.slot];
    if (!progress.visits) { progress.visits = 1; progress.life = 10; }
  }
  changeDiscoveries(s,cards.map(card => card.id),discoveryPatch);
  useEarnedStars(s);
  setFlowerTotal(s,LIMITS.flowers);
  for (const tool of tools) setTool(s,tool.id,true);
  fullStory(s);
}
export function completeBook(s) {
  fillBook(s,{done:true});
}

// Maximize known progression and bounded records. Keep preferences, clocks,
// equipped positions and transient or undocumented event fields intact.
export function completeEverything(s) {
  fillBook(s,{done:true,hint:2});
  setResource(s,"tokens",LIMITS.tokens);
  setBalance(s,LIMITS.flowers);
  for (const key of [...variantFlags, ...seenScenes]) setFlag(s,key,true);
  for (const key of ["FLAG_KasaDori_Open","FLAG_MicroKumoMushi_OpenW2","IsSensorCollectionOpened",
                     "FLAG_UMA_FindFirstOverlap","Tsuchinoko_Achieve"]) setFlag(s,key,true);
  s.stats.fill(LIMITS.records);
  maximizeLevels(s,courses);
}

function maximizeLevels(s,list) {
  for (const c of list) {
    for (const [id] of c.entries) {
      const row=s.achievements.get(id);
      // Some earned entries have the detailed hint bit without a prediction.
      row.flags |= 18;
      const target=byCard.get(id).target;
      if (target) {
        const count=row.info.get("ClearCount");
        count.value=Math.max(count.value,target);
      }
    }
    const level=s.levels[c.slot];
    level.life=10;
    level.visits=100;
    if (courseEventReady(s,c)) {
      level.other=100;
      ensurePicture(s,c).flags |= 0x20;
    }
  }
}

// A discovery belongs to its book entry, even if it was earned elsewhere.
export function chapterPlan(s,numbers) {
  const chosen=new Set(numbers);
  for (const n of chosen) integer(n,1,chapters.length,"Chapter");
  const list=courses.filter(c=>chosen.has(c.chapter));
  const required=new Set();
  const pending=[];
  for (const c of list) {
    const missing=c.requires.filter(id=>!chosen.has(byCard.get(id).course.chapter) &&
      !isDone(s.achievements.get(id)));
    if (missing.length) pending.push(c.id);
    for (const id of missing) required.add(id);
  }
  return {chosen,list,pending,required:[...required]};
}

const chapterMilestones = {
  1:["FLAG_Opening_End","FLAG_WiseMan_FirstMeeting","FLAG_GuwaGuwaDori_Tutorial_Page","FLAG_GuwaGuwaDori_Tutorial_End"],
  2:["FLAG_KasaDori_Open"],
  9:["FLAG_MicroWatageSan_OpenW1","FLAG_MicroKumoMushi_OpenW2"],
  10:["FLAG_World10_Rotator","FLAG_World10_MoonDemo","FLAG_World10_MoonCamera","FLAG_ReturnEnding_World10"],
  11:["FLAG_WorldShow_W11_12","FLAG_World1112_Open"],
  12:["FLAG_WorldShow_W11_12","FLAG_World1112_Open"]
};

export function completeChapters(s,numbers,{includeRequired=false,navigation=false}={}) {
  const {chosen,list,required}=chapterPlan(s,numbers);
  check(list.length,"Select at least one chapter.");
  if (chosen.has(1) || navigation) enableNavigation(s);
  for (const n of chosen) {
    setFlag(s,"FLAG_World"+n+"_Clear",true);
    for (const keys of [chapterVariants[n],chapterScenes[n],chapterMilestones[n]]) {
      for (const key of keys ?? []) setFlag(s,key,true);
    }
  }
  if (list.some(c=>c.requires.length)) {
    for (const key of ["IsEnableExtraMode","FLAG_EventTutorial_World",...chapterScenes[0]]) setFlag(s,key,true);
  }
  for (const c of list) {
    setLevel(s,c,true,false);
    setCleared(s,c,true);
    setNamed(s,c,true);
    setCourseFlowers(s,c,true);
    ensurePicture(s,c).flags |= 4;
  }
  const ids=list.flatMap(c=>c.entries.map(entry=>entry[0]));
  changeDiscoveries(s,ids,{done:true,hint:2});
  if (includeRequired && required.length) {
    for (const id of required) setLevel(s,byCard.get(id).course,true,false);
    changeDiscoveries(s,required,{done:true});
  }
  maximizeLevels(s,list);
}

export function newBook(preset = "start", now = Date.now()) {
  const s = createSlot(now);
  if (preset === "open") unlockLevels(s);
  else if (preset === "complete") {
    completeBook(s);
    setResource(s,"tokens",LIMITS.tokens);
  }
  else check(preset === "start","Unknown start option.");
  return s;
}

export function levelSummary(s,c) {
  let done = 0, stars = 0, hints = 0, maxStars = 0;
  for (const [id,value] of c.entries) {
    const row = s.achievements.get(id);
    if (isDone(row)) { done++; stars += value; }
    if (hintLevel(row)) hints++;
    maxStars += value;
  }
  return { done,stars,hints,maxStars, flowers:flowersHere(s,c),
    open:levelOpen(s,c), cleared:levelCleared(s,c), named:levelNamed(s,c) };
}
export function summary(s) {
  const totals = { open:0,cleared:0,named:0,done:0,hints:0,earned:0,flowers:0,tools:0,badges:0 };
  for (const c of courses) {
    const t = levelSummary(s,c);
    for (const k of ["open","cleared","named","done","hints","flowers"]) totals[k] += Number(t[k]);
    totals.earned += t.stars;
  }
  for (const t of tools) if (s.items.get(t.id)?.unlocked) totals[t.badge ? "badges" : "tools"]++;
  return { ...totals, tokens:s.tokens, stars:Math.max(0,totals.earned-s.starOffset),
    balance:totals.flowers-s.spent };
}
