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

// GenericCrafterBuild ha sia il campo "warmup" sia il metodo warmup():
// in Rhino la proprieta' risolve al CAMPO (numero), quindi chiamarla
// come funzione lancia TypeError. Leggi il campo, con fallback al metodo.
function buildWarmup(build) {
  try {
    return (typeof build.warmup == "number") ? build.warmup : build.warmup();
  } catch (e) { return 0; }
}

// Registra un errore una sola volta per etichetta (i catch vuoti nascondevano
// i problemi: cosi' restano nel log senza intasarlo ad ogni frame).
const erroriGia = {};
function logErr(tag, e) {
  if (erroriGia[tag]) return;
  erroriGia[tag] = true;
  try { Log.err("[domex-mod] " + tag + ": " + e); } catch (x) {}
}

// Edificio nemico piu' vicino entro "range" (esclusi i derelict) tramite
// l'indice spaziale del gioco: molto piu' leggero della scansione tile per tile.
// Ripiego sulla scansione se l'indice non e' disponibile.
function nearestEnemyBuilding(unit, range) {
  try {
    const b = Vars.indexer.findEnemyTile(unit.team, unit.x, unit.y, range, bb => bb.team != Team.derelict);
    return b;
  } catch (e) { logErr("indexer.findEnemyTile", e); }
  let best = null, bestD2 = range * range;
  const bx0 = Math.floor((unit.x - range) / 8), bx1 = Math.floor((unit.x + range) / 8);
  const by0 = Math.floor((unit.y - range) / 8), by1 = Math.floor((unit.y + range) / 8);
  for (let bx = bx0; bx <= bx1; bx++) {
    for (let by = by0; by <= by1; by++) {
      let tile = Vars.world.tile(bx, by);
      if (tile != null && tile.build != null && tile.build.team != unit.team && tile.build.team != Team.derelict) {
        let dx = tile.build.x - unit.x, dy = tile.build.y - unit.y, d2 = dx * dx + dy * dy;
        if (d2 < bestD2) { bestD2 = d2; best = tile.build; }
      }
    }
  }
  return best;
}

// ATTENZIONE: nei cicli usare sempre let, mai const: in Rhino, nelle funzioni
// senza closure, una const dentro un ciclo resta ferma al primo valore.
const fornaceDrawer = extend(DrawBlock, {
  // anteprima di posizionamento: quella del drawer originale
  drawPlan(block, plan, list) {
    const pd = prevDrawers[block.name];
    if (pd != null) pd.drawPlan(block, plan, list);
  },
  load(block) {
    const pd = prevDrawers[block.name];
    if (pd != null) pd.load(block);
  },
  // icona del blocco (menu, costruzione in corso): senza questo metodo il
  // DrawBlock base restituisce un array vuoto e durante la costruzione il
  // gioco disegna il segnaposto "oh no" al posto dello sprite
  icons(block) {
    const pd = prevDrawers[block.name];
    if (pd != null) return pd.icons(block);
    return this.super$icons(block);
  },
  draw(build) {
    // 1) drawer originale dal JSON: sprite base + anelli pulsanti piccoli
    const pd = prevDrawers[build.block.name];
    if (pd != null) {
      pd.draw(build);
    } else {
      Draw.rect(Core.atlas.find(build.block.name), build.x, build.y);
    }

    // 2) gradiente pieno sul piccolo cerchio centrale, solo se produce
    let warm = buildWarmup(build);
    warm = Math.max(0, Math.min(1, warm));
    if (warm <= 0.01) return;

    // oscillazione chiaro -> scuro -> chiaro nel tempo
    const pulse = 0.5 + 0.5 * Math.sin(Time.time * 0.09);

    // solo il piccolo cerchio centrale (raggio ~2,6 unita' mondo)
    const baseR = 2.6;
    try { for (let i = 6; i >= 0; i--) {
      let f = i / 6; // 1 = bordo esterno, 0 = centro
      let r = baseR * (0.35 + 0.65 * f) * (0.92 + 0.16 * pulse);
      // gradiente: arancio scuro all'esterno -> giallo chiaro al centro,
      // con l'intera scala che si schiarisce/scurisce insieme alla pulsazione
      let lf = Math.min(1, f * 0.5 + pulse * 0.5);
      Draw.color(1.0, 0.58 + 0.36 * lf, 0.1 + 0.58 * lf, warm);
      Fill.circle(build.x, build.y, r);
    } } catch (e) {}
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
const beaconKind = {}; // id blocco -> 0 nessuno, 1 fabbrica, 2 ricostruttore, 3 avanzato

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
    // tipo di blocco calcolato una sola volta per blocco (cache per id): il
    // confronto di nomi ad ogni frame su ogni edificio era il costo maggiore
    let kind = beaconKind[build.block.id];
    if (kind === undefined) {
      const nm = String(build.block.name);
      kind = 0;
      if (nm == "domex-mod-fabbrica-domex" || nm == "domex-mod-fabbrica-aerea-domex" || nm == "domex-mod-fabbrica-navale-domex") kind = 1;
      else if (nm.indexOf("domex-mod-ricostruttore-domex") == 0) kind = 2;
      // ogni blocco Domex avanzato (nome "...-domex-avanzato/a"), anche futuro; mai le torrette
      else if (nm.indexOf("domex-mod-") == 0 && nm.indexOf("-domex-avanzat") > 0 && String(build.block.category) != "turret") kind = 3;
      beaconKind[build.block.id] = kind;
    }
    if (kind == 0) return;
    const isFactory = kind == 1, isReconstructor = kind == 2, isAdvanced = kind == 3;
    // spenta (niente luce) se il blocco non e' in produzione
    try {
      let active = false;
      if (isFactory) {
        // fabbrica: piano selezionato + alimentata (condizione vanilla)
        active = build.currentPlan != -1 && build.efficiency > 0;
      } else if (isAdvanced) {
        // blocchi avanzati: in produzione (warmup > 0, come la pulsazione centrale)
        active = buildWarmup(build) > 0.01;
      } else {
        // ricostruttore: payload presente, alimentato e in lavorazione
        active = build.payload != null && build.efficiency > 0 && build.progress > 0;
        if (active) {
          try { active = build.hasUpgrade(build.payload.unit.type); } catch (e) {}
        }
      }
      if (!active) return;
    } catch (e) { logErr("sirena", e); return; }
    const beaconSize = 3.0; // corpo della sirena: 12 pixel di texture (32 px = 1 tile = 8 unita')
    const beaconDrawSize = 13.5; // frame intero 54 px, con i coni triplicati
    const half = build.block.size * 4;
    const off = half - beaconSize / 2 - 0.15;
    let bx, by;
    if (isAdvanced) {
      // angolo fisso in basso a sinistra (mai sotto il flag di stato, che
      // sta sempre in alto a destra a prescindere dalla rotazione)
      bx = build.x - off;
      by = build.y - off;
    } else {
      // angolo di uscita opposto: lato frontale, in basso a destra del fronte
      // (offset locale ruotato secondo l'orientamento del blocco)
      const lx = off, ly = -off;
      const a = build.rotdeg() * Math.PI / 180;
      bx = build.x + lx * Math.cos(a) - ly * Math.sin(a);
      by = build.y + lx * Math.sin(a) + ly * Math.cos(a);
    }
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

    // ombra vanilla della Sfera definitivamente spenta: loadIcon() la
    // ripristina a fullIcon durante l'avvio, quindi va svuotata a ogni
    // caricamento settore (dopo il load completo dei contenuti)
    try {
      const allUnits = Vars.content.units();
      for (let i = 0; i < allUnits.size; i++) {
        if (SFERA_TIERS[allUnits.get(i).name] != null) {
          allUnits.get(i).shadowRegion = sferaNoShadowRegion();
        }
      }
    } catch (e) {}

    const spawns = Vars.state.rules.spawns;
    if (spawns != null) {
      for (let i = spawns.size - 1; i >= 0; i--) {
        let g = spawns.get(i);
        if (g.unitAmount > 50 || g.max > 500) spawns.remove(i);
      }
    }

    if (sector.id == sector.planet.startSector && !sector.info.wasCaptured) {
      sector.save = null;
      sector.clearInfo();
    }

    // Ondate da sopravvivere per catturare il settore: 1,7 volte il valore
    // vanilla (10 + 5 * max(minaccia*10, 1): 30 a minaccia 0,4 -> 51), cioe'
    // il 15% in meno del doppio usato fino alla v1.55.0. Idempotente: cambia
    // solo il valore vanilla o il vecchio doppio (partite gia' iniziate). Settori con
    // base nemica (winWave <= 0) invariati. clearInfo() sopra azzera
    // info.winWave, quindi lo si riscrive per entrambi.
    try {
      const base = 10 + 5 * Math.max(Math.floor(sector.threat * 10 + 1e-4), 1);
      const cur = Vars.state.rules.winWave;
      const ondate = Math.round(base * 17 / 10);
      if (cur > 0 && (cur == base || cur == base * 2)) {
        Vars.state.rules.winWave = ondate;
        sector.info.winWave = ondate;
      } else if (cur == ondate) {
        sector.info.winWave = cur;
      }
    } catch (e) {}

    // Dotazione iniziale SOLO per l'avvio del settore di partenza (startSector del
    // Domex Planet), finche' non e' catturato: rame, piombo, silicio, grafite
    // e metaglass portati a 1000. Nessun flag nei settings: il settore di
    // partenza e' rigenerato da zero a ogni apertura, quindi la dotazione
    // riguarda solo l'avvio del settore 0 e non si riattiva negli altri settori
    // ne' dopo un azzeramento delle impostazioni di gioco.
    if (sector.id == sector.planet.startSector && !sector.info.wasCaptured) {
      try {
        const core = Vars.state.rules.defaultTeam.core();
        if (core != null) {
          const dotazione = [Items.copper, Items.lead, Items.silicon, Items.graphite, Items.metaglass];
          for (let i = 0; i < dotazione.length; i++) {
            const item = dotazione[i];
            const mancante = 1000 - core.items.get(item);
            if (mancante > 0) core.items.add(item, mancante);
          }
        }
      } catch (e) {}
    }
  } catch (e) {}
});

