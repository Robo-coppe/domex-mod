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
    // ogni blocco Domex avanzato (nome "...-domex-avanzato/a"), anche futuro
    const isAdvanced = build.block.name.indexOf("domex-mod-") == 0 && build.block.name.indexOf("-domex-avanzat") > 0;
    if (!isFactory && !isReconstructor && !isAdvanced) return;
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
    } catch (e) { return; }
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
      let list = lists[li];
      for (let i = 0; i < list.size; i++) {
        try {
          let c = list.get(i);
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
              const bx0 = Math.floor((unit.x - aggro) / 8), bx1 = Math.floor((unit.x + aggro) / 8);
              const by0 = Math.floor((unit.y - aggro) / 8), by1 = Math.floor((unit.y + aggro) / 8);
              for (let bx = bx0; bx <= bx1; bx++) {
                for (let by = by0; by <= by1; by++) {
                  let tile = Vars.world.tile(bx, by);
                  if (tile != null && tile.build != null && tile.build.team != unit.team && tile.build.team != Team.derelict) {
                    let dx = tile.build.x - unit.x, dy = tile.build.y - unit.y, d2 = dx * dx + dy * dy;
                    if (d2 < bestD2) { bestD2 = d2; tx = tile.build.x; ty = tile.build.y; }
                  }
                }
              }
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
        } catch (e) {}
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
        } catch (e) {}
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
            const bx0 = Math.floor((unit.x - range) / 8), bx1 = Math.floor((unit.x + range) / 8);
            const by0 = Math.floor((unit.y - range) / 8), by1 = Math.floor((unit.y + range) / 8);
            for (let bx = bx0; bx <= bx1; bx++) {
              for (let by = by0; by <= by1; by++) {
                let tile = Vars.world.tile(bx, by);
                if (tile != null && tile.build != null && tile.build.team != unit.team && tile.build.team != Team.derelict) {
                  let dx = tile.build.x - unit.x, dy = tile.build.y - unit.y, d2 = dx * dx + dy * dy;
                  if (d2 < bestD2) { bestD2 = d2; ex = tile.build.x; ey = tile.build.y; }
                }
              }
            }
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
        } catch (e) {}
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

Events.on(ClientLoadEvent, event => { patchFornace(); patchDomexPlanet(); patchFrantoio(); patchSfera(); patchMinersFlee(); });
Events.on(ContentInitEvent, event => { patchFornace(); patchDomexPlanet(); patchFrantoio(); patchSfera(); patchMinersFlee(); });
