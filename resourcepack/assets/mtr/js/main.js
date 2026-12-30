include(Resources.id("mtrsteamloco:scripts/display_helper.js"));
include(Resources.id("mtr:js/lcd.js"));
include(Resources.id("mtr:js/tv.js"));
importPackage(java.awt);
importPackage(java.awt.image);

const LCDIMG = Resources.readBufferedImage(Resources.id("mtr:texkmllcdst.png"));
const NOTO = Resources.getSystemFont("Noto Sans CJK TC Medium");
const ARIALBD = Resources.readFont(Resources.id("mtr:js/arialbd.ttf")    );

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
          [1.25625, 2.875, -5.90625],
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

let dhBase = new DisplayHelper(slotCfg);

function create(ctx, state, vehicle) {
  state.dh = dhBase.create();

  // 原来的全亮度模型：LCD + TV
  state.dhFullbright = new DynamicModelHolder();
  state.dhFullbright.uploadLater(
    buildFullbrightModel(state.dh.texture.identifier, "ALWAYS_ON_LIGHT", null),
  );

  // 新增 INTERIOR 模型：仅 LCD
  state.dhInteriorLCD = new DynamicModelHolder();
  state.dhInteriorLCD.uploadLater(
    buildFullbrightModel(state.dh.texture.identifier, "INTERIOR", "lcd"),
  );

  state.statusLimit = new RateLimit(0.5);
  state.wasArrived = false;

  state.cachedTime = { lastMinute: -1 };
  state.routeInfo = {
    nextSt: [],
    destination: [],
    route: [],
    routeColor: 0,
    lastNextIndex: -1,
    init: false,
    noSignal: false
  };
  state.marqueeX = [950, 950];
}

function render(ctx, state, vehicle) {
  getTimeStr(state);  

  let lastStatus = state.wasArrived;
  if (state.statusLimit.shouldUpdate()) {
    state.wasArrived = getRunningStatus(ctx, state, vehicle);
  }
  let thisStatus = state.wasArrived;

  ctx.setDebugInfo("info", JSON.stringify(state.routeInfo));
  if (state.routeInfo.init === false 
    || (!thisStatus && lastStatus) 
    || (thisStatus && !lastStatus)) {
    getStationInfo(ctx, state, vehicle);
  }

  // testStops(ctx, vehicle);
  if (thisStatus && !lastStatus) {
    getRouteInfo(ctx, state, vehicle);
  }

  renderLCD(ctx, state, vehicle);
  renderTV(ctx, state, vehicle);

  state.dh.upload();

  let carIndexes = ctx.getMyCars();

  for (let i = 0; i < carIndexes.length; i++) {
    let renderManager = ctx.getCarRenderManager(carIndexes[i]);

    if (renderManager != null) {
      renderManager.drawModel(state.dhInteriorLCD, null);

      renderManager.drawModel(state.dhFullbright, null);
    }
  }
}

function dispose(ctx, state, vehicle) {
  state.dhInteriorLCD.close();
  state.dhFullbright.close();
  state.dh.close();
}

// 获取站点信息
function getStationInfo(ctx, state, vehicle) {
  let stops = vehicle.getThisRouteStops();
  let nextIndex = vehicle.getNextStopIndex(stops);

  state.routeInfo.destination.length = 0;
  state.routeInfo.nextSt.length = 0;

  let dataReady = false;

  if (stops.size() > 0) {
    let destinationName = stops.get(stops.size() - 1).name;

    if (destinationName != null && String(destinationName) !== "") {
      let desNameZh = TextUtil.getCjkParts(destinationName);
      let desNameEn = TextUtil.getNonCjkParts(destinationName);

      if (desNameZh != null && String(desNameZh) !== "") {
        state.routeInfo.destination.push(desNameZh);
      }

      if (desNameEn != null && String(desNameEn) !== "") {
        state.routeInfo.destination.push(desNameEn);
      }

      dataReady = true;
    }
  }

  if (nextIndex >= 0 && nextIndex < stops.size()) {
    let nextStName = stops.get(nextIndex).name;

    if (nextStName != null && String(nextStName) !== "") {
      let nextNameZh = TextUtil.getCjkParts(nextStName);
      let nextNameEn = TextUtil.getNonCjkParts(nextStName);

      if (nextNameZh != null && String(nextNameZh) !== "") {
        state.routeInfo.nextSt.push(nextNameZh);
      }

      if (nextNameEn != null && String(nextNameEn) !== "") {
        state.routeInfo.nextSt.push(nextNameEn);
      }

      dataReady = true;
    }
  }

  if (dataReady) {
    state.routeInfo.lastNextIndex = nextIndex;

    state.routeInfo.noSignal =
      state.routeInfo.destination.length == 0 ||
      state.routeInfo.nextSt.length == 0;

    state.routeInfo.init = true;
  }
}

