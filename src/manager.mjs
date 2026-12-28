// SPDX-License-Identifier: AGPL-3.0-only
import { btn, dialog, esc, fmt } from "./ui.mjs";
import { icon } from "./art.mjs";

export function readManager(text) {
  const [config,...rows] = text.split("\n");
  const [install,override,backup,count,playing,warning] = config.split("\t");
  const profiles = rows.map(row=>{
    const [path,name,installation,active,...files] = row.split("\t");
    const id = path.split("\\").at(-2);
    const slots = [1,2,3].map(n=>({n,size:Number(files[n*2-2]),date:files[n*2-1]}));
    return {path,installation,name:name||"Profile "+id.slice(0,8),id,active:Number(active),slots};
  });
  return {install,override,backup,count:Number(count),playing:playing==="1",warning,profiles};
}

function pathSetting(title,path,change,reset) {
  return `<div class="folder-setting"><div><b>${title}</b><p>${esc(path)}</p></div>
    <div class="buttons">${reset||""}${change}</div></div>`;
}

export function settingsDialog(info,index) {
  const example = info.profiles[0]?.path;
  return dialog("Save settings",`<div class="stack">
    ${pathSetting("Lichii",info.override || info.profiles[index]?.installation || info.install || (example?"Found Lichii user data":"Automatic detection"),
      btn("manager-cmd","Browse…","open","outline","locate"), info.override?btn("manager-cmd","Detect automatically","","plain","auto"):"")}
    <p class="muted">Choose the installation folder, user data folder or the game’s save folder if automatic detection misses it.</p>
    ${pathSetting("Backup folder",info.backup,btn("manager-cmd","Change…","open","outline","backups"),
      btn("manager-cmd","Reset","","plain","default-backups"))}
    <p class="muted">Fieldbook backs up existing saves on detection and checks the backup before every replacement. Unchanged saves reuse the last verified backup.</p>
    ${info.warning?`<p class="manager-warning">${esc(info.warning)}</p>`:""}
  </div>`,btn("manager-cmd","Open backups","open","plain","reveal")+btn("manager-view","Done","","primary"),"manager");
}

export function managerDialog(info,index,slot) {
  const p = info.profiles[index];
  const selected = p?.slots[slot-1];
  const choices = p?.slots.map(({n,size,date})=>`<button class="game-slot" data-action="manager-slot" data-id="${n}" aria-pressed="${slot===n}" ${Number.isNaN(size)?"disabled":""}>
    <b>Slot ${n}</b><small>${Number.isNaN(size)?"Unavailable":size?esc(date):"Empty"}</small>
    <span>${p.active===n?"Active in Lichii":size?fmt(size)+" bytes":"—"}</span></button>`).join("");
  const options = info.profiles.map((profile,i)=>`<option value="${i}" ${i===index?"selected":""}>${esc(profile.name)} · ${esc(profile.id.slice(0,8))}${info.profiles.length>1 && profile.installation?" · "+esc(profile.installation.split("\\").at(-1)):""}</option>`).join("");
  const status = info.warning || (info.playing?"Stop the game in Lichii before saving.":"");
  const count = info.count;
  const body = `<div class="stack">
    <div class="manager-line"><b>Yoshi and the Mysterious Book</b>${btn("manager-cmd","Refresh","","outline compact","refresh")}</div>
    ${p?`<label class="manager-line">Lichii profile<select id="profile-select">${options}</select></label>
    <p class="manager-path">${esc(p.path)}</p>
    <div class="game-slots" role="group" aria-label="Fieldbook slots">${choices}</div>
    <p class="muted">Lichii uses one save per profile. Saving to a different slot makes it active and keeps the previous slot in Fieldbook.</p>`:
    `<p>${info.override?"No matching profile in the chosen folder.":"No Yoshi save or Lichii profile found."} Open Lichii once, then refresh. You can also select a folder in Settings.</p>`}
    ${status?`<p class="manager-warning">${esc(status)}</p>`:""}
    <div class="manager-line"><span class="backup-count">${icon("shield",16)}${count?count+" "+(count===1?"save":"saves")+" backed up":"Automatic backups"}</span>
    ${btn("manager-cmd","Open backups","open","plain compact","reveal")}</div>
  </div>`;
  const disabled = !selected || Number.isNaN(selected.size)?"disabled":"";
  const footer = btn("manager-settings","Settings","settings","plain")+(p?
    btn("manager-reset","Reset slot","","reset-link","",disabled)+btn("manager-bind","Use current edits","","outline","",disabled)+btn("manager-open",selected?.size?"Edit slot "+slot:"New in slot "+slot,selected?.size?"pencil":"file","primary","",disabled):"");
  return dialog("Lichii saves",body,footer,"manager");
}
