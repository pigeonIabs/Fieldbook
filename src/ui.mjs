// SPDX-License-Identifier: AGPL-3.0-only
import { desktop } from "./desktop.mjs";
import { icon } from "./art.mjs";
import { chapters, courses, cards } from "./catalog.mjs";
import { levelSummary, chapterState, hasFlag, LIMITS, aliasKey } from "./editor.mjs";

const coursesByChapter = new Map(chapters.map(ch => [ch.number, courses.filter(c => c.chapter === ch.number)]));
const courseSearch = new Map(courses.map(c => {
  const ch = chapters[c.chapter - 1];
  return [c.id, (c.id + " " + c.name + " " + ch.name).toLowerCase()];
}));
const escRe = /[&<>"']/;
const escMap = { "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" };
export const fmt = n => {
  const s = String(Number(n));
  const neg = s[0] === "-";
  const d = neg ? s.slice(1) : s;
  if (d.length <= 3) return s;
  let out = "";
  for (let i = d.length; i > 0; i -= 3) out = (i > 3 ? "," : "") + d.slice(Math.max(0, i - 3), i) + out;
  return neg ? "-" + out : out;
};
export const esc = s => {
  const str = String(s);
  return escRe.test(str) ? str.replace(/[&<>"']/g, x => escMap[x]) : str;
};
export const matches = (value,query) => !query.trim() || value.toLowerCase().includes(query.trim().toLowerCase());
export function btn(action, label, glyph="", style="plain", data="", attrs="") {
  return `<button type="button" class="btn ${style}" data-action="${action}" data-id="${esc(data)}" ${attrs}>${glyph ? icon(glyph) : ""}${esc(label)}</button>`;
}
export function small(action,label,glyph,data="",attrs="") {
  return btn(action,"",glyph,"plain icon-btn",data,`aria-label="${esc(label)}" title="${esc(label)}" ${attrs}`);
}
export function toggle(action,id,on,label,attrs="") {
  return `<button type="button" role="switch" aria-checked="${!!on}" aria-label="${esc(label)}" class="toggle" data-action="${action}" data-id="${esc(id)}" ${attrs}><span></span></button>`;
}
export function tick(on) { return `<span class="tick ${on?"checked":""}">${icon("check",15)}</span>`; }
export function search(id,value,placeholder) {
  return `<label class="search">${icon("search",16)}<input id="${id}" type="search" autocomplete="off" spellcheck="false" placeholder="${placeholder}" aria-label="${placeholder}" value="${esc(value)}"></label>`;
}
export function select(id,label,options,value) {
  return `<select id="${id}" aria-label="${esc(label)}">${options.map(([key,name])=>`<option value="${esc(key)}" ${key===value?"selected":""}>${esc(name)}</option>`).join("")}</select>`;
}
export function segment(action,id,value,options,label) {
  return `<div role="group" class="segment" aria-label="${esc(label)}">${options.map((name,i) =>
    `<button type="button" data-action="${action}" data-id="${esc(id)}" data-v="${i}" aria-label="${esc(label)} · ${esc(name)}" aria-pressed="${i===value}">${esc(name)}</button>`).join("")}</div>`;
}
export function number(input,key,label,value,max,min=0) {
  return `<input data-input="${input}" data-id="${esc(key)}" aria-label="${esc(label)}" type="number" min="${min}" max="${max}" step="1" required value="${esc(value)}" inputmode="numeric">`;
}
export function blank(label,detail="") {
  return `<div class="blank">${icon("search",24)}<b>${esc(label)}</b>${detail?`<p>${esc(detail)}</p>`:""}</div>`;
}
export function sectionHead(title,detail="",commands="") {
  return `<div class="section-head"><div><h2>${esc(title)}</h2>${detail ? `<p>${esc(detail)}</p>`:""}</div>${commands}</div>`;
}
export function note(text,glyph="info") {
  return `<div class="note">${icon(glyph,17)}<span>${esc(text)}</span></div>`;
}
export function dialog(title,body,actions="",size="") {
  return `<div class="popup ${size}"><div class="dialog-head"><h2 id="dialog-title">${esc(title)}</h2>${small("close","Close","close")}</div><div class="dialog-body">${body}</div>${actions?`<div class="dialog-actions">${actions}</div>`:""}</div>`;
}
export function flagRow(s,[id,name]) {
  return `<div class="setting"><span title="${esc(id)}">${esc(name)}</span>${toggle("flag",id,hasFlag(s,id),name)}</div>`;
}
export function pageTitle(over,title,detail) {
  return `<div class="page-title"><h1>${esc(title)}</h1><span>${esc(detail)}</span></div>`;
}
export function header(book,destination) {
  const a = book.undoStack.at(-1), b = book.redoStack.at(-1);
  return `${!desktop?'<strong class="brand">Fieldbook</strong>':""}
    ${btn("new","New","file","plain","","title='New save (Ctrl+N)'")}
    ${btn("open","Open…","open","plain","","title='Open a save (Ctrl+O)'")}
    ${desktop?btn("manager","Lichii","layers","plain","","title='Manage Lichii saves and backups'"):""}
    ${destination?btn("export","Save · Slot "+destination.slot,"save","outline","","title='Save directly to Lichii (Ctrl+S)'")+btn("save-as","Save as…","","plain","","title='Save a copy (Ctrl+Shift+S)'"):btn("export",desktop?"Save as…":"Export save","save","plain","","title='Save a copy (Ctrl+S)'")}
    <i class="divider"></i>
    ${small("undo",a ? "Undo " + a.label : "Undo","undo","",a ? "" : "disabled")}
    ${small("redo",b ? "Redo " + b.label : "Redo","redo","",b ? "" : "disabled")}
    ${desktop?btn("review","Changes…","","review","","title='Review changes since opening the file'"):""}
    <div class="file-status">${destination?esc(destination.name):book.source?esc(book.source):"New Slot00"}${book.dirty?" *":""}</div>
    ${btn("reset",destination?"Reset slot":"Reset","reset","plain","","title='"+(destination?"Reset the selected slot":"Reset the editor to a fresh save")+"'")}
    ${btn("everything","100% Everything","","everything","","title='Complete all progress and hints, unlock all tools, and max resources, hearts, visits and records. Undo with Ctrl+Z.'")}
    ${small("help","Help and shortcuts","help")}`;
}
export function statusBar(book,t) {
  return `<span>${book.dirty?"Unsaved changes":book.source?"Saved file":"New save"}</span>
    <span>${fmt(book.bytes.length)} bytes</span><span>${t.cleared} / 71 cleared</span>
    <span>${fmt(t.done)} / 1,637 discoveries</span><span>Fieldbook 1.1.0</span>`;
}
export function nav(u,t) {
  const list = [["levels","Levels"],["story","Story"],["player","Player"],["tools","Tools"]];
  const amounts = [["token","Tokens",t.tokens],["star","Stars",t.stars],["flower","Flowers",t.flowers]];
  return `<nav aria-label="Editor">${list.map(([id,title]) =>
    `<button data-action="tab" data-id="${id}" ${id === u.tab ? 'aria-current="page"' : ""}>${icon(id,16)}${title}</button>`).join("")}</nav>
    <div class="counters">${amounts.map(([id,title,n]) =>
    `<button data-action="tab" data-id="player" title="Edit ${title}" aria-label="Edit ${title}, currently ${fmt(n)}">${icon(id,17)}<span>${title}</span>${fmt(n)}</button>`).join("")}</div>`;
}
export function rail(s,u,t) {
  const searchTerm = u.levelQuery;
  const q = searchTerm.trim().toLowerCase();
  const results = chapters.map(ch => {
    const chCourses = coursesByChapter.get(ch.number);
    const group = q ? chCourses.filter(c => {
      if (courseSearch.get(c.id).includes(q)) return true;
      const alias = s.aliases.get(aliasKey(c))?.alias;
      return !!alias && alias.toLowerCase().includes(q);
    }) : chCourses;
    if (!group.length) return "";
    const open = !!q || u.expanded.has(ch.number);
    const access = chapterState(s,ch.number);
    return `<div class="chapter">
      <button type="button" class="chapter-head" data-action="fold" data-id="${ch.number}" aria-expanded="${!!open}">
        ${icon(open?"down":"next",14)}<span class="ch-num">${ch.number}</span><span>${esc(ch.name)}</span></button>
      ${open ? `<div class="level-list">${group.map(c=>{
        const st = levelSummary(s,c);
        const status = !st.open ? "Locked" : access < 2 ? "Chapter locked" : st.cleared ? "Cleared":"Unlocked";
        return `<button type="button" class="level-link" data-action="level" data-id="${c.id}" title="${status} · ${st.done} of ${c.entries.length} discoveries" ${c.id===u.level?'aria-current="true"':""}>
          <span class="level-num">${c.id}</span><span>${esc(c.name)}</span>
          <span class="level-mark">${!st.open || access<2 ? icon("lock",14) : st.done===c.entries.length ? icon("star",15) : st.cleared ? icon("check",15) : `${st.done}/${c.entries.length}`}</span>
        </button>`;
      }).join("")}</div>`:""}
    </div>`;
  }).join("");
  return `<div class="rail-top">${search("levels-search",searchTerm,"Find level or chapter")}
    </div><div id="index-list">${results || blank("No levels found")}</div>
    <div class="rail-foot">
      ${btn("pick-chapters","100% Chapters…","check","outline compact pick-button",u.level.split("-")[0])}
      <span>${t.open}/71 open</span>${btn("unlock-all",t.open===courses.length && chapters.every(ch=>chapterState(s,ch.number)===2) ? "All unlocked" : "Unlock all levels",
       "unlock","outline compact","",t.open===courses.length && chapters.every(ch=>chapterState(s,ch.number)===2) ? "disabled":"")}
    </div>`;
}
export function resourceRow(id,title,description,value,glyph,max) {
  return `<div class="resource"><div class="row-symbol">${icon(glyph,23)}</div><div class="resource-label"><b>${title}</b><p>${esc(description)}</p></div>
    <div class="buttons">${number("resource",id,title,value,max)}${btn("max","Max","","mint compact",id,`aria-label="Max ${esc(title)}"`)}</div></div>`;
}
export function resRows(t,only = "") {
  const rows = [
    ["tokens","Tokens (coins)","Buy predictions and hints. Maximum 99,999.",t.tokens,"token",LIMITS.tokens],
    ["stars","Stars",fmt(t.earned)+" earned from "+fmt(t.done)+" of "+fmt(cards.length)+" discoveries. Changing the total applies a separate adjustment.",t.stars,"star",LIMITS.stars],
    ["flowers","Smiley Flowers","Collected across levels. Adds missing flowers in book order and removes from the end.",t.flowers,"flower",LIMITS.flowers],
    ["balance","Spendable flowers","Credit for Exploration Tools. Each invention costs five. This can exceed the collected count.",t.balance,"flower",LIMITS.flowers]
  ];
  return rows.filter(v=>!only || v[0]===only).map(v=>resourceRow(...v)).join("");
}
