include(Resources.id("mtrsteamloco:scripts/display_helper.js"));
importPackage(java.awt);
importPackage(java.awt.image);

const SANS = Resources.getSystemFont("Noto Sans");
const LCDIMG = Resources.readBufferedImage(Resources.id("mtr:texkmllcdst.png"));

let slotCfg = {
  version: 1,
  texSize: [2688, 448],
  slots: [
    {
      name: "lcd",
      texArea: [0, 0, 1920, 288],
      pos: [
        [
          [-0.9178375, 3.1579875, -7.03125],
          [-0.98815, 3.0362, -7.03125],
          [-0.98815, 3.0362, -7.96875],
          [-0.9178375, 3.1579875, -7.96875],
        ],
        [
          [0.9178375, 3.1579875, -7.96875],
          [0.98815, 3.0362, -7.96875],
          [0.98815, 3.0362, -7.03125],
          [0.9178375, 3.1579875, -7.03125],
        ],
      ],
      offsets: [
        [0, -1, 0],
        [0, -1, 5],
        [0, -1, 10],
        [0, -1, 15],
      ],
    },
    {
      name: "tv",
      texArea: [1920, 0, 768, 448],
      pos: [
        [
          [-1.25573125, 2.875, -3.71875],
          [-1.25573125, 2.65625, -3.71875],
          [-1.25573125, 2.65625, -4.09375],
          [-1.25573125, 2.875, -4.09375],
        ],
        [
          [1.2557375, 2.875, -6.28125],
          [1.2557375, 2.65625, -6.28125],
          [1.2557375, 2.65625, -5.90625],
          [1.2557375, 2.875, -5.90625]
        ],
      ],
      offsets: [
        [0, -1, 0],
        [0, -1, 5],
        [0, -1, 10],
      ],
    },
  ],
};

var dhBase = new DisplayHelper(slotCfg);

function create(ctx, state, vehicle) {
  state.dh = dhBase.create();
}

function render(ctx, state, vehicle) {

  let now = new Date();
  let years = now.getFullYear();
  let months = ("0" + (now.getMonth() + 1)).slice(-2);
  let dates = ("0" + now.getDate()).slice(-2);
  let hours = ("0" + now.getHours()).slice(-2);
  let minutes = ("0" + now.getMinutes()).slice(-2);
  let days = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
  let dateString = `${years}-${months}-${dates}`;
  let timeString = `${hours}:${minutes}`;
  let tvTimeStr = `${dateString}  ${timeString}  ${days[now.getDay()]}`;

  let mtrVehicle = vehicle.getMtrVehicle();
  let extraData = mtrVehicle.vehicleExtraData;

  let routeColor = extraData.getThisRouteColor();

  let g = state.dh.graphicsFor("lcd");

  g.drawImage(LCDIMG, 1784, 4, 1916, 58, 6009, 3941, 6140, 3994, null);

  g.setColor(Color.BLACK);
  g.setFont(SANS.deriveFont(0, 20));
  AlignText(g, dateString, 1855, 25, 0, "center");
  AlignText(g, timeString, 1855, 55, 0, "center");

  let g2 = state.dh.graphicsFor("tv");

  g2.setColor(
    extraData.getThisRouteId() !== 0
      ? new Color(routeColor)
      : Color.decode("#e62e00"),
  );
  g2.fillRect(420, 8, 325, 38);

  g2.setColor(Color.WHITE);
  g2.setFont(SANS.deriveFont(0, 23));
  AlignText(g2, tvTimeStr, 723, 36, 0, "right");

  state.dh.upload();

  let carIndexes = ctx.getMyCars();
  for (let i = 0; i < carIndexes.length; i++) {
    ctx.drawCarModel(state.dh.model, carIndexes[i], null);
  }
}

function dispose(ctx, state, vehicle) {
  state.dh.close();
}

// 文字对齐
function AlignText(g, text, x, y, wLimit, align) {
  let wNow = g.getFontMetrics().stringWidth(text);
  let transform0 = null;

  if (wLimit > 0 && wNow > wLimit) {
    transform0 = g.getTransform();
    g.scale(wLimit / wNow, 1);
    x /= wLimit / wNow;
  }

  let wNew = g.getFontMetrics().stringWidth(text);
  let xNew = x;

  if (align === "center") xNew = x - wNew / 2;
  else if (align === "right") xNew = x - wNew;

  g.drawString(text, xNew, y);

  if (transform0 != null) g.setTransform(transform0);
}
