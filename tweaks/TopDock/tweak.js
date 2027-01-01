// TopDock: dock lên đầu, chỉ đẩy các trang icon của màn hình chính xuống
// Today View và App Library được giữ nguyên
// chỉnh được trong jinsb: tab Tweaks > TopDock
let DY, GRID_DY;
function readPrefs() {
  const height = Number(pref("dockHeight"));
  const grid = Number(pref("gridOffset"));
  DY = -(isFinite(height) && height > 0 ? height : 760);
  GRID_DY = isFinite(grid) ? grid : 95;
}
readPrefs();

let on = true;
let docks = [];
let pages = [];

function moveDock(dock, dy) {
  dock.setTransform_([1, 0, 0, 1, 0, dy]);
}

// chỉ ghi khi bị lệch
function moveY(view, dy) {
  const height = view.bounds()[3];
  const center = view.center();
  const target = height / 2 + dy;
  if (Math.abs(center[1] - target) > 0.5) view.setCenter_([center[0], target]);
}

function refresh() {
  docks = views("SBDockView");
  const found = [];
  for (const root of views("SBRootFolderView")) {
    const lists = root.iconListViews();
    // jinsb trả về mảng JavaScript, không phải NSArray
    for (const list of lists) found.push(list);
  }
  pages = found;
}

function apply(enabled) {
  for (const d of docks) moveDock(d, enabled ? DY : 0);
  for (const p of pages) moveY(p, enabled ? GRID_DY : 0);
}

// trả khung cuộn về chỗ gốc (bản cũ đã đẩy nó)
for (const s of views("SBIconScrollView")) {
  s.setTransform_([1, 0, 0, 1, 0, 0]);
  moveY(s, 0);
}

hook("SBDockView", "layoutSubviews", (self, orig) => {
  orig();
  if (on) moveDock(self, DY);
});

// giữ vị trí ngay trong lúc vuốt, để lúc quay về từ AL/TV không bị nháy
hook("SBFolderView", "scrollViewDidScroll:", (self, orig, scrollView) => {
  orig(scrollView);
  if (on) for (const p of pages) moveY(p, GRID_DY);
});

hook("SBFolderView", "scrollViewDidEndDecelerating:", (self, orig, scrollView) => {
  orig(scrollView);
  if (on) apply(true);
});

every(0.5, () => { if (on) { refresh(); apply(true); } });

// kéo thanh trượt là áp dụng ngay
onPrefs(() => {
  readPrefs();
  if (on) apply(true);
});

onSwitch(enabled => {
  on = enabled;
  refresh();
  apply(enabled);
});

refresh();
apply(true);
log("TopDock: " + docks.length + " dock, " + pages.length + " trang icon, y = " +
    pages.map(p => Math.round(p.frame()[1])).join(","));
