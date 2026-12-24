const LCDIMG = Resources.readBufferedImage(Resources.id("mtr:texkmllcdst.png"));

function renderLCD(ctx, state, vehicle) {
  let g = state.dh.graphicsFor("lcd");

  g.drawImage(LCDIMG, 1784, 4, 1916, 58, 6009, 3941, 6140, 3994, null);

  g.setColor(Color.BLACK);
  g.setFont(SANS.deriveFont(0, 20));
  AlignText(g, state.cachedTime.dateString, 1855, 25, 0, "center");
  AlignText(g, state.cachedTime.timeString, 1855, 55, 0, "center");
}
