// SPDX-License-Identifier: AGPL-3.0-only
import { icon } from "./art.mjs";
import { tools } from "./catalog.mjs";
import { footprints } from "./data.mjs";
import { inventoryGrid, COLS } from "./hud.mjs";
import { hasFlag, features } from "./editor.mjs";
import { esc, btn, small, toggle, search, select, sectionHead, flagRow, pageTitle, resRows, blank, note } from "./ui.mjs";

const palette = ["#bade93","#fad67f","#b3e2e8","#f6b99f","#c1c6ee","#ecd1f4","#a5d8b8"];
const toolById = new Map(tools.map((tool,i)=>[tool.id,{...tool,i,search:(tool.name+" "+tool.id).toLowerCase()}]));
function board(s,u) {
  const selected = toolById.get(u.place);
  const chosen = !!selected && s.items.get(u.place)?.unlocked;
  let cells;
  try { cells = inventoryGrid(s); }
  catch (e) { return note(e.message); }
  const list = cells.map((id,i)=>{
    const x = i % COLS, y = Math.floor(i / COLS);
    const tool = toolById.get(id);
    const blocked = id === "reserved";
    const label = (blocked?"Reserved":tool?tool.name:"Free")+", column "+(x+1)+", row "+(y+1);
    return `<button class="cell ${blocked?"block":tool?"filled":""} ${tool && tool.id===u.place?"choosing":""}"
      data-action="cell" data-id="${i}" ${chosen?"":`title="${esc(label)}"`} aria-label="${esc(label)}"
      ${!chosen && !tool?"disabled":""} ${tool?`style="--paint:${palette[tool.i%palette.length]}"`:""}>
      ${blocked?"×":tool ? tool.i+1 : ""}</button>`;
  }).join("");
  const equipped = tools.filter(t=>s.items.get(t.id)?.attached);
  return `<div class="grid-wrap">
    <div class="grid-instructions"><div><strong>${chosen?"Place "+esc(selected.name)+" · "+footprints[selected.id].slice(0,2).join(" × "):"Screen layout"}</strong>
      <p class="placement-status" role="status">${chosen ? "Hover to preview. Click to place or press Esc to cancel." : "Choose Place below, or drag a numbered tool to move it."}</p></div>
      ${chosen ? `<div class="buttons">${btn("fit","Auto fit","target","mint compact",selected.id)}${small("cancel-place","Stop placing","close")}</div>` : ""}</div>
    <div class="hud${chosen?" placing":""}" role="group" aria-label="15 by 8 screen layout">${list}</div>
    <div class="legend">${equipped.map(t=>{
      const n = toolById.get(t.id).i;
      return `<button type="button" data-action="remove" data-id="${t.id}" aria-label="Remove ${esc(t.name)}"><i style="--paint:${palette[n%palette.length]}">${n+1}</i>${esc(t.name)}${icon("close",13)}</button>`;
    }).join("")}</div>
    <div class="sheet-foot">The bottom-left cell is reserved. Removing a tool keeps it unlocked.</div>
  </div>`;
}
export function collection(s,u,t) {
  const placed = tools.filter(tool=>s.items.get(tool.id)?.attached).length;
  const q = u.toolQuery.trim().toLowerCase();
  const f = u.toolFilter;
  const found = tools.filter(tool=>{
    const row = s.items.get(tool.id);
    return (!q || toolById.get(tool.id).search.includes(q)) &&
      (!f || (f==="badge" && tool.badge) || (f==="acquired" && row?.unlocked) ||
      (f==="locked" && !row?.unlocked) || (f==="attached" && row?.attached) ||
      (f==="favorite" && row?.favorite));
  });
  const enabled = hasFlag(s,"FLAG_SensorCollection_Open") && hasFlag(s,"IsSensorCollectionEnabled");
  return `<div class="subpage">
    ${pageTitle("Exploration","Tools",t.tools+" / 52 inventions · "+t.badges+" / 4 badges · "+placed+" equipped",5)}
    <section class="sheet padded">
      ${sectionHead("Flower exchange","Direct unlocks leave your flower budget alone.",btn("shop",enabled?"Shop open":"Open shop","unlock","mint compact","",enabled?"disabled":""))}
      ${resRows(t,"balance")}
      <div class="settings-grid">${features.filter(([id])=>/SensorCollection/.test(id)).map(v=>flagRow(s,v)).join("")}</div>
    </section>
    <section class="sheet padded" id="layout">
      ${board(s,u)}
    </section>
    <section class="sheet padded" id="inventory">
      ${sectionHead("Tool collection","Numbers correspond to the grid above.",btn("tools-all","Unlock all tools","unlock","primary compact"))}
      <div class="filters">${search("tool-search",u.toolQuery,"Find a tool or badge")}
        ${select("tool-filter","Filter tools",[["","All tools"],["badge","Badges"],["acquired","Unlocked"],["locked","Locked"],["attached","Equipped"],["favorite","Favorites"]],u.toolFilter)}
      </div>
      <div class="inventory">${found.map(tool=>{
        const row = s.items.get(tool.id);
        const [w,h] = footprints[tool.id];
        const i = toolById.get(tool.id).i;
        const attached = !!row?.attached;
        return `<div class="tool-row">
          <span class="tool-num" style="--paint:${attached?palette[i%palette.length]:"#f0f3ec"}">${i+1}</span>
          <div><b>${esc(tool.name)}</b><small>${w} × ${h} · ${tool.badge?"Badge":"Invention"}</small></div>
          ${small("favorite","Favorite "+tool.name,"heart",tool.id,'aria-pressed="'+!!row?.favorite+'" '+(row?.unlocked?"":"disabled"))}
          ${btn(attached?"remove":"place",attached?"Remove":"Place","","outline compact",tool.id,'aria-label="'+(attached?"Remove ":"Place ")+esc(tool.name)+'" '+(row?.unlocked?"":"disabled"))}
          ${toggle("tool",tool.id,row?.unlocked,"Unlock "+tool.name)}
        </div>`;
      }).join("")||blank("No matching tools")}</div>
    </section>
  </div>`;
}
