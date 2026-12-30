const MARQUEE0 = "欢迎您乘坐昆明地铁!";
const MARQUEE1 =
  "欢迎您乘坐昆明地铁!,携手节能低碳、共建碧水蓝天、绿色交通、低碳出行。社会主义核心价值观：富强、民主、文明、和谐；自由、平等、公正、法治；爱国、敬业、诚信、友善。奋力实现中华民族伟大复兴的中国梦，深入学习贯彻党的二十大精神，奋力书写高质量发展的昆明答卷。";

function renderTV(ctx, state, vehicle) {
  let g2 = state.dh.graphicsFor("tv");

  let tvW = slotCfg.slots[1].texArea[2];
  let tvH = slotCfg.slots[1].texArea[3];

  let timeText = {
    X: Math.round((tvW * 723) / 768),
    Y: Math.round((tvH * 36) / 448),
    Size: Math.round((tvH * 22) / 448),
  };

  let pText = {
    X: Math.round((tvW * 113) / 960),
    zh: {
      Y: Math.round((tvH * 332) / 560),
      Size: Math.round((tvH * 28) / 560),
    },
    en: {
      Y: Math.round((tvH * 355) / 560),
      Size: Math.round((tvH * 13) / 560),
    },
    st: {
      zhS: Math.round((tvH * 32) / 560),
      enS: Math.round((tvH * 14) / 560),
      dest: {
        zhY: Math.round((tvH * 204) / 560),
        enY: Math.round((tvH * 250) / 560),
      },
      next: {
        zhY: Math.round((tvH * 410) / 560),
        enY: Math.round((tvH * 456) / 560),
      },
    },
  };

  g2.setColor(
    state.routeInfo.routeColor !== 0
      ? new Color(state.routeInfo.routeColor)
      : Color.decode("#e62e00"),
  );
  g2.fillRect(2, 2, tvW - 4, tvH - 4);
  g2.drawImage(LCDIMG, 0, 0, tvW, tvH, 4224, 2896, 5184, 3456, null);

  g2.setColor(Color.WHITE);
  g2.setFont(NOTO.deriveFont(0, timeText.Size));
  AlignText(g2, state.cachedTime.tvTimeStr, timeText.X, timeText.Y, 0, "right");

  if (state.routeInfo.route.length > 0) {
    drawRouteIcon(g2, state.routeInfo.route, 172, 15);
  }
  // drawRouteIcon(g2, state.routeInfo.destination, 172, 15)

  g2.setFont(NOTO.deriveFont(1, 16));
  marquee(state, g2, 521, [5, 497, 950, 558], MARQUEE0, 0);
  marquee(state, g2, 549, [5, 497, 950, 558], MARQUEE1, 1);

  if (state.routeInfo.noSignal) {
    g2.drawImage(LCDIMG, 2, 66, 958, 497, 5184, 2962, 6140, 3393, null)
  } else {
    g2.setColor(Color.decode("#1b1b1b"));
    g2.setFont(NOTO.deriveFont(0, pText.zh.Size));
    // prettier-ignore
    AlignText(
      g2,
      state.wasArrived ? "当前站" : "下一站",
      pText.X, pText.zh.Y, 0, "center",
    );
    g2.setFont(NOTO.deriveFont(0, pText.en.Size));
    // prettier-ignore
    AlignText(
      g2,
      state.wasArrived ? "This station" : "Next station",
      pText.X, pText.en.Y, 0, "center",
    );
  
    g2.setFont(NOTO.deriveFont(0, pText.st.zhS));
    // prettier-ignore
    if (state.routeInfo.destination.length > 0) {
      AlignText(
        g2, state.routeInfo.destination[0],
        pText.X, pText.st.dest.zhY, 205, "center", pText.st.zhS + 3
      );
    }
    if (state.routeInfo.nextSt.length > 0) {
    // prettier-ignore
      AlignText(
        g2, state.routeInfo.nextSt[0],
        pText.X, pText.st.next.zhY, 205, "center", pText.st.zhS + 3
      );
    }
    g2.setFont(NOTO.deriveFont(0, pText.st.enS));
    // prettier-ignore
    if (state.routeInfo.destination.length > 1) {
      AlignText(
        g2, state.routeInfo.destination[1].toUpperCase(),
        pText.X, pText.st.dest.enY, 205, "center", pText.st.enS + 1
      );
    }
    // prettier-ignore
    if (state.routeInfo.nextSt.length > 1) {
      AlignText(
        g2, state.routeInfo.nextSt[1].toUpperCase(), 
        pText.X, pText.st.next.enY, 205, "center", pText.st.enS + 1
      );
    }
  }
}