// function testStops(ctx, vehicle) {
//   let stops = vehicle.getStops();
//   let nextIndex = vehicle.getNextStopIndex(vehicle.getThisRouteStops());
  
//   ctx.setDebugInfo("NextIndex", nextIndex);
  
//   if (nextIndex >= 0 && nextIndex < stops.size()) {
//       let route = stops.get(nextIndex).route;
  
//       ctx.setDebugInfo("Next route name", route.name);
//       ctx.setDebugInfo("Next route color", route.color);
//   }
  
//   if (nextIndex + 1 >= 0 && nextIndex + 1 < stops.size()) {
//       let route = stops.get(nextIndex + 1).route;
  
//       ctx.setDebugInfo("Following route name", route.name);
//       ctx.setDebugInfo("Following route color", route.color);
//   }
//   let thisStops = vehicle.getThisRouteStops();
  
//   for (let i = 0; i < thisStops.size(); i++) {
//       let stop = thisStops.get(i);
  
//       ctx.setDebugInfo("ThisStop " + i + " name", stop.name);
//       ctx.setDebugInfo("ThisStop " + i + " route",
//           stop.route != null ? stop.route.name : "null");
//       ctx.setDebugInfo("ThisStop " + i + " color",
//           stop.route != null ? stop.route.color : "null");
//       ctx.setDebugInfo("ThisStop " + i + " switchover",
//         stop.isRouteSwitchoverStop);

//       let roundUp = stop.roundUpRoute;
      
//       ctx.setDebugInfo("Stop " + i + " roundUp name",
//           roundUp != null ? roundUp.name : "null");
      
//       ctx.setDebugInfo("Stop " + i + " roundUp route",
//           roundUp != null && roundUp.route != null
//               ? roundUp.route.name : "null");
      
//       ctx.setDebugInfo("Stop " + i + " roundUp color",
//           roundUp != null && roundUp.route != null
//               ? roundUp.route.color : "null");
//   }
// }

// 获取线路信息
function getRouteInfo(ctx, state, vehicle) {
    let stops = vehicle.getThisRouteStops();
    let nextIndex = vehicle.getNextStopIndex(stops);

    if (nextIndex < 0 || nextIndex >= stops.size()) {
        return;
    }

    let stop = stops.get(nextIndex);
    let route;

    if (stop.isRouteSwitchoverStop) {
        // 下一站是线路切换站，读取切换后的线路
        route = stop.roundUpRoute != null
            ? stop.roundUpRoute.route : null;
    } else {
        // 普通站点，读取当前线路
        route = stop.route;
    }

    // 获取到有效线路后才更新，避免意外清空原有信息
    if (route == null || route.name == null
        || String(route.name) === "") {
        return;
    }

    let routeNameZh = TextUtil.getCjkParts(route.name);
    let routeNameEn = TextUtil.getNonCjkParts(route.name);

    state.routeInfo.route.length = 0;

    if (routeNameZh != null && String(routeNameZh) !== "") {
        state.routeInfo.route.push(routeNameZh);
    }

    if (routeNameEn != null && String(routeNameEn) !== "") {
        state.routeInfo.route.push(routeNameEn);
    }

    state.routeInfo.routeColor = route.color;
}

//获取时间
function getTimeStr(state) {
  let currentMin = new Date().getMinutes();
  if (currentMin !== state.cachedTime.lastMinute) {
    state.cachedTime.lastMinute = currentMin;
    let now = new Date();
    let years = now.getFullYear();
    let months = ("0" + (now.getMonth() + 1)).slice(-2);
    let dates = ("0" + now.getDate()).slice(-2);
    let hours = ("0" + now.getHours()).slice(-2);
    let minutes = ("0" + now.getMinutes()).slice(-2);
    let days = [
      "星期日",
      "星期一",
      "星期二",
      "星期三",
      "星期四",
      "星期五",
      "星期六",
    ];
    state.cachedTime.dateString = `${years}-${months}-${dates}`;
    state.cachedTime.timeString = `${hours}:${minutes}`;
    state.cachedTime.tvTimeStr = `${state.cachedTime.dateString}  ${state.cachedTime.timeString}  ${days[now.getDay()]}`;
  }
}

