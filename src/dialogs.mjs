// SPDX-License-Identifier: AGPL-3.0-only
import { desktop } from "./desktop.mjs";
import { icon } from "./art.mjs";
import { chapters, courses, byCard } from "./catalog.mjs";
import { chapterPlan, hasFlag } from "./editor.mjs";
import { isDone } from "./layout.mjs";
import { TITLE_ID } from "./slot.mjs";
import { esc, fmt, btn, dialog, note } from "./ui.mjs";

export function chapterPicker(s,current) {
  const rows=chapters.map(({number,name})=>{
    const entries=courses.filter(c=>c.chapter===number).flatMap(c=>c.entries);
    const done=entries.filter(([id])=>isDone(s.achievements.get(id))).length;
    return `<label><input type="checkbox" name="chapter" value="${number}" ${current===number?"checked":""}>
      <span>${number}. ${esc(name)}</span><small>${done}/${entries.length}</small></label>`;
  }).join("");
  return dialog("100% Chapters",`<div class="stack">
    <p>Complete each chapter’s story and levels, name every creature, collect all flowers and discoveries, reveal both hints, and max out hearts and visits.</p>
    <div class="line-label"><b>Discoveries by chapter</b><button class="link" data-action="pick-all">Select all</button></div>
    <div class="chapter-picks">${rows}</div>
    <p id="chapter-total" role="status"></p>
    <label class="chapter-option" id="chapter-extras" hidden><input type="checkbox" id="outside-events"><span></span></label>
    <label class="chapter-option" id="chapter-access" hidden><input type="checkbox" id="chapter-navigation"><span>Enable Contents by setting the Wildwoods story-clear flag. Without it, the game may block access to later chapters.</span></label>
    </div>`,btn("close","Cancel")+btn("apply-chapters","Complete selected","check","primary","","disabled"),"chapter-picker");
}

export function selectedChapters(modal) {
  return Array.from(modal.querySelectorAll('input[name="chapter"]:checked'),input=>Number(input.value));
}

export function updateChapterPicker(modal,s) {
  const {chosen,list,required,pending}=chapterPlan(s,selectedChapters(modal));
  const count=chosen.size;
  const sum=fn=>fmt(list.reduce((n,c)=>n+fn(c),0));
  const total=modal.querySelector("#chapter-total");
  total.textContent=count ? `${list.length} levels · ${sum(c=>c.entries.length)} discoveries · ${sum(c=>c.flowers)} flowers` : "Choose at least one chapter.";
  const extras=modal.querySelector("#chapter-extras");
  extras.hidden=!required.length;
  extras.querySelector("input").checked=false;
  const sources=[...new Set(required.map(id=>byCard.get(id).course.id))];
  const names=new Intl.ListFormat("en");
  extras.querySelector("span").textContent=`Also open ${names.format(sources)} and award ${required.length} missing ${required.length===1?"discovery":"discoveries"} to unlock ${pending.length===1?"the event":"events"} in ${names.format(pending)}.`;
  const access=modal.querySelector("#chapter-access");
  access.hidden=!count || chosen.has(1) || hasFlag(s,"FLAG_World1_Clear");
  if (access.hidden) access.querySelector("input").checked=false;
  modal.querySelector('[data-action="pick-all"]').textContent=count===chapters.length?"Clear selection":"Select all";
  const apply=modal.querySelector('[data-action="apply-chapters"]');
  apply.disabled=!count;
  apply.textContent=count ? "Complete "+count+(count===1?" chapter":" chapters") : "Complete selected";
}

export function makeNew(book,empty = false) {
  const options = [
    ["start","Fresh start","Begin after the opening with 1-1 unlocked and the first prediction.","file"],
    ["open","All levels open","Play any of the 71 levels. Earn your own discoveries, stars and flowers.","unlock"],
    ["complete","Complete book","All 1,637 discoveries, 2,201 stars, 260 flowers, 99,999 Tokens, 56 tools and both endings.","sparkle"]
  ];
  return dialog("Create new save",`<div class="stack">
    ${empty ? note("Slot00 contains zero bytes. Choose a starting point to build a playable save."):""}
    <p>No game or existing save required. Pick a starting point, then change anything before saving.</p>
    ${options.map(([id,title,desc,glyph])=>`<button type="button" data-action="preset" data-id="${id}" class="choice">
      <span class="choice-symbol">${icon(glyph,22)}</span><span><b>${title}</b><small>${desc}</small></span>${icon("next",17)}</button>`).join("")}
    ${book.dirty?note("Choosing a preset replaces the edits you haven’t saved."):""}
  </div>`);
}
const portableInstructions = `<ol class="instructions">
    <li>Close the game in Lichii. Right-click its library entry and open its save data location.</li>
    <li>${desktop?"Choose Save as and select this folder.":"Copy your download there."} Use the exact filename <code>Slot00</code>, with no extension or added number.</li>
    <li>Start the game with the selected profile.</li></ol>`;
