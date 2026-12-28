const MARQUEE0 = "欢迎您乘坐昆明地铁!";
const MARQUEE1 = "欢迎您乘坐昆明地铁!,携手节能低碳、共建碧水蓝天、绿色交通、低碳出行。社会主义核心价值观：富强、民主、文明、和谐；自由、平等、公正、法治；爱国、敬业、诚信、友善。奋力实现中华民族伟大复兴的中国梦，深入学习贯彻党的二十大精神，奋力书写高质量发展的昆明答卷。";

function renderTV(ctx, state, vehicle) {
  let g2 = state.dh.graphicsFor("tv");

  let tvW = slotCfg.slots[1].texArea[2];
  let tvH = slotCfg.slots[1].texArea[3];

  let timeText = {
    X: Math.round(tvW * 723 / 768),
    Y: Math.round(tvH * 36 / 448),
    Size: Math.round(tvH * 22 / 448),
  };

  let pText = {
    X: Math.round(tvW * 113 / 960),
    zh: {
      Y: Math.round(tvH * 332 / 560),
      Size: Math.round(tvH * 28 / 560),
    },
    en: {
      Y: Math.round(tvH * 355 / 560),
      Size: Math.round(tvH * 13 / 560),
    },
    st: {
      zhS: Math.round(tvH * 32 / 560),
      enS: Math.round(tvH * 14/ 560),
      dest: {
        zhY: Math.round(tvH * 204 / 560),
        enY: Math.round(tvH * 250 / 560),
      },
      next: {
        zhY: Math.round(tvH * 410 / 560),
        enY: Math.round(tvH * 456 / 560),
      },
    },
  };

  g2.setColor(
    vehicle.getMtrVehicle().vehicleExtraData.getThisRouteId() !== 0
      ? new Color(vehicle.getMtrVehicle().vehicleExtraData.getThisRouteColor())
      : Color.decode("#e62e00"),
  );
  g2.fillRect(2, 2, tvW - 4, tvH - 4);
  g2.drawImage(LCDIMG, 0, 0, tvW, tvH, 4225, 2897, 5184, 3456, null);

  g2.setColor(Color.WHITE);
  g2.setFont(SANS.deriveFont(0, timeText.Size));
  AlignText(g2, state.cachedTime.tvTimeStr, timeText.X, timeText.Y, 0, "right");

  drawRouteIcon(g2, "1号线", 165, 16, Color.RED);

  g2.setFont(SANS.deriveFont(1, 16));
  marquee(state, g2, 521, [5, 497, 950, 558], MARQUEE0, 0);
  marquee(state, g2, 549, [5, 497, 950, 558], MARQUEE1, 1);

  g2.setColor(Color.decode("#1b1b1b"));
  g2.setFont(SANS.deriveFont(0, pText.zh.Size));
  AlignText(
    g2,
    state.wasArrived ? "当前站" : "下一站",
    pText.X,
    pText.zh.Y,
    0,
    "center"
  );
  g2.setFont(SANS.deriveFont(0, pText.en.Size));
  AlignText(
    g2,
    state.wasArrived ? "This station" : "Next station",
    pText.X,
    pText.en.Y,
    0,
    "center",
  );

  g2.setFont(SANS.deriveFont(0, pText.st.zhS));
  if (state.routeInfo.destination.length > 0 && state.routeInfo.nextSt.length > 0) {
    AlignText(
      g2,
      state.routeInfo.destination[0],
      pText.X,
      pText.st.dest.zhY,
      205,
      "center",
      pText.st.zhS + 3
    );
    AlignText(
      g2,
      state.routeInfo.nextSt[0],
      pText.X,
      pText.st.next.zhY,
      205,
      "center",
      pText.st.zhS + 3
    );
  }
  g2.setFont(SANS.deriveFont(0, pText.st.enS));
  if (state.routeInfo.destination.length > 1) {
    AlignText(
      g2,
      state.routeInfo.destination[1].toUpperCase(),
      pText.X,
      pText.st.dest.enY,
      205,
      "center",
      pText.st.enS + 1
    );
  }
  if (state.routeInfo.nextSt.length > 1) {
    AlignText(
      g2,
      state.routeInfo.nextSt[1].toUpperCase(),
      pText.X,
      pText.st.next.enY,
      205,
      "center",
      pText.st.enS + 1
    );
  }
}