// Domex Planet: pianeta sulla griglia di Serpulo con generatore VANILLA
// invariato (spawn e ondate identici a Serpulo, nessun rimescolamento ne'
// raddoppio). Nessun preset (niente tutorial/missioni): si parte dal
// settore 0 generato facile e si scoprono gli altri giocando. Il
// pianeta JSON usa un generatore placeholder: qui viene sostituito con
// un nuovo SerpuloPlanetGenerator vanilla.
let domexPlanetPatched = false;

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
  // stesso albero tecnologico di Serpulo: cosi' la ricerca (es. Caveau Domex)
  // conta anche le risorse stoccate nei settori catturati di Domex Planet
  dp.techTree = serp.techTree;
  dp.sectorCaptureReplacements = serp.sectorCaptureReplacements;
  dp.landCloudColor = Color.valueOf("c98a4b");
  dp.landCloudColor.a = 0.55;

  // stessi settori con base nemica dei dati vanilla di Serpulo
  try {
    const data = serp.getData();
    if (data != null && data.attackSectors != null) {
      // attackSectors e' un int[] Java: length e indicizzazione diretta
      for (let i = 0; i < data.attackSectors.length; i++) {
        let id = data.attackSectors[i];
        if (id >= 0 && id < dp.sectors.size) dp.sectors.get(id).generateEnemyBase = true;
      }
    }
  } catch (e) {}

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
      let list = lists[li];
      for (let i = 0; i < list.size; i++) {
        try {
          let c = list.get(i);
          // solo se l'insieme non e' vuoto: vuoto = visibile su tutti i pianeti
          // (sorgenti/vuoti sandbox, ecc.); aggiungere Domex Planet a un insieme
          // vuoto li limiterebbe a quel solo pianeta, nascondendoli altrove
          if (c.shownPlanets != null && c.shownPlanets.size > 0) c.shownPlanets.add(dp);
        } catch (e) {}
      }
    }
  } catch (e) {}

  try { dp.updateBaseCoverage(); } catch (e) {}

  // Nessun preset su Domex Planet (niente tutorial/missioni campagna):
  // il settore di partenza e' generato, senza base nemica e con minaccia
  // media (0.4; sotto 0.3 Waves.generate produce gruppi patologici).
  try {
    const start = dp.sectors.get(dp.startSector);
    start.generateEnemyBase = false;
    start.threat = 0.4;
  } catch (e) {}

  // Difficolta' crescente intorno alla partenza: i settori entro 3 salti dal
  // settore di partenza hanno minaccia in fascia 0.4-0.5 / 0.5-0.6 / 0.6-0.7
  // (portata dentro la fascia, in alto o in basso) e quelli a 1 salto non
  // hanno base nemica. Oltre: vanilla.
  try {
    const caps = [0.5, 0.6, 0.7];
    const seen = {};
    seen[dp.startSector] = 0;
    let ring = [dp.sectors.get(dp.startSector)];
    for (let hop = 0; hop < caps.length; hop++) {
      let next = [];
      for (let ri = 0; ri < ring.length; ri++) {
        let near = ring[ri].near();
        for (let ni = 0; ni < near.size; ni++) {
          let s = near.get(ni);
          if (seen[s.id] !== undefined) continue;
          seen[s.id] = hop + 1;
          next.push(s);
          if (hop == 0) s.generateEnemyBase = false;
          if (s.threat > caps[hop]) s.threat = caps[hop];
          else if (s.threat < caps[hop] - 0.1) s.threat = caps[hop] - 0.1;
        }
      }
      ring = next;
    }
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
        let list = derived[li];
        for (let i = 0; i < list.length; i++) {
          if (list[i] instanceof ConsumeItems) list[i] = custom;
        }
      }
    } catch (e) {}

    b.hasItems = true;
    b.acceptsItems = true;
  } catch (e) {}
}

// Sfera Domex: abilita' rotolamento + esplosione al contatto.
// - rotolamento: accumula l'angolo per-unita' (mappa per unit.id) in proporzione alla
//   velocita' in avanti (distanza percorsa / raggio) e ridisegna lo
//   sprite ruotato di conseguenza, sopra il disegno vanilla;
// - esplosione: al contatto con un'unita' nemica o un edificio nemico
//   infligge danno ad area e si autodistrugge (niente esplosione se
//   viene abbattuta a distanza: e' un'unita' sacrificabile).
// True se il giocatore sta comandando direttamente l'unita' (ordine di
// movimento/attacco in coda o possesso diretto): in quel caso le IA
// personalizzate (attrazione sfere / fuga minatori) non interferiscono.
// Regione vuota (0x0) per spegnere l'ombra vanilla della Sfera.
// ATTENZIONE: Core.atlas.find() di un nome inesistente NON restituisce
// una regione vuota ma la regione "error" dell'atlante, che drawShadow()
// disegnava tinta di scuro: era quella la sagoma ottagonale sotto la sfera.
// Una regione di dimensione 0 viene invece disegnata come quad nullo.
let sferaEmptyRegion = null;
function sferaNoShadowRegion() {
  if (sferaEmptyRegion == null) {
    sferaEmptyRegion = new TextureRegion(Core.atlas.find("whiteui"));
    sferaEmptyRegion.width = 0;
    sferaEmptyRegion.height = 0;
  }
  return sferaEmptyRegion;
}

function hasManualOrder(unit) {
  try {
    if (unit.isPlayer()) return true;
    const c = unit.controller();
    if (c == null || c.getClass().getSimpleName() != "CommandAI") return false;
    // anche l'appartenenza a un gruppo di comando (modalita' strategia/RTS)
    // e' un ordine del giocatore: i seguaci non hanno targetPos propri ma
    // seguono la formazione dal leader, e l'attrazione non deve interferire
    if (c.group != null) return true;
    if (c.targetPos != null || c.targetBuild != null || c.attackTarget != null) return true;
    if (c.commandQueue != null && c.commandQueue.size > 0) return true;
    return false;
  } catch (e) { return false; }
}

let sferaPatched = false;

// Linea Sfere Domex T1-T5: stessa grafica (foglio di rotolamento unico),
// scalata in dimensione (2..6 blocchi di diametro disegnato) e tinta piu'
// scura per tier; esplosione (danno/raggio) e raggio di attrazione per tier.
const SFERA_BASE = "domex-mod-sfera-domex";
// hitbox = questa frazione del diametro disegnato (draw), per ogni tier:
// le sfere si fermano appena prima di toccarsi. Cambiando draw la hitbox segue.
const SFERA_HITBOX = 0.94;
const SFERA_TIERS = {
  "domex-mod-sfera-domex":    { tier: 1, draw: 16, dmg: 450,   radius: 70,  aggro: 260, tint: 1.00 },
  "domex-mod-sfera-domex-t2": { tier: 2, draw: 24, dmg: 1000,  radius: 95,  aggro: 290, tint: 0.93 },
  "domex-mod-sfera-domex-t3": { tier: 3, draw: 32, dmg: 2200,  radius: 125, aggro: 320, tint: 0.86 },
  "domex-mod-sfera-domex-t4": { tier: 4, draw: 40, dmg: 4800,  radius: 160, aggro: 350, tint: 0.79 },
  "domex-mod-sfera-domex-t5": { tier: 5, draw: 48, dmg: 10000, radius: 200, aggro: 380, tint: 0.72 }
};
function sferaParams(type) {
  return SFERA_TIERS[type.name] || SFERA_TIERS[SFERA_BASE];
}

