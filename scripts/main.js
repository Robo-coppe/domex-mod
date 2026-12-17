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

// Reset pulito dei settori Domex caricati: rimuove eventuali gruppi spawn
// patologici rimasti in salvataggi di versioni precedenti (quantita'/tetto
// enormi, assenti nella generazione vanilla) e, per il settore di partenza
// non ancora catturato, azzera stato salvato e informazioni del settore
// cosi' alla prossima apertura rigenera da zero con il generatore vanilla.
Events.on(WorldLoadEvent, event => {
  try {
    const sector = Vars.state.rules.sector;
    if (sector == null || sector.planet == null || sector.planet.name != "domex-mod-domex-planet") return;

    const spawns = Vars.state.rules.spawns;
    if (spawns != null) {
      for (let i = spawns.size - 1; i >= 0; i--) {
        const g = spawns.get(i);
        if (g.unitAmount > 50 || g.max > 500) spawns.remove(i);
      }
    }

    if (sector.id == sector.planet.startSector && !sector.info.wasCaptured) {
      sector.save = null;
      sector.clearInfo();
    }

    // bonus risorse una-tantum per settore: 3000 silicio/grafite/metaglass
    // nel deposito del nucleo alla prima apertura del settore Domex
    try {
      const core = Vars.state.rules.defaultTeam.core();
      const key = "domex-grant-" + sector.planet.name + "-" + sector.id;
      if (core != null && !Core.settings.getBool(key, false)) {
        core.items.add(Items.silicon, 3000);
        core.items.add(Items.graphite, 3000);
        core.items.add(Items.metaglass, 3000);
        Core.settings.put(key, true);
      }
    } catch (e) {}
  } catch (e) {}
});

// Domex Planet: pianeta sulla griglia di Serpulo con generatore VANILLA
// invariato (spawn e ondate identici a Serpulo, nessun rimescolamento ne'
// raddoppio). Nessun preset (niente tutorial/missioni): si parte dal
// settore 170 generato facile e si scoprono gli altri giocando. Il
// pianeta JSON usa un generatore placeholder: qui viene sostituito con
// un nuovo SerpuloPlanetGenerator vanilla.
let domexPlanetPatched = false;

// (niente rimescolamento ne' raddoppio ondate: generazione vanilla pura)

// (ondate e spawn lasciati vanilla, senza modifiche)

function makeDomexGenerator() {
  // generatore vanilla puro: nessuna sottoclasse, nessuna modifica a
  // generazione, spawn o ondate (la progressione e' sbloccata impostando
  // bestCoreType in patchDomexPlanet, senza toccare il generatore)
  return new SerpuloPlanetGenerator();
}

function patchDomexPlanet() {
  if (domexPlanetPatched) return;
  let dp = null;
  const planets = Vars.content.planets();
  for (let i = 0; i < planets.size; i++) {
    if (planets.get(i).name == "domex-mod-domex-planet") { dp = planets.get(i); break; }
  }
  if (dp == null) return;
  domexPlanetPatched = true;

  const serp = Planets.serpulo;
  // il parser JSON aggiunge un settore vuoto in coda: rimuovilo
  try {
    while (dp.sectors.size > serp.sectors.size) dp.sectors.remove(dp.sectors.size - 1);
  } catch (e) {}

  dp.generator = makeDomexGenerator();
  dp.meshLoader = serp.meshLoader;
  dp.cloudMeshLoader = () => {
    try {
      const colA = Color.valueOf("a9713c"); colA.a = 0.75;
      const colB = Color.valueOf("d9914d"); colB.a = 0.75;
      return new MultiMesh([
        new HexSkyMesh(dp, 11, 0.15, 0.13, 5, colA, 2, 0.45, 0.9, 0.38),
        new HexSkyMesh(dp, 1, 0.6, 0.16, 5, colB, 2, 0.42, 1.0, 0.41)
      ]);
    } catch (e) {
      return serp.cloudMeshLoader.get();
    }
  };
  dp.ruleSetter = serp.ruleSetter;
  dp.sectorCaptureReplacements = serp.sectorCaptureReplacements;
  dp.landCloudColor = Color.valueOf("c98a4b");
  dp.landCloudColor.a = 0.55;

  // stessi settori con base nemica dei dati vanilla di Serpulo
  try {
    const data = serp.getData();
    if (data != null && data.attackSectors != null) {
      // attackSectors e' un int[] Java: length e indicizzazione diretta
      for (let i = 0; i < data.attackSectors.length; i++) {
        const id = data.attackSectors[i];
        if (id >= 0 && id < dp.sectors.size) dp.sectors.get(id).generateEnemyBase = true;
      }
    }
  } catch (e) {}

  // Unico preset: Ground Zero al suo settore vanilla di partenza (170),
  // come in Serpulo. Tutti gli altri settori sono generati vanilla e
  // scopribili giocando (nessun blocco da requisiti di missione).

  // Progressione: i settori catturati di Domex Planet sono lanciabili
  // verso i vicini senza requisito di taglia del nucleo (bestCoreType
  // grande), senza modificare generatore o albero tecnologico.
  try {
    for (let i = 0; i < dp.sectors.size; i++) {
      dp.sectors.get(i).info.bestCoreType = Blocks.coreNucleus;
    }
  } catch (e) {}

  // Senza un tech tree proprio, i contenuti vanilla non sono "mostrabili"
  // su questo pianeta (shownPlanets) e il menu costruzione risulta vuoto:
  // aggiungi Domex Planet a shownPlanets di ogni contenuto. Il tech tree
  // di Serpulo resta intatto.
  try {
    const lists = [];
    try { lists.push(Vars.content.blocks()); } catch (e) {}
    try { lists.push(Vars.content.items()); } catch (e) {}
    try { lists.push(Vars.content.units()); } catch (e) {}
    try { lists.push(Vars.content.liquids()); } catch (e) {}
    for (let li = 0; li < lists.length; li++) {
      const list = lists[li];
      for (let i = 0; i < list.size; i++) {
        try {
          const c = list.get(i);
          if (c.shownPlanets != null) c.shownPlanets.add(dp);
        } catch (e) {}
      }
    }
  } catch (e) {}

  try { dp.updateBaseCoverage(); } catch (e) {}

  // Nessun preset su Domex Planet (niente tutorial/missioni campagna):
  // il settore di partenza e' generato, senza base nemica e con minaccia
  // minima vanilla (0.3: sotto, Waves.generate produce gruppi patologici).
  try {
    const start = dp.sectors.get(dp.startSector);
    start.generateEnemyBase = false;
    start.threat = 0.3;
  } catch (e) {}
}

