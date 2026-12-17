// EVOQ ServiceOps Mobile - Figma plugin: align CM-15 and RQ-03 with the written docs.
//
// CM-15 Create menu  -> eight actions (docs/MOBILE_SCREEN_INVENTORY.md):
//   Request, Work order, Job, Customer, Log a call, Draft request from notes, Asset, Partner
//   (the old "Estimate" tile becomes "Log a call"; Draft and Partner are added; the sheet grows one row).
// RQ-03 Filter sheet -> chip groups Trade, Priority, Received via (replaces the four select fields).
//
// Safe to re-run: frames that are already updated are skipped.
// Strict guard: it only runs when the Screens page holds exactly the 4 expected frames
// (CM-15 Light/Dark Amber, RQ-03 Light/Dark Amber, 390x844). Otherwise it reports BLOCKED and changes nothing.
// Icons: Figma has no pencilSimpleLine/handshake/phoneCall layers, so exact Phosphor SVGs are embedded.
// If any icon cannot be created, the frame is reported BLOCKED and left unchanged (no fallback icon).
// Run it on a duplicate of the file first, then on the real file. Ctrl/Cmd+Z undoes a run.

const DRY_RUN = true;  // true = only report what would happen, change nothing
const DRY_RUN_REVIEWED = false; // must ALSO be true before DRY_RUN=false is allowed to apply anything

const TRADES = ["HVAC", "Mechanical", "Plumbing", "Electrical", "Preventive", "Elevator"];
const PRIORITIES = ["High", "Medium", "Low"];
const RECEIVED_VIA = ["Phone", "Email", "Web form", "Online booking", "Customer portal", "Technician"];
const FILTER_GROUPS = [
  { label: "Trade", options: TRADES },
  { label: "Priority", options: PRIORITIES },
  { label: "Received via", options: RECEIVED_VIA },
];

const log = [];
const say = (msg) => { log.push(msg); console.log(msg); };
const clone = (v) => JSON.parse(JSON.stringify(v));

// ---------- helpers ----------

// Set a node's position from absolute canvas coordinates, whatever its parent is.
function setAbs(node, ax, ay) {
  let p = node.parent;
  while (p && p.type === "GROUP") p = p.parent;
  const ox = p && p.absoluteTransform ? p.absoluteTransform[0][2] : 0;
  const oy = p && p.absoluteTransform ? p.absoluteTransform[1][2] : 0;
  node.x = ax - ox;
  node.y = ay - oy;
}

async function loadFontOf(textNode) {
  const f = textNode.fontName;
  if (f !== figma.mixed) await figma.loadFontAsync(f);
  else await figma.loadFontAsync(textNode.getRangeFontName(0, 1));
}

// ---------- CM-15 ----------