function patchSfera() {
  if (sferaPatched) return;
  const sfere = [];
  const units = Vars.content.units();
  for (let i = 0; i < units.size; i++) {
    if (SFERA_TIERS[units.get(i).name] != null) sfere.push(units.get(i));
  }
  if (sfere.length == 0) return;

  // hitbox calcolata dal diametro disegnato (i valori nei file .hjson sono solo
  // un ripiego): applicata prima che nascano le unita', che la copiano dal tipo
  for (let si = 0; si < sfere.length; si++) {
    try { sfere[si].hitSize = sferaParams(sfere[si]).draw * SFERA_HITBOX; } catch (e) {}
  }

  // niente ombra vanilla (anello ottagonale attorno alla sfera): resta
  // solo l'ombra portata personalizzata disegnata dall'abilita'.
  // Da rieseguire a ogni evento: loadIcon() (tra ContentInit e ClientLoad)
  // ripristina shadowRegion all'icona piena, quindi va svuotata di nuovo
  // all'evento successivo (ClientLoad, quando l'atlante e' pronto).
  for (let si = 0; si < sfere.length; si++) { try { sfere[si].shadowRegion = sferaNoShadowRegion(); } catch (e) {} }

  if (sferaPatched) return;
  sferaPatched = true;

  let rollFrames = null;
  let castShadowReg = null;
  let groundShadowReg = null;
  let shadowDisabled = false;
  // stato per-unita' (NOTA: this.data delle abilita' clonate via JS e'
  // condiviso tra le istanze tramite il delegate scriptable, quindi
  // l'angolo va tenuto in una mappa chiave unit.id)
  const spinByUnit = {};
  const sphereTargetByUnit = {};

  try {
    const ability = extend(Ability, {
      update(unit) {
        try {
          if (unit == null) return;
          if (unit.dead) { delete spinByUnit[unit.id]; return; }
          const speed = Math.sqrt(unit.vel.x * unit.vel.x + unit.vel.y * unit.vel.y);
          const radius = Math.max(1, unit.type.hitSize / 2);
          // zona morta: da ferma la sfera non accumula rotazione (niente sfarfallio tra frame)
          if (speed > 0.12) {
            let cur = spinByUnit[unit.id] || 0;
            cur += (speed * Time.delta) / radius;
            cur %= Math.PI * 2;
            if (cur < 0) cur += Math.PI * 2;
            spinByUnit[unit.id] = cur;
          }

          let boom = false;
          const cr = unit.type.hitSize / 2 + 6;
          try {
            Units.nearbyEnemies(unit.team, unit.x, unit.y, cr, e => {
              if (e.team != unit.team && !e.dead) boom = true;
            });
          } catch (e) {}
          if (!boom) {
            const x0 = Math.floor((unit.x - cr) / 8), x1 = Math.floor((unit.x + cr) / 8);
            const y0 = Math.floor((unit.y - cr) / 8), y1 = Math.floor((unit.y + cr) / 8);
            for (let tx = x0; tx <= x1 && !boom; tx++) {
              for (let ty = y0; ty <= y1 && !boom; ty++) {
                let tile = Vars.world.tile(tx, ty);
                if (tile != null && tile.build != null && tile.build.team != unit.team && tile.build.team != Team.derelict) boom = true;
              }
            }
          }
          // attrazione: se non comandata dal giocatore, rotola verso il
          // nemico piu' vicino (unita' o edificio) entro il raggio aggro
          const manualOrder = hasManualOrder(unit);
          if (manualOrder) delete sphereTargetByUnit[unit.id];
          if (!boom && !manualOrder) {
            const aggro = sferaParams(unit.type).aggro;
            let tx = null, ty = null;
            let bestD2 = aggro * aggro;
            try {
              Units.nearbyEnemies(unit.team, unit.x, unit.y, aggro, e => {
                if (e.dead || e.team == unit.team) return;
                const dx = e.x - unit.x, dy = e.y - unit.y, d2 = dx * dx + dy * dy;
                if (d2 < bestD2) { bestD2 = d2; tx = e.x; ty = e.y; }
              });
            } catch (e) {}
            if (tx == null && ((Math.floor(Time.time) + unit.id) % 30) == 0) {
              const eb = nearestEnemyBuilding(unit, aggro);
              if (eb != null) { tx = eb.x; ty = eb.y; }
              if (tx != null) sphereTargetByUnit[unit.id] = [tx, ty];
              else delete sphereTargetByUnit[unit.id];
            } else if (tx != null) {
              sphereTargetByUnit[unit.id] = [tx, ty];
            } else {
              const t = sphereTargetByUnit[unit.id];
              if (t != null) { tx = t[0]; ty = t[1]; }
            }
            if (tx != null) {
              const dx = tx - unit.x, dy = ty - unit.y;
              const d = Math.sqrt(dx * dx + dy * dy);
              if (d > 1) {
                // sterzo anti-ostacolo: prova la direzione verso il bersaglio e
                // deviazioni laterali; se il tile davanti e' solido (pareti,
                // elevazioni, edifici) sceglie la prima via libera, altrimenti
                // si ferma invece di incastrarsi contro il muro
                const baseAng = Math.atan2(dy, dx);
                const probes = [0, 0.44, -0.44, 0.87, -0.87, 1.35, -1.35, 1.9, -1.9];
                let chosen = null;
                for (let pi = 0; pi < probes.length; pi++) {
                  let ang = baseAng + probes[pi];
                  let px = unit.x + Math.cos(ang) * (unit.type.hitSize + 6);
                  let py = unit.y + Math.sin(ang) * (unit.type.hitSize + 6);
                  let tile = Vars.world.tileWorld(px, py);
                  let blocked = tile == null || tile.solid();
                  if (blocked && tile != null && tile.build != null && tile.build.x == tx && tile.build.y == ty) blocked = false;
                  if (!blocked) { chosen = ang; break; }
                }
                if (chosen != null) unit.vel.set(Math.cos(chosen) * unit.type.speed, Math.sin(chosen) * unit.type.speed);
              }
            }
          }

          if (boom) {
            const sp0 = sferaParams(unit.type);
            Damage.damage(unit.team, unit.x, unit.y, sp0.radius, sp0.dmg);
            Fx.explosion.at(unit.x, unit.y);
            if (sp0.tier >= 3) { try { Fx.reactorExplosion.at(unit.x, unit.y); } catch (e) {} }
            try { Effect.shake(sp0.tier * 1.5, sp0.tier * 8, unit.x, unit.y); } catch (e) {}
            unit.kill();
          }
        } catch (e) { logErr("sfera.update", e); }
      },
      draw(unit) {
        try {
          // disattiva una volta per tutte l'ombra vanilla (anello ottagonale):
          // al primo disegno in gioco l'atlante e' pronto e nessun loadIcon
          // puo' piu' ripristinarla
          // spegne tutto il disegno vanilla del corpo: ombra, sprite base e
          // contorno grigio generato dal loader (l'alone ottagonale attorno
          // alla sfera). La sfera viene disegnata solo dai frame di rotolamento.
          try {
            const t = unit.type, z = sferaNoShadowRegion();
            if (t.shadowRegion != z) t.shadowRegion = z;
            if (t.region != z) t.region = z;
            if (t.outlineRegion != z) t.outlineRegion = z;
          } catch (e) {}
          // frame di rotolamento vero: direzione di marcia + fase (distanza
          // percorsa / raggio); il riflesso e' fisso nei frame, le giunture
          // scorrono sulla superficie. Niente rotazione nel piano.
          if (rollFrames == null) {
            // un unico foglio 16x16 frame da 64px (riga = direzione,
            // colonna = fase); fallback ai vecchi file singoli
            rollFrames = [];
            const sheet = Core.atlas.find(SFERA_BASE + "-rollsheet");
            for (let d = 0; d < 16; d++) {
              rollFrames.push([]);
              for (let p = 0; p < 16; p++) {
                if (sheet != null && (typeof sheet.found == "function" ? sheet.found() : sheet.found)) {
                  rollFrames[d].push(new TextureRegion(sheet, p * 64, d * 64, 64, 64));
                } else {
                  rollFrames[d].push(Core.atlas.find(SFERA_BASE + "-roll-" + d + "-" + p));
                }
              }
            }
            castShadowReg = Core.atlas.find(SFERA_BASE + "-castshadow");
            groundShadowReg = Core.atlas.find(SFERA_BASE + "-groundshadow");
          }
          let dirDeg = unit.rotation;
          const sp = Math.sqrt(unit.vel.x * unit.vel.x + unit.vel.y * unit.vel.y);
          if (sp > 0.12) dirDeg = Math.atan2(unit.vel.y, unit.vel.x) * 180 / Math.PI;
          let dirIdx = Math.round(dirDeg / 22.5) % 16;
          if (dirIdx < 0) dirIdx += 16;
          let phase = (spinByUnit[unit.id] || 0) % (Math.PI * 2);
          if (phase < 0) phase += Math.PI * 2;
          const phaseIdx = Math.floor(phase / (Math.PI / 8)) % 16;
          const reg = rollFrames[dirIdx][phaseIdx];
          if (reg == null || (reg.found === false)) return;
          // ombra portata fissa in basso a destra (opposta al riflesso in
          // alto a sinistra), senza rotazione, sotto il corpo della sfera
          // ombra circolare sfumata centrata sotto la sfera (contatto col suolo)
          const prm = sferaParams(unit.type);
          const sz = prm.draw;            // diametro disegnato (unita' mondo)
          const k = sz / 16;              // scala rispetto al T1
          // layer: la sfera rotola a terra, quindi va sotto le unita' a gambe
          // (Camminatori/Ragni su Layer.legUnit): ombre appena sotto le unita'
          // di terra, corpo al layer delle unita' di terra
          const z0 = Draw.z();
          Draw.z(Layer.groundUnit - 1);
          if (groundShadowReg != null && groundShadowReg.found) {
            Draw.rect(groundShadowReg, unit.x + 1.0 * k, unit.y - 1.0 * k, sz * 1.45, sz * 1.45, 0);
          }
          if (castShadowReg != null && castShadowReg.found) {
            Draw.rect(castShadowReg, unit.x + 3.0 * k, unit.y - 3.0 * k, sz * 1.5, sz * 1.5, 0);
          }
          Draw.z(Layer.groundUnit);
          if (prm.tint < 1) Draw.color(prm.tint, prm.tint * 0.97, prm.tint * 0.94, 1);
          Draw.rect(reg, unit.x, unit.y, sz, sz, 0);
          Draw.color();
          Draw.z(z0);
        } catch (e) { logErr("sfera.draw", e); }
      }
    });
    for (let si = 0; si < sfere.length; si++) sfere[si].abilities.add(ability);
  } catch (e) {}
}

// Droni minatori (sabbia/carbone): se non comandati dal giocatore e un
// nemico entra nel raggio di fuga, volano via dalla sua posizione invece
// di farsi abbattere mentre minano. Il mining riprende appena la zona
// e' libera (l'abilita' si limita a impostare la velocita' lontana dal
// nemico piu' vicino; la MinerAI resta intatta).
let minersPatched = false;