function drawRouteIcon(g, lineName, x, y) {
    const height = 35;
    const padding = 0;
    const gap = 5;

    const numberSize = 40;
    const chineseSize = 18;
    const englishSize = 13;

    const numberFont = ARIALBD.deriveFont(1, numberSize);
    const chineseFont = NOTO.deriveFont(1, chineseSize);
    const englishFont = ARIALBD.deriveFont(1, englishSize);

    // 保存绘图状态
    const oldFont = g.getFont();
    const oldColor = g.getColor();

    // 转换为原生 JS 字符串
    lineName = lineName.map(s => String(s).trim()).filter(s => s.length > 0);

    // 测量文字宽度
    function measure(text, font) {
        g.setFont(font);
        return g.getFontMetrics().stringWidth(text);
    }

    // 绘制文字，水平居中于指定区域
    function drawCentered(text, font, areaX, areaWidth, baseline) {
        if (!text) return;
    
        let bounds = getVisualBounds(text, font);
    
        let centerX = areaX + areaWidth / 2;
    
        let drawX = centerX
            - bounds.getX()
            - bounds.getWidth() / 2;
    
        g.setFont(font);
        g.drawString(text, drawX, baseline);
    }

    // 获取字体垂直尺寸
    function getMetrics(font) {
        g.setFont(font);
        let fm = g.getFontMetrics();

        return {
            ascent: fm.getAscent(),
            descent: fm.getDescent()
        };
    }

    function getVisualBounds(text, font) {
        let gv = font.createGlyphVector(
            g.getFontRenderContext(),
            text
        );
    
        return gv.getVisualBounds();
    }

    function drawVisualCentered(text, font, bounds, centerX, baseline) {
        g.setFont(font);
    
        let drawX = centerX
            - bounds.getX()
            - bounds.getWidth() / 2;
    
        g.drawString(text, drawX, baseline);
    }
    
    // 判断数字线路
    let number = "";
    let isNumberLine = false;
    
    let numberMatch = null;
    
    for (let i = 0; i < lineName.length; i++) {
        let match = lineName[i].match(/^(\d+)\s*号线$/);
    
        if (match) {
            numberMatch = match;
            break;
        }
    }
    
    // 必须同时存在数字线路名称和英文名称
    let english = lineName.find(s => /[a-zA-Z]/.test(s));
    
    if (numberMatch && english) {
        number = numberMatch[1];
        isNumberLine = true;
    }

    let text1 = "";
    let text2 = "";

    if (isNumberLine) {
        text1 = "号线";

        // 查找英文线路名称
        let english = lineName.find(s => /[a-zA-Z]/.test(s));

        if (english) {
            text2 = String(english).replace(
                /\bLine\s+(\d+)/i,
                "Line$1"
            );
        }
    } else {
        // 普通线路：识别中文和英文
        let chineseIndex = lineName.findIndex(
            s => /[\u4e00-\u9fff]/.test(s)
        );
    
        let englishIndex = lineName.findIndex(
            (s, i) => /[a-zA-Z]/.test(s)
                && i !== chineseIndex
        );
    
        if (chineseIndex !== -1 && englishIndex !== -1) {
            text1 = lineName[chineseIndex];
            text2 = lineName[englishIndex];
        } else {
            // 没有两个独立的名称时，只显示一行
            text1 = lineName[0];
        }
    }

    // 确定字体
    function getFont(text) {
        return /[\u4e00-\u9fff]/.test(text)
            ? chineseFont
            : englishFont;
    }

    let numberWidth = 0;
    let textWidth = 0;
    
    if (isNumberLine) {
        numberWidth = measure(number, numberFont);
        textWidth = Math.max(
            measure(text1, getFont(text1)),
            text2 ? measure(text2, getFont(text2)) : 0
        );
        width = padding * 2 + numberWidth + gap + textWidth;
        numberMetrics = getMetrics(numberFont);
    } else {
        let w1 = measure(text1, getFont(text1));
        let w2 = text2 ? measure(text2, getFont(text2)) : 0;

        width = padding * 2 + Math.max(w1, w2);
    }

  width = Math.ceil(width);
  
    // 绘制数字线路
    if (isNumberLine) {
        let rightX = x + padding + numberWidth + gap;
    
        let numberBaseline;
    
        if (text2) {
            let font1 = getFont(text1);
            let font2 = getFont(text2);
        
            let m1 = getMetrics(font1);
            let m2 = getMetrics(font2);

            let lineTighten = 4;
        
            let totalHeight = m1.ascent + m1.descent
                + m2.ascent + m2.descent - lineTighten;
        
            let top = y + (height - totalHeight) / 2;
        
            let baseline1 = top + m1.ascent;
        
            let baseline2 = top
                + m1.ascent + m1.descent
                - lineTighten
                + m2.ascent;
        
            // 右边两行文字水平居中
            let b1 = getVisualBounds(text1, font1);
            let b2 = getVisualBounds(text2, font2);
            
            let centerX = rightX + Math.max(
                b1.getWidth(),
                b2.getWidth()
            ) / 2;
            
            drawVisualCentered(text1, font1, b1, centerX, baseline1);
            drawVisualCentered(text2, font2, b2, centerX, baseline2);
            
            // 不再重复计算 text2 的边界
            let numberBounds = getVisualBounds(number, numberFont);
            
            numberBaseline = baseline2
                + b2.getMaxY()
                - numberBounds.getMaxY();
        
        } else {
            let m = getMetrics(getFont(text1));
        
            let baseline = y + (
                height - m.ascent - m.descent
            ) / 2 + m.ascent;
        
            numberBaseline = y + (
                height - numberMetrics.ascent - numberMetrics.descent
            ) / 2 + numberMetrics.ascent;
        
            drawCentered(
                text1,
                getFont(text1),
                rightX,
                width - padding - (rightX - x),
                baseline
            );
        }
    
        // 最后绘制左侧数字，确保使用正确的基线
        g.setFont(numberFont);
        g.drawString(
            number,
            x + padding,
            numberBaseline
        );
    
    } else {
        // 普通线路名称
        if (text2) {
            let m1 = getMetrics(getFont(text1));
            let m2 = getMetrics(getFont(text2));

            let totalHeight = m1.ascent + m1.descent
                + m2.ascent + m2.descent;

            // 两行整体垂直居中
            let top = y + (height - totalHeight) / 2;

            let baseline1 = top + m1.ascent;
            let baseline2 = top + m1.ascent + m1.descent
                + m2.ascent;

            drawCentered(
                text1,
                getFont(text1),
                x + padding,
                width - padding * 2,
                baseline1
            );

            drawCentered(
                text2,
                getFont(text2),
                x + padding,
                width - padding * 2,
                baseline2
            );

        } else {
            // 单行垂直、水平居中
            let font = getFont(text1);
            let m = getMetrics(font);

            let baseline = y + (
                height - m.ascent - m.descent
            ) / 2 + m.ascent;

            drawCentered(
                text1,
                font,
                x,
                width,
                baseline
            );
        }
    }

    // 恢复绘图状态
  g.setFont(oldFont);
  g.setColor(oldColor);

  width += 2;
  g.drawImage(LCDIMG, x - 8, y - 2, x - 1, y + 40, 5184, 3414, 5191, 3456, null)
  g.drawImage(LCDIMG, x - 1, y - 2, x - 1 + width, y + 40, 5191, 3414, 5194, 3456, null)
  g.drawImage(LCDIMG, x - 1  + width, y - 2, x + 6 + width, y + 40, 5194, 3414, 5201, 3456, null)
}
