// SPDX-License-Identifier: AGPL-3.0-only
import { icon } from "./art.mjs";
import { chapters, courses, byLevel, byCard, cards } from "./catalog.mjs";
import { levelSummary, chapterState, aliasKey, courseEventReady, discoveryLevel } from "./editor.mjs";
import { isDone, hintLevel } from "./layout.mjs";
import { fmt, esc, btn, toggle, small, tick, number, search, select, dialog, blank, note } from "./ui.mjs";

const cardSearch = new Map(cards.map(card => {
  const where = discoveryLevel(card);
  return [card.id, (card.label + " " + card.id + " " + card.course.name + " " + card.course.id + " " + where.id + " " + where.name).toLowerCase()];
}));
const cardsByLevel = new Map(courses.map(c => [c.id, c.entries.map(([key]) => byCard.get(key))]));

export function filtered(s,u) {
  const base = u.allSearch ? cards : cardsByLevel.get(u.level);
  const f = u.filter;
  const q = u.query.trim().toLowerCase();
  if (!f && !q) return base;
  return base.filter(card => {
    if (f) {
      const row = s.achievements.get(card.id);
      if (f === "done" && !isDone(row)) return false;
      if (f === "todo" && isDone(row)) return false;
      if (f === "hint" && !hintLevel(row)) return false;
      if (f === "main" && card.stars !== 3) return false;
    }
    return !q || cardSearch.get(card.id).includes(q);
  });
}
export const hintLabel = ["Off","Prediction","Reveal hint"];
const hintInfo = ["No prediction or hint","Predict a discovery · Show its silhouette","Reveal a hint · Add the written clue"];