export function exportDialog(book,t,canInstall) {
  const changes = [
    ["Levels open","open",71],["Levels cleared","cleared",71],["Discoveries","done",1637],
    ["Stored hints","hints",1637],["Stars","stars",2201],["Tokens","tokens",99999],
    ["Smiley Flowers","flowers",260],["Available flowers","balance",260],
    ["Inventions","tools",52],["Badges","badges",4]
  ];
  const recent = book.undoStack.slice(-8).reverse();
  return dialog(desktop?"Changes since opening":"Export save",`<div class="stack">
    <div class="file-card">${icon("shield",27)}<div><b>Slot00</b><p>${fmt(book.bytes.length)} bytes · Verified save data</p></div></div>
    <div class="recap">${changes.map(([label,key,max])=>
      `<div><span>${label}</span><span>${book.start[key]===t[key]?"":`<s>${fmt(book.start[key])}</s> ${icon("forward",13)} `}<b>${fmt(t[key])}</b></span></div>`).join("")}</div>
    ${recent.length ? `<details><summary>Latest changes in this session</summary><ul>${recent.map(e=>`<li>${esc(e.label)}</li>`).join("")}</ul></details>`:""}
    <details><summary>Where does Slot00 go?</summary>${portableInstructions}</details>
    ${book.source?btn("original",desktop?"Save original copy…":"Download unedited copy",desktop?"save":"download","outline compact"):""}
    ${canInstall?`<p class="muted">You can also choose the game’s folder and write the file directly with a verified backup.</p>`:""}
  </div>`,desktop?btn("close","Close","","outline")+btn("save-as","Save as…","save","primary"):(canInstall?btn("install-info","Save to folder","open","outline"):"")+btn("download","Download Slot00","download","primary"));
}
export function installInfo() {
  return dialog("Save to Lichii folder",`<div class="stack"><p>Close the game, then select the save directory whose name is</p>
    <code>${TITLE_ID}</code>
    <p>This writes <b>Slot00</b> in that folder. An existing file will first be copied to a dated <b>.bak</b> file there. Fieldbook reads back the backup before replacing the save and checks the result.</p>
    ${note("Make sure you have the correct user profile. A running game can overwrite changes.")}</div>`,
    btn("export","Back","","outline")+btn("install","Choose folder and write","open","primary"));
}
export function downloaded() {
  return dialog("Use your new save", `<div class="stack"><p>Fieldbook requested a download named <code>Slot00</code>. Check the browser’s downloads before closing.</p>
    ${portableInstructions}
    ${note("Move the original to a safe place before replacing it. The download itself leaves the game’s save folder alone.")}</div>`,btn("close","Done","check","primary"));
}
export function help(book) {
  return dialog("Using Fieldbook",`<div class="stack help-copy">
    <p>Fieldbook runs offline. Open a Lichii save or drop it here to edit a copy.</p>
    <h3>100% Chapters</h3>
    <p>Choose one or more chapters from Levels or Story. The picker lists any event requirements in other chapters separately. Tokens, tools and player records stay unchanged. Undo reverses the entire selection.</p>
    <h3>100% Everything</h3>
    <p>One click completes all chapters, levels, discoveries, events and endings, reveals all hints and unlocks all tools. It marks discovery event icons and known one-time chapter scenes as seen. It maximizes Tokens, stars, both flower balances, hearts, visits and all eight player records. Your nicknames, controls, favorites, HUD layout and playtime stay intact. Undo reverses the whole edit. Save a copy to use it in the game.</p>
    <h3>Starting with an empty slot</h3>
    <p>Choose <b>New → All levels open</b> to keep the discoveries for yourself. <b>Complete book</b> also awards discoveries, tools and story progress. Edit coin and flower balances under Player.</p>
    ${desktop?'<h3>Lichii saves</h3><p>Stop the game, choose <b>Lichii</b>, a profile and a slot. Edit it or choose <b>Use current edits</b>. Press <b>Save</b> to make the slot active. To restore a backup, open the .bak file and use the same steps.</p>':""}
    <h3>Manual installation</h3>${portableInstructions}
    <h3>Discovery controls</h3>
    <p>Check an entry to earn its stars. The action descriptions are short, independent labels. Hover a description to see its save identifier. Use Details beside the level name to edit visits and names.</p>
    <p>Use <b>Bulk edit</b> for a level, chapter or book. Unchecking a discovery clears its location and bookmark. Its hint setting stays.</p>
    <h3>Keyboard</h3>
    <p><kbd>Ctrl O</kbd> Open &nbsp; <kbd>Ctrl S</kbd> Save &nbsp; <kbd>Ctrl Z</kbd> Undo &nbsp; <kbd>Ctrl Y</kbd> Redo</p>
    <p><kbd>Ctrl F</kbd> Search &nbsp; <kbd>Page Up / Down</kbd> Change level</p>
    ${desktop?'<p>Use Lichii → Settings to change the automatic backup folder. Ctrl Shift S saves a separate copy.</p>':""}
    <p class="muted">Independent editor for the v1 Slot00 format, tested with game v1.0.2. No game software, account or internet connection required. Session history is kept in memory only.</p>
    <p>Fieldbook 1.1.0 · © 2026 Fieldbook contributors</p>
    <p class="muted">Independent save editor for Yoshi and the Mysterious Book. Unaffiliated with Nintendo or Lichii. You may modify and redistribute Fieldbook under AGPL-3.0-only. Provided without warranty. See the release for matching source.</p>
    <div class="buttons wrap">${btn("licenses","Licenses","","outline")}${desktop && book.source?btn("original","Save original copy…","","outline"):""}</div>
  </div>`,btn("close","Got it","","primary"));
}
export function helpHints() {
  return dialog("Hint levels",`<div class="stack">
    <p><b>Off</b> removes the saved prediction and detailed hint.</p>
    <p><b>Prediction</b> shows the discovery’s silhouette on the creature’s page.</p>
    <p><b>Reveal hint</b> keeps the prediction and adds a written clue.</p>
    ${note("Editing a hint spends no Tokens. The game hides hints on completed entries, but Fieldbook keeps the choice if you uncheck one.")}</div>`,btn("close","Got it","","primary"));
}
