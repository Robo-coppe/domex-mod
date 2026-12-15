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

// Sirena rotante sull'angolo di uscita della Fabbrica Domex: 12 frame
// (corpo 12x12 con settori nero/giallo + 2 coni di luce gialla trasparenti
// triplicati in lunghezza, che si dissolvono verso l'esterno) disegnati in
// sequenza, ruotando insieme all'orientamento del blocco.
// Sprite: fabbrica-domex-beacon-N.png (frame 54x54, corpo centrale invariato).
// La UnitFactory disegna il proprio edificio senza passare per il drawer:
// la sirena viene quindi disegnata dopo il mondo (postDraw) su ogni fabbrica
// (terrestre e dei droni) e su ogni Ricostruttore Domex. E' accesa solo mentre il blocco produce
// (stessa condizione del vanilla: piano/payload + alimentata), altrimenti
// e' spenta e invisibile.
let beaconFrames = null;

function drawFabbricaBeacon() {
  if (beaconFrames == null) {
    beaconFrames = [];
    for (let i = 0; i < 12; i++) {
      beaconFrames.push(Core.atlas.find("domex-mod-fabbrica-domex-beacon-" + i));
    }
  }

  const reg = beaconFrames[Math.floor(Time.time / 4) % 12];
  if (reg == null) return;

  Groups.build.each(build => {
    const isFactory = build.block.name == "domex-mod-fabbrica-domex" || build.block.name == "domex-mod-fabbrica-aerea-domex";
    const isReconstructor = build.block.name.indexOf("domex-mod-ricostruttore-domex") == 0;
    if (!isFactory && !isReconstructor) return;
    // spenta (niente luce) se il blocco non e' in produzione
    try {
      let active = false;
      if (isFactory) {
        // fabbrica: piano selezionato + alimentata (condizione vanilla)
        active = build.currentPlan != -1 && build.efficiency > 0;
      } else {
        // ricostruttore: payload presente, alimentato e in lavorazione
        active = build.payload != null && build.efficiency > 0 && build.progress > 0;
        if (active) {
          try { active = build.hasUpgrade(build.payload.unit.type); } catch (e) {}
        }
      }
      if (!active) return;
    } catch (e) { return; }
    // angolo di uscita opposto: lato frontale, in basso a destra del fronte
    // (offset locale ruotato secondo l'orientamento del blocco)
    const beaconSize = 3.0; // corpo della sirena: 12 pixel di texture (32 px = 1 tile = 8 unita')
    const beaconDrawSize = 13.5; // frame intero 54 px, con i coni triplicati
    const half = build.block.size * 4;
    const off = half - beaconSize / 2 - 0.15;
    const lx = off, ly = -off;
    const a = build.rotdeg() * Math.PI / 180;
    const bx = build.x + lx * Math.cos(a) - ly * Math.sin(a);
    const by = build.y + lx * Math.sin(a) + ly * Math.cos(a);
    Draw.rect(reg, bx, by, beaconDrawSize, beaconDrawSize);
  });
}

Events.run(Trigger.postDraw, () => drawFabbricaBeacon());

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