function drawRouteIcon(g, lineName, x, y, color) {
    const height = 50;
    const padding = 6;
    const gap = 7;

    const oldFont = g.getFont();
    const oldColor = g.getColor();

    // 字体
    const bigFont = oldFont.deriveFont(1, 38.0);
    const smallFont = oldFont.deriveFont(1, 18.0);

    let isNumberLine = /^(\d+)号线$/.test(lineName);

    let number = "";
    let text1 = "";
    let text2 = "";

    if (isNumberLine) {
        // 数字线路，例如 1号线
        number = lineName.match(/^(\d+)号线$/)[1];
        text1 = "号线";
        text2 = "Line " + number;
    } else {
        // 其他格式：提取英文和中文
        let englishMatch = lineName.match(/[A-Za-z][A-Za-z0-9 .'-]*/);

        if (englishMatch) {
            text2 = englishMatch[0].trim();
            text1 = lineName.replace(englishMatch[0], "")
                .replace(/[()（）|/·_-]/g, " ")
                .trim();
        } else {
            text1 = lineName;
        }
    }

    let width;
    let fmBig = null;
    let fmSmall = null;

    g.setFont(smallFont);
    fmSmall = g.getFontMetrics();

    if (isNumberLine) {
        g.setFont(bigFont);
        fmBig = g.getFontMetrics();

        width = padding * 2 + fmBig.stringWidth(number)
            + gap + Math.max(
                fmSmall.stringWidth(text1),
                fmSmall.stringWidth(text2)
            );
    } else {
        width = padding * 2 + Math.max(
            fmSmall.stringWidth(text1),
            fmSmall.stringWidth(text2)
        );
    }

    // 绘制背景和边框
    g.setColor(color);
    g.fillRoundRect(x, y, width, height, 12, 12);

    g.setColor(Color.WHITE);
    g.drawRoundRect(x, y, width, height, 12, 12);

    let centerY = y + height / 2;

    if (isNumberLine) {
        // 左侧大数字
        g.setFont(bigFont);
        fmBig = g.getFontMetrics();

        let numberX = x + padding;
        let numberY = centerY
            + (fmBig.getAscent() - fmBig.getDescent()) / 2;

        g.drawString(number, numberX, numberY);

        // 右侧两行文字
        g.setFont(smallFont);
        fmSmall = g.getFontMetrics();

        let rightX = numberX + fmBig.stringWidth(number) + gap;
        let lineGap = 19;

        let baselineOffset =
            (fmSmall.getAscent() - fmSmall.getDescent()) / 2;

        g.drawString(
            text1,
            rightX,
            centerY - lineGap / 2 + baselineOffset
        );

        g.drawString(
            text2,
            rightX,
            centerY + lineGap / 2 + baselineOffset
        );

    } else {
        // 普通线路名称
        g.setFont(smallFont);
        fmSmall = g.getFontMetrics();

        let baselineOffset =
            (fmSmall.getAscent() - fmSmall.getDescent()) / 2;

        if (text2.length > 0 && text1.length > 0) {
            // 两行文字
            let lineGap = 19;

            g.drawString(
                text1,
                x + (width - fmSmall.stringWidth(text1)) / 2,
                centerY - lineGap / 2 + baselineOffset
            );

            g.drawString(
                text2,
                x + (width - fmSmall.stringWidth(text2)) / 2,
                centerY + lineGap / 2 + baselineOffset
            );

        } else {
            // 只有一行文字
            let text = text1 || text2;

            g.drawString(
                text,
                x + (width - fmSmall.stringWidth(text)) / 2,
                centerY + baselineOffset
            );
        }
    }

    // 恢复绘图状态
    g.setFont(oldFont);
    g.setColor(oldColor);

    return width;
}
