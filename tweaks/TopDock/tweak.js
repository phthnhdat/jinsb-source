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

// giữ sẵn danh sách view để lúc vuốt không phải tìm lại
let docks = [];
let grids = [];

function refresh() {
  docks = views("SBDockView");
  grids = views("SBIconScrollView");
}

function reapply() {
  if (!on) return;
  for (const d of docks) move(d, DY);
  for (const g of grids) move(g, GRID_DY);
}

// iOS layout lại dock thì áp lại
hook("SBDockView", "layoutSubviews", (self, orig) => {
  orig();
  if (on) move(self, DY);
});

// áp lại trong lúc vuốt và khi vuốt xong
for (const sel of ["scrollViewDidScroll:", "scrollViewDidEndDecelerating:"]) {
  try {
    hook("SBFolderView", sel, (self, orig, scrollView) => {
      orig(scrollView);
      reapply();
    });
  } catch (e) {
    log("TopDock: không hook được " + sel + " " + e);
  }
}

// dự phòng cho các trường hợp còn lại
every(0.5, () => { refresh(); reapply(); });

onSwitch(enabled => {
  on = enabled;
  refresh();
  applyAll(enabled ? DY : 0);
  moveGrid(enabled ? GRID_DY : 0);
});

refresh();
reapply();
log("TopDock: " + docks.length + " dock, " + grids.length + " lưới icon");

// CHẨN ĐOÁN: ghi vị trí vào log mỗi khi nó thay đổi
let last = "";
every(1, () => {
  const info = [];
  for (const [name, list] of [["dock", docks], ["grid", grids]]) {
    list.forEach((v, i) => {
      info.push(name + i +
        " frame=" + JSON.stringify(v.frame()) +
        " center=" + JSON.stringify(v.center()) +
        " transform=" + JSON.stringify(v.transform()));
    });
  }
  const text = info.join(" | ");
  if (text !== last) {
    log("TopDock probe: " + text);
    last = text;
  }
});