// Exact Phosphor "regular" weight shapes (viewBox 0 0 256 256), copied from
// node_modules/@phosphor-icons/react 2.1.10 (the same package the prototype uses).
// Figma has no pencilSimpleLine, handshake or phoneCall layers, so these are drawn from SVG.
const ICONS = {
  "Log a call": { phosphor: "PhoneCall", layer: "icon/phoneCall", d: "M144.27,45.93a8,8,0,0,1,9.8-5.66,86.22,86.22,0,0,1,61.66,61.66,8,8,0,0,1-5.66,9.8A8.23,8.23,0,0,1,208,112a8,8,0,0,1-7.73-5.94,70.35,70.35,0,0,0-50.33-50.33A8,8,0,0,1,144.27,45.93Zm-2.33,41.8c13.79,3.68,22.65,12.54,26.33,26.33A8,8,0,0,0,176,120a8.23,8.23,0,0,0,2.07-.27,8,8,0,0,0,5.66-9.8c-5.12-19.16-18.5-32.54-37.66-37.66a8,8,0,1,0-4.13,15.46Zm81.94,95.35A56.26,56.26,0,0,1,168,232C88.6,232,24,167.4,24,88A56.26,56.26,0,0,1,72.92,32.12a16,16,0,0,1,16.62,9.52l21.12,47.15,0,.12A16,16,0,0,1,109.39,104c-.18.27-.37.52-.57.77L88,129.45c7.49,15.22,23.41,31,38.83,38.51l24.34-20.71a8.12,8.12,0,0,1,.75-.56,16,16,0,0,1,15.17-1.4l.13.06,47.11,21.11A16,16,0,0,1,223.88,183.08Zm-15.88-2s-.07,0-.11,0h0l-47-21.05-24.35,20.71a8.44,8.44,0,0,1-.74.56,16,16,0,0,1-15.75,1.14c-18.73-9.05-37.4-27.58-46.46-46.11a16,16,0,0,1,1-15.7,6.13,6.13,0,0,1,.57-.77L96,95.15l-21-47a.61.61,0,0,1,0-.12A40.2,40.2,0,0,0,40,88,128.14,128.14,0,0,0,168,216,40.21,40.21,0,0,0,208,181.07Z" },
  "Draft request from notes": { phosphor: "PencilSimpleLine", layer: "icon/pencilSimpleLine", d: "M227.32,73.37,182.63,28.69a16,16,0,0,0-22.63,0L36.69,152A15.86,15.86,0,0,0,32,163.31V208a16,16,0,0,0,16,16H216a8,8,0,0,0,0-16H115.32l112-112A16,16,0,0,0,227.32,73.37ZM92.69,208H48V163.31l88-88L180.69,120ZM192,108.69,147.32,64l24-24L216,84.69Z" },
  "Partner": { phosphor: "Handshake", layer: "icon/handshake", d: "M254.3,107.91,228.78,56.85a16,16,0,0,0-21.47-7.15L182.44,62.13,130.05,48.27a8.14,8.14,0,0,0-4.1,0L73.56,62.13,48.69,49.7a16,16,0,0,0-21.47,7.15L1.7,107.9a16,16,0,0,0,7.15,21.47l27,13.51,55.49,39.63a8.06,8.06,0,0,0,2.71,1.25l64,16a8,8,0,0,0,7.6-2.1l55.07-55.08,26.42-13.21a16,16,0,0,0,7.15-21.46Zm-54.89,33.37L165,113.72a8,8,0,0,0-10.68.61C136.51,132.27,116.66,130,104,122L147.24,80h31.81l27.21,54.41ZM41.53,64,62,74.22,36.43,125.27,16,115.06Zm116,119.13L99.42,168.61l-49.2-35.14,28-56L128,64.28l9.8,2.59-45,43.68-.08.09a16,16,0,0,0,2.72,24.81c20.56,13.13,45.37,11,64.91-5L188,152.66Zm62-57.87-25.52-51L214.47,64,240,115.06Zm-87.75,92.67a8,8,0,0,1-7.75,6.06,8.13,8.13,0,0,1-1.95-.24L80.41,213.33a7.89,7.89,0,0,1-2.71-1.25L51.35,193.26a8,8,0,0,1,9.3-13l25.11,17.94L126,208.24A8,8,0,0,1,131.82,217.94Z" },
};
const iconSvg = (d) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><path d="${d}" fill="#000000"/></svg>`;
const r1 = (v) => Math.round(v * 10) / 10;

// Static check of the embedded path data (no Figma nodes are created).
function iconDataProblems() {
  const bad = [];
  for (const k of Object.keys(ICONS)) {
    const d = ICONS[k].d;
    if (typeof d !== "string" || d.length < 100 || !/^M/.test(d) || /[^MmLlHhVvCcSsQqTtAaZz0-9eE.,\s-]/.test(d)) bad.push(ICONS[k].phosphor);
  }
  return bad;
}

const iconOf = (t) => t.findOne((n) => n.name.indexOf("icon/") === 0);

// Give a cloned tile its label and its embedded Phosphor icon (icon replaces the one the clone inherited).
async function relabelTile(node, label, made) {
  node.name = "Create tile/" + label;
  const text = node.findOne((n) => n.type === "TEXT");
  if (text) {
    await loadFontOf(text);
    text.characters = label;
    text.textAutoResize = "HEIGHT";
    text.resize(node.width - 16, text.height);
    text.textAlignHorizontal = "CENTER";
    text.x = node.x + 8;
  }
  const old = iconOf(node);
  const ic = made[label];
  node.appendChild(ic);
  ic.name = ICONS[label].layer;
  ic.resize(old.width, old.height);
  ic.x = old.x;
  ic.y = old.y;
  const donor = "fills" in old && old.fills !== figma.mixed && old.fills.length ? old : (old.findOne ? old.findOne((n) => "fills" in n && n.fills !== figma.mixed && n.fills.length) : null);
  if (donor) for (const v of ic.findAll((n) => n.type === "VECTOR")) v.fills = clone(donor.fills);
  old.remove();
}

// Tiles of this kind that sit directly on the PAGE (outside every frame) are leftovers of an earlier partial run.
function strayTiles(page) {
  return page.children.filter((n) => n.type !== "FRAME" && (n.name === "Create tile/Draft request from notes" || n.name === "Create tile/Partner"));
}

// Repair a CM-15 frame an earlier run left half-done: Estimate already became "Log a call", the sheet already grew,
// but Draft request from notes and Partner are missing from the sheet.
async function repairCm15(frame, sheet, tile, logT) {
  const name = frame.name;
  const req = tile("Request"), wo = tile("Work order"), job = tile("Job"), cust = tile("Customer"), asset = tile("Asset");
  const bg = sheet.children.find((n) => n.name === "bg");
  if (!req || !wo || !job || !cust || !asset || !bg) return say(`SKIP ${name}: repair needs Request, Work order, Job, Customer, Asset, Log a call tiles and bg`);
  const oldIcon = iconOf(logT);
  if (!oldIcon) return say(`BLOCKED ${name}: the Log a call tile has no "icon/..." layer to clone. Frame left unchanged.`);
  const badIcons = iconDataProblems();
  if (badIcons.length) return say(`BLOCKED ${name}: embedded icon data invalid for ${badIcons.join(", ")}. Frame left unchanged.`);
  const pitch = cust.y - req.y;
  if (!(pitch > 40)) return say(`SKIP ${name}: could not work out the tile row pitch`);
  const x0 = req.x, x1 = wo.x, x2 = job.x, y2 = cust.y, y3 = cust.y + pitch;
  const near = (a, b) => Math.abs(a - b) <= 1;
  const F = abs(frame), B = abs(bg);
  const sheetTop = B.y - F.y, sheetBottom = sheetTop + B.height;
  say(
    `MEASURE ${name}: sheet (bg) top y=${r1(sheetTop)} height=${r1(B.height)} bottom y=${r1(sheetBottom)} (frame height ${r1(F.height)}); ` +
    `rows y=${r1(req.y)} / ${r1(y2)} / ${r1(y3)}; Log a call at (${r1(logT.x)}, ${r1(logT.y)}), Asset at (${r1(asset.x)}, ${r1(asset.y)}); ` +
    `Draft will go to (${r1(x2)}, ${r1(y2)}), Partner to (${r1(x1)}, ${r1(y3)}); tile ${r1(logT.width)}x${r1(logT.height)}`
  );
  if (!near(sheetBottom, F.height)) return say(`BLOCKED ${name}: sheet is not anchored to the frame bottom (bottom y=${r1(sheetBottom)} vs ${r1(F.height)}). Frame left unchanged.`);
  if (!(sheetTop < req.y - 20)) return say(`BLOCKED ${name}: sheet top y=${r1(sheetTop)} leaves no room above the first row (y=${r1(req.y)}). Frame left unchanged.`);
  if (!near(logT.x, x1) || !near(logT.y, y2) || !near(asset.x, x0) || !near(asset.y, y3)) {
    return say(`BLOCKED ${name}: tiles are not in the expected grid (Log a call at column 2 row 2, Asset at column 1 row 3). Frame left unchanged.`);
  }
  if (DRY_RUN) {
    return say(`DRY  ${name}: REPAIR - would add "Draft request from notes" (column 3, row 2) and "Partner" (column 2, row 3) INSIDE the Bottom sheet by cloning the Log a call tile, with the embedded Phosphor icons ${ICONS["Draft request from notes"].phosphor} and ${ICONS["Partner"].phosphor}. Result: Request, Work order, Job / Customer, Log a call, Draft request from notes / Asset, Partner.`);
  }
  const made = {};
  try {
    for (const label of ["Draft request from notes", "Partner"]) made[label] = figma.createNodeFromSvg(iconSvg(ICONS[label].d));
  } catch (e) {
    for (const k of Object.keys(made)) { try { made[k].remove(); } catch (_) {} }
    return say(`BLOCKED ${name}: icon creation failed (${e && e.message ? e.message : e}). Frame left unchanged.`);
  }
  const place = async (label, x, y) => {
    const c = logT.clone();
    sheet.appendChild(c);                       // clone() can land outside the sheet: always put it in explicitly
    if (c.parent !== sheet) throw new Error("clone is not inside the Bottom sheet");
    c.x = x; c.y = y;
    await relabelTile(c, label, made);
    if (c.parent !== sheet || Math.abs(c.width - logT.width) > 1) say(`WARN ${name}: tile "${label}" is ${r1(c.width)} wide / parent ${c.parent && c.parent.name}; check it.`);
  };
  await place("Draft request from notes", x2, y2);
  await place("Partner", x1, y3);
  say(`OK   ${name}: repaired - Request, Work order, Job / Customer, Log a call, Draft request from notes / Asset, Partner`);
}

async function fixCm15(frame) {
  const name = frame.name;
  const sheet = frame.findOne((n) => n.name === "Bottom sheet" && "children" in n);
  if (!sheet) return say(`SKIP ${name}: no "Bottom sheet" layer`);
  const tile = (label) => sheet.children.find((n) => n.name === "Create tile/" + label);
  if (tile("Partner") && tile("Draft request from notes")) return say(`SKIP ${name}: already has the eight actions`);
  if (!tile("Estimate") && tile("Log a call") && !tile("Partner") && !tile("Draft request from notes")) return repairCm15(frame, sheet, tile, tile("Log a call"));

  const req = tile("Request"), wo = tile("Work order"), job = tile("Job");
  const cust = tile("Customer"), asset = tile("Asset"), est = tile("Estimate");
  const bg = sheet.children.find((n) => n.name === "bg");
  if (!req || !wo || !job || !cust || !asset || !est || !bg) {
    return say(`SKIP ${name}: expected layers missing (need Request, Work order, Job, Customer, Asset, Estimate tiles and bg)`);
  }
  const oldIcon = iconOf(est);
  if (!oldIcon) return say(`BLOCKED ${name}: the Estimate tile has no "icon/..." layer to replace. Frame left unchanged.`);
  const badIcons = iconDataProblems();
  if (badIcons.length) return say(`BLOCKED ${name}: embedded icon data invalid for ${badIcons.join(", ")}. Frame left unchanged.`);

  const pitch = cust.y - req.y; // row pitch (tile height + gap)
  if (!(pitch > 40)) return say(`SKIP ${name}: could not work out the tile row pitch`);

  // ---- read-only measurements (frame coordinates) ----
  const F = abs(frame), B = abs(bg), R = abs(req), W = abs(wo), C = abs(cust);
  const sheetTop = B.y - F.y, sheetH = B.height;
  const newTop = sheetTop - pitch, newH = sheetH + pitch;
  const gapX = W.x - (R.x + R.width), gapY = C.y - (R.y + R.height);
  const MIN_TOP = 100; // keep the sheet clear of the status bar and some scrim
  const tooTall = newTop < MIN_TOP;
  say(
    `MEASURE ${name}: frame ${r1(F.width)}x${r1(F.height)}; sheet top y=${r1(sheetTop)} height=${r1(sheetH)} bottom y=${r1(sheetTop + sheetH)}; ` +
    `tile ${r1(R.width)}x${r1(R.height)} gapX=${r1(gapX)} gapY=${r1(gapY)} rowPitch=${r1(pitch)}; ` +
    `after: sheet top y=${r1(newTop)} height=${r1(newH)} (grows ${r1(pitch)} upward, bottom stays at y=${r1(sheetTop + sheetH)}); ` +
    `clearance above sheet=${r1(newTop)} (min ${MIN_TOP}); estimate icon ${r1(oldIcon.width)}x${r1(oldIcon.height)}`
  );
  if (bg.type === "VECTOR") say(`WARN ${name}: the sheet background "bg" is a vector path. Growing it by ${r1(pitch)} stretches its rounded top corners vertically by x${r1(newH / sheetH)}. Check the top corners after applying.`);
  if (tooTall) return say(`BLOCKED ${name}: the grown sheet would start at y=${r1(newTop)}, closer than ${MIN_TOP} to the top. Frame left unchanged.`);

  if (DRY_RUN) {
    return say(
      `DRY  ${name}: would add a third tile row; the Estimate tile becomes "Log a call" (Estimate removed), then Draft request from notes and Partner are added. ` +
      `Result: Request, Work order, Job / Customer, Log a call, Draft request from notes / Asset, Partner. ` +
      `Icons drawn from embedded Phosphor SVG: ${Object.keys(ICONS).map((k) => k + "=" + ICONS[k].phosphor + " (" + ICONS[k].d.length + " chars)").join("; ")}. No icon fallback.`
    );
  }

  // ---- apply: create every icon BEFORE touching the frame; any failure leaves the frame unchanged ----
  const made = {};
  try {
    for (const label of Object.keys(ICONS)) made[label] = figma.createNodeFromSvg(iconSvg(ICONS[label].d));
  } catch (e) {
    for (const k of Object.keys(made)) { try { made[k].remove(); } catch (_) {} }
    return say(`BLOCKED ${name}: icon creation failed (${e && e.message ? e.message : e}). Frame left unchanged.`);
  }

  // 1. Grow the sheet upward by one row, keep it anchored to the bottom.
  for (const n of sheet.children) {
    if (n === bg || n.name === "Vector") continue; // Vector = home indicator, stays put
    n.y -= pitch;
  }
  bg.y -= pitch;
  bg.resize(bg.width, bg.height + pitch);

  // 2. Grid positions (columns from the first row, rows from the shifted layout).
  const x0 = req.x, x1 = wo.x, x2 = job.x;
  const y2 = cust.y, y3 = cust.y + pitch;

  asset.x = x0; asset.y = y3;

  est.x = x1; est.y = y2;                       // becomes "Log a call"
  const draft = est.clone(); sheet.appendChild(draft); draft.x = x2; draft.y = y2;
  const partner = est.clone(); sheet.appendChild(partner); partner.x = x1; partner.y = y3;
  if (draft.parent !== sheet || partner.parent !== sheet) throw new Error("clone is not inside the Bottom sheet");

  // 3. Labels and icons.
  await relabelTile(est, "Log a call", made);
  await relabelTile(draft, "Draft request from notes", made);
  await relabelTile(partner, "Partner", made);

  say(`OK   ${name}: now Request, Work order, Job / Customer, Log a call, Draft request from notes / Asset, Partner`);
}

// ---------- RQ-03 ----------

function abs(n) { return n.absoluteBoundingBox; }
function hasPaint(list) { return list && list !== figma.mixed && list.length > 0; }

// Find the layer that makes up one select field around its "Select" placeholder text.
function findFieldBox(selectText, frame) {
  // a) a wrapper layer (frame/group) that is field-sized
  let n = selectText.parent;
  while (n && n !== frame && n.type !== "PAGE") {
    const b = abs(n);
    if (b && b.width > 200 && b.height >= 30 && b.height <= 80) return { nodes: [n], style: styleRect(n) };
    n = n.parent;
  }
  // b) flat structure: a field-sized rectangle/frame among the placeholder's siblings
  const sibs = selectText.parent.children || [];
  const tb = abs(selectText);
  let best = null;
  for (const s of sibs) {
    if (s === selectText || !(s.type === "RECTANGLE" || s.type === "FRAME")) continue;
    const b = abs(s);
    if (b && b.width > 200 && b.height >= 30 && b.height <= 80 &&
        tb.x >= b.x - 1 && tb.x + tb.width <= b.x + b.width + 1 && tb.y >= b.y - 1 && tb.y + tb.height <= b.y + b.height + 1) {
      if (!best || b.width * b.height < abs(best).width * abs(best).height) best = s;
    }
  }
  if (!best) return null;
  const bb = abs(best);
  const nodes = sibs.filter((s) => {
    const b = abs(s);
    return b && b.x >= bb.x - 1 && b.x + b.width <= bb.x + bb.width + 1 && b.y >= bb.y - 1 && b.y + b.height <= bb.y + bb.height + 1;
  });
  return { nodes, style: best };
}

function styleRect(n) {
  if ((n.type === "RECTANGLE" || n.type === "FRAME") && (hasPaint(n.strokes) || hasPaint(n.fills))) return n;
  if ("findOne" in n) {
    const r = n.findOne((c) => (c.type === "RECTANGLE" || c.type === "FRAME") && c.width > 200 && (hasPaint(c.strokes) || hasPaint(c.fills)));
    if (r) return r;
  }
  return n;
}

// Top edge of the footer button that contains the "Clear all" text (type-agnostic: frame, group, rectangle or vector).
function footerNodeOf(frame, clearAll) {
  const t = abs(clearAll);
  let best = null;
  for (const x of frame.findAll((n) => n !== clearAll && n.type !== "TEXT")) {
    const b = abs(x);
    if (!b) continue;
    if (b.width >= 100 && b.width <= 260 && b.height >= 36 && b.height <= 64 &&
        t.x >= b.x - 1 && t.x + t.width <= b.x + b.width + 1 && t.y >= b.y - 1 && t.y + t.height <= b.y + b.height + 1) {
      if (!best || b.width * b.height < abs(best).width * abs(best).height) best = x;
    }
  }
  return best;
}
function footerTopOf(frame, clearAll) {
  const b = footerNodeOf(frame, clearAll);
  return b ? abs(b).y : abs(clearAll).y - 24;
}

// Repair an RQ-03 frame an earlier run left with overlapping rows and unstyled chips: re-stack the label/chip
// groups using their real heights, and give chips the border/fill of the Clear all button when they have none.
async function repairRq03(frame, byChars) {
  const name = frame.name;
  const isChipText = (t) => t.parent && /^Chip\//.test(t.parent.name);
  const groups = FILTER_GROUPS.map((g) => ({
    g,
    row: frame.findOne((n) => n.name === "Chips/" + g.label),
    label: frame.findAll((n) => n.type === "TEXT" && n.characters === g.label && !isChipText(n))[0],
  }));
  const clearAll = byChars("Clear all")[0];
  if (groups.some((x) => !x.row || !x.label) || !clearAll) return say(`SKIP ${name}: no select fields left and the Trade / Priority / Received via groups or the Clear all button were not all found`);
  const footNode = footerNodeOf(frame, clearAll);
  const footTop = footNode ? abs(footNode).y : abs(clearAll).y - 24;
  const limitY = footTop - 12;
  const F = abs(frame), leftX = abs(groups[0].label).x, topY = abs(groups[0].label).y;
  const rowH = (r) => { const b = abs(r); let bottom = b.y + b.height; for (const c of r.children) bottom = Math.max(bottom, abs(c).y + abs(c).height); return bottom - b.y; };
  const plan = []; let cursor = topY;
  for (const x of groups) {
    const labelY = cursor, rowY = cursor + x.label.height + 6, h = rowH(x.row);
    plan.push({ x, labelY, rowY, h });
    cursor = rowY + h + 14;
  }
  const endY = cursor - 14, clearance = limitY - endY;
  const overlaps = groups.slice(1).filter((x, i) => abs(x.label).y < abs(groups[i].row).y + rowH(groups[i].row) + 1).length;
  const chips = [].concat(...groups.map((x) => x.row.children.filter((c) => /^Chip\//.test(c.name))));
  const unstyled = chips.filter((c) => !hasPaint(c.strokes) && !hasPaint(c.fills));
  const donorOk = footNode && (hasPaint(footNode.strokes) || hasPaint(footNode.fills));
  say(
    `MEASURE ${name}: ${chips.length} chips; groups now at y=${groups.map((x) => r1(abs(x.label).y - F.y)).join(" / ")} with row heights ${plan.map((p) => r1(p.h)).join(" / ")}; ` +
    `overlapping groups=${overlaps}; planned label y=${plan.map((p) => r1(p.labelY - F.y)).join(" / ")}; chips would end at y=${r1(endY - F.y)}; ` +
    `footer button top y=${r1(footTop - F.y)}, limit y=${r1(limitY - F.y)} (12 above); clearance=${r1(clearance)}; chips without fill/stroke=${unstyled.length}; ` +
    `border donor (Clear all button) ${donorOk ? "found" : "NOT usable"}`
  );
  if (overlaps === 0 && unstyled.length === 0) return say(`SKIP ${name}: chip groups already spaced and styled`);
  if (clearance < 0) return say(`BLOCKED ${name}: even re-stacked, the chips would end ${r1(-clearance)} below the 12px footer limit. Frame left unchanged.`);
  if (unstyled.length && !donorOk) return say(`BLOCKED ${name}: chips have no border and the Clear all button has no style to copy. Frame left unchanged.`);
  if (DRY_RUN) return say(`DRY  ${name}: REPAIR - would re-stack the three groups (labels and chip rows) with their real heights and give ${unstyled.length} chip(s) the border/fill of the Clear all button. Nothing else moves.`);
  for (const p of plan) { setAbs(p.x.label, leftX, p.labelY); setAbs(p.x.row, leftX, p.rowY); }
  if (unstyled.length) {
    for (const c of unstyled) {
      if (hasPaint(footNode.fills)) c.fills = clone(footNode.fills);
      if (hasPaint(footNode.strokes)) { c.strokes = clone(footNode.strokes); c.strokeWeight = typeof footNode.strokeWeight === "number" ? footNode.strokeWeight : 1; c.strokeAlign = "INSIDE"; }
    }
  }
  say(`OK   ${name}: chip groups re-stacked, ${unstyled.length} chip(s) styled; clearance above footer ${r1(clearance)}`);
}

// Read-only: estimate how tall the chip groups will be and how much room there is above the footer.
// Chip widths are ESTIMATES (about 6.4 px per character at 12 px plus 28 px padding): real text is only
// measurable after creating it, which a dry run must not do.
function measureRq03(frame, labelTrade, clearAll, boxes, selects, byChars) {
  const F = abs(frame), LT = abs(labelTrade), CA = abs(clearAll), B0 = abs(boxes[0].nodes[0]);
  const leftX = Math.min(LT.x, B0.x), width = B0.width;
  const topY = Math.min(LT.y, B0.y);
  const footTop = footerTopOf(frame, clearAll);
  const limitY = footTop - 12;
  const labelH = LT.height, chipH = 29, gapLabel = 6, gapChip = 8, gapGroup = 14;
  let need = 0; const rows = [];
  FILTER_GROUPS.forEach((g, gi) => {
    let x = 0, n = 1;
    for (const opt of g.options) {
      const w = Math.round(opt.length * 6.4) + 28;
      if (x > 0 && x + gapChip + w > width) { n++; x = 0; }
      x += (x > 0 ? gapChip : 0) + w;
    }
    rows.push(g.label + "=" + n + " row(s)");
    need += labelH + gapLabel + n * chipH + (n - 1) * gapChip + (gi < FILTER_GROUPS.length - 1 ? gapGroup : 0);
  });
  const avail = limitY - topY;
  const existing = ["Trade", "Received via", "Work type", "Technician", "Priority"].filter((c) => byChars(c).length > 0);
  const showBtn = byChars("Show results")[0];
  say(
    `MEASURE ${frame.name}: frame ${r1(F.width)}x${r1(F.height)}; content area x=${r1(leftX - F.x)} width=${r1(width)}; first label top y=${r1(topY - F.y)}; ` +
    `footer button top y=${r1(footTop - F.y)} ("Clear all" text y=${r1(CA.y - F.y)}${showBtn ? ", \"Show results\" text y=" + r1(abs(showBtn).y - F.y) : ""}); chips must end above y=${r1(limitY - F.y)} (12 above the footer); ` +
    `available height=${r1(avail)}; estimated need=${r1(need)} (${rows.join(", ")}); estimated clearance=${r1(avail - need)}. Estimate only.`
  );
  say(
    `CHANGE ${frame.name}: existing select fields ${selects.length} (labels found: ${existing.join(", ") || "none"}). ` +
    `Trade and Received via become chip groups, Priority is NEW, and the Work type and Technician selects will be REMOVED. ` +
    `Target design = Trade, Priority, Received via (docs and prototype).`
  );
  return avail - need;
}

async function fixRq03(frame) {
  const name = frame.name;
  const texts = frame.findAll((n) => n.type === "TEXT");
  const byChars = (c) => texts.filter((t) => t.characters === c);
  const selects = byChars("Select").sort((a, b) => abs(a).y - abs(b).y);
  if (selects.length === 0) return repairRq03(frame, byChars);

  const labelTrade = byChars("Trade")[0];
  const clearAll = byChars("Clear all")[0];
  if (!labelTrade || !clearAll) return say(`SKIP ${name}: could not find the "Trade" label or the "Clear all" button`);

  const boxes = [];
  for (const s of selects) {
    const box = findFieldBox(s, frame);
    if (!box) return say(`SKIP ${name}: could not work out the field around a "Select" placeholder`);
    boxes.push(box);
  }
  const first = boxes[0];
  const styleSrc = first.style;
  const boxB = abs(first.nodes[0]);
  const leftX = Math.min(abs(labelTrade).x, boxB.x);
  const width = boxB.width;
  const topY = Math.min(abs(labelTrade).y, boxB.y);
  const limitY = footerTopOf(frame, clearAll) - 12; // chips must end above the footer buttons

  const clearance = measureRq03(frame, labelTrade, clearAll, boxes, selects, byChars);
  if (DRY_RUN) return say(`DRY  ${name}: would replace ${selects.length} select fields with chip groups Trade / Priority / Received via` + (clearance < 0 ? " (WARN: estimated clearance is negative)" : ""));

  // style donors, captured before anything is removed
  const fills = hasPaint(styleSrc.fills) ? clone(styleSrc.fills) : [];
  const strokes = hasPaint(styleSrc.strokes) ? clone(styleSrc.strokes) : [];
  const strokeWeight = typeof styleSrc.strokeWeight === "number" ? styleSrc.strokeWeight : 1;
  const textFills = clone(clearAll.fills === figma.mixed ? [] : clearAll.fills);
  const placeholder = selects[0];
  await loadFontOf(placeholder);
  const chipFont = placeholder.fontName === figma.mixed ? placeholder.getRangeFontName(0, 1) : placeholder.fontName;
  await loadFontOf(labelTrade);

  const host = first.nodes[0].parent;
  const labelProto = labelTrade.clone();
  host.appendChild(labelProto);

  // remove the old selects and every label that belonged to them
  const toRemove = new Set();
  for (const b of boxes) for (const n of b.nodes) toRemove.add(n);
  for (const c of ["Trade", "Received via", "Work type", "Technician"]) for (const t of byChars(c)) toRemove.add(t);
  for (const n of toRemove) { if (!n.removed) n.remove(); }

  // build the chip groups
  let cursor = topY;
  for (const g of FILTER_GROUPS) {
    const lab = labelProto.clone();
    host.appendChild(lab);
    lab.characters = g.label;
    setAbs(lab, leftX, cursor);

    const row = figma.createFrame();
    row.name = "Chips/" + g.label;
    row.layoutMode = "HORIZONTAL";
    row.layoutWrap = "WRAP";
    row.itemSpacing = 8;
    row.counterAxisSpacing = 8;
    row.primaryAxisSizingMode = "FIXED";
    row.counterAxisSizingMode = "AUTO";
    row.fills = [];
    row.clipsContent = false;
    row.resize(width, 32);
    host.appendChild(row);

    for (const opt of g.options) {
      const chip = figma.createFrame();
      chip.name = "Chip/" + opt;
      chip.layoutMode = "HORIZONTAL";
      chip.primaryAxisSizingMode = "AUTO";
      chip.counterAxisSizingMode = "AUTO";
      chip.paddingLeft = chip.paddingRight = 14;
      chip.paddingTop = chip.paddingBottom = 7;
      chip.cornerRadius = 20;
      chip.clipsContent = false;
      chip.fills = clone(fills);
      chip.strokes = clone(strokes);
      chip.strokeWeight = strokeWeight;
      chip.strokeAlign = "INSIDE";
      const t = figma.createText();
      t.fontName = chipFont;
      t.fontSize = 12;
      t.characters = opt;
      t.fills = clone(textFills);
      chip.appendChild(t);
      row.appendChild(chip);
    }
    setAbs(row, leftX, cursor + lab.height + 6);
    cursor = cursor + lab.height + 6 + row.height + 14;
  }
  labelProto.remove();

  const overflow = cursor - 14 > limitY;
  say(`OK   ${name}: select fields replaced by Trade / Priority / Received via chips` + (overflow ? " (WARN: chips run into the footer buttons - move the buttons down or tighten spacing)" : ""));
}

// ---------- main ----------

// Strict target set: exactly these four frames, nothing else.
const EXPECTED = {
  cm15: ["CM-15 Create menu (bottom sheet) · Light · Amber", "CM-15 Create menu (bottom sheet) · Dark · Amber"],
  rq03: ["RQ-03 Filter sheet · Light · Amber", "RQ-03 Filter sheet · Dark · Amber"],
};

function showReport() {
  const problems = log.filter((l) => /^(ERROR|WARN|SKIP|BLOCKED)/.test(l)).length;
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  figma.showUI(
    `<body style="font:12px/1.5 Inter,sans-serif;margin:12px"><b>EVOQ CM-15 / RQ-03${DRY_RUN ? " (DRY RUN - nothing changed)" : ""}</b>` +
    `<p>${problems} item(s) need a look. Select the text below, copy it and send it back.</p>` +
    `<textarea readonly style="width:100%;height:300px;font:11px monospace">${esc(log.join("\n"))}</textarea></body>`,
    { width: 560, height: 420 }
  );
  figma.notify(`EVOQ CM-15/RQ-03: ${problems} item(s) need a look`, { timeout: 6000 });
}

(async () => {
  try {
    say(`DRY_RUN=${DRY_RUN} DRY_RUN_REVIEWED=${DRY_RUN_REVIEWED}`);
    if (!DRY_RUN && !DRY_RUN_REVIEWED) {
      say("BLOCKED: DRY_RUN is false but DRY_RUN_REVIEWED is false. Review a dry-run report, then set both deliberately. Nothing changed.");
      showReport(); return;
    }
    await figma.loadAllPagesAsync();
    const screens = figma.root.children.find((p) => /^Screens/.test(p.name));
    if (!screens) { figma.closePlugin('Could not find the "Screens" page.'); return; }
    await figma.setCurrentPageAsync(screens);

    // Guard: every frame on the page (any depth) that looks like CM-15 / RQ-03 must be one of the four expected ones.
    const like = screens.findAll((n) => /^(CM-15|RQ-03)\b/.test(n.name));
    const topFrames = screens.children.filter((n) => n.type === "FRAME");
    const cm15 = topFrames.filter((n) => /^CM-15 Create menu/.test(n.name));
    const rq03 = topFrames.filter((n) => /^RQ-03 Filter sheet/.test(n.name));
    const same = (found, want) => found.length === want.length && want.every((w) => found.some((f) => f.name === w));
    const sizeOk = cm15.concat(rq03).every((f) => Math.round(f.width) === 390 && Math.round(f.height) === 844);
    say(`Found ${cm15.length} CM-15 frame(s) and ${rq03.length} RQ-03 frame(s) at the top level; ${like.length} layer(s) named CM-15/RQ-03 on the page.`);
    for (const f of cm15.concat(rq03)) say(`  target: "${f.name}" ${Math.round(f.width)}x${Math.round(f.height)} id=${f.id}`);
    if (!same(cm15, EXPECTED.cm15) || !same(rq03, EXPECTED.rq03) || like.length !== 4 || !sizeOk) {
      say(`BLOCKED: guard failed. Required exactly 4 frames of 390x844: ${EXPECTED.cm15.concat(EXPECTED.rq03).join(" | ")}. ` +
          `Matching layers on the page: ${like.map((n) => n.type + ":" + n.name).join(" | ") || "none"}. Nothing was changed.`);
      showReport(); return;
    }
    say("GUARD OK: exactly the 4 expected frames.");

    const strays = strayTiles(screens);
    if (strays.length) {
      say(`STRAY: ${strays.length} tile layer(s) sit directly on the page (outside every frame): ${strays.map((n) => n.name + " id=" + n.id).join(" | ")}`);
      if (strays.length !== 4) { say("BLOCKED: expected exactly 4 stray tiles (2 Draft request from notes + 2 Partner). Nothing was changed."); showReport(); return; }
      if (DRY_RUN) say("DRY  would delete these 4 stray page-level tiles (leftovers of the earlier run) before rebuilding Draft and Partner inside the sheets.");
    }
    for (const f of cm15) { try { await fixCm15(f); } catch (e) { say(`ERROR ${f.name}: ${e && e.message ? e.message : e}`); } }
    // strays are removed only after both CM-15 frames were repaired without a problem
    if (strays.length && !DRY_RUN) {
      const bad = log.filter((l) => /^(ERROR|BLOCKED)/.test(l)).length;
      if (bad === 0 && cm15.every((f) => { const s = f.findOne((n) => n.name === "Bottom sheet" && "children" in n); return s && s.children.some((n) => n.name === "Create tile/Partner") && s.children.some((n) => n.name === "Create tile/Draft request from notes"); })) {
        for (const n of strays) n.remove(); say("Removed the 4 stray page-level tiles.");
      } else say("KEPT the 4 stray page-level tiles because a CM-15 repair did not finish cleanly.");
    }
    for (const f of rq03) { try { await fixRq03(f); } catch (e) { say(`ERROR ${f.name}: ${e && e.message ? e.message : e}`); } }
    say(DRY_RUN ? "DRY RUN COMPLETE: no Figma changes were made." : "APPLY COMPLETE. Check the four frames; Ctrl/Cmd+Z undoes the run.");
    showReport();
  } catch (e) {
    figma.closePlugin("EVOQ plugin failed: " + (e && e.message ? e.message : e));
  }
})();
