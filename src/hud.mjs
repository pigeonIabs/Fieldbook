// SPDX-License-Identifier: AGPL-3.0-only
import { check, integer } from "./bytes.mjs";
import { footprints } from "./data.mjs";
import { byTool } from "./catalog.mjs";

export const COLS = 15;
export const ROWS = 8;
const blocked = (ROWS - 1) * COLS;
// Keep the full tool on the board when the pointer approaches an edge.
// Only interactive placement snaps. Save validation still requires exact coordinates.
export function placementOrigin(id,x,y) {
  const [w,h] = footprints[id];
  return {
    x: Math.max(0,Math.min(x,COLS-w)),
    y: Math.max(0,Math.min(y,ROWS-h))
  };
}
export function occupied(id,x,y) {
  check(Object.hasOwn(footprints,id), "This tool has no known shape.");
  const [width,height] = footprints[id];
  integer(x,0,COLS-width,"Column");
  integer(y,0,ROWS-height,"Row");
  const cells = [];
  for (let j = 0; j < height; j++) for (let i = 0; i < width; i++) {
    if (id === "FlavorSensor_Triangle" && !j && (i === 0 || i === 2)) continue;
    cells.push((y+j)*COLS+x+i);
  }
  return cells;
}
export function inventoryGrid(s, except = "") {
  const grid = Array(COLS*ROWS).fill(null);
  grid[blocked] = "reserved";
  for (const [id,row] of s.items) {
    if (!row.attached || id === except) continue;
    for (const pos of occupied(id,row.x,row.y)) {
      check(grid[pos] === null, "This layout already overlaps a reserved or occupied cell. Remove a tool first.");
      grid[pos] = id;
    }
  }
  return grid;
}
export function moveTool(s,id,x,y) {
  const row = s.items.get(id);
  check(row?.unlocked, "Unlock this tool first.");
  const grid = inventoryGrid(s,id);
  const cells = occupied(id,x,y);
  for (const pos of cells) {
    check(grid[pos] !== "reserved", "The bottom-left corner belongs to the game.");
    check(grid[pos] === null, "That spot overlaps another tool.");
  }
  row.x = x;
  row.y = y;
  row.attached = 1;
}
export function fitTool(s,id) {
  const grid = inventoryGrid(s,id);
  const [w,h,x,y] = footprints[id];
  const fits = (u,v) => occupied(id,u,v).every(p => !grid[p]);
  if (fits(x,y)) return moveTool(s,id,x,y);
  for (let j = 0; j <= ROWS - h; j++) for (let i = 0; i <= COLS - w; i++) {
    if (fits(i,j)) return moveTool(s,id,i,j);
  }
  throw new Error("No open space fits this tool. Move or remove another tool.");
}
export function removeTool(s,id) {
  const row = s.items.get(id);
  if (row) row.attached = 0;
}
export function favoriteTool(s,id,on) {
  const row = s.items.get(id);
  check(row?.unlocked && byTool.has(id), "Unlock this tool first.");
  row.favorite = on ? 1 : 0;
}
