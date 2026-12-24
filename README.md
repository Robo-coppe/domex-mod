# Domex — mod di Mindustry (v8 / build 160)

Una sola risorsa nuova, **Domex**, con la sua catena di produzione, difesa e unità.

## Contenuti

| Contenuto | Tipo | Dettagli |
|---|---|---|
| **Domex** (item) | risorsa | Lega marrone, `hardness 3`. È un item normale: **si conserva nel core** come gli altri materiali. Sblocco in tech tree dopo il Kiln (con obiettivo *Produce* automatico). |
| **Domex Planet** | pianeta | Pianeta senza campagna sulla griglia di Serpulo: partenza dal **settore 0** generato facile (niente tutorial, senza base nemica) con settori intorno a difficoltà crescente, tutti gli altri generati da scoprire giocando. All'avvio del solo settore 0: rame, piombo, silicio, grafite e metaglass **a 1000**. Generazione e ondate vanilla. Tech tree invariato (Serpulo). |
| **Fornace Domex** | blocco 2×2 | Costo: **200 rame, 100 piombo, 100 grafite**. Consuma elettricità + 2 rame/1 piombo a ciclo, produce 1 Domex ogni 1,5 s. Aspetto ispirato al Kiln (forno del metaglass), ricolorato marrone. Sblocco: dopo il Kiln. |
| **Fornace Domex Avanzata** | blocco 3×3 | Versione efficiente: rame+piombo+poca acqua+energia → **9 Domex a ciclo** (90 tick), con pulsazione gialla centrale come la fornace base e sirena rotante sull'angolo quando in produzione. |
| **Convertitore Domex** | crafter 3×3 | 10 Domex + 10 grafite + 10 metaglass + energia (2/tick) → **10 titanio** ogni 1,5 s (90 tick), buffer 40. Costo: 250 rame, 150 piombo, 100 grafite, 40 Domex. Fessure blu titanio illuminate. Sblocco: dopo la Fornace Domex. |
| **Convertitore Domex Avanzato** | crafter 3×3 | 15 Domex + 10 grafite + 5 titanio + acqua + energia (4/tick) → **5 torio** ogni 2 s. Sblocco: dopo il Convertitore Domex. |
| **Coltivatore Domex Avanzato** | coltivatore 3×3 | Acqua + energia (4/tick) → **4 baccelli di spore** ogni 80 tick (5× il vanilla). Sblocco: dopo il Coltivatore. |
| **Deviatore Domex** | distribuzione 2×2 | Deviatore di troppopieno (opzionale, facile da togliere): dritto se libero, altrimenti dai lati a turno; ingressi da qualunque lato, non rimanda mai indietro. Costo: 6 piombo, 6 rame, 4 Domex. Sblocco: dopo il Deviatore vanilla. |
| **Pressa al Carbone Domex** | pressa 2×2 | Senza energia: sabbia+rame → 3 carbone ogni 0,75 s (doppia velocità). Costruzione: 60 rame + 30 rottami (niente grafite). |
| **Nastro Domex** | nastro 1×1 | Velocità 1,5× il nastro di titanio. |
| **Nastro Ponte Domex** | ponte 1×1 | Trasparente come il ponte vanilla, ma collega fino a 8 blocchi di distanza, con la stessa portata del Nastro Domex (15 oggetti/s). |
| **Condotto Ponte Domex** | ponte liquidi 1×1 | Trasparente, collega fino a 8 blocchi (vanilla: 5). |
| **Macinatore Domex** | macinatore 1×1 | Senza energia: 2 rottami → 2 sabbia. |
| **Frantoio Domex** | frantoio 1×1 | Senza energia: 2 rame **o** 2 piombo → 2 rottami. |
| **Muro Domex** | muro 1×1 | Costo 6 Domex · **vita 440 = muro in titanio** |
| **Muro Domex Grande** | muro 2×2 | Costo 24 Domex · **vita 1760 = grande muro in titanio** |
| **Caveau Domex** | deposito 3×3 | Capienza doppia del Vault vanilla: **2000 per risorsa**. Costo: 250 Domex + 125 torio. |
| **Launch Pad Domex** | trasporto tra settori 3×3 | **Come nella v7**: spedisce 100 risorse (anche miste) ogni 20 s direttamente nel nucleo del settore scelto, **senza piattaforma di atterraggio**; continua anche quando giochi in un altro settore. Senza destinazione aspetta e non perde il carico. Energia 4/tick. Costo: 200 rame, 200 piombo, 140 silicio, 100 titanio, 100 Domex. Sblocco: dopo la Fornace Domex. |
| **Cannone Domex** | torretta **terrestre** | Solo bersagli di terra (`targetAir: false`), lungo raggio (300), proiettili Basic al Domex da 110 danni. Design ispirato al **Longsword** di *Unlimited Armament Works*. |
| **Flak Domex** | torretta **antiaerea** | Solo bersagli in volo (`targetGround: false`), proiettili Flak al Domex che esplodono in schegge. Design ispirato alle torrette missilistiche di *Unlimited Armament Works*. |
| **Swarmer Domex Avanzato** | torretta **a terra e in aria** | Swarmer con **gittata +30%** (312 contro 240), stessa raffica a 4 canne, stessa vita e stessa cadenza. Munizioni: quelle dello Swarmer vanilla (composto esplosivo, piratite, lega di sovratensione) **più il Domex**. Costo: 50 grafite, 40 titanio, 40 silicio, 50 Domex. |
| **Artiglieria Domex** | torretta di artiglieria | Proiettili Domex esplosivi a caduta (140 + schegge 90), gittata ~340, solo terra; raffica da 4 colpi rapidi imprecisi che cadono a grappolo. Sprite da Hail ricolorata. |
| **Torretta Laser Domex** | torretta 3×3 **a terra e in aria** | **Raggio continuo** che trapassa tutti i nemici in linea, gittata 230: 2,5 secondi di fuoco e 1,25 di ricarica. Solo energia (540 al secondo), niente munizioni né acqua. Costo: 300 rame, 150 grafite, 200 silicio, 150 titanio, 200 Domex. Sblocco: dopo la Raffica Domex. |
| **Raffica Domex** | torretta 2×2 **a terra e in aria** | Raffiche di 8 **quadrati fluo rotanti**, gittata 320: a metà strada **esplodono a grappolo** in un ventaglio di schegge. 7 munizioni, ognuna col suo colore: rame, piombo, metaglass (8 schegge), titanio (perfora), Domex (insegue), piratite (incendia), composto esplosivo (area più larga). Costo: 200 rame, 100 grafite, 80 titanio, 120 Domex. Sblocco: dopo il Cannone Domex. |
| **Duo Domex** | torretta 1×1 **a terra e in aria** | **Triangoli fluo rotanti** che esplodono a grappolo a metà strada, gittata 220 (il doppio della Duo). Munizioni: rame, piombo, Domex. Costo: 35 rame, 15 piombo, 12 Domex. Sblocco: dopo la Duo. |
| **Trivella Domex** | trivella 2×2 | `drillTime` 200: **100% più veloce** della trivella pneumatica (400), tier 3 come la pneumatica. Boost con acqua **+60%** (0,0583/frame, come la pneumatica). |
| **Fabbrica Domex** | fabbrica unità 3×3 | Produce solo i tier 1: Camminatore MK-I, Ragno Domex I, Sfera Domex, Drone da Assalto MK-I e Robot da Difesa MK-I. I tier superiori si ottengono con i Ricostruttori Domex condivisi. Sirena rotante (nero/giallo, coni di luce lunghi che si dissolvono) sull'angolo di uscita, accesa solo in produzione. |
| **Ragni Domex I–V** | unità terrestri `legs` | Cloni di Merui/Cleroi/Anthicus/Tecta/Collaris: statistiche vanilla, sprite ricolorati marrone per tier con occhi rossi frontali. Il I dalla fabbrica, II–V dai Ricostruttori Domex condivisi. Il V è 1,5× la taglia vanilla. |
| **Fabbrica Navale Domex** | fabbrica navale 3×3 | Costruisce le navi Domex di tier 1 (si costruisce anche sull'acqua; richiede energia): **Nave Domex MK-I** (attacco: 420 vita, 2 cannoni + laser dei Ragni, velocità 1,2), **Nave Riparatrice Domex MK-I** (supporto: raggio riparatore + piccolo cannone di difesa) e **Nave Posamine Domex MK-I** (cannoncino di difesa; rilascia mine esplosive mentre si muove). Tutte con statistiche sopra le vanilla (Risso/Retusa). Sirena sulla fabbrica. |
| **Fabbrica Aerea Domex** | fabbrica aerea 3×3 | Costruisce il Drone Domex riparatore (12 Domex + rame/piombo, 12 s), richiede energia. Sirena rotante sull'angolo di uscita, accesa solo in produzione. |
| **Drone Domex** | unità volante di supporto | Tipo Flare ma non spara: **segue il giocatore e lo aiuta a costruire** (come un Poly), e intanto cura unità amiche e strutture danneggiate col raggio verde (`RepairBeamWeapon`) |
| **Drone Minatore Domex** | drone minatore volante | Tipo Mono specializzato: scava solo sabbia (`mineItems: [sand]`) e la scarica al core; in idle ripara le strutture vicine |
| **Drone Carbone Domex MK-II** | drone minatore volante tier 2 | Aspetto da Poly vanilla in colori Domex (centro/punte verdi, coda nera); solo carbone, `mineSpeed` 3,5, stiva 20; in idle ripara le strutture vicine. Prodotto direttamente dalla Fabbrica Aerea |
| **Ricostruttori Domex** | ricostruttori 3×3/4×4/5×5/7×7 | Condivisi Camminatori/Ragni/Sfere/**Navi** (attacco e riparatrice)/**Droni da Assalto**/**Robot da Difesa**/**Draghi**, uno per tier: costi secondari per tier (grafite, titanio, plastanio+acqua, torio+acqua) oltre al Domex (150/300/600/1000). Sirena rotante sull'angolo di uscita, accesa solo in lavorazione. |
| **Camminatori Domex MK-I…V** | unità terrestri `legs` | Linea di 5 tier in stile Arkyid (a gambe, “tipo octopod”) con **cannone singolo a lungo raggio** (`mirror: false`): gittata 26–45,5 blocchi (208–364 unità mondo) in scala per tier, danni da 35 a 430, corazza crescente fino a 10. Il MK-V è 1,5× la taglia base. |
| **Droni da Assalto Domex MK-I…V** | unità terrestri `legs` | Quattro zampe, cannone a rotaia e minigun contro terra e aria; **scarica EMP** ad anelli che paralizza unità e torrette nemiche vicine per 5 s (ricarica 15 s). Il I dalla Fabbrica Domex, II–V dai Ricostruttori Domex. |
| **Robot da Difesa Domex MK-I…V** | unità terrestri `tank` | Cingolato lento e molto resistente con testa girevole, due cannoni contro terra e aria e **scudo ad arco neon di 135°** davanti al volto che ferma i proiettili. Il I dalla Fabbrica Domex, II–V dai Ricostruttori Domex. |
| **Drago Domex MK-I…V** | unità volanti `payload` | Raffiche di **impulsi laser neon** contro terra e aria, **trasporto** di risorse (stiva 60–1000) e di blocchi interi (da 2×2 a 5×5, anche contenitori pieni), **esplosione ad area** quando viene distrutto. Il I dalla Fabbrica Aerea Domex, II–V dai Ricostruttori Domex. |
| **Sfere Domex I–V** | unità terrestri rotolanti (hover) | Sfera metallica lucida senza occhi che rotola (rotazione legata a direzione/velocità), corazza 8, nessun'arma: esplode al contatto con nemici/edifici (450 danni, raggio 70). |

Albero tecnologico: i contenuti Domex si innestano sui rami esistenti
(Kiln per item/fornace, `titanium-wall` per i muri, `ripple` per il cannone,
`swarmer` per il flak, `ground-factory` per la fabbrica,
`additive-reconstructor` per il ricostruttore, poi a catena tra le unità).

## Installazione / prova

1. Copia la cartella `domex-mod/` (o lo ZIP `domex-mod.zip`, con `mod.hjson` in radice)
   nella cartella mods del gioco:
   - Windows: `%appdata%\Mindustry\mods\`
   - Linux: `~/.local/share/Mindustry/mods/` · macOS: `~/Library/Application Support/Mindustry/mods/`
   - Steam: `steam/steamapps/common/Mindustry/saves/mods/`
2. In gioco: **Mod** → abilita "Domex" → applica/riavvia se richiesto.
3. Prova rapida: mappa **sandbox** → piazza la **Fornace Domex**, alimenta rame+piombo
   e collegala alla rete elettrica → il Domex deve arrivare nel core.
   Poi muri, torrette (prova rispettivamente su unità di terra e di volo),
   Fabbrica → MK-I → Ricostruttore per salire di tier.

## Aggiornamenti v1.60.1

- **Statistiche dei settori: ora mostrano i Launch Pad Domex** — nella finestra delle statistiche compaiono le risorse spedite e ricevute al minuto, con il settore di destinazione o di partenza.
- **Niente sirena sulle torrette** — tolta dallo Swarmer Domex Avanzato (dava anche un errore nel registro); resta su fabbriche, ricostruttori e blocchi avanzati di produzione.

## Aggiornamenti v1.60.0

- **Nuova: Torretta Laser Domex** — 3×3, raggio continuo arancione che perfora tutto sulla linea e quadratini di plasma dalla bocca; nucleo, canna e cavi si accendono mentre spara. Funziona solo a energia.

## Aggiornamenti v1.59.0

- **Raffica Domex: ora 2×2 e con un nuovo aspetto** — base corazzata, due canne con nastri di munizioni, finestra e bocche che si accendono sparando. Vita 1100 (era 1500); gittata, danni e costo invariati. Le Raffiche 3×3 già costruite vanno ripiazzate.
- **Duo Domex: stesso stile**, con base e doppia canna dedicate.

## Aggiornamenti v1.58.0

- **Drone Domex: ora aiuta a costruire** — segue il giocatore e costruisce con lui mentre ripara ciò che è danneggiato lì vicino. Nuovi comandi: Assisti (di base), Ricostruisci, Ripara.

## Aggiornamenti v1.57.0

- **Nuova: Raffica Domex** — torretta 3×3 a lungo raggio con raffiche di quadrati fluo rotanti che esplodono a grappolo a metà gittata; 7 munizioni con colori ed effetti diversi.
- **Nuova: Duo Domex** — torretta 1×1 a lungo raggio con triangoli fluo rotanti, anche loro a grappolo; spara rame, piombo e Domex.

## Aggiornamenti v1.56.0

- **Nuovo: Launch Pad Domex** — trasporto di risorse tra settori con le regole della versione 7: consegna diretta nel nucleo, niente piattaforma di atterraggio, risorse miste. Le piattaforme vanilla non cambiano.

## Aggiornamenti v1.55.1

- **Domex Planet: 15% di ondate in meno** per catturare un settore (nel settore di partenza 51 invece di 60). Vale anche per le partite già iniziate. I settori con base nemica non cambiano.

## Aggiornamenti v1.55.0

- **Robot da Difesa**: nuova testa con casco liscio e occhio unico ciano in fronte.
- **Draghi Domex**: nuovo volto con **visore rosso che pulsa** al posto dei due occhi ciano; colore della squadra sulla placca in fronte.

## Aggiornamenti v1.54.3

- **Robot da Difesa e Draghi**: colori riportati alla **palette Domex** (rame, bronzo e marrone scuro), come fabbriche, muri e cannoni; anche i cingoli.

## Aggiornamenti v1.54.2

- **Robot da Difesa**: tolte del tutto le orbite dei vecchi occhi, chiuse da due piastre del casco. Resta solo l'occhio ciano in fronte.

## Aggiornamenti v1.54.1

- **Robot da Difesa**: spenti i due occhi del volto, ora ha un **occhio unico ciano in fronte** che pulsa lentamente come quelli dei Droni da Assalto.

## Aggiornamenti v1.54.0

- **Robot da Difesa e Draghi Domex MK-I…V**: nuovo aspetto in **bronzo e sabbia**, coerente con le altre unità Domex. Statistiche, armi, scudo, trasporto ed esplosione invariati.

## Aggiornamenti v1.53.4

- **Camminatori Domex MK-I…V**: aggiunta l'ombra a terra con la sagoma completa, come Ragni e Droni da Assalto.

## Aggiornamenti v1.53.3

- **Ragni Domex I–V**: aggiunta l'ombra a terra con la sagoma completa (corpo e zampe in movimento), come i Droni da Assalto.

## Aggiornamenti v1.53.2

- **Navi**: ombra grigia del gioco disattivata con l'impostazione corretta (`drawSoftShadow`), compatibile con la build 160.9.
- **Suoni delle navi**: ripristinati gli spari di Nave Domex MK-III, MK-IV e MK-V e della Riparatrice MK-III (usavano nomi di suoni non più esistenti).

## Aggiornamenti v1.53.1

- **Robot da Difesa**: corretti i cingoli e il neon, che apparivano come cornici grigie ondeggianti sopra l'unità (finivano nel livello degli scudi animati del gioco).

## Aggiornamenti v1.53.0

- **Drago Domex MK-I…V** (nuova linea volante): vita 400/900/2200/5200/12000, raffiche di 3 **impulsi laser neon** contro terra e aria. Il MK-I esce dalla **Fabbrica Aerea Domex** (22 Domex, 40 rame, 30 piombo, 15 s), dal MK-II al MK-V si sale nei **Ricostruttori Domex** condivisi.
- **Trasporto**: stiva da 60/120/250/500/1000 risorse e carico di blocchi interi fino a 2×2/2×2/3×3/4×4/5×5 (contenitori e depositi pieni compresi), con i comandi di carico, scarico e giro continuo del gioco.
- **Esplosione neon** quando viene distrutto: danneggia unità ed edifici nemici vicini, mai gli alleati.

## Aggiornamenti v1.52.0

- **Robot da Difesa Domex MK-I…V** (nuova linea cingolata): vita 900/1600/3800/9000/22000, corazza 6/8/11/14/18, due cannoni contro **terra e aria**. Il MK-I esce dalla **Fabbrica Domex** (25 Domex, 60 rame, 40 piombo, 18 s), dal MK-II al MK-V si sale nei **Ricostruttori Domex** condivisi.
- **Scudo ad arco neon arancione di 135°** davanti al volto: ferma i proiettili (non i laser continui), resistenza 400/800/1800/4000/9000, si ricarica da solo; se cede riparte dopo circa 8 secondi. Gira con la testa: fianchi e retro sono scoperti.
- **Movimento**: cingoli animati in base alla strada fatta, tracce e polvere a terra; testa e scudo puntano il nemico anche mentre i cingoli vanno altrove. Occhi ciano che pulsano e ombra a terra.

## Aggiornamenti v1.51.4

- **Droni da Assalto**: aggiunta l'**ombra a terra** con la sagoma completa (corpo, armi e zampe in movimento) e gli **occhi che pulsano** lentamente e alternati: quando il grande si accende il piccolo si spegne (ciclo di 4 secondi).

## Aggiornamenti v1.51.3

- **Droni da Assalto**: zampe aperte a **X** (circa 45°). Tolto `legStraightness: 0.75`, che schiacciava i piedi in orizzontale.

## Aggiornamenti v1.51.2

- **Droni da Assalto**: zampe rifatte sul riferimento di Daniele, viste dall'alto: blocchi squadrati, giunti con pistoni a vista, piastra al ginocchio e pinza a due punte; posa quasi dritta in diagonale (`legStraightness: 0.75`).

## Aggiornamenti v1.51.1

- **Droni da Assalto**: la scarica EMP ora blocca per 5 secondi anche le **torrette nemiche** nel raggio (e parte anche se nel raggio c'è solo una torretta). Gli altri edifici non sono colpiti.

## Aggiornamenti v1.51.0

- **Droni da Assalto Domex MK-I…V** (nuova linea terrestre a 4 zampe): cannone a rotaia a destra e minigun a sinistra, colpiscono **terra e aria**. Il MK-I esce dalla **Fabbrica Domex** (18 Domex, 45 rame, 25 piombo, 14 s), dal MK-II al MK-V si sale nei **Ricostruttori Domex** condivisi.
- **Scarica EMP**: quando un'unità nemica entra nel raggio (90/105/125/150/190 unità mondo per tier) il drone emette anelli concentrici azzurri che **paralizzano per 5 secondi** (ferma e senza sparare) tutte le unità nemiche nel raggio; ricarica **15 secondi**. Gli edifici non sono colpiti.
- Statistiche per tier: vita 620/1050/2500/5800/15000, corazza 3/5/6/8/10 (vita poco sotto i Ragni). Corpo e armi dalla concept fornita da Daniele, zampe ridisegnate in vista dall'alto: `tools/genera_sprite_droni_assalto.py`.

## Aggiornamenti v1.50.4

- **Rimossi i 4 Ricostruttori Navali Domex**: le navi Domex (attacco e riparatrice) si aggiornano ora nei **Ricostruttori Domex terrestri** (MK-II, MK-III, MK-IV, MK-V), gli stessi di Camminatori, Ragni e Sfere, come nel gioco originale. Per far uscire la nave sull'acqua il ricostruttore va posato sulla terra o sull'acqua bassa con l'uscita rivolta verso l'acqua (non si posa sull'acqua profonda). Descrizioni delle navi aggiornate; tolti blocchi, sprite e testi dei ricostruttori navali.

## Aggiornamenti v1.50.3

- **Fabbrica Navale Domex**: rimosso il **rame** dai costi di produzione delle tre navi T1 (`nave-domex-t1`, `nave-riparatrice-domex-t1`, `nave-posamine-domex-t1`), così richiedono solo **Domex, piombo e metaglass**.

## Aggiornamenti v1.50.4

- **Rimossi i 4 Ricostruttori Navali Domex**: le navi Domex (attacco e riparatrice) si aggiornano ora nei **Ricostruttori Domex terrestri** (MK-II, MK-III, MK-IV, MK-V), gli stessi di Camminatori, Ragni e Sfere, come nel gioco originale. Per far uscire la nave sull'acqua il ricostruttore va posato sulla terra o sull'acqua bassa con l'uscita rivolta verso l'acqua (non si posa sull'acqua profonda). Descrizioni delle navi aggiornate; tolti blocchi, sprite e testi dei ricostruttori navali.

## Aggiornamenti v1.50.3

- **Fabbrica Navale Domex**: il costo di costruzione ora richiede solo **vetro metallico (120) e Domex (20)**, senza più rame e piombo.

## Aggiornamenti v1.50.2

- **Restyling Ragni Domex I–V**: gradiente **grigio–bianco** con **striature Domex effetto tigre** simmetriche, occhi rossi ravvivati e contorno scuro pulito da 1 px (`outlines: false`), così si distinguono subito dai Camminatori.
- **Restyling Camminatori Domex MK-I…V**: palette bronzo Domex ad alto contrasto (più leggibile su MK-IV e MK-V), ombre acciaio caldo, accenti rame/oro sui tier alti e contorno scuro 1 px (`outlines: false`). Aggiornati **68 sprite** complessivi (`tools/genera_sprite_ragni_camminatori.py`).

## Aggiornamenti v1.50.1

- **Correzione controllo manuale armi navali**: su tutte le navi Domex (`nave-domex-t1..t5`, `nave-riparatrice-domex-t1..t5`, `nave-posamine-domex-t1`) aumentato `shootCone` a `30°` e `rotateSpeed` dei cannoni, abilitato `rotate: true` con `shootCone: 30` anche sui laser (che prima sparavano solo con lo scafo perfettamente dritto) e impostato `alternate: false` sulle batterie doppie così sparano insieme senza buchi di fuoco.

## Aggiornamenti v1.50.0

- **Navi Domex T2–T5 (attacco e riparatrice)**: aggiunte 8 nuove unità navali con scala e corazza crescenti fino al tier ammiraglia MK-V (`nave-domex-t2..t5` e `nave-riparatrice-domex-t2..t5`), sprite pixel art evoluti dai design T1 v3 (`tools/genera_sprite_navi_t2_t5.py`) e ombra blu-notte uniforme su tutta la flotta.
- **4 Ricostruttori Navali Domex** (`ricostruttore-navale-domex` 3×3, `-t3` 4×4, `-t4` 5×5, `-t5` 7×7): blocchi galleggianti (`floating: true`) con strisce blu navali e sirena rotante, collegati in tech tree alla `Fabbrica Navale Domex` per far salire di tier le navi d'attacco e riparatrici da MK-I a MK-V.

## Aggiornamenti v1.49.14

- **Nuovo sprite delle mine (variante B)**: sostituita la piastra esagonale disegnata via codice con uno sprite pixel art `32×32` (`sprites/mina-domex.png`) a disco corazzato con 8 piastre radiali bronzo/acciaio, coordinato alle nuove navi T1 v3. Mantenuti l'ombra scura sull'acqua e il nucleo arancio pulsante. Script: `tools/genera_sprite_mina.py`.

## Aggiornamenti v1.49.13

- **Restyling navi T1 (sprite v3)**: nuovi sprite pixel art `70×78` ricavati dai concept v2 con simmetria speculare, palette compatta e contorno scuro pulito da 1 px (`outlines: false` invariato). Abbinamento: **Nave Domex MK-I** ← Cannoniera C, **Nave Riparatrice MK-I** ← Supporto A (pinze anteriori), **Nave Posamine MK-I** ← Supporto C (4 alloggiamenti a poppa). Script: `tools/genera_sprite_navi_v3.py`.

## Aggiornamenti v1.49.12

- **Navi T1**: contorno automatico del gioco **tolto del tutto** (`outlines: false`), al posto del bordo marrone sottile della v1.49.11. Restano il bordo scuro disegnato nello sprite e l'ombra scura sull'acqua.

## Aggiornamenti v1.49.11

- **Navi T1**: tolto l'alone grigio attorno agli scafi. Era il contorno automatico del gioco (grigio 565666, spesso 3 px): ora è marrone scuro come il bordo dello sprite e spesso 2 px (`outlineColor: 241a12`, `outlineRadius: 2`). L'ombra scura sull'acqua resta.

## Aggiornamenti v1.49.10

- **Navi T1**: tre sagome di nuovo ben diverse (attacco a punta di freccia con ali, riparatrice larga e tondeggiante, posamine a chiatta), mantenendo i dettagli nuovi (striscia blu, pannelli arancio, luci di ruolo, cupola, mine a poppa).
- **Ombra**: l'ombra grigia vanilla resta tolta; al suo posto un'ombra **più scura**, blu-notte, disegnata dallo script sotto lo scafo (due passate leggermente sfalsate).

## Aggiornamenti v1.49.9

- **Navi T1**: tolta l'ombra grigia vanilla attorno agli scafi (`drawShadow: false`).

## Aggiornamenti v1.49.8

- **Sprite delle tre navi T1 ridisegnati da zero** (non più ricolorati da Risso/Retusa): scafo a prua appuntita con bordo scuro morbido (disegnato con supersampling), striscia blu centrale come sulle fabbriche, pannelli arancio, luce di ruolo (rossa attacco, verde riparatrice, gialla posamine). Riparatrice con cupola e croce verde, posamine con tre mine esagonali a poppa. Le basi delle armi sono allineate alle posizioni reali di cannoni e laser. Dimensione invariata (70x78): il gioco disegna 1 pixel = 1/4 di unità, quindi più pixel renderebbero le navi più grandi. Script: `tools/genera_sprite_navi_v2.py`.

## Aggiornamenti v1.49.7

- **Mine della Nave Posamine**: aspetto definitivo scelto da Daniele: **piastra esagonale** bassa color Domex con sei borchie arancio, ombra a terra e nucleo luminoso che pulsa (sostituisce la sfera a punte della v1.49.6). Solo grafica.

## Aggiornamenti v1.49.6

- **Mine della Nave Posamine**: nuovo aspetto (non più puntini gialli): sfera metallica color Domex con 8 punte, ombra a terra e spia rossa che lampeggia (sfasata per ogni mina). Disegnate sotto le unità di terra. Solo grafica, nessun cambio di danno o raggio.

## Aggiornamenti v1.49.5

- **Fabbrica Navale Domex**: strisce **blu** sui quattro lati, stesso stile della Fabbrica Aerea (che le ha verdi).
- **Nave Domex MK-I** (attacco): oltre ai due cannoni monta ora anche il **laser a fuoco rapido dei Ragni Domex** (6 di danno ogni 8 tick, lunghezza 180).

## Aggiornamenti v1.49.4

- **Nave Posamine Domex MK-I**: ora ha anche un cannoncino rotante di difesa (9 di danno ogni 24 tick, gittata 150, aria e terra), uguale a quello della Riparatrice ma con proiettili color Domex. Le mine restano invariate.

## Aggiornamenti v1.49.3

- **Nave Riparatrice Domex MK-I**: ora si può difendere, con un piccolo cannone rotante (9 di danno ogni 24 tick, gittata 150, proiettili verdi), più debole di quello della Nave d'attacco. Il raggio riparatore resta invariato.

## Aggiornamenti v1.49.2

- **Nave Posamine Domex**: una mina ogni **2 secondi** (prima 0,75 s) mentre si muove.

## Aggiornamenti v1.49.1

- **Nave Posamine Domex**: le mine sono ora **permanenti** (restano finché un nemico le fa esplodere) e non collidono con unità ed edifici alleati. Per non appesantire il gioco, al massimo 120 mine attive per squadra: oltre, la più vecchia sparisce senza esplodere.

## Aggiornamenti v1.49.0

- **Fabbrica Navale Domex** (3×3, nuova) con tre navi di tier 1: **Nave Domex MK-I** (attacco: vita 420, corazza 3, velocità 1,2, due cannoni 14 di danno ogni 18 tick, gittata 165), **Nave Riparatrice Domex MK-I** (vita 400, corazza 4, raggio riparatore 1,1 e portata 140) e **Nave Posamine Domex MK-I** (cannoncino di difesa 9 di danno ogni 24 tick; mentre si muove lascia una mina esplosiva ogni 0,75 s, 95 di danno ad area, permanenti, non colpiscono le unità alleate; tetto di sicurezza 120 mine per squadra, oltre la più vecchia viene rimossa). Tutte sopra le statistiche vanilla (Risso: vita 280, velocità 1,1, corazza 2, danno 9 ogni 26; Retusa: vita 270, velocità 0,9, corazza 3, riparazione 0,75). Sprite ricolorati dal Risso/Retusa vanilla (provvisori). Sirena anche sulla fabbrica navale. Le navi non hanno ancora un livello superiore (nessun Ricostruttore navale).

## Aggiornamenti v1.48.1

- **Ottimizzazione script** (nessun cambio di gameplay): sirena delle fabbriche con tipo di blocco in cache (niente confronto di nomi su ogni edificio a ogni frame); sfere e droni minatori cercano l'edificio nemico piu' vicino con l'indice spaziale del gioco invece di scansionare centinaia di tile; errori degli script ora scritti nel log (una volta sola per tipo) invece di essere ignorati; rimossi commenti obsoleti.

## Aggiornamenti v1.48.0

- **Deviatore Domex** (nuovo, 2×2, opzionale): deviatore di troppopieno. L'oggetto prosegue dritto (lato opposto all'ingresso); se davanti è pieno o assente esce dai lati, a turno. Più ingressi su lati diversi, mai indietro. Trasferimento istantaneo (nessun buffer). Per toglierlo: cancellare content/blocks/deviatore-domex.hjson, sprites/deviatore-domex.png, la funzione patchDeviatore in scripts/main.js e le due chiavi nei bundle.
- **Fix sandbox**: sorgenti/vuoti sandbox (oggetti, energia, liquidi, payload) tornano visibili. Il patch che rende i blocchi vanilla visibili su Domex Planet li limitava a quel solo pianeta; ora tocca solo i blocchi che hanno già una lista di pianeti.
- **Fix Deviatore**: file salvato con un carattere invisibile (BOM) che faceva ignorare 	ype: Router.
- **Pressa al Carbone Domex**: rinominata e resa **2× più veloce** (ciclo 90 → 45 tick: consuma e produce il doppio).

## Aggiornamenti v1.47.0

- **Nuova torretta: Swarmer Domex Avanzato** (2×2, a terra e in aria) —
  gittata **+30%** rispetto allo Swarmer (312 invece di 240); cadenza, vita
  (1200), dispersione e raffica a 4 canne identiche al vanilla. Munizioni:
  **le stesse dello Swarmer vanilla** (composto esplosivo, piratite, lega di
  sovratensione, copiate dal gioco, lo Swarmer originale non cambia) **più il
  Domex** (missile a ricerca, 14 + 50 ad area). I proiettili vivono più a
  lungo in proporzione alla nuova gittata. Costo 50 grafite, 40 titanio,
  40 silicio, 50 Domex; si sblocca con lo Swarmer. Avendo "-domex-avanzat"
  nel nome, ha la sirena rotante (accesa mentre spara).

## Aggiornamenti v1.46.10

- **Difficoltà media nei settori di partenza** — il settore 0 parte a minaccia
  0,4 (prima 0,3), sempre senza base nemica. I settori intorno stanno in
  fasce più dure: 0,4-0,5 a 1 salto, 0,5-0,6 a 2 salti, 0,6-0,7 a 3 salti
  (prima massimo 0,35 / 0,45 / 0,55). Nessuna base nemica a 1 salto.
  La dotazione resta di 1000 risorse. Le ondate per catturare il settore
  seguono la minaccia (doppio del valore vanilla: a 0,4 sono 60).

## Aggiornamenti v1.46.9

- **Ondate per catturare il settore raddoppiate** — il contatore va da 0 a 50
  invece che da 0 a 25 (in generale il doppio del valore vanilla, es. 25 -> 50
  a minaccia 0,3). Il valore viene impostato una volta sola: un salvataggio
  già a 50 non viene raddoppiato di nuovo. I settori con base nemica non
  cambiano.

## Aggiornamenti v1.46.8

- **Fix texture rotta in costruzione** — mentre si costruivano le Fornaci
  Domex (normale e avanzata) il gioco mostrava il segnaposto "oh no" al posto
  dello sprite: il drawer personalizzato non forniva l'icona del blocco.
  Ora inoltra anche l'icona al drawer originale.

## Aggiornamenti v1.46.7

- **Partenza dal settore 0** (prima il 170) — il settore 0 parte senza base
  nemica e con minaccia minima (0,3). I settori intorno hanno difficoltà
  adeguata e crescente: entro 1 / 2 / 3 salti la minaccia massima è
  0,35 / 0,45 / 0,55 (mai alzata, mai sotto 0,3), e a 1 salto non ci sono
  basi nemiche (prima, vicino allo 0, c'erano minaccia fino a 0,74 e due
  basi adiacenti). La dotazione di 1000 risorse va ora al settore 0.
  Attenzione: un salvataggio già iniziato sul 170 resta com'è.

## Aggiornamenti v1.46.6

- **Dotazione solo all'avvio del settore 170** — il settore di partenza del
  Domex Planet ora inizia con **1000** di rame, piombo, silicio, grafite e
  metaglass (portati a 1000, non aggiunti). Gli altri settori non ricevono
  nulla. Niente flag nei settings: nessuna riattivazione a seguito di un
  reset delle impostazioni o in altri settori. Sostituisce il vecchio bonus
  di 3000 che era stato rimosso in v1.46.5.

## Aggiornamenti v1.46.5

- **Rimosso il bonus di 3000 risorse** — niente più 3000 silicio, grafite e
  metaglass gratis all'apertura di un settore Domex: i settori partono con
  l'equipaggiamento vanilla. Il vecchio flag `domex-grant-...` nelle
  impostazioni non viene più usato (e il bonus non si riattiva più quando si
  azzerano le impostazioni di gioco).

## Aggiornamenti v1.46.4

- **Trivella Domex: boost con acqua** — ora accetta acqua come consumer
  opzionale (`liquidsBoost: [water/0.0583]`, come la trivella pneumatica
  vanilla): senza acqua funziona come prima, con acqua va **+60% più
  veloce** (`liquidBoostIntensity: 1.6`). Descrizioni EN/IT aggiornate.

## Aggiornamenti v1.46.3

- **Convertitore Domex: output raddoppiato** — da **5 a 10 titanio** per
  ciclo, con gli stessi input (10 Domex + 10 grafite + 10 metaglass +
  energia) e lo stesso tempo (90 tick). Descrizioni EN/IT aggiornate.

## Aggiornamenti v1.46.2

- **Convertitore Domex: fessure blu titanio** — i cinque fori del crafter
  ora sono illuminati in azzurro brillante, come le fessure rosa del
  Convertitore Avanzato ma in statico (nessuna pulsazione animata). La
  sprite pulita è conservata in `tools/convertitore-domex-pristine.png` e
  viene usata anche dal generatore del torio, che resta invariato.

## Aggiornamenti v1.46.1

- **Hitbox delle Sfere calcolata in automatico** — lo script la ricava dal
  diametro disegnato di ogni tier (`SFERA_HITBOX` = 94%): cambiando la
  dimensione di un tier la hitbox segue da sola.

## Aggiornamenti v1.46.0

- **Sfere Domex: hitbox ridotta** — ora il 94% del diametro disegnato
  (prima il 137%): le sfere si avvicinano fino a quasi toccarsi invece di
  respingersi a distanza. L'aumento era servito contro l'incastro sulle
  pareti rialzate, risolto a parte nella modalità strategica.

  | Tier | I | II | III | IV | V |
  |---|---|---|---|---|---|
  | Diametro disegnato | 16 | 24 | 32 | 40 | 48 |
  | Hitbox (prima → ora) | 22 → 15 | 33 → 23 | 44 → 30 | 55 → 38 | 66 → 45 |

## Aggiornamenti v1.45.1

- **Caveau Domex: riflesso dimezzato** — la luce bianca della nuova skin è
  ridotta del 50% e riportata al tono bronzo del materiale
  (`tools\riduci_riflesso_caveau.py`, originale in
  `tools\caveau-domex-originale.png`).

## Aggiornamenti v1.45.0

- **Skin migliorata del Caveau Domex** — solo aspetto: bevel marcato
  chiaro/scuro sui pannelli (rilievo 2D), riflesso bianco fisso e
  gradiente metallico Domex. Statistiche invariate (capienza 2000).

## Aggiornamenti v1.44.0

- **Nuovo Coltivatore Domex Avanzato** (3×3): acqua (0,9/tick) + energia
  (4/tick) → **4 baccelli di spore** ogni 80 tick (3/s), 5 volte il
  coltivatore vanilla con il triplo dei consumi. Bonus su terreno ricco di
  spore come il vanilla. Costo: 150 rame, 100 piombo, 40 metaglass,
  40 silicio, 80 Domex. Ricerca dopo il Coltivatore. Sirena rotante accesa
  solo in produzione.
- **Sirena su tutti i blocchi avanzati** — Fornace, Convertitore e
  Coltivatore; i prossimi blocchi avanzati la avranno automaticamente.
- **Fix pulsazione delle fornaci** — il gradiente giallo al centro di
  Fornace e Fornace Avanzata non veniva mai attivato (variabili `const`
  dentro i cicli, che il motore JS del gioco non aggiorna). Corretti tutti
  i cicli dello script, incluso il filtro dei gruppi spawn anomali.

## Aggiornamenti v1.43.0

- **Nuovo Convertitore Domex Avanzato** (3×3): 15 Domex + 10 grafite +
  5 titanio + acqua (0,1/tick) + energia (4/tick) → **5 torio** ogni 2 s.
  Costo: 400 rame, 250 piombo, 200 grafite, 60 metaglass, 100 titanio,
  120 Domex (niente torio). Ricerca dopo il Convertitore Domex. Luce rosa
  pulsante e sirena rotante, accese solo in produzione.

## Aggiornamenti v1.42.0

- **Nastro Ponte Domex veloce come il Nastro Domex** — portata da 11 a
  15 oggetti/s e attraversamento più rapido (58 tick invece di 74, il tempo
  che il Nastro Domex impiega sulla stessa distanza massima). Il ponte non
  fa più da collo di bottiglia. Portata in blocchi invariata (8).

## Aggiornamenti v1.41.1

- **Ponti Domex più resistenti** — Nastro Ponte e Condotto Ponte Domex:
  vita 160 (4× i 40 dei ponti vanilla) e corazza 3 (vanilla: 0).

## Aggiornamenti v1.41.0

- **Nuovo Condotto Ponte Domex** — come il Nastro Ponte Domex ma per i
  liquidi: trasparente, collega fino a 8 blocchi (contro i 5 del condotto
  a ponte vanilla), capacità 120. Costo: 4 grafite, 8 metaglass, 5 Domex.
  Ricerca dopo il condotto a ponte vanilla.

## Aggiornamenti v1.40.1

- **Drone Domex ripara anche le strutture** — il raggio verde ora cura
  sia le unità amiche sia gli edifici danneggiati nel suo raggio, anche
  quando lo sposti a comando (`targetBuildings: true`).

## Aggiornamenti v1.40.0

- **Nuove Sfere Domex II–V** — linea a 5 tier come Camminatori e Ragni:
  I dalla Fabbrica, II–V dai Ricostruttori Domex condivisi. Diametro
  disegnato 2/3/4/5/6 blocchi (max 6×6), tinta più scura per tier.

  | Tier | Vita | Corazza | Ingombro | Velocità | Esplosione | Raggio |
  |---|---|---|---|---|---|---|
  | I | 900 | 8 | 22 | 2,6 | 450 | 70 |
  | II | 2400 | 10 | 33 | 2,3 | 1000 | 95 |
  | III | 6000 | 13 | 44 | 2,0 | 2200 | 125 |
  | IV | 14000 | 16 | 55 | 1,7 | 4800 | 160 |
  | V | 30000 | 20 | 66 | 1,4 | 10000 | 200 |

  Raggio di attrazione verso i nemici 260→380; dal tier III esplosione
  grande (effetto reattore) e scossa dello schermo crescente.
- **Ombra rotonda più visibile** — sfumata solo sul bordo, 1,45× il
  diametro: ora si vede attorno alla sfera.
- **Sfere sotto le unità a gambe** — corpo e ombre disegnati al layer
  delle unità di terra: Camminatori e Ragni passano sopra le sfere.
- **Nastro Ponte Domex** — aggiunti gli sprite `-end`, `-bridge`, `-arrow`
  mancanti (prima comparivano riquadri "oh no").

## Aggiornamenti v1.39.1

- **Sfera Domex: niente più ombra ottagonale** — l'ombra vanilla sotto la
  sfera è disattivata davvero (prima veniva disegnata la regione "error"
  dell'atlante tinta di scuro); resta solo l'ombra portata sfumata, fissa
  in basso a destra, opposta al riflesso. Spenti anche lo sprite base e il
  contorno grigio vanilla (l'alone ottagonale attorno alla sfera): la sfera
  è disegnata solo dai frame di rotolamento.
- **Sfera Domex: bordi morbidi** — bordo nero schiarito e contorno grigio
  sottile e sfumato come le unità vanilla (tutti i 256 frame + icona). I frame di rotolamento sono ora in un unico
  foglio `sfera-domex-rollsheet.png` (16×16 da 64 px); i vecchi file singoli
  `sfera-domex-roll-D-P.png` restano solo come riserva.
- **Sfera Domex: ombra circolare** — nuova ombra rotonda sfumata centrata
  sotto la sfera (`sfera-domex-groundshadow`), oltre a quella portata.

## Aggiornamenti v1.39.0

- **Nuovi nastri Domex** — Nastro Domex con velocità 1,5× il nastro di
  titanio e Nastro Ponte Domex trasparente con lunghezza 8 blocchi
  (contro i 5 del ponte vanilla).

## Aggiornamenti v1.38.0

- **Nuova unità Sfera Domex** (dalla Fabbrica Domex, nuovo ramo) — sfera
  metallica lucida terrestre senza occhi che **rotola** in movimento
  (animazione 16×16 frame: giunture con rivetti Domex chiari che scorrono
  sulla superficie, cerchio polare rosso, riflesso fisso, ombra morbida
  portata senza anello vanilla), molto corazzata, senza armi:
  **esplode al contatto** con edifici o nemici (450 danni in raggio 70).
  Se viene abbattuta a distanza, non esplode. Se non comandata dal
  giocatore, viene attratta dal nemico più vicino nel raggio (260),
  sterzando intorno a pareti/elevazioni invece di incastrarsi.
- **Droni minatori in fuga** — se un nemico entra nel loro raggio (200)
  e non sono sotto comando manuale, scappano via invece di farsi
  abbattere mentre minano; il mining riprende a zona libera. Da ferma non sfarfalla.

## Aggiornamenti v1.37.0

- **Nuovo Caveau Domex** — deposito 3×3 con capienza doppia rispetto al
  Vault vanilla (2000 per risorsa invece di 1000).
- **Sirena rotante sulla Fornace Domex Avanzata** — stessa sirena di
  fabbriche e ricostruttori, accesa solo mentre la fornace cuoce, sul
  lato opposto al flag di stato.
- **Fix conteggio Domex nella ricerca** — Domex Planet condivide l’albero
  tecnologico di Serpulo: le risorse stoccate nei suoi settori catturati
  contano per sbloccare i blocchi (es. Caveau Domex).

## Aggiornamenti v1.36.0

- **Droni minatori: riparazione in idle** — Minatore (sabbia) e Carbone
  MK-II hanno un raggio riparatore per le strutture: in idle (o fermi su
  comando manuale) riparano gli edifici danneggiati vicini. Il mining
  resta invariato.

## Aggiornamenti v1.35.0

- **Frantoio Domex: accetta anche il piombo** — macina 2 rottami da
  2 rame **oppure** 2 piombo (consumo alternativo, a ciclo).
- **Bonus risorse settori Domex** — alla prima apertura di un settore
  Domex il nucleo riceve 3000 silicio, 3000 grafite e 3000 metaglass
  (una volta per settore).

## Aggiornamenti v1.34.0

- **Macinatore/Frantoio: output raddoppiato** — 2 rottami → 2 sabbia e
  2 rame → 2 rottami per ciclo (consumi invariati).
- **Pressa al Carbone: carbone triplicato** — 3 carbone per ciclo
  (consumi invariati).

## Aggiornamenti v1.33.0

- **Domex Planet senza campagna** — nessun preset (niente tutorial):
  si parte dal settore 170 generato facile e tutti gli altri settori si
  scoprono giocando, nessuno bloccato da requisiti missione. Menù
  costruzione non più legato alle missioni campagna. Generazione e
  ondate **vanilla** (niente rimescolamento/raddoppio: semplificazione
  dopo un crash legato al generatore esteso).
- **Fix menù costruzione su Domex Planet** — i contenuti ora sono
  "mostrabili" anche su questo pianeta (prima il menù risultava vuoto);
  tech tree di Serpulo invariato.
- **Progressione senza requisito nucleo** — i settori adiacenti a quelli
  catturati sono sbarcabili senza il vincolo "Core: Foundation Required"
  (ottenibile solo con le missioni preset, assenti su questo pianeta).
- **Cromia Domex del pianeta** — atmosfera, nuvole e colori della sfera
  in tonalità bronzo/marrone nella schermata di selezione dei settori.

## Aggiornamenti v1.32.0

- **Nuovo pianeta Domex Planet** — clone di Serpulo con tutta la campagna
  (stessi preset missione). I settori generati (non campagna) hanno i
  contenuti rimescolati casualmente e ondate + nemici di tier 1 raddoppiati.
  L'albero tecnologico non è toccato: resta quello di Serpulo.

## Aggiornamenti v1.31.0

- **Sirena rotante anche sulla Fabbrica Aerea Domex** — stessa sirena delle
  altre fabbriche e dei Ricostruttori: angolo di uscita, coni lunghi,
  accesa solo mentre produce droni.

## Aggiornamenti v1.30.0

- **Camminatore MK-V ridotto del 25%** — come il Ragno V, ora 1,5× la taglia
  base (sprite, raggio 34,5, gambe e montaggi ridotti; armi invariate).
- **Artiglieria Domex: raffica da 4 colpi** — spara 4 proiettili rapidi in
  sequenza con scarsa precisione (`inaccuracy` 10): cadono a grappolo intorno
  al bersaglio.

## Aggiornamenti v1.29.0

- **Ragno Domex V ridotto del 25%** — ora 1,5× la taglia vanilla (sprite,
  raggio corpo 66, gambe e montaggio arma ridotti di conseguenza).
- **Laser del Ragno V più spesso del doppio** — spessore da 10 a 20,
  gittata invariata a 480.

## Aggiornamenti v1.28.0

- **Ragno Domex V: laser più spesso e più lungo** — spessore del fascio da
  8 a 10, gittata aumentata del 50% (320 → 480). Danno invariato.

## Aggiornamenti v1.27.0

- **Camminatore MK-V e Ragno Domex V raddoppiati** — sprite, raggi corpi,
  gambe e basi gambe (e punti di montaggio armi) del doppio; statistiche di
  combattimento invariate. Attenzione: ora sono enormi, serve spazio libero
  intorno al Ricostruttore MK-V per farli uscire.
- **Sirena rotante su tutti i Ricostruttori Domex** — stessa sirena della
  Fabbrica (angolo di uscita, accesa solo durante la ricostruzione).

## Aggiornamenti v1.26.0

- **Fabbrica Domex: coni della sirena triplicati** — i due coni di luce gialla
  trasparenti sono ora tre volte più lunghi (frame 54×54, corpo invariato),
  sempre accesi solo in produzione.

## Aggiornamenti v1.25.0

- **Fabbrica Domex: sirena raddoppiata e accesa solo in produzione** — ora
  12×12 pixel, sull'angolo di uscita opposto; i 2 coni di luce gialla sono
  trasparenti e si dissolvono verso l'esterno ruotando con la sirena.
  Animazione spenta (niente luce) se la fabbrica non produce, accesa appena
  va in produzione.

## Aggiornamenti v1.24.0

- **Fabbrica Domex: sirena rotante sull'angolo di uscita** — piccola sirena
  6×6 pixel animata (12 frame): corpo diviso in 4 settori (+) nero/giallo
  sfumati, con 2 coni di luce gialla rotanti in direzione opposta.

## Aggiornamenti v1.23.0

- **Pressa al Carbone: costo di costruzione senza grafite** — richiede
  60 rame + 30 rottami (prima: 60 rame + 30 grafite).

## Aggiornamenti v1.22.0

- **Macinatore/Frantoio Domex: nuovo aspetto stile Polverizzatore** — sprite
  del Polverizzatore vanilla ricolorati in palette Domex (Frantoio più scuro)
  con la stessa animazione dell'originale: anello centrale che ruota mentre
  macina (`-rotator`, velocità 2) sotto la copertura `-top`. Sostituisce il
  motivo con tacche/anello della v1.21.1.

## Aggiornamenti v1.21.1

- **Macinatore/Frantoio: nuovo aspetto e costi senza Domex** — sprite col motivo
  richiesto (tacche ai bordi + anello centrale, Frantoio in versione scura);
  costruzione con solo rame e piombo (niente Domex nei requisiti).

## Aggiornamenti v1.21.0

- **Macinatore Domex (1×1, senza energia)**: macina 2 rottami in 1 sabbia (75 tick).
- **Nuovo Frantoio Domex (1×1, senza energia)**: macina 2 rame in 1 rottami (60 tick).

## Aggiornamenti v1.20.0

- **Fornace Domex Avanzata potenziata**: acqua ridotta a 0,04/tick (come le
  presse vanilla a basso consumo) e output triplicato a **9 Domex a ciclo**;
  aggiunta la pulsazione gialla sul piccolo cerchio centrale come la fornace
  base (anelli JSON + gradiente JS condiviso).

## Aggiornamenti v1.19.0

- **Convertitore Domex più veloce**: `craftTime` 180 → 90 tick e
  `itemCapacity` 40 (buffer per non bloccare i nastri in entrata).
- **Nuova Pressa al Carbone** (2×2, senza energia): sabbia+rame → carbone.
- **Nuova Fornace Domex Avanzata** (3×3): rame+piombo+acqua+energia →
  **3 Domex a ciclo** (stesso tempo ciclo della fornace base).

## Aggiornamenti v1.18.1

- **Tier 1 sempre sbloccati**: Ragno Domex I e Camminatore MK-I ora hanno
  `alwaysUnlocked: true` come i tier superiori — in campagna/settore il menu
  fabbrica filtra per unità sbloccate e il Ragno I non lo era nei salvataggi.

## Aggiornamenti v1.18.0

- **Bilanciamento costi dei Ricostruttori Domex condivisi**: oltre al Domex
  (150/300/600/1000), ora richiedono risorse secondarie per tier —
  **tier II: +100 grafite**, **tier III: +80 titanio**,
  **tier IV: +100 plastanio + acqua**, **tier V: +100 torio + acqua**.

## Aggiornamenti v1.17.0

- **Ragni Domex metallici**: corpi e zampe ora in acciaio (grigio freddo
  desaturato, chiaro→scuro per tier; zampe in acciaio scuro) per distinguerli
  nettamente dai Camminatori marroni. Zampe a punta su tutta la linea
  (segmenti e basi in forma Collaris), occhi rossi frontali invariati.

## Aggiornamenti v1.16.2

- **Ragno MK-IV rifatto sul MK-III**: corpo e cellula ora usano lo sprite
  dell'Anthicus (MK-III) scalato alla taglia del IV con la sua tonalità più
  scura — linea visiva coerente e distinta dai Camminatori (prima il corpo
  Tecta ricolorato somigliava loro).

## Aggiornamenti v1.16.1

- **Zampe a punta su tutti i Ragni Domex**: i segmenti zampa usano la forma
  allungata con punta del Collaris (prima il MK-IV aveva zampe squadrate).
- **Laser Ragni IV–V più grossi e lunghi**: IV `width` 4,5→7, gittata
  240→275; V `width` 5→8, gittata 280→320.

## Aggiornamenti v1.16.0

- **Ricostruttori Domex condivisi Camminatori/Ragni**: eliminati i Ricostruttori
  Ragno separati; i quattro Ricostruttori Domex (3×3→7×7) accettano ora anche
  le coppie dei Ragni (I→II a II→V), stessi consumi Domex (150/300/600/1000).

## Aggiornamenti v1.15.3

- **Ricostruttori Ragno sempre sbloccati anche come blocchi**
  (`alwaysUnlocked: true`): in campagna/settore compaiono nel menu di
  costruzione senza ricerca, così il Ragno I non finisce per sbaglio nel
  Ricostruttore Domex dei Camminatori (che lo rifiuta correttamente).

## Aggiornamenti v1.15.2

- **Bugfix ingresso Ragni nei ricostruttori**: i Ragni II–V ora hanno
  `alwaysUnlocked: true` (il ricostruttore accetta un'unità solo se il tier
  successivo è sbloccato; i Camminatori lo erano già nei salvataggi, i Ragni no).

## Aggiornamenti v1.15.1

- **Zampe dei Ragni Domex marrone molto scuro**: segmenti, piedi, giunti e basi
  dipinti quasi neri per tutti i tier; corpo e cellula mantengono la scala
  chiaro→scuro per tier.

## Aggiornamenti v1.15.0

- **Laser a fuoco rapido sui Ragni Domex**: niente più cannoni/missili —
  ogni Ragno ha un `LaserBulletType` arancio/giallo con ricarica 8–12 tick
  (danni 6→30 a colpo, gittata 180→280 unità mondo dai tier I a V).

## Aggiornamenti v1.14.0

- **Fabbrica Domex solo tier 1**: produce Camminatore MK-I e Ragno Domex I.
  I Ragni II–V si ottengono con i nuovi **Ricostruttori Ragno II–V**
  (3×3→7×7, consumi Domex 150/300/600/1000), come già accade per i Camminatori.

## Aggiornamenti v1.13.0

- **Ragni Domex (cloni dei ragni di Erekir)**: Merui→Cleroi→Anthicus→Tecta→Collaris
  diventano i nostri **Ragno Domex I–V** (statistiche vanilla, armi semplificate
  in stile cannone/missili/artiglieria, sprite ricolorati marrone per tier con
  occhi rossi frontali). Sostituiscono le unità vanilla nei piani della Fabbrica
  Domex: rimossi patch `alwaysUnlocked` e script di sblocco/non più necessari.

## Aggiornamenti v1.12.2

- **Ragni di Erekir visibili in fabbrica anche con regole di pianeta**:
  lo script rimuove Merui/Cleroi/Anthicus/Tecta/Collaris dai `bannedUnits`
  del mondo corrente (il filtro del menu fabbrica è
  `unlockedNow() && !isBanned()`), oltre alla patch `alwaysUnlocked` di v1.12.1.

## Aggiornamenti v1.12.1

- **Ragni di Erekir visibili in fabbrica anche in campagna**: patch vanilla
  (`alwaysUnlocked: true`) su Merui/Cleroi/Anthicus/Tecta/Collaris — il menu
  di produzione mostra solo le unità sbloccate, e quelle di Erekir non lo
  erano senza averle ricercate sul pianeta Erekir.

## Aggiornamenti v1.12.0

- **Fabbrica Domex produce anche i ragni vanilla di Erekir**: Merui, Cleroi,
  Anthicus, Tecta e Collaris aggiunti come piani (costi in Domex scalati per
  tier: 15/40/90/220/450 Domex). Sono le unità vanilla originali, nessun
  contenuto nuovo necessario.

## Aggiornamenti v1.11.0

- **Solo Drone Carbone MK-II**: eliminati il Drone Carbone MK-I e il
  Ricostruttore Aereo Domex. La Fabbrica Aerea produce direttamente il MK-II
  tier 2 (20 Domex + 35 rame + 20 piombo, 15 s).

## Aggiornamenti v1.10.0

- **Drone Carbone a due tier**: la Fabbrica Aerea produce il **MK-I** (tier 1,
  `mineTier` 2); il nuovo **Ricostruttore Aereo Domex** (3×3, consuma 40 Domex)
  lo trasforma nel **MK-II** — aspetto da Poly vanilla (tier 2) in colori Domex
  come il drone sabbia (centro e punte anteriori verdi, coda nera), `mineSpeed`
  3,5 e stiva 20.

## Aggiornamenti v1.9.1

- **Bugfix Drone Carbone**: `mineTier` 1 → **2** (il carbone ha durezza 2:
  con tier 1 il MinerAI lo escludeva e il drone restava in idle).
  Coda (retro) del drone carbone dipinta di nero, solo punte anteriori verdi.

## Aggiornamenti v1.9.0

- **Minatori specializzati, niente switching**: rimossa la logica di
  bilanciamento sabbia/carbone. Il Drone Minatore Domex scava **solo sabbia**,
  nuovo **Drone Carbone Domex** (terzo piano della Fabbrica Aerea) scava
  **solo carbone**; se il loro minerale non esiste sulla mappa restano in
  idle vicino al core (comportamento MinerAI vanilla, nessuna logica custom).

## Aggiornamenti v1.8.3

- **Bugfix bilanciamento minatori**: il loop usava `Groups.unit.size` (metodo,
  non campo) e non iterava mai i droni. Ora usa `Groups.unit.each(...)`:
  verificato in simulazione headless (core con 300 sabbia → stance coal).

## Aggiornamenti v1.8.1

- **Bilanciamento sabbia/carbone dei Droni Minatori** (script, isteresi ±200):
  se la sabbia nel core supera il carbone di oltre 200 i droni scavando carbone;
  se il carbone supera la sabbia di oltre 200 tornano a scavare sabbia; nella
  fascia centrale mantengono l'ultimo obiettivo, alternando i carichi.

## Aggiornamenti v1.8.0

- **Nuovo Drone Minatore Domex** (secondo piano della Fabbrica Aerea): volante
  stile Mono vanilla (marrone Domex con nucleo e punte verdi), ma specializzato:
  `mineItems: [sand, coal]` — cerca e scava **solo sabbia e carbone** e li
  scarica al core, esattamente come il Mono. Costo: 10 Domex + 20 rame + 15 piombo, 11 s.

## Aggiornamenti v1.7.0

- **Nuova Fabbrica Aerea Domex (3×3)**: produce **Droni Domex** (unità volanti
  tier 1 tipo Flare, marrone Domex con accenti verdi su ali, cabina e pad fabbrica).
  Costo drone: 12 Domex + 25 rame + 10 piombo, 12 s. Richiede energia (1,2/tick).
- **Drone Domex riparatore**: non spara — con `RepairBeamWeapon` cerca l'unità
  amica danneggiata più vicina e la ripara (36 HP/s + 0,8% salute max/s,
  raggio ~115), ideale al seguito dei Camminatori.

## Aggiornamenti v1.6.2

- **Occhi rossi ricollocati sulla fronte vera**: lo sprite delle unità legs ha il
  davanti in alto (non a destra): i 4 occhi ora sono in fila orizzontale sulla
  parte anteriore della testa, ben separati, come i ragni veri.

## Aggiornamenti v1.6.1

- **Occhi rossi dei Camminatori riposizionati**: ora sono quattro occhi frontali
  a ventaglio sul bordo anteriore della testa, ben separati tra loro
  (prima erano un gruppetto compatto sul lato destro del corpo).

## Aggiornamenti v1.6.0

- **Fabbrica Domex ora richiede energia** (consumo 1,5/tick).
- **Boost raffreddamento su tutte le torrette Domex** (Cannone, Flak, Artiglieria):
  con acqua la cadenza aumenta del **+100%**, con criofuido di circa **+200%**
  (formula vanilla: consumo 0,25 × heatCapacity × moltiplicatore 10;
  acqua 0,4 → +100% esatto, criofuido 0,9 → +225%).
- **Nuova Trivella Domex**: `drillTime` 200 contro i 400 della trivella pneumatica
  (**100% più veloce**), stesso tier 3. Costo: 120 rame, 80 piombo, 60 grafite, 30 Domex.
- **Nuova torretta Artiglieria Domex**: proiettili esplosivi a caduta da 140 danni
  (schegge 90), gittata ~340, ricarica lenta ma con lo stesso boost raffreddamento.
- **Occhi rossi ai Camminatori**: 4 piccoli occhi rossi frontali (come i ragni)
  disegnati sugli sprite corpo di ogni tier, visibili anche nelle icone `-full`.

## Aggiornamenti v1.5.0

- **Gittata cannoni Camminatori +30%**: 26 → 45,5 blocchi dai tier I a V
  (lifetime 26/30,875/35,75/40,625/45,5 a velocità 8).
- **Flak Domex: cadenza raddoppiata** (`reload` 55 → 27,5 tick).
- **Consumo Domex dei ricostruttori aumentato**: 150 / 300 / 600 / 1000 per gli
  upgrade a MK-II / MK-III / MK-IV / MK-V. Fabbrica Domex invariata.
- **Nuovo blocco Convertitore Domex (3×3)**: consuma 10 Domex + 10 grafite +
  10 metaglass (e energia) e produce **5 titanio** ogni 3 s. Costo: 250 rame,
  150 piombo, 100 grafite, 40 Domex. Ricerca dopo la Fornace Domex.
- **Camminatore MK-I più piccolo**: sprite ridimensionato (scala 0,42),
  `hitSize` 11 → 9, zampe più corte (`legLength` 19 → 15).

## Aggiornamenti v1.4.4

- **Icone torrette nel menu corrette**: sprite Cannone/Flak portati a **64×64 esatti**
  (blocco 2×2 = size×32 come i vanilla; prima 80px e 52px venivano tagliati/spostati
  nella generazione dell'icona). La Flak mantiene il contenuto più piccolo (48px
  centrati nel canvas) così resta visivamente più compatta in gioco.

## Aggiornamenti v1.4.3

- **Icone menu dei Camminatori v2**: le `-full` sono ora ritagli quadrati centrali
  del corpo scalati a riempire la cella (margini 4 px su 64), come le icone vanilla.
  La prima versione era scalata per larghezza e restava piccola/alta nel menu.

## Aggiornamenti v1.4.2

- **Icone dei Camminatori nel menu di costruzione corrette**: aggiunti sprite
  `-full` dedicati (contenuto ritagliato e centrato su canvas 64×64), così le
  icone nel menu Units sono centrate e a riempimento come quelle vanilla
  (prima il gioco usava lo sprite del corpo con i suoi margini trasparenti).

## Aggiornamenti v1.4.1

- **Gittata del cannone ridotta e proporzionale al tier**: da 20 blocchi (MK-I)
  a 35 blocchi (MK-V), in scala lineare (lifetime 20/23,75/27,5/31,25/35 a
  velocità 8). Prima era 45–60 blocchi. Il lanciafiamme resta a 95–135 unità.

## Aggiornamenti v1.4.0

- **Lanciafiamme a corto raggio su tutti i Camminatori**, in aggiunta al cannone:
  seconda arma gemella frontale (`ContinuousFlameBulletType`, come il lanciafiamme
  vanilla) con status *burning*, solo bersagli di terra. Gittata 95→135 e danno
  1,6→17 per tier (DPS ~19→~204 a bruciapelo, circa il 65–90% del cannone).

## Aggiornamenti v1.3.3

- **Consumo di Domex ai ricostruttori (proporzionale al tier)**, come i consumi item
  dei ricostruttori vanilla: ogni upgrade consuma Domex all'ingresso del blocco —
  **15** (MK-II), **30** (MK-III), **60** (MK-IV), **120** (MK-V). La capacità di
  stoccaggio si adatta da sola (2× il consumo); alimentare con nastri di Domex.

## Aggiornamenti v1.3.2

- **Colore dei Camminatori per tier**: MK-I chiaro (marrone sabbia), ogni upgrade
  più scuro e saturo, fino al **MK-V marrone profondo**. Rigenerati tutti gli sprite
  unità (corpo, cellula, gambe) con scala di luminosità decrescente per tier.

## Aggiornamenti v1.3

- **Ricostruttori separati per tier (come i vanilla)**: il Ricostruttore Domex
  esistente ora fa solo **MK-I → MK-II**; aggiunti **Ricostruttore Domex MK-III**
  (MK-II → MK-III, 4×4), **MK-IV** (MK-III → MK-IV, 5×5) e **MK-V**
  (MK-IV → MK-V, 7×7), in catena di ricerca uno dopo l'altro.
- **Fornace: pulsazione ripristinata e limitata al cerchio centrale** — sistema ibrido:
  piccoli `DrawPulseShape` da JSON (radiusScl ≤ 0,30, sempre attivi quando produce)
  + gradiente oscillante chiaro→scuro→chiaro da `scripts/main.js` sopra di essi.

## Aggiornamenti v1.2

- **Fornace Domex — pulsazione solo sul cerchio centrale**: drawer custom in
  `scripts/main.js` (lato client). Piccolo cerchio centrale con gradiente giallo
  (arancio scuro ai bordi → giallo chiaro al centro) che oscilla chiaro → scuro → chiaro
  nel tempo, visibile solo mentre la fornace produce. Rimossi gli anelli grandi precedenti.
- **Fornace più veloce**: `craftTime` 120 → 90 tick (1 Domex ogni 1,5 s invece di 2 s).

## Aggiornamenti v1.1

- **Fornace Domex — animazione**: il cerchio centrale ora pulsa con anelli concentrici
  giallo-bianco → giallo → arancione (drawer `DrawMulti` + `DrawPulseShape`), visibili
  **solo mentre la fornace sta producendo** (il loro spessore è legato al `warmup` del blocco).
- **Flak Domex più piccola**: sprite ridotto da 80×80 a 52×52 px (ingombro del blocco invariato: 2×2).
- **Proiettili dei Camminatori più spessi**: larghezza 8→16 e altezza 18→34 dal MK-I al MK-V
  (prima larghezza di default 5: sembravano una linea di 1 pixel).

## Note di bilanciamento / da testare in gioco

- Valori scelti “a tavolino” seguendo i parametri vanilla (vita muri titanio,
  ricetta e potenza in stile Kiln, statistiche Arkyid per le unità): vanno provati
  sul campo e ritoccati, soprattutto DPS dei Camminatori e costo/velocità della fornace.
- Le unità `legs` usano gli sprite gambe/cellula generati dagli sprite Arkyid
  ricolorati e scalati per tier (script: `../tools/genera_sprite_domex.py`).
- Nota sintassi: in `ricostruttore-domex.hjson` il campo `upgrades` usa array
  annidati multilinea, validi per il parser HJSON (modificato) di Mindustry —
  la stessa forma usata dalle mod JSON reali — ma rifiutati dai parser HJSON
  "standard" (es. la libreria Python `hjson`). Non è un errore della mod.
- In multiplayer, tutti i giocatori devono avere la stessa versione della mod
  (`hidden: false`, perché aggiunge contenuti di gameplay).

## Crediti

Sprite derivati per ricolorazione da asset vanilla di Mindustry (GPL-3.0, Anuken):
Kiln, muri in titanio, Ripple (cannone), Swarmer (flak), Ground Factory,
Additive Reconstructor, Arkyid e icona titanio. Design delle due torrette
ispirato a *Unlimited Armament Works*.
