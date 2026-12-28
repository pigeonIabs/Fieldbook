// SPDX-License-Identifier: AGPL-3.0-only
import { groups } from "./groups.mjs";
import { UNSET } from "./bytes.mjs";

const groupOf = new Map(groups.flatMap(keys => keys.map(key => [key, keys])));

export function hintLevel(row) {
  return row.flags & 2 ? 2 : row.flags & 16 ? 1 : 0;
}
export function isDone(row) { return Boolean(row.flags & 1); }

// Reflow only the character whose visible entries changed. Keep existing
// reading order and keep favorites on their separate set of pages.
export function repack(s, course) {
  const picture = s.pictures.get(course.actor);
  const visible = [];
  const visibleById = new Map();
  for (const [id, stars] of course.entries) {
    const row = s.achievements.get(id);
    const item = row.info.get("OrderNumber");
    if (row.state !== 2 && row.state !== 5) {
      if (row.state === 0) {
        item.value = -1;
        row.page = row.position = UNSET;
      }
      continue;
    }
    const entry = { id, row, units: isDone(row) ? stars : hintLevel(row) || 1, item };
    visible.push(entry);
    visibleById.set(id, entry);
  }
  if (picture && picture.order >= 0) {
    visible.push({ id: "", row: picture, units: 1, item: { value: picture.order } });
  }
  visible.sort((a,b) => a.row.page - b.row.page || a.row.position - b.row.position);
  const pages = [];
  const visited = new Set();
  for (const entry of visible) {
    const set = groupOf.get(entry.id);
    if (set) {
      if (visited.has(set)) continue;
      visited.add(set);
      const members = [];
      for (const id of set) {
        const found = visibleById.get(id);
        if (found) members.push(found);
      }
      pages.push({ group: true, free: 0, members });
      continue;
    }
    // The game has no layout combining a three-star entry with another card.
    const cost = entry.units === 3 ? 4 : entry.units;
    let page = pages.find(p => p.free >= cost);
    if (!page) {
      page = { group: false, free: 4, members: [] };
      pages.push(page);
    }
    page.members.push(entry);
    page.free -= cost;
  }
  let order = visible.length;
  for (let i = 0; i < pages.length; i++) {
    const members = pages[i].members;
    for (let j = 0; j < members.length; j++) {
      const { row, item } = members[j];
      row.page = i + 1;
      row.position = j;
      item.value = --order;
      if (row === picture) picture.order = item.value;
    }
  }
  if (!picture || picture.lastType === 3) return;
  const single = visible.length === 1 && visible[0].units !== 3;
  picture.length = !visible.length ? -1 : single ? 2 : pages.length + 2;
  picture.lastType = !visible.length ? 0 : !single ? 2 : pages[0].group ? 4 : 1;
}
