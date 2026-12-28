// SPDX-License-Identifier: AGPL-3.0-only
import { desktop, send, connect, modified, detach } from "./desktop.mjs";
import { readManager, managerDialog, settingsDialog } from "./manager.mjs";
import * as ed from "./editor.mjs";
import * as profile from "./profile.mjs";
import * as hud from "./hud.mjs";
import * as pop from "./dialogs.mjs";
import { courses, chapters, cards, byLevel, byCard, byTool, tools } from "./catalog.mjs";
import { check, integer } from "./bytes.mjs";
import { encodeSlot, checkedDecode, verifiedExport } from "./slot.mjs";
import { Session, readSave, install, download } from "./files.mjs";
import { nav, rail, header, statusBar, dialog, btn, esc, note } from "./ui.mjs";
import { isDone } from "./layout.mjs";
import { levels, filtered, details, bulkDialog, hintLabel } from "./levels.mjs";
import { player, story, flagDetail } from "./progress.mjs";
import { wireGrid } from "./placement.mjs";
import { collection } from "./collection.mjs";

const $ = id => document.getElementById(id);
const book = new Session();
const modal = $("modal");
const panel = $("panel");
const index = $("index");
const fileInput = $("open-file");
const defaults = () => ({
  tab:"levels", level:"1-1", expanded:new Set([1]), levelQuery:"", query:"", filter:"",
  allSearch:false, page:0, storyTab:"chapters", rawQuery:"", rawFilter:"", toolQuery:"", toolFilter:"", place:""
});
let u = defaults(), popup = "", busy = false, toastTimer, lastFocus, pendingOpen;
let manager, profileIndex=0, slot=1, destination=null, requested=null;
function managerView() {
  show("manager",managerDialog(manager,profileIndex,slot));
}
function managerCommand(cmd) {
  busy=send("manager:"+cmd);
}
function chooseTarget(open) {
  const profile=manager.profiles[profileIndex];
  requested={path:profile.path,name:profile.name+" · Slot "+slot,slot};
  managerCommand((open?"open ":"bind ")+profileIndex+" "+slot);
}
let resetRequest=null;
function prepareReset(fromManager) {
  if (!fromManager && !destination) {
    return ask("Reset to a fresh save?","Start over at level 1-1 in the editor. Files on disk stay unchanged until you save. You can undo this reset.","reset-local","","Reset");
  }
  const p=fromManager?manager.profiles[profileIndex]:destination;
  const n=fromManager?slot:destination.slot;
  const current=destination?.slot===n && destination.path===p.path;
  resetRequest={fromManager,current,n,name:fromManager?p.name+" · Slot "+n:destination.name};
  managerCommand("prepare "+(fromManager?profileIndex+" "+n:"current "+destination.token));
}
function handleManager(action,data,status) {
  if (action==="reset-ready") {
    const r=resetRequest;
    const where=r.n===Number(status)?"This replaces the active Lichii save.":"Slot "+status+" stays active in Lichii.";
    const dirty=r.current && book.dirty?" Unsaved edits to this slot will be discarded.":"";
    const body="Fieldbook will back up any existing save and reset this slot to a fresh start at level 1-1. "+where+dirty;
    return show("reset-confirm",dialog("Reset "+r.name+"?",`<p>${esc(body)}</p>`,
      btn(r.fromManager?"manager-view":"close","Cancel")+btn("reset-confirm","Reset slot","","reset-confirm",data)));
  }
  if (action==="reset-done") {
    const r=resetRequest;
    resetRequest=null;
    if (data==="current") resetBook(r.bytes,destination.name,destination);
    else managerCommand("after-reset");
    showToast(r.name+" reset to a fresh save");
    return;
  }
  if (action==="manager") {
    const previous=manager?.profiles[profileIndex]?.path;
    manager=readManager(status);
    const index=manager.profiles.findIndex(p=>p.path===(previous||destination?.path));
    profileIndex=Math.max(0,index);
    const p=manager.profiles[profileIndex];
    if(data==="refresh" || index<0) slot=p && p.path===destination?.path?destination.slot:p?.active||1;
    if(destination && !manager.profiles.some(x=>x.path===destination.path)) {
      destination=null;
      detach();
      render();
    }
    if (data==="startup") {
      if(manager.warning) showToast("Check automatic backups in Lichii settings");
    } else if (popup==="manager-settings") actions["manager-settings"]();
    else managerView();
  } else if (action==="managed" || action==="bound") {
    requested.token=data;
    if(action==="managed") {
      const bytes=status.length?status:encodeSlot(ed.newBook());
      try { resetBook(bytes,status.length?requested.name:null,requested); }
      catch(e) { destination=null; detach(); render(); throw e; }
    } else {
      destination=requested;
      close(); render();
      showToast("Save will write to "+destination.name+" in Lichii");
    }
    requested=null;
  } else if (action==="installed") {
    close();
    book.source=destination.name;
    book.saved=book.bytes;
    render();
    showToast("Saved to "+destination.name+" · "+data);
  }
}
let sumBytes = null, sumCache = null;
const getSummary = () => sumBytes === book.bytes ? sumCache : (sumBytes = book.bytes, sumCache = ed.summary(book.state));
const htmlCache = Object.create(null);
function setHtml(el, key, html) {
  if (htmlCache[key] === html) return false;
  htmlCache[key] = html;
  el.innerHTML = html;
  return true;
}
const current = () => byLevel.get(u.level);
const cardIds = c => c.entries.map(row=>row[0]);
const valueOf = id => $(id).value;
const actions = Object.create(null);