// 获取运行状态，到站返回true，否则返回false
function getRunningStatus(ctx, state, vehicle) {
  let LEAVE_DISTANCE = 3;

  let headProgress = vehicle.getRailProgress(0);
  let stops = vehicle.getStops();
  let stopIndex = vehicle.getNextStopIndex(stops, 0);

  // 如果还没有缓存驶出位置，尝试识别当前站台
  if (state.stationExitDistance == null) {
    if (stopIndex >= stops.size()) return false;

    let stop = stops.get(stopIndex);
    let platform = stop.platform;

    if (platform == null) return false;

    let paths = vehicle.getPathData();
    let boundaries = [];

    for (let i = 0; i < paths.size(); i++) {
      let path = paths.get(i);

      if (platform.containsPos(path.getOrderedPosition1())) {
        boundaries.push(path.getStartDistance());
      }

      if (platform.containsPos(path.getOrderedPosition2())) {
        boundaries.push(path.getEndDistance());
      }
    }

    if (boundaries.length < 2) return false;

    boundaries.sort(function (a, b) {
      return a - b;
    });

    let platformStart = null;
    let platformEnd = null;

    for (let i = 0; i < paths.size(); i++) {
      let path = paths.get(i);

      let m1 = platform.containsPos(path.getOrderedPosition1());
      let m2 = platform.containsPos(path.getOrderedPosition2());

      if (m1 && m2) {
        let s = Math.min(path.getStartDistance(), path.getEndDistance());
        let e = Math.max(path.getStartDistance(), path.getEndDistance());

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

// 滚动文字
function marquee(state, g, Y, area, text, index) {
  let speed = 48;
  let textWidth = g.getFontMetrics().stringWidth(text);

  state.marqueeX[index] -= speed * Timing.delta();

  if (state.marqueeX[index] < -textWidth) {
    state.marqueeX[index] = area[2] + 10;
  }

  let oldClip = g.getClip();
  g.clipRect(area[0], area[1], area[2], area[3]);

  g.drawString(text, state.marqueeX[index], Y);

  g.setClip(oldClip);
}

// 文字对齐
function AlignText(g, text, x, y, wLimit, align, lineHeight) {
  let fm = g.getFontMetrics();
  let lines = [];

  if (lineHeight > 0 && wLimit > 0) {
    // 自动换行
    let words = text.match(/\S+|\s+/g) || [];
    let line = "";

    for (let i = 0; i < words.length; i++) {
      let word = words[i];

      // 处理空格
      if (/^\s+$/.test(word)) {
        if (line !== "" && fm.stringWidth(line + word) <= wLimit) {
          line += word;
        }
        continue;
      }

      // 当前单词可以放进本行
      if (fm.stringWidth(line + word) <= wLimit) {
        line += word;
        continue;
      }

      // 当前行已有内容，先结束当前行
      if (line !== "") {
        lines.push(line.trimEnd());
        line = "";
      }

      // 单词本身超过宽度限制时，逐字拆分
      while (fm.stringWidth(word) > wLimit) {
        let part = "";

        for (let j = 0; j < word.length; j++) {
          let test = part + word.charAt(j);

          if (fm.stringWidth(test) > wLimit && part !== "") {
            lines.push(part);
            part = word.charAt(j);
          } else {
            part = test;
          }
        }

        word = part;
      }

      line = word;
    }

    if (line !== "") lines.push(line.trimEnd());

  } else {
    // 不换行，保持原来的缩放逻辑
    lines.push(text);
  }

  let yStart = y;

  if (lineHeight > 0 && lines.length > 1) {
    yStart = y - (lines.length - 1) * lineHeight / 2;
  }

  // 绘制文本
  for (let i = 0; i < lines.length; i++) {
    let currentText = lines[i];
    let wNow = fm.stringWidth(currentText);
    let transform0 = null;
    let xNow = x;

    if (!(lineHeight > 0) && wLimit > 0 && wNow > wLimit) {
      transform0 = g.getTransform();
      let scale = wLimit / wNow;
      g.scale(scale, 1);
      xNow /= scale;
    }

    let wNew = g.getFontMetrics().stringWidth(currentText);
    let xNew = xNow;

    if (align === "center") xNew = xNow - wNew / 2;
    else if (align === "right") xNew = xNow - wNew;

    g.drawString(currentText, xNew, yStart + i * (lineHeight || 0));

    if (transform0 != null) g.setTransform(transform0);
  }
}


function buildFullbrightModel(textureId, renderType, onlySlot) {
  let builder = new RawMeshBuilder(4, renderType, textureId);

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

    let offsets = slot.offsets.length > 0 ? slot.offsets : [[0, 0, 0]];

    for (let p = 0; p < slot.pos.length; p++) {
      let quad = slot.pos[p];

      for (let o = 0; o < offsets.length; o++) {
        let off = offsets[o];

        // 顶点顺序：左上、左下、右下、右上
        let uv = [
          [u0, v0],
          [u0, v1],
          [u1, v1],
          [u1, v0],
        ];

        for (let i = 0; i < 4; i++) {
          let point = quad[i];

          builder
            .vertex(point[0] + off[0], point[1] + off[1], point[2] + off[2])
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