// Frantoio Domex: accetta rame OPPURE piombo (2 dell'uno o 2 dell'altro)
// come ingresso. Un consumatore personalizzato sostituisce il ConsumeItems
// classico (che richiederebbe entrambi): efficienza piena con almeno
// 2 rame o 2 piombo, consumo di una sola delle due risorse a ciclo.
let frantoioPatched = false;

function patchFrantoio() {
  if (frantoioPatched) return;
  let b = null;
  const blocks = Vars.content.blocks();
  for (let i = 0; i < blocks.size; i++) {
    if (blocks.get(i).name == "domex-mod-frantoio-domex") { b = blocks.get(i); break; }
  }
  if (b == null) return;
  frantoioPatched = true;

  try {
    const custom = extend(ConsumeItems, {
      apply(block) {
        try {
          block.hasItems = true;
          block.acceptsItems = true;
          block.itemFilter[Items.copper.id] = true;
          block.itemFilter[Items.lead.id] = true;
        } catch (e) {}
      },
      efficiency(build) {
        try {
          if (build.consumeTriggerValid()) return 1;
        } catch (e) {}
        try {
          return (build.items.has(Items.copper, 2) || build.items.has(Items.lead, 2)) ? 1 : 0;
        } catch (e) { return 0; }
      },
      trigger(build) {
        try {
          if (build.items.has(Items.copper, 2)) {
            build.items.remove(Items.copper, 2);
          } else if (build.items.has(Items.lead, 2)) {
            build.items.remove(Items.lead, 2);
          }
        } catch (e) {}
      },
      build(build, table) {
        try { this.super$build(build, table); } catch (e) {}
      }
    });

    // per la visualizzazione dei requisiti nel pannello del blocco
    try {
      custom.items = [new ItemStack(Items.copper, 2), new ItemStack(Items.lead, 2)];
    } catch (e) {}

    try { custom.apply(b); } catch (e) {}

    // consumers e' un array Java: sostituisci il ConsumeItems sul posto
    let replaced = false;
    for (let i = 0; i < b.consumers.length; i++) {
      if (b.consumers[i] instanceof ConsumeItems) {
        b.consumers[i] = custom;
        replaced = true;
        break;
      }
    }
    if (!replaced) {
      const kept = [];
      for (let i = 0; i < b.consumers.length; i++) kept.push(b.consumers[i]);
      kept.push(custom);
      b.consumers = kept;
    }

    // consumeBuilder (Seq) alimenta reinitializeConsumers(): sostituisci anche li'
    try {
      for (let i = b.consumeBuilder.size - 1; i >= 0; i--) {
        if (b.consumeBuilder.get(i) instanceof ConsumeItems) b.consumeBuilder.remove(i);
      }
      b.consumeBuilder.add(custom);
    } catch (e) {}

    // liste derivate (array Java): sostituisci il vecchio consumatore
    try {
      const derived = [b.nonOptionalConsumers, b.optionalConsumers, b.updateConsumers];
      for (let li = 0; li < derived.length; li++) {
        const list = derived[li];
        for (let i = 0; i < list.length; i++) {
          if (list[i] instanceof ConsumeItems) list[i] = custom;
        }
      }
    } catch (e) {}

    b.hasItems = true;
    b.acceptsItems = true;
  } catch (e) {}
}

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

Events.on(ClientLoadEvent, event => { patchFornace(); patchDomexPlanet(); patchFrantoio(); });
Events.on(ContentInitEvent, event => { patchFornace(); patchDomexPlanet(); patchFrantoio(); });
