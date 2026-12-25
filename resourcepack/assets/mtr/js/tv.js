const TVIMG = Resources.readBufferedImage(Resources.id("mtr:js/tv.png"));

function renderTV(ctx, state, vehicle) {
  let g2 = state.dh.graphicsFor("tv");

  let tvW = slotCfg.slots[1].texArea[2];
  let tvH = slotCfg.slots[1].texArea[3];

  let timeText = {
    X: Math.round((tvW * 723) / 768),
    Y: Math.round((tvH * 36) / 448),
    Size: Math.round((tvH * 23) / 448),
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
    vehicle.getMtrVehicle().vehicleExtraData.getThisRouteId() !== 0
      ? new Color(vehicle.getMtrVehicle().vehicleExtraData.getThisRouteColor())
      : Color.decode("#e62e00"),
  );
  g2.fillRect(2, 2, tvW - 4, tvH - 4);

  g2.drawImage(TVIMG, 0, 0, tvW, tvH, null);

  g2.setColor(Color.WHITE);
  g2.setFont(SANS.deriveFont(0, timeText.Size));
  AlignText(g2, state.cachedTime.tvTimeStr, timeText.X, timeText.Y, 0, "right");

  g2.setColor(Color.decode("#1b1b1b"));
  g2.setFont(SANS.deriveFont(0, pText.zh.Size));
  AlignText(
    g2,
    getRunningStatus(ctx, state, vehicle) ? "当前站" : "下一站",
    pText.X,
    pText.zh.Y,
    0,
    "center"
  );
  g2.setFont(SANS.deriveFont(0, pText.en.Size));
  AlignText(
    g2,
    getRunningStatus(ctx, state, vehicle) ? "This station" : "Next station",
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