function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>$("toast").classList.remove("visible"),3600);
}
function focusKey(el) {
  if (!el || !(el instanceof HTMLElement)) return "";
  if (el.id) return "#"+CSS.escape(el.id);
  const keys = ["action","input","id","v"].filter(k=>Object.hasOwn(el.dataset,k));
  return keys.map(k=>"[data-"+k+'="'+CSS.escape(el.dataset[k])+'"]').join("");
}
function show(id,html) {
  if (!modal.open) lastFocus = focusKey(document.activeElement);
  popup = id;
  modal.innerHTML = html;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  modal.querySelector("button")?.focus({preventScroll:true});
}
function close() {
  if (!modal.open) return;
  modal.close();
  popup = "";
  modal.innerHTML = "";
  if (lastFocus) document.querySelector(lastFocus)?.focus({preventScroll:true});
}
function report(e) {
  if (e.name === "AbortError") return;
  console.error(e);
  show("error",dialog("Couldn’t finish that change",`<div class="stack"><p>${esc(e.message || "An unexpected error occurred.")}</p>
    <p class="muted">Your current editing session is still here.</p></div>`,btn("close","OK","","primary")));
}
async function guard(fn) {
  try { await fn(); } catch (e) { report(e); }
}
function ask(title,body,action,data="",yes="Continue") {
  show("ask",dialog(title,`<p>${esc(body)}</p>`,btn("close","Cancel")+btn(action,yes,"","primary",data)));
}
function jumpTo(id) {
  $(id)?.scrollIntoView({block:"start",behavior:"instant"});
}
function rememberFocus(container) {
  const prev = document.activeElement;
  const selector = container.contains(prev) ? focusKey(prev) : "";
  const start = prev?.selectionStart, end = prev?.selectionEnd;
  return () => {
    const next = selector && container.querySelector(selector);
    if (!next || next.disabled) return;
    next.focus({preventScroll:true});
    if (typeof start === "number") next.setSelectionRange(start,end);
  };
}
function drawer() {
  const scroll = $("index-list")?.scrollTop||0;
  const focus = rememberFocus(modal);
  const html = dialog("Levels",rail(book.state,u,getSummary()),"","drawer");
  show("browse",html);
  $("index-list").scrollTop=scroll;
  focus();
}
function refreshRail(t) {
  if (popup==="browse") return drawer();
  if (u.tab!=="levels") { setHtml(index,"index",""); return; }
  const html = rail(book.state,u,t);
  if (htmlCache.index === html) return;
  const scroll=index.querySelector("#index-list")?.scrollTop||0;
  const focus=rememberFocus(index);
  htmlCache.index = html;
  index.innerHTML=html;
  if (index.querySelector("#index-list")) index.querySelector("#index-list").scrollTop=scroll;
  focus();
}
function renderPanel(reset=false) {
  const s=book.state, t=getSummary();
  const focus=rememberFocus(panel);
  const listTop=reset?0:panel.querySelector(".table-scroll")?.scrollTop||0;
  const scroll=reset?0:panel.scrollTop, windowTop=reset?0:window.scrollY;
  panel.innerHTML=u.tab==="levels"?levels(s,u):u.tab==="story"?story(s,u,t):u.tab==="tools"?collection(s,u,t):player(s,t);
  if (u.tab==="tools") wireGrid(panel,book.state,u.place,(id,x,y)=>guard(()=>edit("Moved "+byTool.get(id).name,s=>hud.moveTool(s,id,x,y))));
  panel.scrollTop=scroll;
  if(panel.querySelector(".table-scroll")) panel.querySelector(".table-scroll").scrollTop=listTop;
  if (!modal.open) {
    if (!reset) focus();
    window.scrollTo({top:windowTop,behavior:"instant"});
  }
}
function render(reset=false) {
  const t=getSummary();
  const focus=rememberFocus($("app"));
  const listTop=reset?0:panel.querySelector(".table-scroll")?.scrollTop||0;
  const scroll=reset?0:panel.scrollTop, windowTop=reset?0:window.scrollY;
  setHtml($("header"),"header",header(book,destination));
  setHtml($("status"),"status",statusBar(book,t));
  modified(book.dirty);
  setHtml($("tabs"),"tabs",nav(u,t));
  $("pages").className=u.tab==="levels"?"spread":"single";
  if (popup!=="browse") refreshRail(t);
  panel.innerHTML=u.tab==="levels"?levels(book.state,u):u.tab==="story"?story(book.state,u,t):u.tab==="tools"?collection(book.state,u,t):player(book.state,t);
  if (u.tab==="tools") wireGrid(panel,book.state,u.place,(id,x,y)=>guard(()=>edit("Moved "+byTool.get(id).name,s=>hud.moveTool(s,id,x,y))));
  panel.scrollTop=scroll;
  if(panel.querySelector(".table-scroll")) panel.querySelector(".table-scroll").scrollTop=listTop;
  if (!modal.open) {
    if (!reset) focus();
    window.scrollTo({top:windowTop,behavior:"instant"});
  }
}
function edit(label,action,opts={}) {
  const changed=book.apply(label,action);
  if (opts.close) close();
  if (opts.details && modal.open) {
    const restore=rememberFocus(modal);
    const scroll=modal.scrollTop;
    modal.innerHTML=details(book.state,current());
    modal.scrollTop=scroll;
    restore();
  }
  render();
  if (opts.toast) showToast(changed?label:"Already set");
}
function updateHistory(back) {
  u.place="";
  const label=book.step(back);
  if (!label) return;
  render();
  showToast((back?"Undid ":"Redid ")+label);
}
function setLevelPage(c,query="") {
  if (popup==="browse") close();
  u.tab="levels"; u.expanded.add(c.chapter); u.level=c.id;
  u.query=query; u.page=0; u.allSearch=false; u.filter="";
  if (query) u.levelQuery="";
  render(true);
  index.querySelector('[aria-current="true"]')?.scrollIntoView({block:"nearest"});
}
function readInteger(el) {
  check(el.value.trim()!=="" && el.validity.valid,"Enter a whole number from "+el.min+" to "+el.max+".");
  return integer(Number(el.value),Number(el.min),Number(el.max));
}
function resetBook(bytes,source,target=null) {
  book.reset(bytes,source);
  if (!target && destination) detach();
  destination=target;
  close();
  u=defaults();
  render(true);
  if ($("index-list")) $("index-list").scrollTop=0;
  showToast(source?"Opened "+source+" locally":"New Slot00 ready");
}
async function openFile(file) {
  if (!file || busy) return;
  busy=true;
  try {
    const bytes=await readSave(file);
    if (!bytes.length) return show("new",pop.makeNew(book,true));
    checkedDecode(bytes);
    if (book.dirty) {
      pendingOpen={bytes,source:file.name};
      return ask("Open a different save?","Opening this file replaces your unsaved edits.","open-confirm","","Open save");
    }
    resetBook(bytes,file.name);
  } finally { busy=false; }
}
function completeCourse(s,c) {
  ed.setLevel(s,c,true);
  ed.setCleared(s,c,true);
  ed.setNamed(s,c,true);
  ed.setCourseFlowers(s,c,true);
  ed.changeDiscoveries(s,cardIds(c),{done:true});
}
function openExport() {
  book.export();
  if (desktop) return send("save",book.bytes);
  show("export",pop.exportDialog(book,getSummary(),typeof window.showDirectoryPicker==="function"));
}
function applyBulk() {
  const scope=valueOf("bulk-scope"), done=valueOf("bulk-done"), hint=valueOf("bulk-hints");
  const ids = scope==="matched"?filtered(book.state,u).map(card=>card.id):
    scope==="course"?cardIds(current()):scope==="chapter"?courses.filter(c=>c.chapter===current().chapter).flatMap(cardIds):cards.map(card=>card.id);
  check(ids.length,"There are no matching discoveries.");
  const patch={};
  if (done!=="keep") patch.done=done==="1";
  if (hint!=="keep") patch.hint=Number(hint);
  if (!Object.keys(patch).length) { showToast("Choose a completion or hint change first."); return; }
  edit("Updated "+ids.length+" discoveries",s=>ed.changeDiscoveries(s,ids,patch),{close:true,toast:true});
}
const btnEdit={toast:true,close:true};
Object.assign(actions,{
  close, help:()=>show("help",pop.help(book)), "hint-help":()=>show("hint-help",pop.helpHints()),
  new:()=>show("new",pop.makeNew(book)), preset:id=>resetBook(encodeSlot(ed.newBook(id)),null),
  open:()=>desktop?send("open"):fileInput.click(), "open-confirm":()=>{ resetBook(pendingOpen.bytes,pendingOpen.source); pendingOpen=null; },
  review:()=>show("review",pop.exportDialog(book,getSummary(),false)),
  manager:()=>managerCommand("refresh"),
  "manager-cmd":managerCommand,
  reset:()=>prepareReset(false),
  "manager-reset":()=>prepareReset(true),
  "reset-local":()=>{
    book.replace("Reset save",ed.newBook());
    close(); u=defaults(); render(true);
    showToast("Fresh save ready · Ctrl+Z to undo");
  },
  "reset-confirm":token=>{
    resetRequest.bytes=verifiedExport(ed.newBook());
    busy=send("manager:reset "+token,resetRequest.bytes);
  },
  "manager-view":managerView,
  "manager-slot":id=>{ slot=Number(id); managerView(); modal.querySelector(".game-slot[aria-pressed=true]")?.focus(); },
  "manager-settings":()=>show("manager-settings",settingsDialog(manager,profileIndex)),
  "manager-open":()=>book.dirty?ask("Replace unsaved edits?","Opening this save will discard your current edits.","manager-confirm","","Open save"):chooseTarget(true),
  "manager-confirm":()=>chooseTarget(true),
  "manager-bind":()=>{
    const p=manager.profiles[profileIndex];
    ask("Use current edits for slot "+slot+"?","Save will write the current editor contents to "+p.name+"’s slot "+slot+" and make it active. Existing progress will be backed up first.","manager-use","","Set destination");
  },
  "manager-use":()=>chooseTarget(false),
  "save-as":openExport,
  export:()=>{
    if (!destination) return openExport();
    const bytes=book.export();
    busy=send("manager:write "+destination.token,bytes);
  },
  licenses:()=>{
    if (desktop) return send("licenses");
    const text=$("license-text")?.textContent || "See LICENSE and NOTICE in the source directory.";
    show("licenses",dialog("Licenses","<pre>"+esc(text)+"</pre>",btn("close","Close")));
  },
  original:()=>desktop?send("copy",book.original):download(book.original,"Slot00.original.bak"),
  download:()=>{ download(book.export()); book.saved=book.bytes; render(); show("downloaded",pop.downloaded()); },
  "install-info":()=>show("install-info",pop.installInfo()),
  install:async()=>{
    if (busy) return;
    busy=true;
    try {
      const dir=await window.showDirectoryPicker({mode:"readwrite"});
      const bytes=book.export();
      show("writing",dialog("Writing Slot00","<p>Checking the destination and verifying each copy…</p>"));
      const result=await install(dir,bytes);
      book.saved=book.bytes;
      render();
      const message=result.unchanged?"The selected copy already matches.":result.backup?"The previous file is stored as "+result.backup+".":"A new Slot00 was created.";
      show("installed",dialog("Slot00 verified",note(message,"shield"),btn("close","Done","check","primary")));
    } finally { busy=false; }
  },
  undo:()=>updateHistory(true), redo:()=>updateHistory(false),
  tab:id=>{ u.tab=id; u.place=""; render(true); },
  browse:()=>{ htmlCache.index=""; index.innerHTML=""; drawer(); },
  fold:id=>{ const n=Number(id); if (u.expanded.has(n)) u.expanded.delete(n); else u.expanded.add(n);
    if (u.levelQuery.trim()) {u.levelQuery="";u.expanded.add(n);} refreshRail(getSummary()); },
  level:id=>setLevelPage(byLevel.get(id)),
  jump:id=>setLevelPage(courses[courses.indexOf(current())+Number(id)]),
  page:id=>{u.page=Number(id);render(true);},
  "unlock-all":()=>edit("All levels unlocked",s=>ed.unlockLevels(s),btnEdit),
  "pick-chapters":id=>{
    show("chapter-picker",pop.chapterPicker(book.state,Number(id)));
    pop.updateChapterPicker(modal,book.state);
  },
  "pick-all":()=>{
    const boxes=Array.from(modal.querySelectorAll('input[name="chapter"]'));
    const all=boxes.every(box=>box.checked);
    for (const box of boxes) box.checked=!all;
    pop.updateChapterPicker(modal,book.state);
  },
  "apply-chapters":()=>{
    const numbers=pop.selectedChapters(modal);
    const options={includeRequired:$("outside-events").checked,navigation:$("chapter-navigation").checked};
    const label="Completed "+(numbers.length===1?"chapter ":"chapters ")+numbers.join(", ");
    edit(label,s=>ed.completeChapters(s,numbers,options),btnEdit);
  },
  "unlock-chapter":id=>edit("Chapter "+id+" levels unlocked",s=>ed.unlockLevels(s,courses.filter(c=>c.chapter===Number(id))),btnEdit),
  "open-world":id=>edit("Opened chapter "+id,s=>ed.setChapterState(s,Number(id),2)),
  access:id=>edit("Level "+id+" access",s=>ed.setLevel(s,current(),!ed.levelOpen(s,current()))),
  clear:id=>edit("Level "+id+" clear",s=>ed.setCleared(s,current(),!ed.levelCleared(s,current()))),
  named:id=>edit("Level "+id+" name",s=>ed.setNamed(s,current(),!ed.levelNamed(s,current()))),
  flower:id=>edit("Flower "+(Number(id)+1)+" in "+u.level,s=>{
    const c=current();
    ed.setFlower(s,c,Number(id),!(s.levels[c.slot].flowerMask & (1<<Number(id))));
  }),
  "level-flowers":()=>edit("Flowers in "+u.level,s=>ed.setCourseFlowers(s,current(),ed.flowersHere(s,current())<current().flowers)),
  details:()=>show("details",details(book.state,current())),
  "max-level":id=>edit("Completed level "+id,s=>completeCourse(s,current()),btnEdit),
  done:id=>edit(byCard.get(id).label,s=>ed.changeDiscoveries(s,[id],{done:!isDone(s.achievements.get(id))})),
  hint:(id,v)=>edit(hintLabel[v]+" · "+byCard.get(id).label,s=>ed.changeDiscoveries(s,[id],{hint:v})),
  bulk:()=>show("bulk",bulkDialog(book.state,u)),
  "apply-bulk":applyBulk,
  "toggle-results":()=>{
    const list=filtered(book.state,u);
    const done=!list.every(card=>isDone(book.state.achievements.get(card.id)));
    edit((done?"Completed ":"Unchecked ")+list.length+" discoveries",s=>ed.changeDiscoveries(s,list.map(e=>e.id),{done}),{toast:true});
  },
  "story-tab":id=>{u.storyTab=id;render();},
  "focus-entry":id=>setLevelPage(byCard.get(id).course,id),
  world:(id,v)=>edit("Chapter "+id+" access",s=>ed.setChapterState(s,Number(id),v)),
  worlds:()=>edit("Opened all chapter gates",s=>{for(const ch of chapters) ed.setChapterState(s,ch.number,2); ed.enableNavigation(s);},{toast:true}),
  "clear-all":()=>edit("All levels marked cleared",s=>courses.forEach(c=>ed.setCleared(s,c,true)),{toast:true}),
  "name-all":()=>edit("All creatures named",s=>courses.forEach(c=>ed.setNamed(s,c,true)),{toast:true}),
  "finish-story":()=>ask("Finish the story?","This opens the chapters and menus and marks the main story, endings and introductions as seen. It leaves individual levels, discoveries, balances and equipment alone.","story-yes","","Finish story"),
  "story-yes":()=>edit("Finished story",ed.fullStory,btnEdit),
  finish:()=>ask("Complete the whole book?","Unlock and clear every level, award every discovery and flower, enable story milestones and unlock all 56 tools. Your Tokens and equipped layout stay in place.","finish-yes","","Complete book"),
  everything:()=>{
    u.place="";
    const changed=book.apply("100% Everything",ed.completeEverything);
    render();
    showToast(changed?"100% complete. Ctrl+Z to undo.":"Everything is already at 100%.");
  },
  "finish-yes":()=>edit("Book completed",ed.completeBook,btnEdit),
  flag:id=>edit(id,s=>ed.setFlag(s,id,!ed.hasFlag(s,id))),
  "flag-detail":id=>show("flag",flagDetail(book.state,id)),
  "apply-flag":id=>edit(id,s=>{
    ed.setNumber(s,id,readInteger(modal.querySelector('[data-input="flag-counter"]')));
    ed.setFlag(s,id,$("flag-check").checked);
    ed.setEventText(s,id,valueOf("flag-text"));
  },btnEdit),
  event:id=>edit("Enabled event "+id,s=>ed.enableEvent(s,byLevel.get(id)),btnEdit),
  "events-all":()=>ask("Unlock all 27 events?","This awards the required discoveries, registers their levels and enables Discovery Events. Other discoveries stay unchanged.","events-yes","","Unlock events"),
  "events-yes":()=>edit("Unlocked 27 events",s=>courses.filter(c=>c.requires.length).forEach(c=>ed.enableEvent(s,c)),btnEdit),
  max:id=>edit("Maximum "+id,s=>ed.setResource(s,id,id==="balance"?260:ed.LIMITS[id])),
  "max-resources":()=>edit("Maximized resources",s=>{ for(const id of ["tokens","stars","flowers","balance"]) ed.setResource(s,id,id==="balance"?260:ed.LIMITS[id]); },{toast:true}),
  earned:()=>edit("Restored earned stars",ed.useEarnedStars,{toast:true}),
  budget:()=>edit("Applied normal flower cost",s=>{const t=ed.summary(s);ed.setBalance(s,Math.max(0,t.flowers-5*t.tools));},{toast:true}),
  color:id=>edit("Player color",s=>profile.setColor(s,Number(id))),
  control:(id,v)=>edit("Controller setting",s=>profile.setControl(s,Number(id),v)),
  option:(id,v)=>edit("Game preference",s=>profile.setOption(s,Number(id),v)),
  shop:()=>edit("Opened the tool shop",ed.unlockShop,{toast:true}),
  tool:id=>edit("Unlock · "+byTool.get(id).name,s=>{ed.setTool(s,id,!s.items.get(id)?.unlocked); if(u.place===id)u.place="";}),
  "tools-all":()=>edit("Unlocked all tools and opened the shop",s=>{ed.unlockShop(s);for (const tool of tools) ed.setTool(s,tool.id,true);},{toast:true}),
  favorite:id=>edit("Favorite tool",s=>hud.favoriteTool(s,id,!s.items.get(id).favorite)),
  remove:id=>{u.place="";edit("Removed equipped tool",s=>hud.removeTool(s,id));},
  "cancel-place":()=>{u.place="";render();},
  place:id=>{u.place=id;render();jumpTo("layout");},
  fit:id=>{edit("Equipped tool",s=>hud.fitTool(s,id));u.place="";render();},
  cell:id=>{
    const pos=Number(id);
    if (!u.place) {u.place=hud.inventoryGrid(book.state)[pos]||"";render();return;}
    try {
      const {x,y}=hud.placementOrigin(u.place,pos%hud.COLS,Math.floor(pos/hud.COLS));
      edit("Placed tool",s=>hud.moveTool(s,u.place,x,y));
      u.place="";render();
    } catch(e) {showToast(e.message);}
  }
});

