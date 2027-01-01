// TopDock: đẩy dock lên đầu màn hình (ước lượng cho iPhone 12 Pro Max, cao 926pt)
// DY âm = đi lên. Số càng lớn về phía âm thì dock càng cao.
const DY = -760;
const GRID_DY = 95; // đẩy icon + widget xuống, số lớn hơn = thấp hơn

let on = true;

function move(dock, dy) {
  dock.setTransform_([1, 0, 0, 1, 0, dy]);
}

function applyAll(dy) {
  const docks = views("SBDockView");
  for (const d of docks) move(d, dy);
  return docks.length;
}

// đẩy toàn bộ các trang icon (kể cả widget) xuống dưới dock
function moveGrid(dy) {
  const grids = views("SBIconScrollView");
  for (const g of grids) move(g, dy);
  return grids.length;
}

every(1, () => { if (on) moveGrid(GRID_DY); });

// iOS layout lại dock thì áp lại
hook("SBDockView", "layoutSubviews", (self, orig) => {
  orig();
  if (on) move(self, DY);
});

onSwitch(enabled => {
  on = enabled;
  applyAll(enabled ? DY : 0);
  moveGrid(enabled ? GRID_DY : 0);
});

log("TopDock: " + applyAll(DY) + " dock, " + moveGrid(GRID_DY) + " lưới icon");