function entry(s,card,global) {
  const row = s.achievements.get(card.id);
  const done = isDone(row);
  const hint = hintLevel(row);
  const label = esc(card.label);
  const where = discoveryLevel(card);
  const elsewhere = where !== card.course ?
    `<small class="elsewhere">Explore ${where.id} · ${esc(where.name)}</small>` : "";
  return `<div role="listitem" class="discovery ${done?"solved":""}" data-entry="${card.id}">
    <button type="button" role="checkbox" aria-checked="${done}" aria-label="${label}" title="${esc(card.id)}" class="entry-name" data-action="done" data-id="${card.id}">
      ${tick(done)}<span>${global ? `<small>${card.course.id} · ${esc(card.course.name)}</small>`:""}${label}${elsewhere}</span>
    </button>
    <div class="stars" aria-label="${card.stars} stars" title="${card.stars} star${card.stars===1?"":"s"}">${icon("star",16).repeat(card.stars)}</div>
    <div class="hint-select" title="${done?"Stored hints become visible if you undo completion.":"Choose a prediction or reveal the written hint."}">${hintLabel.map((name,i)=>`<button data-action="hint" data-id="${card.id}" data-v="${i}" title="${hintInfo[i]}" aria-label="${label} · ${name}" aria-pressed="${hint===i}"><i></i></button>`).join("")}</div>
  </div>`;
}
function flowers(s,c,t) {
  if (!c.flowers) return '<span class="muted no-flowers">No flowers here</span>';
  const mask = s.levels[c.slot].flowerMask;
  return `<div class="flowers">
    <button type="button" class="flower-label" title="Toggle every flower in this level" data-action="level-flowers">Flowers <b>${t.flowers}/${c.flowers}</b></button>
    <div class="petals">${Array.from({length:c.flowers},(_,i) =>
    `<button type="button" data-action="flower" data-id="${i}" title="Flower ${i+1}" aria-label="Smiley Flower ${i+1}" aria-pressed="${!!(mask & (1<<i))}">${icon("flower",26)}</button>`).join("")}</div>
  </div>`;
}
function eventBlock(s,c) {
  if (!c.requires.length) return "";
  const ready = courseEventReady(s,c);
  return `<div class="event-details"><b>Discovery event · ${esc(c.event)}</b>
    <ul>${c.requires.map(key=>{
       const card = byCard.get(key);
       return `<li>${isDone(s.achievements.get(key))?"✓":"○"} ${card.course.id} · ${esc(card.label)}</li>`;
    }).join("")}</ul>
    ${btn("event",ready?"Event requirements met":"Unlock and award prerequisites","sparkle","mint",c.id,ready?"disabled":"")}</div>`;
}
export function details(s,c) {
  const row = s.levels[c.slot];
  const alias = s.aliases.get(aliasKey(c))?.alias || "";
  const fields = [["life","Hearts on last visit",10],["visits","Total visits",100],
    ...(c.requires.length ? [["other","Event visits",100]] : []),["seconds","Seconds spent",2147483647]];
  return dialog(c.id+" · "+c.name, `<div class="stack">
    ${c.chapter <= 10 ? `<label class="line-label">Creature nickname
      <input id="alias" maxlength="10" type="text" placeholder="Default name" value="${esc(alias)}" autocomplete="off"></label>
      <p class="muted">A nickname marks the creature as named. Leave blank to use the default.${aliasKey(c)==="PansySan" ? " Shared by 1-1 and 10-6." : ""}</p>`:""}
    ${fields.map(([id,label,max])=>`<label class="line-label">${label}${number("course",id,label,row[id],max)}</label>`).join("")}
    ${eventBlock(s,c)}
    <div class="buttons wrap">${btn("max-level","Complete level","check","mint",c.id)}${btn("unlock-chapter","Open this chapter","unlock","outline",c.chapter)}</div>
    <p class="muted">Completing a level unlocks and clears it, names its creature, collects its flowers and awards its discoveries.</p>
  </div>`,btn("close","Done","","primary"));
}
export function bulkDialog(s,u) {
  const current = byLevel.get(u.level);
  const n = filtered(s,u).length;
  const ch = chapters[current.chapter-1];
  return dialog("Edit discoveries",`<div class="stack">
    <label for="bulk-scope">Apply changes to</label>${select("bulk-scope","Apply changes to",[
      ["matched","Filtered results ("+fmt(n)+")"],["course",current.id+" · "+current.name+" ("+current.entries.length+")"],
      ["chapter","All of "+ch.name],["book","Whole book ("+fmt(cards.length)+")"]
    ],u.query||u.filter||u.allSearch ? "matched":"course")}
    <label class="line-label">Completion ${select("bulk-done","Completion",[["keep","Keep as is"],["1","Complete"],["0","Incomplete"]],"keep")}</label>
    <label class="line-label">Hint level ${select("bulk-hints","Hint level",[["keep","Keep as is"],...hintLabel.map((name,i)=>[String(i),name])],"keep")}</label>
    ${note("Level access, clears and flowers stay as they are. Unchecking a discovery removes its bookmark and recorded location.")}
  </div>`,btn("close","Cancel","","plain")+btn("apply-bulk","Apply changes","check","primary"));
}
export function levels(s,u) {
  const c = byLevel.get(u.level);
  const t = levelSummary(s,c);
  const ch = chapters[c.chapter-1];
  const idx = courses.indexOf(c);
  const chapterOpen = chapterState(s,ch.number)===2;
  const alias = s.aliases.get(aliasKey(c))?.alias;
  const n = c.entries.length;
  const items = filtered(s,u);
  const allDone = items.length && items.every(card=>isDone(s.achievements.get(card.id)));
  const size = u.allSearch ? 60 : Math.max(n,1);
  const pages = Math.max(1,Math.ceil(items.length / size));
  const page = Math.max(0,Math.min(pages-1,u.page));
  const allVisible = u.allSearch || !!u.query || !!u.filter;
  const title = u.allSearch?"All discoveries":"Discoveries";
  const flags = [["access","Unlocked",t.open],["clear","Cleared",t.cleared],["named","Named",t.named]];
  return `<div class="course-head">
      <div class="level-heading">
        ${btn("browse","Levels","list","outline mobile-browse")}
        <span class="course-id">${c.id}</span>
        <h1 title="${esc(ch.name)}">${esc(c.name)}${alias && t.named ? " ("+esc(alias)+")":""}</h1>
        <span class="star-count">${icon("star",16)}${t.stars}/${t.maxStars}</span>
        ${btn("details","Details…","settings","outline",c.id)}
        <div class="move">${small("jump","Previous level (Page Up)","back","-1",idx===0?"disabled":"")}${small("jump","Next level (Page Down)","next","1",idx===courses.length-1?"disabled":"")}</div>
      </div>
      <div class="course-bar"><div class="states">${flags.map(([a,label,value])=>`<button data-action="${a}" data-id="${c.id}" role="checkbox" aria-checked="${value}">${tick(value)}${label}</button>`).join("")}</div>
      ${flowers(s,c,t)}</div>
    </div>
    ${!chapterOpen && t.open ? `<div class="alert">Chapter locked. ${btn("open-world","Open chapter","unlock","outline compact",c.chapter)}</div>`:""}
    <section class="discoveries">
      <div class="filters">${search("entry-search",u.query,"Find discovery")}
      ${select("filter","Filter discoveries",[["","All entries"],["todo","Incomplete"],["done","Completed"],["hint","With hint"],["main","3 stars"]],u.filter)}
      <label class="check-label"><input type="checkbox" id="all-search" ${u.allSearch?"checked":""}> All levels</label>
      ${btn("bulk","Bulk edit…","","outline compact")}
      ${btn("toggle-results",allDone?"Uncheck all":"Complete all","check","outline compact","","title='Change all listed discoveries, including filtered pages' "+(!items.length?"disabled":""))}</div>
      <div id="results" class="table-scroll">
      <div class="table-labels"><span>${title} <b>${allVisible?fmt(items.length)+" found":t.done+" / "+n}</b></span><span>Stars</span><span class="hint-columns">${hintLabel.map((name,i)=>`<button data-action="hint-help" data-id="${i}" title="${hintInfo[i]}">${name}</button>`).join("")}</span></div>
      <div role="list" aria-label="${title}">${items.slice(page*size,(page+1)*size).map(card=>entry(s,card,u.allSearch)).join("")||blank("No matching discoveries","Try another search or clear the filter.")}</div>
      </div>
      ${pages>1?`<div class="pager">${small("page","Previous results","back",page-1,page?"":"disabled")} Page ${page+1} of ${pages} ${small("page","Next results","next",page+1,page+1<pages?"":"disabled")}</div>`:""}
    </section>`;
}
