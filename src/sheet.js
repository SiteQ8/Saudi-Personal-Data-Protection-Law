// The sheet: a page of text in which every word is an obligation. A word is struck out with a black bar once it is met.
// Each paragraph is a stage in the life of the data, and it is laid out like text, so a word that does not fit goes to the next line.
export const BOX = '0 0 440 604';
export const PAGE = { x: 6, y: 6, w: 428, h: 592 };
const LEFT = 62; const RIGHT = 408; const LINE = 23; const GAP = 9;
export const TALL = 14;

// The same uneven widths in every drawing, so that a word keeps its place.
const width = (i) => 38 + Math.round(((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 46);

export function sheet(groups, rtl) {
  const flip = (x, w) => (rtl ? 440 - x - w : x);
  const words = []; const marks = [];
  let y = 40; let i = 0;
  for (const g of groups) {
    const rows = [[]]; let x = LEFT;
    for (const id of g.units) {
      const w = width(i); i += 1;
      if (x + w > RIGHT) { rows.push([]); x = LEFT; }
      rows.at(-1).push({ id, w }); x += w + GAP;
    }
    marks.push({ id: g.id, x: flip(34, 0), y: y + TALL / 2 });
    rows.forEach((row, r) => {
      // Full lines reach both margins, as in a set paragraph. The last one stops where it ends.
      const used = row.reduce((n, o) => n + o.w, 0) + GAP * (row.length - 1);
      const k = r < rows.length - 1 ? (RIGHT - LEFT - GAP * (row.length - 1)) / (used - GAP * (row.length - 1)) : 1;
      let at = LEFT;
      for (const o of row) { const w = Math.round(o.w * k * 10) / 10; words.push({ id: o.id, x: Math.round(flip(at, w) * 10) / 10, y, w }); at += w + GAP; }
      y += LINE;
    });
    y += 17;
  }
  return { words, marks, end: y };
}
