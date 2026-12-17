# EVOQ - Update CM-15 and RQ-03 (Figma plugin)

Aligns two Figma frames with `docs/MOBILE_SCREEN_INVENTORY.md` and the prototype:

- **CM-15 Create menu** -> eight actions: Request, Work order, Job, Customer, Log a call, Draft request from notes, Asset, Partner. The old "Estimate" tile becomes "Log a call"; Draft and Partner are added; the sheet grows by one tile row. Icons are copied from existing `icon/...` layers in the file.
- **RQ-03 Filter sheet** -> chip groups Trade, Priority, Received via (the four select fields are removed). Chip colours come from the existing field and button styles, so Light and Dark both follow the file.

It only touches frames named `CM-15 Create menu...` and `RQ-03 Filter sheet...` on the Screens page, and skips frames already updated.

## Run it (Figma desktop app)
1. Open a **duplicate** of the file first (File > Save local copy, or duplicate it in the project).
2. Plugins > Development > Import plugin from manifest... and pick `manifest.json` in this folder.
3. Plugins > Development > EVOQ - Update CM-15 and RQ-03.
4. The plugin window lists the per-frame result (OK / SKIP \/ WARN / ERROR) in a copyable box; the same lines go to the console.
5. Check the four frames. Ctrl/Cmd+Z undoes the run. Then run it on the real file.

`DRY_RUN` is `true` by default in `code.js`: the plugin only reports what it would change. `DRY_RUN_REVIEWED` is `false`: with both flags set, nothing can be applied. Run the dry run, read the report (MEASURE / CHANGE / WARN / BLOCKED lines), and only then, on a duplicate file, set `DRY_RUN = false` AND `DRY_RUN_REVIEWED = true`.

Guard: the plugin only runs when the Screens page holds exactly these 4 frames, 390x844: `CM-15 Create menu (bottom sheet) · Light/Dark · Amber` and `RQ-03 Filter sheet · Light/Dark · Amber`. Anything else reports BLOCKED and changes nothing. Blue, Green and Red variants of these screens do not exist in the Figma file and are not targeted.

Icons: Figma has no pencilSimpleLine, handshake or phoneCall layers, so the exact Phosphor regular SVGs (from `@phosphor-icons/react` 2.1.10) are embedded. If an icon cannot be created the frame is reported BLOCKED and left unchanged; there is no fallback icon.

RQ-03 replaces the four select fields (Trade, Received via, Work type, Technician) with chip groups Trade, Priority, Received via. Work type and Technician are removed; Priority is new.

## Not verified
A dry run in Figma Desktop was run once with the earlier version. This version has only been exercised against a simulated Figma API built from geometry read from the real file, not in the Figma runtime. Still to confirm: chip widths (estimated at about 6.4 px per character), the stretched rounded top corners of the CM-15 sheet background (a vector path), and the Dark frames (assumed to match the Light geometry).