function commit(el) {
  const {input,id}=el.dataset;
  if (el.id==="alias") return edit("Creature name",s=>ed.setAlias(s,current(),el.value),{details:true});
  if (!input || input==="flag-counter") return;
  if (!el.validity.valid || el.value.trim()==="") {
    el.value=el.defaultValue;
    showToast("Enter a whole number from "+el.min+" to "+el.max+".");
    return;
  }
  const v=readInteger(el);
  if (input==="resource") edit("Changed "+id,s=>ed.setResource(s,id,v));
  if (input==="stat") edit(ed.records[Number(id)],s=>profile.stat(s,Number(id),v));
  if (input==="time") edit("Play time",s=>profile.setPlaySeconds(s,v));
  if (input==="course") edit("Level "+u.level+" "+id,s=>profile.courseValue(s,current(),id,v),{details:true});
}
const queries = {"levels-search":"levelQuery","entry-search":"query","tool-search":"toolQuery","raw-search":"rawQuery"};
const selectors = {"filter":"filter","all-search":"allSearch","tool-filter":"toolFilter","raw-filter":"rawFilter"};
// Commit an active numeric field before a button click can replace the edited row.
let pointerTarget="";
document.addEventListener("pointerdown",e=>{
  pointerTarget=focusKey(e.target.closest("button[data-action]"));
},true);
document.addEventListener("click",e=>{
  const button=e.target.closest("button[data-action]");
  pointerTarget="";
  if (!button || button.disabled || busy) return;
  const {action,id,v}=button.dataset;
  guard(()=>actions[action](id,Number(v)));
});
document.addEventListener("input",e=>{
  const el=e.target;
  if (!Object.hasOwn(queries,el.id)) return;
  u[queries[el.id]]=el.value;
  if (el.id==="levels-search") refreshRail(getSummary());
  else {u.page=0; renderPanel(); if($("results")) $("results").scrollTop=0;}
});
document.addEventListener("change",e=>{
  const el=e.target;
  if (el.id==="profile-select") { profileIndex=Number(el.value); slot=manager.profiles[profileIndex].active||1; managerView(); return; }
  if (popup==="chapter-picker" && el.name==="chapter") return pop.updateChapterPicker(modal,book.state);
  if (el===fileInput) {
    const file=el.files[0]; fileInput.value="";
    return guard(()=>openFile(file));
  }
  if (Object.hasOwn(selectors,el.id)) {
    u[selectors[el.id]]=el.type==="checkbox"?el.checked:el.value;
    u.page=0; render(); if($("results")) $("results").scrollTop=0;
  } else if (el.dataset.input || el.id==="alias") {
    guard(()=>{
      const pressed=pointerTarget;
      pointerTarget="";
      commit(el);
      if (pressed && !el.isConnected) {
        const target=(modal.open?modal:document).querySelector(pressed);
        if (target) target.click();
      }
    });
  }
});
document.addEventListener("keydown",e=>{
  pointerTarget="";
  const field=e.target.matches("input,textarea,select");
  if (e.key==="Escape" && !modal.open && u.place) {e.preventDefault();actions["cancel-place"]();return;}
  if (!modal.open && !busy && !field && u.tab==="levels" && (e.key==="PageUp" || e.key==="PageDown")) {
    e.preventDefault();
    const next=courses[courses.indexOf(current())+(e.key==="PageUp"?-1:1)];
    if(next) setLevelPage(next);
    return;
  }
  if(e.ctrlKey && e.key.toLowerCase()==="f" && !modal.open) {
    const search=panel.querySelector("input[type=search]");
    if(search){e.preventDefault();search.select();return;}
  }
  if (e.key==="Enter" && (e.target.type==="number" || e.target.id==="alias")) {
    e.preventDefault(); e.target.blur(); return;
  }
  if (modal.open || busy) return;
  if (!e.ctrlKey && !e.metaKey) return;
  const key=e.key.toLowerCase();
  if (field && key!=="s" && key!=="o") return;
  const action=({n:"new",o:"open",s:e.shiftKey?"save-as":"export",z:e.shiftKey?"redo":"undo",y:"redo"})[key];
  if (action) {e.preventDefault(); if (field) e.target.blur(); guard(actions[action]);}
});
modal.addEventListener("cancel",e=>{ e.preventDefault();if(!busy)close(); });
modal.addEventListener("click",e=>{if(e.target===modal && !busy)close();});
modal.addEventListener("close",()=>{
  if (!modal.open && u.tab==="levels" && !index.childElementCount) { htmlCache.index=""; refreshRail(getSummary()); }
});
let dragging=0;
window.addEventListener("dragenter",e=>{
  if (!e.dataTransfer.types.includes("Files")) return;
  e.preventDefault(); dragging++;
  if (!modal.open) $("drop").hidden=false;
});
window.addEventListener("dragover",e=>e.preventDefault());
window.addEventListener("dragleave",()=>{ if (--dragging<=0){ dragging=0; $("drop").hidden=true; } });
window.addEventListener("drop",e=>{
  e.preventDefault();dragging=0;$("drop").hidden=true;
  if (!modal.open) guard(()=>openFile(e.dataTransfer.files[0]));
});
window.addEventListener("beforeunload",e=>{
  if (!desktop && (book.dirty || busy)) {e.preventDefault();e.returnValue="";}
});
connect((action,data,status)=>{
  busy=false;
  if(["manager","managed","bound","installed","reset-ready","reset-done"].includes(action)) return guard(()=>handleManager(action,data,status));
  if(action==="file") guard(()=>openFile(data));
  if(action==="error") report(new Error(data));
  if(action==="notices") show("licenses",dialog("Licenses",`<pre>${esc(data)}</pre>`,btn("close","Close")));
  if(action==="saved" || action==="copied"){
    if(action==="saved") {close(); if(!destination) book.source=data; book.saved=book.bytes; render();}
    else close();
    showToast("Saved "+data+" · "+status);
  }
});
render(true);
