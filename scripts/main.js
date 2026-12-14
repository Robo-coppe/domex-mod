// Domex - animazione della Fornace Domex (solo cerchio centrale).
//
// Gli script girano PRIMA del parsing dei contenuti JSON, quindi il drawer
// custom viene agganciato al blocco a posteriori (eventi di caricamento).
// Il drawer si appoggia a quello JSON esistente (DrawMulti con i piccoli
// DrawPulseShape): prima lo esegue (base + anelli pulsanti), poi disegna
// sopra il gradiente pieno che oscilla chiaro -> scuro -> chiaro.
// Solo lato client: sul server il rendering non esiste e non serve.

// drawer JSON originali per blocco (fornace base e avanzata condividono
// questo drawer custom, ma ognuna deve disegnare il proprio sprite/pulsi)
let prevDrawers = {};

const fornaceDrawer = extend(DrawBlock, {
  draw(build) {
    // 1) drawer originale dal JSON: sprite base + anelli pulsanti piccoli
    const pd = prevDrawers[build.block.name];
    if (pd != null) {
      pd.draw(build);
    } else {
      Draw.rect(Core.atlas.find(build.block.name), build.x, build.y);
    }

    // 2) gradiente pieno sul piccolo cerchio centrale, solo se produce
    let warm = 0;
    try {
      const v = build.warmup();
      if (typeof v == "number" && isFinite(v)) warm = v;
    } catch (e) {
      warm = 0;
    }
    warm = Math.max(0, Math.min(1, warm));
    if (warm <= 0.01) return;

    // oscillazione chiaro -> scuro -> chiaro nel tempo
    const pulse = 0.5 + 0.5 * Math.sin(Time.time * 0.09);

    // solo il piccolo cerchio centrale (raggio ~2,6 unita' mondo)
    const baseR = 2.6;
    for (let i = 6; i >= 0; i--) {
      const f = i / 6; // 1 = bordo esterno, 0 = centro
      const r = baseR * (0.35 + 0.65 * f) * (0.92 + 0.16 * pulse);
      // gradiente: arancio scuro all'esterno -> giallo chiaro al centro,
      // con l'intera scala che si schiarisce/scurisce insieme alla pulsazione
      const lf = Math.min(1, f * 0.5 + pulse * 0.5);
      Draw.color(1.0, 0.58 + 0.36 * lf, 0.1 + 0.58 * lf, warm);
      Fill.circle(build.x, build.y, r);
    }
    Draw.color();
  }
});

function patchFornace() {
  const blocks = Vars.content.blocks();
  for (let i = 0; i < blocks.size; i++) {
    const b = blocks.get(i);
    if ((b.name == "domex-mod-fornace-domex" || b.name == "domex-mod-fornace-domex-avanzata") && b.drawer != fornaceDrawer) {
      prevDrawers[b.name] = b.drawer;
      b.drawer = fornaceDrawer;
    }
  }
}

Events.on(ClientLoadEvent, event => patchFornace());
Events.on(ContentInitEvent, event => patchFornace());
