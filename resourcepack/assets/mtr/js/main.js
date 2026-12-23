include(Resources.id("mtrsteamloco:scripts/display_helper.js"));
include(Resources.id("mtr:js/lcd.js"));
include(Resources.id("mtr:js/tv.js"));
importPackage(java.awt);
importPackage(java.awt.image);

const SANS = Resources.getSystemFont("Noto Sans");

let slotCfg = {
  version: 1,
  texSize: [2880, 560],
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
      texArea: [1920, 0, 960, 560],
      pos: [
        [
          [-1.25625, 2.875, -3.71875],
          [-1.25625, 2.65625, -3.71875],
          [-1.25625, 2.65625, -4.09375],
          [-1.25625, 2.875, -4.09375],
        ],
        [
          [1.25625, 2.875, -6.28125],
          [1.25625, 2.65625, -6.28125],
          [1.25625, 2.65625, -5.90625],
          [1.25625, 2.875, -5.90625]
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

    // 原来的全亮度模型：LCD + TV
    state.dhFullbright = new DynamicModelHolder();

    state.dhFullbright.uploadLater(
        buildFullbrightModel(
            state.dh.texture.identifier,
            "ALWAYS_ON_LIGHT",
            null
        )
    );

    // 新增 INTERIOR 模型：仅 LCD
    state.dhInteriorLCD = new DynamicModelHolder();

    state.dhInteriorLCD.uploadLater(
        buildFullbrightModel(
            state.dh.texture.identifier,
            "INTERIOR",
            "lcd"
        )
    );
}

function render(ctx, state, vehicle) {
  renderLCD(ctx, state, vehicle);
  renderTV(ctx, state, vehicle);

  debugStation2(ctx, vehicle);
  ctx.setDebugInfo("arrived", getRunningStatus(ctx, state, vehicle) ? "true" : "false");

  state.dh.upload();

  let carIndexes = ctx.getMyCars();

  for (let i = 0; i < carIndexes.length; i++) {
    let renderManager = ctx.getCarRenderManager(carIndexes[i]);

    if (renderManager != null) {
        // LCD 的 INTERIOR 遮挡层
        renderManager.drawModel(
            state.dhInteriorLCD,
            null
        );

        // 原有 ALWAYS_ON_LIGHT 模型
        renderManager.drawModel(
            state.dhFullbright,
            null
        );
    }
  }
}

function dispose(ctx, state, vehicle) {
    state.dhInteriorLCD.close();
    state.dhFullbright.close();
    state.dh.close();
}

//获取时间
function getTimeStr(type) {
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

  switch(type) {
    case 0:
      return dateString;
      break;
    case 1:
      return timeString;
      break;
    case 2:
      return tvTimeStr;
      break;
    default:
      return "NSBM";
      break;
  }
}

function debugStation2(ctx, vehicle) {
    const fmt = n => Number(n).toFixed(2);

    const stops = vehicle.getStops();
    const stopIndex = vehicle.getNextStopIndex(stops, 0);
    const stop = stopIndex < stops.size()
        ? stops.get(stopIndex)
        : null;

    const platform = stop ? stop.platform : null;

    let info =
        "rev=" + vehicle.isReversed() +
        " p0=" + fmt(vehicle.getRailProgress()) +
        " pLast=" + fmt(vehicle.getRailProgress(vehicle.getCarCount() - 1)) +
        " fetched=" + vehicle.isStopsDataFetched();
    let info2 =
        " stop=" + stopIndex +
        " distance=" + (stop ? fmt(stop.distance) : "null") +
        " platform=" + (platform ? platform.getName() : "null");

    const paths = vehicle.getPathData();

    const head = vehicle.getRailProgress(0);
    const index = vehicle.getRailIndex(head, false);

    let pathInfo = "无轨道";

    if (index >= 0 && index < paths.size()) {
        const path = paths.get(index);

        const pos1 = path.getOrderedPosition1();
        const pos2 = path.getOrderedPosition2();

        pathInfo =
            "s=" + fmt(path.getStartDistance()) +
            " e=" + fmt(path.getEndDistance()) +
            " d=" + path.getDwellTime() +
            " m1=" + (platform ? platform.containsPos(pos1) : "null") +
            " m2=" + (platform ? platform.containsPos(pos2) : "null");
    }

    info += " | " + pathInfo;

    ctx.setDebugInfo(1, info);
    ctx.setDebugInfo(2, info2);
}
// 获取运行状态
function getRunningStatus(ctx, state, vehicle) {
    var LEAVE_DISTANCE = 3;

    var headProgress = vehicle.getRailProgress(0);
    var stops = vehicle.getStops();
    var stopIndex = vehicle.getNextStopIndex(stops, 0);

    // 如果还没有缓存驶出位置，尝试识别当前站台
    if (state.stationExitDistance == null) {
        if (stopIndex >= stops.size()) return false;

        var stop = stops.get(stopIndex);
        var platform = stop.platform;
        var currentPlatform = platform ? platform.getName() : "null";

        if (platform == null) return false;

        var paths = vehicle.getPathData();
        var boundaries = [];

        for (var i = 0; i < paths.size(); i++) {
            var path = paths.get(i);

            if (platform.containsPos(path.getOrderedPosition1())) {
                boundaries.push(path.getStartDistance());
            }

            if (platform.containsPos(path.getOrderedPosition2())) {
                boundaries.push(path.getEndDistance());
            }
        }

        if (boundaries.length < 2) return false;

        boundaries.sort(function(a, b) {
            return a - b;
        });

        var platformStart = null;
        var platformEnd = null;

        for (var i = 0; i < paths.size(); i++) {
            var path = paths.get(i);

            var m1 = platform.containsPos(path.getOrderedPosition1());
            var m2 = platform.containsPos(path.getOrderedPosition2());

            if (m1 && m2) {
                var s = Math.min(path.getStartDistance(), path.getEndDistance());
                var e = Math.max(path.getStartDistance(), path.getEndDistance());

                if (headProgress >= s && headProgress <= e) {
                    platformStart = s;
                    platformEnd = e;
                    break;
                }
            }
        }

        if (platformStart == null) return false;
        // 车头进入站台范围后，缓存驶出边界
        if (headProgress >= platformStart && headProgress <= platformEnd) {
            state.stationExitDistance = platformEnd + LEAVE_DISTANCE;

            ctx.setDebugInfo(
                "stop=" + stopIndex +
                " platform=" + currentPlatform +
                " head=" + headProgress.toFixed(1) +
                " start=" + platformStart.toFixed(1) +
                " end=" + platformEnd.toFixed(1)
            );
        }
    }

    // 到达驶出边界后，清除缓存
    if (state.stationExitDistance != null) {
        if (headProgress > state.stationExitDistance) {
            state.stationExitDistance = null;
            return false;
        }

        return true;
    }

    return false;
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

function buildFullbrightModel(textureId, renderType, onlySlot) {
    let builder = new RawMeshBuilder(
        4,
        renderType,
        textureId
    );

    for (let s = 0; s < slotCfg.slots.length; s++) {
        let slot = slotCfg.slots[s];
        if (onlySlot != null && slot.name !== onlySlot) {
          continue;
        }

        // 计算当前屏幕区域的 UV
        let area = slot.texArea;

        let u0 = area[0] / slotCfg.texSize[0];
        let v0 = area[1] / slotCfg.texSize[1];

        let u1 = (area[0] + area[2]) / slotCfg.texSize[0];
        let v1 = (area[1] + area[3]) / slotCfg.texSize[1];

        let offsets = slot.offsets.length > 0
            ? slot.offsets
            : [[0, 0, 0]];

        for (let p = 0; p < slot.pos.length; p++) {
            let quad = slot.pos[p];

            for (let o = 0; o < offsets.length; o++) {
                let off = offsets[o];

                // 顶点顺序：左上、左下、右下、右上
                let uv = [
                    [u0, v0],
                    [u0, v1],
                    [u1, v1],
                    [u1, v0]
                ];

                for (let i = 0; i < 4; i++) {
                    let point = quad[i];

                    builder
                        .vertex(
                            point[0] + off[0],
                            point[1] + off[1],
                            point[2] + off[2]
                        )
                        .normal(0, 0, 0)
                        .uv(uv[i][0], uv[i][1])
                        .endVertex();
                }
            }
        }
    }

  let rawModel = new RawModel();
  rawModel.append(builder.getMesh());
  return rawModel;
}