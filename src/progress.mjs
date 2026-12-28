// SPDX-License-Identifier: AGPL-3.0-only
import { icon } from "./art.mjs";
import { chapters, courses, byCard, otherFlags, integerKeys, cards } from "./catalog.mjs";
import { chapterState, hasFlag, levelOpen, courseEventReady, records, features, milestones, eventKeys } from "./editor.mjs";
import { isDone } from "./layout.mjs";
import { colors, swatches, profileColor, controller, controlValue, extras, optionValue } from "./profile.mjs";
import { esc, fmt, segment, toggle, btn, small, search, select, number, dialog, pageTitle, note, flagRow, resRows, sectionHead, blank } from "./ui.mjs";

const eventLevels = courses.filter(c=>c.requires.length);
export function player(s,t) {
  const color = profileColor(s);
  const seconds = Number(s.playTicks/10000000n);
  const hours = Math.floor(seconds/3600), min = Math.floor(seconds/60)%60;
  return `<div class="subpage">
    ${pageTitle("Your save","Player","Balances, records and preferences",3)}
    <section class="sheet padded">
      ${sectionHead("Resources","Collected flowers and spendable credit can differ.",btn("max-resources","Max all","sparkle","mint compact"))}
      ${resRows(t)}
      <div class="buttons wrap foot-buttons">
        ${btn("earned","Use earned stars","star","outline compact","","title=\"Remove the manual star adjustment\"")}
        ${btn("budget","Use normal flower cost","flower","outline compact","","title=\"Deduct five flowers for each unlocked invention, with no charge for badges\"")}
      </div>
    </section>
    <section class="sheet padded">
      ${sectionHead("Player records","Happy moments are tracked separately from the tool budget.")}
      <div class="settings-grid">${records.map((name,i)=>
        `<label class="setting">${esc(name)}${number("stat",i,name,s.stats[i],9999)}</label>`).join("")}</div>
      <label class="setting">Play time in seconds <span class="muted">${fmt(hours)}h ${min}m ${seconds%60}s</span>${number("time","","Play time in seconds",seconds,359999999)}</label>
    </section>
    <section class="sheet padded">
      ${sectionHead("Player one","Color changes apply to future play.")}
      <div class="swatches">${colors.map((name,i)=>
        `<button type="button" class="swatch" aria-label="${name}" aria-pressed="${i===color}" title="${name}" data-action="color" data-id="${i}" style="--paint:${swatches[i]}" ${color<0?"disabled":""}><span>${color===i?icon("check"):""}</span>${name}</button>`).join("")}</div>
      ${color<0 ? note("This save has a different player color layout. Its colors are preserved as read."):""}
      <div class="settings-grid">
        ${controller.map(([name,labels],i)=>`<div class="setting">${name}${segment("control",i,controlValue(s,i),labels,name)}</div>`).join("")}
        ${extras.map(([name,labels],i)=>`<div class="setting">${name}${segment("option",i,optionValue(s,i),labels,name)}</div>`).join("")}
      </div>
    </section>
  </div>`;
}
function chapterList(s) {
  return `<section class="sheet padded">
    ${sectionHead("Chapter access","Visibility, introduction and story clear are independent of level clears.",btn("worlds","Open chapters","unlock","outline compact"))}
    <div class="chapter-states">
    <div class="world labels"><span>Chapter</span><span>Access</span><span>Intro seen</span><span>Story clear</span><span>Levels</span></div>
    ${chapters.map(ch=>{
      const n = ch.number;
      const intro = n===1?"FLAG_Opening_End":"FLAG_World"+n+"_Begin";
      const end = "FLAG_World"+n+"_Clear";
      const list = courses.filter(c=>c.chapter===n);
      const count = list.filter(c=>levelOpen(s,c)).length;
      return `<div class="world">
        <div><b>${n}. ${esc(ch.name)}</b><small>${icon("star",13)} ${fmt(ch.threshold)} normally</small></div>
        ${segment("world",n,chapterState(s,n),["Hidden","Locked","Open"],ch.name+" access")}
        <div><span>Intro</span>${toggle("flag",intro,hasFlag(s,intro),ch.name+" intro seen")}</div>
        <div><span>Clear</span>${toggle("flag",end,hasFlag(s,end),ch.name+" story clear")}</div>
        ${btn("unlock-chapter",count+"/"+list.length,"unlock","outline compact",n,'aria-label="Unlock all levels in '+esc(ch.name)+'"')}
      </div>`;
    }).join("")}</div>
    ${note("Contents uses the Wildwoods story-clear flag on entry. Unlocking a level outside 1-1 sets that flag and enables navigation. The game can reveal chapters again when you meet their requirements.")}
  </section>`;
}
function eventsList(s) {
  const available = eventLevels.filter(c=>courseEventReady(s,c)).length;
  return `<section class="sheet padded">
    ${sectionHead("Discovery events",available+" of "+eventLevels.length+" requirements met. Unlocking an event awards its listed discoveries.",btn("events-all","Unlock all events","sparkle","mint compact"))}
    ${flagRow(s,features.find(([k])=>k==="IsEnableExtraMode"))}
    ${eventLevels.map(c=>`<div class="event-row">
      <div><b>${c.id} · ${esc(c.name)}</b><p>${esc(c.event)}</p></div>
      <div class="event-needs">${c.requires.map(key=>{
        const card = byCard.get(key);
        return `<button type="button" class="link" data-action="focus-entry" data-id="${key}">${isDone(s.achievements.get(key))?"✓":"○"} ${card.course.id} · ${esc(card.label)}</button>`;
      }).join("")}</div>
      ${btn("event",courseEventReady(s,c)?"Ready":"Unlock",courseEventReady(s,c)?"check":"unlock","outline compact",c.id,courseEventReady(s,c)?"disabled":"")}
    </div>`).join("")}
    ${note("To remove an event requirement, select its discovery here and uncheck it. Other events may rely on the same discovery.")}
  </section>`;
}
const baseRawKeys = [...new Set([...eventKeys, ...otherFlags, ...integerKeys])].sort();
const integerSet = new Set(integerKeys);
function advanced(s,u) {
  const q = u.rawQuery.trim().toLowerCase();
  const extra = [];
  for (const k of s.events.keys()) if (!baseRawKeys.includes(k)) extra.push(k);
  const all = extra.length ? [...baseRawKeys, ...extra].sort() : baseRawKeys;
  const keys = all.filter(key=>{
    if (u.rawFilter==="saved" && !s.events.has(key)) return false;
    if (u.rawFilter==="active" && !hasFlag(s,key)) return false;
    if (u.rawFilter==="numbers" && !s.events.get(key)?.amount && !integerSet.has(key)) return false;
    return !q || key.toLowerCase().includes(q);
  });
  return `<section class="sheet padded">
    ${sectionHead("Story data","Edit saved switches, counters and text directly. This view allows inconsistent combinations.")}
    <div class="filters">${search("raw-search",u.rawQuery,"Find a flag or counter")}
      ${select("raw-filter","Show story data",[["","All known"],["saved","In this save"],["active","Switched on"],["numbers","Counters"]],u.rawFilter)}
      <span class="muted">${keys.length} entries</span></div>
    ${keys.map(key=>`<div class="raw-item"><code>${esc(key)}</code>
      <span>${s.events.get(key)?.amount || "0"}</span>
      ${toggle("flag",key,hasFlag(s,key),key)}
      ${small("flag-detail","Edit "+key,"pencil",key)}</div>`).join("")||blank("No matching fields")}
  </section>`;
}
export function flagDetail(s,id) {
  const row = s.events.get(id);
  return dialog("Edit story data", `<div class="stack"><code>${esc(id)}</code>
    <label class="line-label">Enabled <input type="checkbox" id="flag-check" ${hasFlag(s,id)?"checked":""}></label>
    <label class="line-label">Counter ${number("flag-counter",id,"Counter",row?.amount??0,2147483647,-2147483648)}</label>
    <label class="stack">Text <input id="flag-text" type="text" value="${esc(row?.text??"None")}" maxlength="1024"></label>
    ${note("Unrelated switches do not change. Only edit fields whose behavior you know.")}
    </div>`,btn("close","Cancel")+btn("apply-flag","Apply","check","primary",id));
}
export function story(s,u,t) {
  const sections = [["chapters","Chapters"],["flags","Milestones"],["events","Events"],["advanced","Advanced"]];
  const head = `<section class="sheet padded">${sectionHead("Book progress",t.open+(t.open===1?" level open · ":" levels open · ")+t.cleared+" cleared · "+fmt(t.done)+" of "+fmt(cards.length)+" discoveries",btn("finish","Complete book","sparkle","primary"))}
    <div class="buttons wrap">${btn("pick-chapters","100% Chapters…","check","mint compact")}
      ${btn("unlock-all","Unlock all levels","unlock","mint compact")}
      ${btn("clear-all","Mark levels cleared","check","outline compact")}
      ${btn("name-all","Name all creatures","pencil","outline compact")}
      ${btn("finish-story","Finish story","story","outline compact")}</div>
    </section>`;
  const flags = `<section class="sheet padded">
      ${sectionHead("Features","These switches control the book’s menus and modes.")}
      <div class="settings-grid">${features.map(f=>flagRow(s,f)).join("")}</div>
    </section>
    <section class="sheet padded">${sectionHead("Story milestones","Ending switches also appear in the chapter list.")}
      <div class="settings-grid">${milestones.map(f=>flagRow(s,f)).join("")}</div>
    </section>`;
  return `<div class="subpage">
    ${pageTitle("Progression","Story","Chapters, endings and special events",2)}
    ${head}
    <div class="subtabs">${sections.map(([id,label])=>btn("story-tab",label,"","plain",id,'aria-pressed="'+(u.storyTab===id)+'"')).join("")}</div>
    ${u.storyTab==="chapters" ? chapterList(s) : u.storyTab==="flags" ? flags : u.storyTab==="events" ? eventsList(s) : advanced(s,u)}
  </div>`;
}
