const TVIMG = Resources.readBufferedImage(Resources.id("mtr:js/tv.png"));

function renderTV(ctx, state, vehicle) {
    let g2 = state.dh.graphicsFor("tv");

    let tvW = slotCfg.slots[1].texArea[2];
    let tvH = slotCfg.slots[1].texArea[3];

    let timeTextX = Math.round(tvW * 723 / 768);
    let timeTextY = Math.round(tvH * 36 / 448);
    let timeTextSize = Math.round(tvH * 23 / 448);

    g2.setColor(
    vehicle.getMtrVehicle().vehicleExtraData.getThisRouteId() !== 0
        ? new Color(vehicle.getMtrVehicle().vehicleExtraData.getThisRouteColor())
        : Color.decode("#e62e00"),
    );
    g2.fillRect(2, 2,  tvW - 4,  tvH - 4);

    g2.drawImage(TVIMG, 0, 0, tvW, tvH, null);

    g2.setColor(Color.WHITE);
    g2.setFont(SANS.deriveFont(0, timeTextSize));
    AlignText(g2, state.cachedTime.tvTimeStr, timeTextX, timeTextY, 0, "right");

    g2.setColor(Color.BLACK);
}