function patchMinersFlee() {
  if (minersPatched) return;
  const wanted = { "domex-mod-drone-minatore-domex": true, "domex-mod-drone-carbone-t2": true };
  const targets = [];
  const units = Vars.content.units();
  for (let i = 0; i < units.size; i++) {
    if (wanted[units.get(i).name]) targets.push(units.get(i));
  }
  if (targets.length == 0) return;
  minersPatched = true;

  const fleeTargetByUnit = {};
  try {
    const fleeAbility = extend(Ability, {
      update(unit) {
        try {
          if (unit == null || unit.dead) { if (unit != null) delete fleeTargetByUnit[unit.id]; return; }
          if (hasManualOrder(unit)) { delete fleeTargetByUnit[unit.id]; return; }

          const range = 200;
          let ex = null, ey = null;
          let bestD2 = range * range;
          try {
            Units.nearbyEnemies(unit.team, unit.x, unit.y, range, e => {
              if (e.dead || e.team == unit.team) return;
              const dx = e.x - unit.x, dy = e.y - unit.y, d2 = dx * dx + dy * dy;
              if (d2 < bestD2) { bestD2 = d2; ex = e.x; ey = e.y; }
            });
          } catch (e) {}
          if (ex != null) {
            fleeTargetByUnit[unit.id] = [ex, ey];
          } else if (((Math.floor(Time.time) + unit.id) % 30) == 0) {
            // scansione edifici nemici (ogni 30 tick, sfalsata per unita')
            const eb = nearestEnemyBuilding(unit, range);
            if (eb != null) { ex = eb.x; ey = eb.y; }
            if (ex != null) fleeTargetByUnit[unit.id] = [ex, ey];
            else delete fleeTargetByUnit[unit.id];
          } else {
            const t = fleeTargetByUnit[unit.id];
            if (t != null) { ex = t[0]; ey = t[1]; }
          }

          if (ex != null) {
            const dx = unit.x - ex, dy = unit.y - ey;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d > 0.001) {
              const sp = unit.type.speed * 1.2;
              unit.vel.set(dx / d * sp, dy / d * sp);
            }
          }
        } catch (e) { logErr("minatori.fuga", e); }
      }
    });
    for (let i = 0; i < targets.length; i++) targets[i].abilities.add(fleeAbility);
  } catch (e) {}
}

function patchFornace() {
  const blocks = Vars.content.blocks();
  for (let i = 0; i < blocks.size; i++) {
    let b = blocks.get(i);
    if ((b.name == "domex-mod-fornace-domex" || b.name == "domex-mod-fornace-domex-avanzata") && b.drawer != fornaceDrawer) {
      prevDrawers[b.name] = b.drawer;
      b.drawer = fornaceDrawer;
    }
  }
}

// Swarmer Domex Avanzato: copia dallo Swarmer vanilla la raffica a 4 canne, il
// suono e TUTTE le munizioni (copie dei proiettili: lo Swarmer originale non
// viene toccato); il Domex e' gia' definito nel JSON. Poi limitRange() adegua
// la vita dei proiettili alla nuova gittata (+30%).
let swarmerDomexPatched = false;

function patchSwarmerDomex() {
  if (swarmerDomexPatched) return;
  let t = null;
  const blocks = Vars.content.blocks();
  for (let i = 0; i < blocks.size; i++) {
    if (blocks.get(i).name == "domex-mod-swarmer-domex-avanzato") { t = blocks.get(i); break; }
  }
  if (t == null) return;
  swarmerDomexPatched = true;
  const v = Blocks.swarmer;
  try { t.shoot = v.shoot.copy(); } catch (e) { t.shoot = v.shoot; }
  try { t.shootSound = v.shootSound; } catch (e) {}
  try {
    v.ammoTypes.each((item, bt) => {
      t.ammoTypes.put(item, bt.copy());
      // il filtro degli oggetti accettati e' calcolato in init(): aggiungi i nuovi
      // (itemFilter e' un boolean[] Java: assegnazione per indice, niente .set)
      try { t.itemFilter[item.id] = true; } catch (e1) {}
    });
  } catch (e) {}
  try { t.limitRange(); } catch (e) {}
}

// Deviatore Domex 2x2 (troppopieno): trasferimento istantaneo come lo Smistatore.
// Direzione "dritto" = lato opposto a quello da cui entra l'oggetto; se nessun
// edificio li' accetta, prova i due lati alternando. Non rimanda mai indietro.
function deviatoreCandidati(build, source, dir) {
  const out = [];
  const prox = build.proximity;
  for (let i = 0; i < prox.size; i++) {
    let p = prox.get(i);
    if (p == source || p.team != build.team) continue;
    if ((p.relativeToEdge(build.tile) + 2) % 4 == dir) out.push(p);
  }
  return out;
}

const deviatoreTurno = {};
function deviatoreTarget(build, source, item, commit) {
  const from = build.relativeToEdge(source.tile);
  if (from < 0) return null;
  const inst = source.block.instantTransfer;
  const ok = p => !(inst && p.block.instantTransfer) && p.acceptItem(build, item);
  const dritti = deviatoreCandidati(build, source, (from + 2) % 4);
  for (let i = 0; i < dritti.length; i++) if (ok(dritti[i])) return dritti[i];
  const lati = deviatoreCandidati(build, source, (from + 1) % 4)
    .concat(deviatoreCandidati(build, source, (from + 3) % 4));
  if (lati.length == 0) return null;
  const start = Number(deviatoreTurno[build.pos()] || 0);
  for (let k = 0; k < lati.length; k++) {
    let p = lati[(start + k) % lati.length];
    if (ok(p)) { if (commit) deviatoreTurno[build.pos()] = (start + k + 1) % 64; return p; }
  }
  return null;
}

let deviatorePatched = false;
function patchDeviatore() {
  if (deviatorePatched) return;
  const b = Vars.content.getByName(ContentType.block, "domex-mod-deviatore-domex");
  if (b == null) return;
  deviatorePatched = true;
  b.instantTransfer = true;
  b.buildType = () => extend(Building, {
    acceptItem(source, item) {
      return this.team == source.team && deviatoreTarget(this, source, item) != null;
    },
    handleItem(source, item) {
      const t = deviatoreTarget(this, source, item, true);
      if (t != null) t.handleItem(this, item);
    },
    getMaximumAccepted(item) { return 0; }
  });
}

