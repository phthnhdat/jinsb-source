// TopDock: dock lên đầu màn hình, icon + widget đẩy xuống (iPhone 12 Pro Max)
const DY = -760;      // dock: càng âm càng cao
const GRID_DY = 95;   // icon + widget: càng lớn càng thấp

let on = true;
let docks = [];
let grids = [];

function moveDock(dock, dy) {
  dock.setTransform_([1, 0, 0, 1, 0, dy]);
}

// Đặt thẳng center: iOS hay gán lại frame nên transform bị bù trừ mất
function moveGrid(grid, dy) {
  const height = grid.bounds()[3];
  const x = grid.center()[0];
  grid.setTransform_([1, 0, 0, 1, 0, 0]);
  grid.setCenter_([x, height / 2 + dy]);
}

function refresh() {
  docks = views("SBDockView");
  grids = views("SBIconScrollView");
}

function reapply() {
  if (!on) return;
  for (const d of docks) moveDock(d, DY);
  for (const g of grids) moveGrid(g, GRID_DY);
}

hook("SBDockView", "layoutSubviews", (self, orig) => {
  orig();
  if (on) moveDock(self, DY);
});

for (const sel of ["scrollViewDidScroll:", "scrollViewDidEndDecelerating:"]) {
  hook("SBFolderView", sel, (self, orig, scrollView) => {
    orig(scrollView);
    reapply();
  });
}

every(0.5, () => { refresh(); reapply(); });

onSwitch(enabled => {
  on = enabled;
  refresh();
  for (const d of docks) moveDock(d, enabled ? DY : 0);
  for (const g of grids) moveGrid(g, enabled ? GRID_DY : 0);
});

// ghi vị trí lưới icon để kiểm tra: đúng thì frame y = GRID_DY
let last = "";
every(1, () => {
  const text = grids.map(g => Math.round(g.frame()[1])).join(",");
  if (text !== last) {
    log("TopDock grid y = " + text);
    last = text;
  }
});

refresh();
reapply();
log("TopDock: " + docks.length + " dock, " + grids.length + " lưới icon");
