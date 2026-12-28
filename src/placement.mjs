// SPDX-License-Identifier: AGPL-3.0-only
import { COLS, ROWS, inventoryGrid, occupied, placementOrigin } from "./hud.mjs";
import { byTool } from "./catalog.mjs";
import { footprints } from "./data.mjs";

// Keep the moving tool out of its own collision map.
export function previewFor(s,id) {
  const grid=inventoryGrid(s,id);
  return (x,y)=>{
    const cells=occupied(id,x,y);
    const conflicts=cells.filter(i=>grid[i]);
    const first=grid[conflicts[0]];
    const reason=first==="reserved" ? "The bottom-left cell is reserved" :
      first ? "Overlaps "+byTool.get(first).name : "";
    return {cells,conflicts,valid:!reason,reason};
  };
}

export function wireGrid(panel,s,selection,move) {
  const board=panel.querySelector(".hud");
  if(!board) return;
  const status=panel.querySelector(".placement-status"), idle=status.textContent;
  const buttons=board.children;
  const grid=inventoryGrid(s);
  const selected=selection && s.items.get(selection)?.unlocked ? previewFor(s,selection) : null;
  let grab=null,last=null;
  function clear() {
    if(!last) return;
    for(const p of last.cells) buttons[p].classList.remove("preview","conflict");
    buttons[last.anchor].classList.remove("anchor");
    board.classList.remove("invalid");
    status.classList.remove("valid","invalid");
    status.textContent=idle;
    last=null;
  }
  function paint(id,preview,col,row) {
    const {x,y}=placementOrigin(id,col,row);
    if(last && last.x===x && last.y===y && last.id===id) return last;
    clear();
    const result=preview(x,y);
    const anchor=y*COLS+x;
    for(const p of result.cells) buttons[p].classList.add("preview");
    for(const p of result.conflicts) buttons[p].classList.add("conflict");
    buttons[anchor].classList.add("anchor");
    board.classList.toggle("invalid",!result.valid);
    status.classList.add(result.valid?"valid":"invalid");
    const [width,height]=footprints[id];
    const prefix=grab ? byTool.get(id).name+" · "+width+" × "+height+" · " : "";
    status.textContent=prefix+(result.reason || (grab?"Release":"Click")+" to place at column "+(x+1)+", row "+(y+1)+".");
    last={...result,id,x,y,anchor};
    return last;
  }
  function showCell(target) {
    if(!selected || grab || !target.matches(".cell")) return;
    const i=Number(target.dataset.id);
    paint(selection,selected,i%COLS,Math.floor(i/COLS));
  }
  board.addEventListener("pointerover",e=>showCell(e.target));
  board.addEventListener("pointerleave",()=>{if(!grab) clear();});
  board.addEventListener("focusin",e=>showCell(e.target));
  board.addEventListener("focusout",()=>{if(!grab) clear();});
  board.addEventListener("keydown",e=>{
    if(e.key==="Escape" && grab){endDrag();return;}
    if(!selected || !e.target.matches(".cell")) return;
    const i=Number(e.target.dataset.id);
    const next={ArrowLeft:i%COLS?i-1:i,ArrowRight:i%COLS<COLS-1?i+1:i,ArrowUp:i-COLS,ArrowDown:i+COLS}[e.key];
    if(next!==undefined) {e.preventDefault();buttons[next]?.focus();}
  });

  // Capture on the board only after a real drag. Ordinary clicks remain
  // available to select an equipped tool and place it in two steps.
  board.addEventListener("pointerdown",e=>{
    if(selected || grab || e.button!==0 || !e.isPrimary || !e.target.matches(".filled")) return;
    const i=Number(e.target.dataset.id), id=grid[i], item=s.items.get(id);
    grab={pointer:e.pointerId,id,x:e.clientX,y:e.clientY,dx:i%COLS-item.x,
      dy:Math.floor(i/COLS)-item.y,preview:previewFor(s,id),active:false};
    e.target.setPointerCapture(e.pointerId);
  });
  function dragTo(e) {
    const r=buttons[0].getBoundingClientRect();
    const dx=buttons[1].getBoundingClientRect().left-r.left;
    const dy=buttons[COLS].getBoundingClientRect().top-r.top;
    const col=Math.round((e.clientX-r.left-r.width/2)/dx);
    const row=Math.round((e.clientY-r.top-r.height/2)/dy);
    if(col<0 || row<0 || col>=COLS || row>=ROWS){clear();return null;}
    return paint(grab.id,grab.preview,col-grab.dx,row-grab.dy);
  }
  function endDrag() {
    if(!grab) return;
    const prior=grab;
    grab=null;
    board.classList.remove("dragging","placing");
    clear();
    if(board.hasPointerCapture(prior.pointer)) board.releasePointerCapture(prior.pointer);
  }
  board.addEventListener("pointermove",e=>{
    if(!grab || e.pointerId!==grab.pointer) return;
    if(!grab.active) {
      if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<4) return;
      grab.active=true;
      board.setPointerCapture(e.pointerId);
      board.classList.add("dragging","placing");
    }
    dragTo(e);
  });
  board.addEventListener("pointerup",e=>{
    if(!grab || e.pointerId!==grab.pointer) return;
    const drop=grab.active && dragTo(e);
    endDrag();
    if(drop?.valid) move(drop.id,drop.x,drop.y);
  });
  board.addEventListener("pointercancel",endDrag);
  board.addEventListener("lostpointercapture",e=>{
    if(e.target===board || !grab?.active) endDrag();
  });
}