// Nave Posamine Domex: mentre si sposta rilascia sull'acqua mine esplosive.
// La mina e' un proiettile fermo (velocita' 0), PERMANENTE: resta finche' un
// nemico a terra/acqua non la fa esplodere. Non collide mai con le unita' e gli
// edifici alleati. Tetto di sicurezza: al massimo MINE_MAX_PER_SQUADRA mine
// attive per squadra; oltre, la piu' vecchia viene rimossa (senza esplodere)
// per non appesantire il gioco.
// --- Ombra scura sull'acqua per le navi Domex T1 -------------------------------
// L'ombra vanilla (grigia, chiara) e' disattivata con drawSoftShadow:false nei file
// hjson delle navi; qui ne disegniamo una piu' scura e blu-notte, sotto lo scafo.
let ombraNaviPatched = false;
function patchOmbraNavi() {
  if (ombraNaviPatched) return;
  const nomi = [
    "nave-domex-t1", "nave-domex-t2", "nave-domex-t3", "nave-domex-t4", "nave-domex-t5",
    "nave-riparatrice-domex-t1", "nave-riparatrice-domex-t2", "nave-riparatrice-domex-t3", "nave-riparatrice-domex-t4", "nave-riparatrice-domex-t5",
    "nave-posamine-domex-t1"
  ];
  let ok = 0;
  for (let i = 0; i < nomi.length; i++) {
    const t = Vars.content.getByName(ContentType.unit, "domex-mod-" + nomi[i]);
    if (t == null) continue;
    const ab = extend(Ability, {
      draw(unit) {
        try {
          const reg = unit.type.region;
          const z0 = Draw.z();
          Draw.z(Layer.groundUnit - 1);
          Draw.color(0.01, 0.04, 0.12, 0.30);
          Draw.rect(reg, unit.x - 2.0, unit.y - 3.0, unit.rotation - 90);
          Draw.color(0.01, 0.04, 0.12, 0.22);
          Draw.rect(reg, unit.x - 3.5, unit.y - 5.0, unit.rotation - 90);
          Draw.color();
          Draw.z(z0);
        } catch (e) { logErr("ombraNavi.draw", e); }
      }
    });
    t.abilities.add(ab);
    ok++;
  }
  if (ok == nomi.length) ombraNaviPatched = true;
}
let posaminePatched = false;
const posamineTimer = {};
const MINE_MAX_PER_SQUADRA = 120;
const posamineAttive = {}; // id squadra -> mine (piu' vecchia per prima)
function patchPosamine() {
  if (posaminePatched) return;
  let t = null;
  const units = Vars.content.units();
  for (let i = 0; i < units.size; i++) {
    if (units.get(i).name == "domex-mod-nave-posamine-domex-t1") { t = units.get(i); break; }
  }
  if (t == null) return;
  posaminePatched = true;
  try {
    // mina con sprite pixel art 32x32 (disco corazzato a 8 piastre bronzo/acciaio,
    // domex-mod-mina-domex), ombra scura morbida e nucleo luminoso che pulsa
    // (sfasato per mina). Disegnata sotto le unita' di terra.
    let minaReg = null;
    const mina = extend(BasicBulletType, {
      draw(b) {
        try {
          const z0 = Draw.z();
          Draw.z(Layer.groundUnit - 2);
          if (minaReg == null) {
            const r = Core.atlas.find("domex-mod-mina-domex");
            minaReg = (r != null && r.found()) ? r : false;
          }
          const SZ = 11.5;
          if (minaReg) {
            // ombra blu-notte sotto la mina
            Draw.color(0.05, 0.09, 0.15, 0.48);
            Draw.rect(minaReg, b.x + 0.9, b.y - 1.1, SZ, SZ);
            Draw.color();
            Draw.rect(minaReg, b.x, b.y, SZ, SZ);
          } else {
            const R = 5.2;
            Draw.color(0, 0, 0, 0.28);
            Fill.poly(b.x + 1.2, b.y - 1.2, 6, R + 0.8, 0);
            Draw.color(0.2, 0.15, 0.11, 1);
            Fill.poly(b.x, b.y, 6, R, 0);
            Draw.color(0.48, 0.33, 0.2, 1);
            Fill.poly(b.x, b.y, 6, R - 1.0, 0);
          }
          // nucleo luminoso pulsante al centro
          let blink = 0.5 + 0.5 * Math.sin(Time.time * 0.1 + (b.id % 17));
          Draw.color(1, 0.38 + 0.38 * blink, 0.14, 1);
          Fill.circle(b.x, b.y, 1.3);
          Draw.color(1, 0.95, 0.78, 0.65 + 0.35 * blink);
          Fill.circle(b.x, b.y, 0.6);
          Draw.color();
          Draw.z(z0);
        } catch (e) { logErr("posamine.draw", e); }
      }
    });    mina.speed = 0;
    mina.damage = 0;
    mina.lifetime = 3.0e8; // permanente
    mina.splashDamage = 95;
    mina.splashDamageRadius = 38;
    mina.collidesAir = false;
    mina.collidesGround = true;
    mina.collidesTiles = false;
    mina.collidesTeam = false; // nessuna collisione con unita' ed edifici alleati
    mina.hittable = false;
    mina.absorbable = false;
    mina.keepVelocity = false;
    mina.despawnHit = false;
    mina.hitSize = 9;
    mina.width = 8;
    mina.height = 8;
    mina.shrinkY = 0;
    mina.backColor = Color.valueOf("a9713c");
    mina.frontColor = Color.valueOf("ffd37f");
    mina.hitEffect = Fx.blastExplosion;
    mina.despawnEffect = Fx.none;
    mina.hitSound = Sounds.explosion;
    const ability = extend(Ability, {
      update(unit) {
        try {
          if (unit == null || unit.dead) { if (unit != null) delete posamineTimer[unit.id]; return; }
          const sp = Math.sqrt(unit.vel.x * unit.vel.x + unit.vel.y * unit.vel.y);
          if (sp < 0.25) return;
          let tm = (posamineTimer[unit.id] || 0) + Time.delta;
          if (tm >= 120) { // una mina ogni 2 secondi
            tm = 0;
            const a = Math.atan2(unit.vel.y, unit.vel.x) + Math.PI; // dietro la nave
            const d = unit.type.hitSize * 0.7;
            let m = mina.create(unit, unit.team, unit.x + Math.cos(a) * d, unit.y + Math.sin(a) * d, 0);
            let lista = posamineAttive[unit.team.id];
            if (lista == null) { lista = []; posamineAttive[unit.team.id] = lista; }
            lista.push(m);
            // scarta le gia' esplose e rispetta il tetto per squadra
            while (lista.length > 0 && !lista[0].isAdded()) lista.shift();
            while (lista.length > MINE_MAX_PER_SQUADRA) { let vecchia = lista.shift(); if (vecchia.isAdded()) vecchia.remove(); }
          }
          posamineTimer[unit.id] = tm;
        } catch (e) { logErr("posamine", e); }
      }
    });
    t.abilities.add(ability);
  } catch (e) { logErr("posamine.init", e); }
}
// --- Droni da Assalto Domex: scarica EMP ad anelli concentrici ------------------
// Quando un'unita' nemica (di terra o in volo) entra nel raggio, il drone emette
// una scarica: tutte le unita' nemiche nel raggio restano paralizzate (ferme e
// senza sparare) per 5 secondi, e le torrette nemiche si fermano per lo stesso
// tempo. Ricarica 15 secondi. Gli altri edifici non sono colpiti.
let dronAssaltoPatched = false;
const EMP_RAGGI = [90, 105, 125, 150, 190]; // per tier, in unita' mondo (8 = 1 blocco)
const EMP_PARALISI = 300, EMP_RICARICA = 900, EMP_ANELLO = 45;
let empStato = {}; // id unita' -> { cd: tick alla prossima scarica, anello: eta' dell'onda (-1 = spenta) }
const eTorretta = b => b.block instanceof Turret;
// Ombra e occhi. Misure ricavate da tools/genera_sprite_droni_assalto.py:
// sprite largo DRONE_PX pixel, occhi sull'asse a 81 (grande) e 56 (piccolo)
// pixel su 236 dal bordo anteriore, 1 pixel = 1/4 di unita' mondo.
const DRONE_PX = [56, 76, 104, 146, 210];
const OCCHI_PERIODO = 240; // tick di un ciclo completo (4 secondi)
const occhioA = new Color(), occhioB = new Color();
const ombraAnca = new Vec2();
function occhiDrone(tier) {
  const k = DRONE_PX[tier] / 236, meta = (DRONE_PX[tier] + 2) / 2;
  return [
    { avanti: (meta - (81 * k + 1.5)) / 4, raggio: 7 * k / 4 },
    { avanti: (meta - (56 * k + 1.5)) / 4, raggio: 5 * k / 4 }
  ];
}
// intensita' 0..1: quando l'occhio grande e' al massimo il piccolo e' al minimo
function pulsoOcchio(unit, quale) {
  const s = Math.sin((Time.time + unit.id * 37) / OCCHI_PERIODO * Math.PI * 2);
  return 0.5 + (quale == 0 ? 0.5 : -0.5) * s;
}
function ombraDrone(unit, dx, dy) {
  const t = unit.type, x = unit.x + dx, y = unit.y + dy;
  // zampe: dal bordo del corpo in fuori, per non scurire due volte l'anca
  const legs = unit.legs;
  for (let i = 0; i < legs.length; i++) {
    let l = legs[i], o = unit.legOffset(ombraAnca, i);
    let ax = unit.x + o.x, ay = unit.y + o.y;
    ax += (l.joint.x - ax) * 0.35; ay += (l.joint.y - ay) * 0.35;
    Lines.stroke(t.legRegion.height / 4);
    Lines.line(t.legRegion, ax + dx, ay + dy, l.joint.x + dx, l.joint.y + dy, false);
    Lines.stroke(t.legBaseRegion.height / 4);
    Lines.line(t.legBaseRegion, l.joint.x + dx, l.joint.y + dy, l.base.x + dx, l.base.y + dy, false);
    if (t.footRegion != null && t.footRegion.found()) Draw.rect(t.footRegion, l.base.x + dx, l.base.y + dy, Angles.angle(l.joint.x, l.joint.y, l.base.x, l.base.y));
  }
  Draw.rect(t.region, x, y, unit.rotation - 90);
  const mounts = unit.mounts;
  for (let i = 0; i < mounts.length; i++) {
    let m = mounts[i], w = m.weapon, r = unit.rotation - 90;
    if (w.region == null || !w.region.found()) continue; // armi senza sprite
    Draw.rect(w.region, x + Angles.trnsx(r, w.x, w.y), y + Angles.trnsy(r, w.x, w.y), r + (w.rotate ? m.rotation : 0));
  }
}
function decoraDrone(unit, tier, occhi) {
  const z0 = Draw.z();
  try {
    // ombra a terra, sotto l'unita', in due passate per sfumare il bordo
    const d = 1.6 + tier * 0.7;
    Draw.z(z0 - 1);
    Draw.color(0.05, 0.03, 0.03, 0.26);
    ombraDrone(unit, -d, -d * 1.25);
    Draw.color(0.05, 0.03, 0.03, 0.18);
    ombraDrone(unit, -d * 1.6, -d * 2);
    // occhi che pulsano lenti e alternati
    Draw.z(z0);
    for (let i = 0; i < 2; i++) {
      let o = occhi[i], p = pulsoOcchio(unit, i);
      let ex = unit.x + Angles.trnsx(unit.rotation, o.avanti), ey = unit.y + Angles.trnsy(unit.rotation, o.avanti);
      Draw.color(0.03, 0.16, 0.18, (1 - p) * 0.72);
      Fill.circle(ex, ey, o.raggio * 1.05);
      Draw.color(0.80, 1, 0.96, p * 0.85);
      Fill.circle(ex, ey, o.raggio * 0.55);
      Draw.color();
      Draw.blend(Blending.additive);
      occhioA.set(0.25, 0.95, 0.85, p * 0.65);
      occhioB.set(0.25, 0.95, 0.85, 0);
      Fill.light(ex, ey, 16, o.raggio * 2.8, occhioA, occhioB);
      Draw.blend();
    }
  } catch (e) { Draw.blend(); logErr("drone.decora", e); }
  Draw.reset();
  Draw.z(z0);
}
function creaScaricaEmp(raggio, tier) {
  const occhi = occhiDrone(tier);
  return extend(Ability, {
    localized() { return Core.bundle.get("ability.domex-scarica-emp"); },
    update(unit) {
      try {
        let st = empStato[unit.id];
        if (st == null) { st = { cd: 0, anello: -1, attesa: 0 }; empStato[unit.id] = st; }
        if (st.anello >= 0) { st.anello += Time.delta; if (st.anello > EMP_ANELLO) st.anello = -1; }
        if (st.cd > 0) { st.cd -= Time.delta; return; }
        // ricerca ogni 10 tick, non a ogni fotogramma
        st.attesa -= Time.delta;
        if (st.attesa > 0) return;
        st.attesa = 10;
        if (Units.closestEnemy(unit.team, unit.x, unit.y, raggio, e => !e.dead) == null
            && Vars.indexer.findEnemyTile(unit.team, unit.x, unit.y, raggio, eTorretta) == null) return;
        st.cd = EMP_RICARICA;
        st.anello = 0;
        Units.nearbyEnemies(unit.team, unit.x - raggio, unit.y - raggio, raggio * 2, raggio * 2, e => {
          if (e.dead || !e.within(unit.x, unit.y, raggio + e.hitSize / 2)) return;
          e.apply(StatusEffects.unmoving, EMP_PARALISI);
          e.apply(StatusEffects.disarmed, EMP_PARALISI);
          Fx.hitEmpSpark.at(e.x, e.y);
        });
        Vars.indexer.allBuildings(unit.x, unit.y, raggio, b => {
          if (b.team == unit.team || b.team == Team.derelict || !eTorretta(b)) return;
          b.applySlowdown(0, EMP_PARALISI);
          Fx.hitEmpSpark.at(b.x, b.y);
        });
        Sounds.shockwaveTower.at(unit.x, unit.y);
      } catch (e) { logErr("emp.update", e); }
    },
    draw(unit) {
      decoraDrone(unit, tier, occhi);
      const st = empStato[unit.id];
      if (st == null || st.anello < 0) return;
      const z0 = Draw.z();
      try {
        Draw.z(Layer.effect);
        for (let i = 0; i < 3; i++) {
          let f = (st.anello - i * 7) / (EMP_ANELLO - 14);
          if (f <= 0 || f >= 1) continue;
          Lines.stroke((1 - f) * 3.5 + 0.5);
          Draw.color(0.45, 0.88, 1, 1 - f * 0.8);
          Lines.circle(unit.x, unit.y, raggio * f);
        }
      } catch (e) { logErr("emp.draw", e); }
      Draw.reset();
      Draw.z(z0);
    }
  });
}
function patchDroniAssalto() {
  if (dronAssaltoPatched) return;
  try {
    const tipi = [];
    for (let i = 1; i <= 5; i++) {
      let t = Vars.content.getByName(ContentType.unit, "domex-mod-drone-assalto-domex-t" + i);
      if (t == null) return;
      tipi.push(t);
    }
    dronAssaltoPatched = true;
    for (let i = 0; i < 5; i++) tipi[i].abilities.add(creaScaricaEmp(EMP_RAGGI[i], i));
  } catch (e) { logErr("emp.init", e); }
}
// --- Robot da Difesa Domex: cingoli animati, testa girevole, scudo ad arco neon ----
// La testa e' l'arma girevole dell'unita'; lo scudo e' il ShieldArcAbility del gioco
// (definito nei file hjson) a cui qui si passa la rotazione della testa. Misure da
// tools/genera_sprite_robot_difesa.py: tela di 481 pixel, 1 pixel di sprite = 1/4 di mondo.
let robotDifesaPatched = false;
const ROBOT_PX = [56, 76, 104, 146, 210];
const ROBOT_FRAME = 8, ROBOT_SPICCHI = 24;
let robotStato = {}; // id unita' -> { x, y, strada, segno, scudo, lampo }
const robotCol = new Color();
function neonBits(r, g, b, a) { robotCol.set(r, g, b, a); return robotCol.toFloatBits(); }
function creaTracce(k) {
  // due strisce di battistrada che svaniscono, sotto le unita'
  const fx = new Effect(170, 80, e => {
    Draw.color(0.12, 0.08, 0.05, 0.30 * e.fout());
    for (let s = -1; s <= 1; s += 2) {
      Fill.rect(e.x + Angles.trnsx(e.rotation, 0, s * 154 * k), e.y + Angles.trnsy(e.rotation, 0, s * 154 * k), 9 * k + 0.4, 108 * k, e.rotation);
    }
    Draw.color();
  });
  fx.layer = Layer.debris; // campo, non metodo: in Rhino .layer() non e' chiamabile
  return fx;
}
function creaPolvere(k) {
  const fx = new Effect(40, 80, e => {
    Draw.color(e.color, 0.35 * e.fout());
    for (let s = -1; s <= 1; s += 2) {
      let ind = -(190 + 90 * e.fin()) * k;
      Fill.circle(e.x + Angles.trnsx(e.rotation, ind, s * 154 * k), e.y + Angles.trnsy(e.rotation, ind, s * 154 * k), (22 + 40 * e.fin()) * k);
    }
    Draw.color();
  });
  fx.layer = Layer.debris + 0.01;
  return fx;
}
// arco sfumato: bordo esterno chiaro e netto, arancio che si allarga verso il robot
function disegnaNeon(x, y, raggio, dir, k, forza, lampo) {
  const fasce = [ // [distanza dal bordo (pixel sorgente), r, g, b, opacita']
    [26, 1, 0.38, 0.02, 0], [9, 1, 0.52, 0.10, 0.45], [2, 1, 0.92, 0.78, 0.95], [-5, 1, 0.80, 0.50, 0.95],
    [-16, 1, 0.55, 0.12, 0.80], [-45, 1, 0.43, 0.05, 0.42], [-95, 1, 0.36, 0.02, 0]
  ];
  const passo = 135 / ROBOT_SPICCHI;
  for (let i = 0; i < ROBOT_SPICCHI; i++) {
    let a0 = dir - 67.5 + i * passo, a1 = a0 + passo;
    // le punte dell'arco sfumano
    let f0 = Math.min(1, Math.min(i, ROBOT_SPICCHI - i) / 2.5) * forza;
    let f1 = Math.min(1, Math.min(i + 1, ROBOT_SPICCHI - i - 1) / 2.5) * forza;
    let c0 = Mathf.cosDeg(a0), s0 = Mathf.sinDeg(a0), c1 = Mathf.cosDeg(a1), s1 = Mathf.sinDeg(a1);
    for (let j = 0; j < fasce.length - 1; j++) {
      let p = fasce[j], q = fasce[j + 1];
      let rp = raggio + p[0] * k, rq = raggio + q[0] * k;
      let gp = Math.min(1, p[2] + lampo * 0.3), gq = Math.min(1, q[2] + lampo * 0.3);
      Fill.quad(
        x + c0 * rp, y + s0 * rp, neonBits(p[1], gp, p[3], p[4] * f0),
        x + c1 * rp, y + s1 * rp, neonBits(p[1], gp, p[3], p[4] * f1),
        x + c1 * rq, y + s1 * rq, neonBits(q[1], gq, q[3], q[4] * f1),
        x + c0 * rq, y + s0 * rq, neonBits(q[1], gq, q[3], q[4] * f0));
    }
  }
}
function arcoRobot(unit) {
  const ab = unit.abilities;
  for (let i = 0; i < ab.length; i++) if (ab[i] instanceof ShieldArcAbility) return ab[i];
  return null;
}
function creaRobotDifesa(tier) {
  const k = ROBOT_PX[tier] / 481 / 4; // pixel sorgente -> unita' mondo
  const nome = "domex-mod-robot-difesa-domex-t" + (tier + 1);
  const passoMaglia = 24 * k * 3 / ROBOT_FRAME; // strada per avanzare di un fotogramma
  const passoSegno = Math.max(1.6, 30 * k);
  let tracce = null, polvere = null, cingoli = null, ombra = null;
  const ab = extend(Ability, {
    update(unit) {
      try {
        let st = robotStato[unit.id];
        if (st == null) { st = { x: unit.x, y: unit.y, strada: 0, segno: 0, segni: 0, scudo: -1, lampo: 0 }; robotStato[unit.id] = st; }
        const m = unit.mounts[0];
        // senza bersaglio la testa torna a guardare avanti
        if (!m.rotate && !m.shoot) m.rotation = Angles.moveToward(m.rotation, 0, m.weapon.rotateSpeed * 0.6 * Time.delta);
        const arco = arcoRobot(unit);
        if (arco != null) {
          arco.angleOffset = m.rotation;
          if (st.scudo >= 0 && arco.data < st.scudo - 0.01) st.lampo = 1;
          st.scudo = Math.max(0, arco.data);
        }
        st.lampo = Math.max(0, st.lampo - Time.delta / 14);
        const d = Mathf.dst(st.x, st.y, unit.x, unit.y);
        st.x = unit.x; st.y = unit.y;
        if (d > 40) return; // teletrasporto o uscita da una fabbrica
        st.strada += d; st.segno += d;
        if (st.segno >= passoSegno) {
          st.segno = 0; st.segni++;
          if (Vars.headless) return;
          const suolo = unit.floorOn();
          if (suolo == null || suolo.isLiquid) return;
          if (tracce == null) { tracce = creaTracce(k); polvere = creaPolvere(k); }
          tracce.at(unit.x, unit.y, unit.rotation);
          if (st.segni % 4 == 0) polvere.at(unit.x, unit.y, unit.rotation, suolo.mapColor);
        }
      } catch (e) { logErr("robot.update", e); }
    },
    draw(unit) {
      const z0 = Draw.z();
      try {
        if (cingoli == null) {
          cingoli = [];
          for (let i = 0; i < ROBOT_FRAME; i++) cingoli.push(Core.atlas.find(nome + "-cing" + i));
          ombra = Core.atlas.find(nome + "-ombra");
        }
        const st = robotStato[unit.id], m = unit.mounts[0];
        const r = unit.rotation - 90, dir = unit.rotation + m.rotation;
        // ombra a terra di scafo e testa
        const d = 1.6 + tier * 0.7;
        Draw.z(z0 - 1);
        for (let i = 0; i < 2; i++) {
          let q = i == 0 ? 1 : 1.6;
          Draw.color(0.05, 0.03, 0.03, i == 0 ? 0.26 : 0.18);
          Draw.rect(ombra, unit.x - d * q, unit.y - d * 1.25 * q, r);
          Draw.rect(m.weapon.region, unit.x - d * q, unit.y - d * 1.25 * q, dir - 90);
        }
        Draw.color();
        // battistrada, appena sotto lo scafo
        Draw.z(z0 - 0.001);
        Draw.rect(cingoli[st == null ? 0 : Math.floor(st.strada / passoMaglia) % ROBOT_FRAME], unit.x, unit.y, r);
        // occhio unico ciano sulla fronte: pulsa come quelli dei Droni da Assalto
        Draw.z(z0 + 0.001);
        const p = pulsoOcchio(unit, 0);
        const rinculo = m.weapon.recoil * m.recoil; // l'occhio segue la testa quando spara
        const ex = unit.x + Angles.trnsx(dir, -127.5 * k - rinculo), ey = unit.y + Angles.trnsy(dir, -127.5 * k - rinculo);
        Draw.color(0.03, 0.16, 0.18, (1 - p) * 0.72);
        Fill.circle(ex, ey, 19 * k);
        Draw.color(0.80, 1, 0.96, p * 0.85);
        Fill.circle(ex, ey, 10 * k);
        Draw.color();
        Draw.blend(Blending.additive);
        occhioA.set(0.25, 0.95, 0.85, p * 0.65);
        occhioB.set(0.25, 0.95, 0.85, 0);
        Fill.light(ex, ey, 16, 52 * k, occhioA, occhioB);
        Draw.blend();
        // scudo: piu' e' consumato piu' il neon si affievolisce, lampo quando para
        const arco = arcoRobot(unit);
        if (arco != null && arco.data > 0) {
          const lampo = st == null ? 0 : st.lampo;
          const forza = Math.min(1, 0.35 + 0.65 * arco.data / arco.max + lampo * 0.35);
          Draw.z(z0 + 0.02);
          disegnaNeon(unit.x, unit.y, arco.radius, dir, k, forza, lampo);
        }
      } catch (e) { Draw.blend(); logErr("robot.draw", e); }
      Draw.reset();
      Draw.z(z0);
    }
  });
  ab.display = false;
  return ab;
}
// --- Ragni e Camminatori Domex: ombra a terra con la sagoma completa, come i Droni da Assalto ----
let ombraZampePatched = false;
function creaOmbraZampe(d) {
  const ab = extend(Ability, {
    draw(unit) {
      const z0 = Draw.z();
      try {
        Draw.z(z0 - 1);
        Draw.color(0.05, 0.03, 0.03, 0.26);
        ombraDrone(unit, -d, -d * 1.25);
        Draw.color(0.05, 0.03, 0.03, 0.18);
        ombraDrone(unit, -d * 1.6, -d * 2);
      } catch (e) { logErr("ombraZampe.draw", e); }
      Draw.reset();
      Draw.z(z0);
    }
  });
  ab.display = false;
  return ab;
}
function patchOmbraZampe() {
  if (ombraZampePatched) return;
  const tipi = [];
  for (let i = 0; i < 10; i++) {
    let t = Vars.content.getByName(ContentType.unit, "domex-mod-" + (i < 5 ? "ragno-domex-t" : "domex-t") + (i % 5 + 1));
    if (t == null) return;
    tipi.push(t);
  }
  ombraZampePatched = true;
  for (let i = 0; i < 10; i++) tipi[i].abilities.add(creaOmbraZampe(1.6 + (i % 5) * 0.7));
}
function patchRobotDifesa() {
  if (!robotDifesaPatched) {
    try {
      const tipi = [];
      for (let i = 1; i <= 5; i++) {
        let t = Vars.content.getByName(ContentType.unit, "domex-mod-robot-difesa-domex-t" + i);
        if (t == null) return;
        tipi.push(t);
      }
      robotDifesaPatched = true;
      // PRIMA dello scudo: ShieldArcAbility lascia Draw.z() sul livello degli scudi
      // animati, e cingoli e neon diventerebbero cornici ondeggianti trasparenti
      for (let i = 0; i < 5; i++) tipi[i].abilities.insert(0, creaRobotDifesa(i));
    } catch (e) { logErr("robot.init", e); }
  }
}
// --- Drago Domex: esplosione neon alla distruzione e occhi che pulsano ------------
// Laser, stiva e trasporto dei blocchi sono nei file hjson. Misure degli occhi da
// tools/genera_sprite_drago.py (tela di 530 pixel, 1 pixel di sprite = 1/4 di mondo).
let dragoPatched = false;
const DRAGO_PX = [52, 72, 100, 144, 208];
const DRAGO_RAGGIO = [40, 52, 70, 95, 130], DRAGO_DANNO = [60, 120, 280, 650, 1600];
const dragoA = new Color(), dragoB = new Color();
function creaBotto(raggio) {
  const fx = new Effect(55, raggio * 3, e => {
    // lampo
    dragoA.set(0.75, 1, 1, e.fout() * 0.8); dragoB.set(0.1, 0.85, 1, 0);
    Fill.light(e.x, e.y, 28, raggio * (0.5 + 0.6 * e.finpow()), dragoA, dragoB);
    // onde d'urto: il bordo esterno arriva al raggio vero del danno
    for (let i = 0; i < 2; i++) {
      let f = Math.min(1, e.finpow() * (1 - i * 0.3));
      Draw.color(i == 0 ? 0.10 : 1, i == 0 ? 0.85 : 0.42, i == 0 ? 1 : 0.10, e.fout());
      Lines.stroke(e.fout() * raggio * 0.09 + 0.3);
      Lines.circle(e.x, e.y, raggio * f);
    }
    // schegge
    for (let i = 0; i < 14; i++) {
      let a = i * 360 / 14 + (e.id * 47) % 26, d = raggio * e.finpow() * (0.55 + 0.45 * ((i * 7) % 5) / 4);
      Draw.color(0.75, 1, 1, e.fout());
      Lines.stroke(e.fout() * raggio * 0.045 + 0.2);
      Lines.lineAngle(e.x + Angles.trnsx(a, d), e.y + Angles.trnsy(a, d), a, e.fout() * raggio * 0.22);
    }
    Draw.color();
  });
  fx.layer = Layer.effect;
  return fx;
}
function creaDrago(tier) {
  const k = DRAGO_PX[tier] / 530 / 4, raggio = DRAGO_RAGGIO[tier], danno = DRAGO_DANNO[tier];
  let botto = null;
  return extend(Ability, {
    localized() { return Core.bundle.get("ability.domex-esplosione-neon"); },
    death(unit) {
      try {
        // solo i nemici: la squadra del drago non subisce danni
        if (!Vars.net.client()) Damage.damage(unit.team, unit.x, unit.y, raggio, danno);
        if (Vars.headless) return;
        if (botto == null) botto = creaBotto(raggio);
        botto.at(unit.x, unit.y);
        Sounds.explosionPlasmaSmall.at(unit.x, unit.y);
        Effect.shake(1.5 + tier * 1.5, 10 + tier * 5, unit.x, unit.y);
      } catch (e) { logErr("drago.death", e); }
    },
    draw(unit) {
      const z0 = Draw.z();
      try {
        const p = 0.5 + 0.5 * Math.sin((Time.time + unit.id * 37) / OCCHI_PERIODO * Math.PI * 2);
        Draw.blend(Blending.additive);
        // visore rosso: luce forte al centro, piu' debole verso le punte
        for (let s = -1; s <= 1; s++) {
          let av = (s == 0 ? -50 : -57) * k;
          dragoA.set(1, 0.22, 0.10, (0.12 + p * 0.68) * (s == 0 ? 1 : 0.55)); dragoB.set(1, 0.22, 0.10, 0);
          Fill.light(unit.x + Angles.trnsx(unit.rotation, av, s * 27 * k), unit.y + Angles.trnsy(unit.rotation, av, s * 27 * k), 14, (s == 0 ? 40 : 26) * k, dragoA, dragoB);
        }
        Draw.blend();
      } catch (e) { Draw.blend(); logErr("drago.draw", e); }
      Draw.reset();
      Draw.z(z0);
    }
  });
}
function patchDrago() {
  if (dragoPatched) return;
  try {
    const tipi = [];
    for (let i = 1; i <= 5; i++) {
      let t = Vars.content.getByName(ContentType.unit, "domex-mod-drago-domex-t" + i);
      if (t == null) return;
      tipi.push(t);
    }
    dragoPatched = true;
    for (let i = 0; i < 5; i++) {
      tipi[i].abilities.add(creaDrago(i));
      // porta solo blocchi: il comando "carica unita'" non farebbe nulla
      tipi[i].commands.remove(UnitCommand.loadUnitsCommand);
    }
  } catch (e) { logErr("drago.init", e); }
}
// nei menu il volto e' mostrato dritto
Events.on(ClientLoadEvent, event => {
  if (Vars.headless) return;
  for (let i = 0; i < 10; i++) {
    let nome = "domex-mod-" + (i < 5 ? "robot-difesa" : "drago") + "-domex-t" + (i % 5 + 1);
    let t = Vars.content.getByName(ContentType.unit, nome);
    let reg = Core.atlas.find(nome + "-ui");
    if (t != null && reg.found()) t.uiIcon = reg;
  }
});
Events.on(WorldLoadEvent, event => { empStato = {}; robotStato = {}; });

// --- Launch Pad Domex: consegna diretta come nella v7 -----------------------------
// Nella v8 le risorse lanciate arrivano solo tramite una piattaforma di atterraggio,
// salvo la regola di pianeta legacyLaunchPads. Qui il lancio versa subito il carico nel
// settore scelto e NON passa dalle statistiche di export: una piattaforma di
// atterraggio nello stesso settore non lo conta una seconda volta. Con la regola
// attiva (Serpulo) resta tutto al codice del gioco.
// Settore non aperto: come nella v7 le spedizioni proseguono al ritmo medio misurato
// nell'ultimo minuto, salvato nelle impostazioni ("domex-lanci-<pianeta>-<settore>").
let launchPadPatched = false;
const LANCI_FINESTRA = 3600; // tick su cui si misura il ritmo
let lanci = null; // { sec, inizio, base: {risorsa: al secondo}, fatti: [{t, i, n}], salva }
const lanciChiave = s => "domex-lanci-" + s.planet.name + "-" + s.id;
function lanciLeggi(sec) {
  const r = {}, parti = String(Core.settings.getString(lanciChiave(sec), "")).split(";");
  for (let i = 0; i < parti.length; i++) {
    let p = parti[i].split(":"), v = parseFloat(p[1]);
    if (p.length == 2 && v > 0) r[p[0]] = v;
  }
  return r;
}
function lanciStato(sec) {
  if (lanci == null || lanci.sec != sec) lanci = { sec: sec, inizio: Vars.state.tick, base: lanciLeggi(sec), fatti: [], salva: Vars.state.tick };
  return lanci;
}
function lanciRitmo(st) {
  // finche' il minuto non e' completo, la parte mancante usa il ritmo salvato
  const ora = Vars.state.tick, resto = Math.max(0, 1 - (ora - st.inizio) / LANCI_FINESTRA), r = {};
  for (let k in st.base) if (resto > 0) r[k] = st.base[k] * resto;
  st.fatti = st.fatti.filter(f => ora - f.t < LANCI_FINESTRA);
  for (let i = 0; i < st.fatti.length; i++) { let f = st.fatti[i]; r[f.i] = (r[f.i] || 0) + f.n * 60 / LANCI_FINESTRA; }
  return r;
}
function lanciSalva(st) {
  const r = lanciRitmo(st), out = [];
  for (let k in r) if (r[k] > 0.001) out.push(k + ":" + r[k].toFixed(4));
  const testo = out.join(";"), chiave = lanciChiave(st.sec);
  if (testo != String(Core.settings.getString(chiave, ""))) Core.settings.put(chiave, new java.lang.String(testo));
}
// destinazione valida del settore, oppure null
function lanciMeta(sec) {
  const d = sec.info.destination;
  return d != null && d != sec && d.planet == sec.planet && d.hasBase() ? d : null;
}
// ritmo reale di un settore non aperto (risorsa: al secondo)
function lanciFermo(s) {
  const r = lanciLeggi(s), out = {};
  for (let k in r) {
    let it = Vars.content.item(k);
    if (it == null) continue;
    // risorse prese dal nucleo: quando finiscono resta solo cio' che si produce
    let prod = s.info.production.get(it), grezza = s.info.rawProduction.get(it), ritmo = r[k];
    if (prod != null && prod.mean < 0 && s.info.items.get(it) <= 0) ritmo = Math.min(ritmo, grezza == null ? 0 : grezza.mean);
    out[k] = ritmo;
  }
  return out;
}
// spedizioni in corso da un settore, oppure null (stesse condizioni della consegna)
function lanciInCorso(s) {
  if (s.planet.campaignRules.legacyLaunchPads || !s.hasBase() || lanciMeta(s) == null) return null;
  if (s.isBeingPlayed()) return lanci != null && lanci.sec == s ? lanciRitmo(lanci) : lanciLeggi(s);
  return !Core.settings.has(lanciChiave(s)) || s.isAttacked() ? null : lanciFermo(s);
}
// Statistiche del settore: il gioco non conosce queste consegne, quindi le righe si
// aggiungono alla sua finestra. Solo da leggere: nessun conteggio del gioco cambia.
function lanciRiga(t, titolo, settori, ritmi) {
  const nomi = [], voci = [];
  for (let i = 0; i < settori.length; i++) nomi.push("> " + settori[i].name());
  const items = Vars.content.items();
  for (let i = 0; i < items.size; i++) {
    let it = items.get(i), n = Math.round((ritmi[it.name] || 0) * 60);
    if (n > 0) voci.push([it, n]);
  }
  if (voci.length == 0) return;
  const pad = Vars.content.getByName(ContentType.block, "domex-mod-launch-pad-domex");
  t.add(Core.bundle.get(titolo) + " [accent](" + pad.localizedName + ")").left().row();
  t.add(nomi.join("  ")).left().padLeft(10).row();
  const g = new Table();
  for (let i = 0; i < voci.length; i++) {
    g.image(voci[i][0].uiIcon).size(24).padRight(3);
    g.add(voci[i][1] + " " + Core.bundle.get("unit.perminute")).color(Color.lightGray).padRight(6);
    if (i % 3 == 2) g.row();
  }
  t.add(g).left().padLeft(10).padBottom(5).row();
}
function lanciStatistiche() {
  const pd = Vars.ui.planet;
  if (pd == null || !pd.isShown() || pd.selected == null) return;
  const d = Core.scene.getDialog(), s = pd.selected;
  if (d == null || d == pd || d.cont == null || String(d.title.getText()) != String(s.name())) return;
  if (d.cont.find("domex-lanci") != null) return;
  const t = new Table();
  t.name = "domex-lanci";
  const via = lanciInCorso(s);
  if (via != null) lanciRiga(t, "sectors.export", [lanciMeta(s)], via);
  const da = [], somma = {};
  for (let j = 0; j < s.planet.sectors.size; j++) {
    let o = s.planet.sectors.get(j);
    if (o == s || o.info.destination != s) continue;
    let r = lanciInCorso(o), c = false;
    if (r != null) for (let k in r) { somma[k] = (somma[k] || 0) + r[k]; c = true; }
    if (c) da.push(o);
  }
  if (da.length > 0) lanciRiga(t, "sectors.import", da, somma);
  d.cont.row();
  d.cont.add(t).left().padTop(8);
}
function lanciTurno() {
  const qui = Vars.state.getPlanet();
  const pianeti = Vars.content.planets();
  for (let i = 0; i < pianeti.size; i++) {
    let pl = pianeti.get(i);
    if (pl.campaignRules.legacyLaunchPads) continue;
    if (qui != null && qui != pl && !qui.updateGroup.contains(pl) && !pl.updateGroup.contains(qui)) continue;
    for (let j = 0; j < pl.sectors.size; j++) {
      let s = pl.sectors.get(j);
      if (!Core.settings.has(lanciChiave(s)) || !s.hasBase() || s.isBeingPlayed() || s.isAttacked()) continue;
      let meta = lanciMeta(s);
      if (meta == null) continue;
      let r = lanciFermo(s), carico = new ItemSeq(), sec = Vars.turnDuration / 60;
      for (let k in r) if (Math.floor(r[k] * sec) > 0) carico.add(Vars.content.item(k), Math.floor(r[k] * sec));
      if (carico.total > 0) meta.addItems(carico);
    }
  }
}
function patchLaunchPad() {
  if (launchPadPatched) return;
  const b = Vars.content.getByName(ContentType.block, "domex-mod-launch-pad-domex");
  if (b == null) return;
  launchPadPatched = true;
  b.buildType = () => extend(LaunchPad.LaunchPadBuild, b, {
    updateTile() {
      const sec = Vars.state.rules.sector;
      if (sec == null || sec.planet.campaignRules.legacyLaunchPads) { this.super$updateTile(); return; }
      this.launchCounter += this.edelta();
      if (this.launchCounter < b.launchTime || this.items.total() < b.itemCapacity) return;
      const meta = lanciMeta(sec);
      if (meta == null) return; // senza destinazione aspetta, non butta via il carico
      const carico = new ItemSeq(), st = lanciStato(sec);
      this.items.each((item, n) => {
        carico.add(item, n);
        if (this.team == Vars.state.rules.defaultTeam) st.fatti.push({ t: Vars.state.tick, i: String(item.name), n: n });
      });
      this.consume();
      b.launchSound.at(this.x, this.y, 1 + Mathf.range(b.launchSoundPitchRand));
      // capsula solo da vedere: vuota, la consegna e' qui sotto
      const capsula = LaunchPayload.create();
      capsula.set(this);
      capsula.lifetime = 120;
      capsula.team = this.team;
      capsula.add();
      Fx.launchPod.at(this);
      Effect.shake(3, 3, this);
      this.items.clear();
      this.launchCounter = 0;
      if (this.team == Vars.state.rules.defaultTeam && !Vars.net.client()) { meta.addItems(carico); lanciSalva(st); }
    }
  });
  Events.on(TurnEvent, e => { try { lanciTurno(); } catch (x) { logErr("lanci.turno", x); } });
  Events.on(WorldLoadEvent, e => { lanci = null; });
  if (!Vars.headless) Events.run(Trigger.update, () => { try { lanciStatistiche(); } catch (x) { logErr("lanci.statistiche", x); } });
  Events.run(Trigger.update, () => {
    try {
      const sec = Vars.state.rules.sector;
      if (sec == null || !Vars.state.isPlaying() || Vars.net.client()) return;
      if (lanci == null && !Core.settings.has(lanciChiave(sec))) return;
      const st = lanciStato(sec);
      if (Vars.state.tick - st.salva > 600) { st.salva = Vars.state.tick; lanciSalva(st); }
    } catch (x) { logErr("lanci.update", x); }
  });
}
Events.on(ClientLoadEvent, event => { patchFornace(); patchDomexPlanet(); patchFrantoio(); patchSfera(); patchMinersFlee(); patchSwarmerDomex(); patchDeviatore(); patchPosamine(); patchOmbraNavi(); patchDroniAssalto(); patchRobotDifesa(); patchDrago(); patchOmbraZampe(); patchLaunchPad(); });
Events.on(ContentInitEvent, event => { patchFornace(); patchDomexPlanet(); patchFrantoio(); patchSfera(); patchMinersFlee(); patchSwarmerDomex(); patchDeviatore(); patchPosamine(); patchOmbraNavi(); patchDroniAssalto(); patchRobotDifesa(); patchDrago(); patchOmbraZampe(); patchLaunchPad(); });






