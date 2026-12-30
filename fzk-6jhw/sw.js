// Service Worker: hält die App offline verfügbar (Network-First, Cache als Rückfall)
// und liefert manuell offline gespeicherte PDFs aus.

// Für die dev-Vorschau ersetzt .github/workflows/pages.yml die Cache-Namen durch eine Fassung mit "-dev",
// damit sich Produktiv-App und Vorschau auf derselben Domain nicht gegenseitig die Caches löschen.
const CACHE_PREFIX = 'loeschstoff-academy-fzk-v';
// Nach jeder Änderung an Skripten, Styles oder Daten hochzählen, damit installierte Apps die neue Version laden
const CACHE_NAME = 'loeschstoff-academy-fzk-v217';
// Eigener Cache für PDFs ("Offline speichern" in js/app.js); passt nicht zum Präfix und bleibt bei Updates erhalten
const PDF_CACHE_NAME = 'loeschstoff-academy-fzk-pdfs-v1';
// Dateien, die beim Installieren vorab gespeichert werden (neue Dateien hier ergänzen).
// Skripte und Styles mit genau denselben Adressen (inkl. ?v=) wie in index.html; npm test prüft das.
// Dazu gehören alle Bilder der Anleitung (assets/hilfe, js/app-help.js); npm test prüft, dass keins fehlt.
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css?v=59',
  './data/defaultConfig.js?v=10',
  './data/defaultDocuments.js?v=9',
  './data/defaultCatalogs.js?v=16',
  './data/vehicle-rc1.js?v=2',
  './data/vehicle-rc2.js?v=6',
  './data/vehicle-rc3.js?v=5',
  './data/vehicle-rc4.js?v=26',
  './data/vehicle-rc5.js?v=6',
  './data/vehicle-rc6.js?v=6',
  './data/vehicle-g1.js?v=6',
  './data/vehicle-g2.js?v=9',
  './data/vehicle-mzf-gr.js?v=4',
  './data/vehicle-hab-g1.js?v=4',
  './data/vehicle-hab-g2.js?v=3',
  './data/vehicle-hab-kabine.js?v=1',
  './data/vehicle-hab-aussen.js?v=2',
  './data/vehicle-mzf-kabine.js?v=4',
  './data/vehicle-klappfach.js?v=3',
  './data/vehicle-lf-g1.js?v=8',
  './data/vehicle-lf-g3.js?v=7',
  './data/vehicle-lf-g5.js?v=4',
  './data/vehicle-lf-klappfach-links.js?v=6',
  './data/vehicle-lf-g2.js?v=7',
  './data/vehicle-lf-g4.js?v=6',
  './data/vehicle-lf-g6.js?v=6',
  './data/vehicle-lf-klappfach-rechts.js?v=7',
  './data/vehicle-lf-gr.js?v=8',
  './data/vehicle-lf-haspel-standard.js?v=5',
  './data/vehicle-lf-haspel-wasser.js?v=1',
  './data/vehicle-lf-unterbau.js?v=5',
  './data/vehicle-lf-kabine.js?v=4',
  './data/vehicle-lf-dach.js?v=2',
  './data/vehicle-lf-dachbox-links.js?v=1',
  './data/vehicle-lf-dachbox-rechts.js?v=1',
  './data/vehicle-kabine.js?v=5',
  './data/fahrzeug-gw.js?v=13',
  './data/fahrzeug-mzf.js?v=4',
  './data/fahrzeug-hab.js?v=4',
  './data/fahrzeug-lf.js?v=13',
  './js/storage-validator.js?v=1',
  './js/storage.js?v=51',
  './js/app.js?v=102',
  './js/app-exports.js?v=15',
  './js/app-help.js?v=13',
  './js/vehicle-3d.js?v=49',
  './js/vehicle-models-rc1.js?v=1',
  './js/vehicle-models-rc2.js?v=4',
  './js/vehicle-models-rc3.js?v=6',
  './js/vehicle-models-rc4.js?v=3',
  './js/vehicle-models-rc5.js?v=2',
  './js/vehicle-models-rc6.js?v=4',
  './js/vehicle-models-g2.js?v=9',
  './js/vehicle-models-mzf.js?v=7',
  './js/vehicle-models-g1.js?v=9',
  './js/vehicle-models-kabine.js?v=10',
  './js/vehicle-models-lf.js?v=2',
  './js/vehicle-models-mzf-kabine.js?v=4',
  './js/vehicle-models-hab.js?v=14',
  './js/vehicle-models-lf-links.js?v=9',
  './js/vehicle-models-lf-rechts.js?v=10',
  './js/vehicle-models-zubehoer.js?v=1',
  './js/vehicle-models-lf-heck.js?v=8',
  './js/vehicle-logo.js?v=1',
  './js/vehicle-models-lf-kabine.js?v=7',
  './js/vehicle-body-gw.js?v=12',
  './js/vehicle-body-mzf.js?v=4',
  './js/vehicle-body-hab.js?v=6',
  './js/vehicle-body-lf.js?v=10',
  './js/app-vehicles.js?v=53',
  './js/lib/three-0.159.0.min.js',
  './assets/geraete/alu-handles.webp',
  './assets/geraete/alu-rings.webp',
  './assets/geraete/area-light.webp',
  './assets/geraete/axe-long.webp',
  './assets/geraete/ball-valve.webp',
  './assets/geraete/barrier-stakes-7.webp',
  './assets/geraete/barrier-stakes.webp',
  './assets/geraete/barrier-tapes-2.webp',
  './assets/geraete/barrier-tape-red-white.webp',
  './assets/geraete/barrier-tape.webp',
  './assets/geraete/battery-fan.webp',
  './assets/geraete/bay-cab.webp',
  './assets/geraete/bay-flap.webp',
  './assets/geraete/bay-g1-swing.webp',
  './assets/geraete/bay-g1.webp',
  './assets/geraete/bay-g2.webp',
  './assets/geraete/bay-hab-g1.webp',
  './assets/geraete/bay-hab-g2.webp',
  './assets/geraete/bay-mzf-cab.webp',
  './assets/geraete/bay-mzf-rear.webp',
  './assets/geraete/bin-bags.webp',
  './assets/geraete/binder-cans-row.webp',
  './assets/geraete/binder-cans-stack.webp',
  './assets/geraete/binder-cans.webp',
  './assets/geraete/binder-fleece.webp',
  './assets/geraete/black-reel.webp',
  './assets/geraete/blue-crate.webp',
  './assets/geraete/bolt-cutter.webp',
  './assets/geraete/bottle-jack-blue.webp',
  './assets/geraete/bottle-jack.webp',
  './assets/geraete/bow-saw.webp',
  './assets/geraete/breathing-apparatus-2.webp',
  './assets/geraete/breathing-apparatus-racked-2.webp',
  './assets/geraete/breathing-apparatus.webp',
  './assets/geraete/broom-heads.webp',
  './assets/geraete/buckets.webp',
  './assets/geraete/cable-ties.webp',
  './assets/geraete/canister-spout.webp',
  './assets/geraete/car-first-aid.webp',
  './assets/geraete/chainsaw.webp',
  './assets/geraete/check-valve.webp',
  './assets/geraete/chemical-gloves.webp',
  './assets/geraete/chemical-suit-set.webp',
  './assets/geraete/chemical-tape.webp',
  './assets/geraete/club-hammer.webp',
  './assets/geraete/combi-can.webp',
  './assets/geraete/command-vest.webp',
  './assets/geraete/coupling-wrenches-2.webp',
  './assets/geraete/crate-hab-1.webp',
  './assets/geraete/crate-hab-2.webp',
  './assets/geraete/crate-hab-3.webp',
  './assets/geraete/crate-hab-4.webp',
  './assets/geraete/crate-hab-5.webp',
  './assets/geraete/crate-hab-6.webp',
  './assets/geraete/crate-mzf-cable.webp',
  './assets/geraete/crate-mzf-vests.webp',
  './assets/geraete/crowbar.webp',
  './assets/geraete/defibrillator.webp',
  './assets/geraete/dish-soap-bottle.webp',
  './assets/geraete/dish-soap.webp',
  './assets/geraete/disposable-gloves.webp',
  './assets/geraete/drain-covers.webp',
  './assets/geraete/drill-case.webp',
  './assets/geraete/drip-trays.webp',
  './assets/geraete/duct-fan.webp',
  './assets/geraete/duct-tape.webp',
  './assets/geraete/ducts.webp',
  './assets/geraete/dustpan-set.webp',
  './assets/geraete/dustpan-sets.webp',
  './assets/geraete/edge-rider.webp',
  './assets/geraete/electric-chainsaw.webp',
  './assets/geraete/emergency-backpack.webp',
  './assets/geraete/emergency-bag.webp',
  './assets/geraete/escape-hood-bag-large.webp',
  './assets/geraete/escape-hood-bag-long.webp',
  './assets/geraete/escape-hood-bag.webp',
  './assets/geraete/exhaust-hose.webp',
  './assets/geraete/extinguisher-co2-small.webp',
  './assets/geraete/extinguisher-co2.webp',
  './assets/geraete/extinguisher-foam.webp',
  './assets/geraete/extinguisher-powder.webp',
  './assets/geraete/fall-arresters-2.webp',
  './assets/geraete/feed-cable.webp',
  './assets/geraete/fire-beaters.webp',
  './assets/geraete/fire-blanket.webp',
  './assets/geraete/fixed-reel.webp',
  './assets/geraete/flash-lights.webp',
  './assets/geraete/flashers-slim.webp',
  './assets/geraete/flashers-yellow.webp',
  './assets/geraete/foam-head.webp',
  './assets/geraete/foil-ducts.webp',
  './assets/geraete/folded-signs.webp',
  './assets/geraete/folding-basin.webp',
  './assets/geraete/folding-signs.webp',
  './assets/geraete/forestry-helmet.webp',
  './assets/geraete/fuel-can.webp',
  './assets/geraete/generator-case.webp',
  './assets/geraete/generator.webp',
  './assets/geraete/glove-carton.webp',
  './assets/geraete/grinder-case.webp',
  './assets/geraete/guy-sets.webp',
  './assets/geraete/halligan-maul.webp',
  './assets/geraete/halligan.webp',
  './assets/geraete/hammer.webp',
  './assets/geraete/hand-lamp.webp',
  './assets/geraete/hand-lamps-2.webp',
  './assets/geraete/hand-radio-analog.webp',
  './assets/geraete/hand-radio.webp',
  './assets/geraete/hand-radios-2.webp',
  './assets/geraete/hand-radios-3.webp',
  './assets/geraete/head-immobilizer.webp',
  './assets/geraete/hollow-nozzle-c.webp',
  './assets/geraete/hose-b-20.webp',
  './assets/geraete/hose-c-5.webp',
  './assets/geraete/hose-c-basket.webp',
  './assets/geraete/hose-ropes-3.webp',
  './assets/geraete/hose-straps-2.webp',
  './assets/geraete/hoses-c-20.webp',
  './assets/geraete/hydrant-key-red.webp',
  './assets/geraete/hydrant-key.webp',
  './assets/geraete/hydraulic-unit.webp',
  './assets/geraete/ice-scraper-set.webp',
  './assets/geraete/lift-control.webp',
  './assets/geraete/lifting-bag-kit.webp',
  './assets/geraete/light-bridge.webp',
  './assets/geraete/light-control.webp',
  './assets/geraete/manhole-hooks.webp',
  './assets/geraete/manifold-levers.webp',
  './assets/geraete/manifold-wheels.webp',
  './assets/geraete/masks-2.webp',
  './assets/geraete/mast-light.webp',
  './assets/geraete/onboard-tools.webp',
  './assets/geraete/orange-cable.webp',
  './assets/geraete/phase-changer.webp',
  './assets/geraete/placeholder.webp',
  './assets/geraete/plastic-sheet.webp',
  './assets/geraete/pressure-hoses-b.webp',
  './assets/geraete/pressure-hoses-c.webp',
  './assets/geraete/pulley-block.webp',
  './assets/geraete/radiator-mat.webp',
  './assets/geraete/rescue-cutter.webp',
  './assets/geraete/rescue-ram-long.webp',
  './assets/geraete/rescue-ram-short.webp',
  './assets/geraete/rescue-ropes-2.webp',
  './assets/geraete/rescue-ropes-3.webp',
  './assets/geraete/rescue-ropes-row-3.webp',
  './assets/geraete/rescue-spreader.webp',
  './assets/geraete/room-mzf.webp',
  './assets/geraete/rope-bags.webp',
  './assets/geraete/round-slings.webp',
  './assets/geraete/rubber-boots.webp',
  './assets/geraete/safety-vests-7.webp',
  './assets/geraete/saw-jacket.webp',
  './assets/geraete/saw-trousers-black.webp',
  './assets/geraete/saw-trousers.webp',
  './assets/geraete/scrub-brush.webp',
  './assets/geraete/shackles.webp',
  './assets/geraete/shoe-covers.webp',
  './assets/geraete/shovels.webp',
  './assets/geraete/side-brushes.webp',
  './assets/geraete/sill-adapter.webp',
  './assets/geraete/slide-hab.webp',
  './assets/geraete/slide-mzf.webp',
  './assets/geraete/small-axe.webp',
  './assets/geraete/snow-shovel.webp',
  './assets/geraete/spare-bottles-2.webp',
  './assets/geraete/wheel-chock-steel.webp',
  './assets/geraete/generator-hab.webp',
  './assets/geraete/fuel-canister.webp',
  './assets/geraete/bottle-jack-light.webp',
  './assets/geraete/warning-triangles-yellow-2.webp',
  './assets/geraete/hand-radios-hab-3.webp',
  './assets/geraete/bay-hab-outside.webp',
  './assets/geraete/bay-hab-cab.webp',
  './assets/geraete/room-hab.webp',
  './assets/geraete/spare-clothes.webp',
  './assets/geraete/spider-straps.webp',
  './assets/geraete/spineboard.webp',
  './assets/geraete/splinter-set.webp',
  './assets/geraete/splitting-maul.webp',
  './assets/geraete/spreader.webp',
  './assets/geraete/squeegee-heads.webp',
  './assets/geraete/squeegees.webp',
  './assets/geraete/stab-pack.webp',
  './assets/geraete/staging-sheet.webp',
  './assets/geraete/standpipe-b.webp',
  './assets/geraete/stop-paddle.webp',
  './assets/geraete/stop-paddles-2.webp',
  './assets/geraete/strap-crate.webp',
  './assets/geraete/straps.webp',
  './assets/geraete/street-brooms.webp',
  './assets/geraete/stretcher-folded.webp',
  './assets/geraete/stretcher-strap-set.webp',
  './assets/geraete/submersible-pump-large.webp',
  './assets/geraete/submersible-pump-small.webp',
  './assets/geraete/support-bag.webp',
  './assets/geraete/sweeper.webp',
  './assets/geraete/tape-dispenser.webp',
  './assets/geraete/telescopic-ladder.webp',
  './assets/geraete/telescopic-rod.webp',
  './assets/geraete/thl-box.webp',
  './assets/geraete/tool-bag.webp',
  './assets/geraete/tow-ball.webp',
  './assets/geraete/tow-cable.webp',
  './assets/geraete/traffic-cones-6.webp',
  './assets/geraete/traffic-cones.webp',
  './assets/geraete/tray-mzf.webp',
  './assets/geraete/tripod-single.webp',
  './assets/geraete/tripods.webp',
  './assets/geraete/tub-trolley.webp',
  './assets/geraete/turbo-fan.webp',
  './assets/geraete/underground-hydrant-key.webp',
  './assets/geraete/utility-rope.webp',
  './assets/geraete/vacuum-kit.webp',
  './assets/geraete/vehicle-gw.webp',
  './assets/geraete/vehicle-hab.webp',
  './assets/geraete/vehicle-lf.webp',
  './assets/geraete/bay-lf-roof.webp',
  './assets/geraete/bay-lf-box-left.webp',
  './assets/geraete/bay-lf-box-right.webp',
  './assets/geraete/section-ladders-4.webp',
  './assets/geraete/extension-ladder-3.webp',
  './assets/geraete/hose-bridges-4.webp',
  './assets/geraete/water-cannon-lf.webp',
  './assets/geraete/heat-suits-2.webp',
  './assets/geraete/hygiene-box.webp',
  './assets/geraete/spare-clothes-6.webp',
  './assets/geraete/foam-pipe-combi.webp',
  './assets/geraete/ladder-connector.webp',
  './assets/geraete/monitor-stand.webp',
  './assets/geraete/brooms-red-2.webp',
  './assets/geraete/shovels-red-3.webp',
  './assets/geraete/spade-t.webp',
  './assets/geraete/dung-hooks-2.webp',
  './assets/geraete/squeegees-blue-3.webp',
  './assets/geraete/cab-support-pole.webp',
  './assets/geraete/tow-bar.webp',
  './assets/geraete/anchor-bag.webp',
  './assets/geraete/fire-beaters-fan-4.webp',
  './assets/geraete/ceiling-hook.webp',
  './assets/geraete/vehicle-mzf.webp',
  './assets/geraete/vest-breathing-control.webp',
  './assets/geraete/vest-group-leader.webp',
  './assets/geraete/vest-incident-commander.webp',
  './assets/geraete/vest-platoon-leader.webp',
  './assets/geraete/waders.webp',
  './assets/geraete/warning-lights-2.webp',
  './assets/geraete/warning-lights-upright-2.webp',
  './assets/geraete/warning-triangle-case.webp',
  './assets/geraete/warning-triangle-cases-2.webp',
  './assets/geraete/warning-triangle.webp',
  './assets/geraete/water-ramp.webp',
  './assets/geraete/wet-vacuum.webp',
  './assets/geraete/wheel-chocks.webp',
  './assets/geraete/winch-case.webp',
  './assets/geraete/wool-blankets-2.webp',
  './assets/geraete/wool-blankets-3.webp',
  './assets/geraete/yellow-reel.webp',
  './assets/geraete/yellow-reels.webp',
  './assets/geraete/bay-lf-g1.webp',
  './assets/geraete/slide-lf-g1-top.webp',
  './assets/geraete/slide-lf-g1-middle.webp',
  './assets/geraete/slide-lf-g1-bottom.webp',
  './assets/geraete/bay-lf-g3.webp',
  './assets/geraete/slide-lf-g3.webp',
  './assets/geraete/bay-lf-g5.webp',
  './assets/geraete/slide-lf-g5.webp',
  './assets/geraete/bay-lf-flap-left.webp',
  './assets/geraete/tubs-grey-2.webp',
  './assets/geraete/escape-hoods-6.webp',
  './assets/geraete/vacuum-mattress.webp',
  './assets/geraete/pulley-kit-bag.webp',
  './assets/geraete/fall-arrest-sack.webp',
  './assets/geraete/basket-stretcher.webp',
  './assets/geraete/stretchers-grey-2.webp',
  './assets/geraete/climbing-helmets-4.webp',
  './assets/geraete/crowbars-2.webp',
  './assets/geraete/door-case-tools.webp',
  './assets/geraete/door-case-machine.webp',
  './assets/geraete/sledge-hammer.webp',
  './assets/geraete/hose-pack-c.webp',
  './assets/geraete/barrier-stakes-iron-10.webp',
  './assets/geraete/tow-cable-box.webp',
  './assets/geraete/fire-axe.webp',
  './assets/geraete/toolbox-blue.webp',
  './assets/geraete/repeater-case.webp',
  './assets/geraete/fan-trolley.webp',
  './assets/geraete/wood-crate.webp',
  './assets/geraete/breathing-apparatus-sides-2.webp',
  './assets/geraete/jump-cushion.webp',
  './assets/geraete/smoke-curtains-2.webp',
  './assets/geraete/smoke-curtains-2-set.webp',
  './assets/geraete/smoke-curtain-open.webp',
  './assets/geraete/spare-bottles-rack-6.webp',
  './assets/geraete/filter-box.webp',
  './assets/geraete/suction-hoses-4.webp',
  './assets/geraete/traffic-cones-lying-5.webp',
  './assets/geraete/flash-lights-row-4.webp',
  './assets/geraete/pump-crate.webp',
  './assets/geraete/hose-baskets-long-4.webp',
  './assets/geraete/hose-b-roll.webp',
  './assets/geraete/hose-b-yellow.webp',
  './assets/geraete/hose-b-light.webp',
  './assets/geraete/foam-tank.webp',
  './assets/geraete/saw-trousers-lf-green.webp',
  './assets/geraete/saw-trousers-lf-black.webp',
  './assets/geraete/pressure-valve-b.webp',
  './assets/geraete/adapter-b-c.webp',
  './assets/geraete/bay-lf-g2.webp',
  './assets/geraete/slide-lf-g2-top.webp',
  './assets/geraete/slide-lf-g2-middle.webp',
  './assets/geraete/slide-lf-g2-bottom.webp',
  './assets/geraete/bay-lf-g4.webp',
  './assets/geraete/bay-lf-g6.webp',
  './assets/geraete/slide-lf-g6-extinguishers.webp',
  './assets/geraete/slide-lf-g6-wall.webp',
  './assets/geraete/slide-lf-g4-tank.webp',
  './assets/geraete/bay-lf-flap-right.webp',
  './assets/geraete/rescue-saw.webp',
  './assets/geraete/sabre-saw-case.webp',
  './assets/geraete/tripod-folded.webp',
  './assets/geraete/forestry-helmets-2.webp',
  './assets/geraete/cutoff-saw.webp',
  './assets/geraete/cable-reels-blue-2.webp',
  './assets/geraete/delta-box.webp',
  './assets/geraete/hand-truck.webp',
  './assets/geraete/fuel-canisters-2.webp',
  './assets/geraete/generator-11.webp',
  './assets/geraete/light-bridge-steel.webp',
  './assets/geraete/foam-cans-3.webp',
  './assets/geraete/wet-vacuum-trolley.webp',
  './assets/geraete/rope-hose-holders-5.webp',
  './assets/geraete/hose-rolls-4.webp',
  './assets/geraete/foam-attachment.webp',
  './assets/geraete/hydro-shield.webp',
  './assets/geraete/hollow-nozzles-c-3.webp',
  './assets/geraete/foam-inductor.webp',
  './assets/geraete/manhole-hooks-chain-2.webp',
  './assets/geraete/nozzles-bm-2.webp',
  './assets/geraete/ball-valve-c-d.webp',
  './assets/geraete/hygiene-tap.webp',
  './assets/geraete/hand-crank.webp',
  './assets/geraete/bay-lf-gr.webp',
  './assets/geraete/slide-lf-gr.webp',
  './assets/geraete/bay-lf-chassis.webp',
  './assets/geraete/collecting-piece.webp',
  './assets/geraete/blind-cap-a.webp',
  './assets/geraete/suction-strainer.webp',
  './assets/geraete/hose-short-yellow.webp',
  './assets/geraete/utility-ropes-2.webp',
  './assets/geraete/coupling-wrench.webp',
  './assets/geraete/coupling-wrenches-3.webp',
  './assets/geraete/hose-reel-standard.webp',
  './assets/geraete/hose-reel-water.webp',
  './assets/geraete/hose-reel-loaded.webp',
  './assets/geraete/wheel-chocks-row-2.webp',
  './assets/geraete/room-lf.webp',
  './assets/geraete/bay-lf-cab.webp',
  './assets/geraete/lid-lf-bench-1.webp',
  './assets/geraete/lid-lf-bench-2.webp',
  './assets/geraete/stop-paddles-rack-2.webp',
  './assets/geraete/hand-radios-lf-3.webp',
  './assets/geraete/hand-radios-black-3.webp',
  './assets/geraete/flasher-wall.webp',
  './assets/geraete/gas-detector-station.webp',
  './assets/geraete/function-vests-7.webp',
  './assets/geraete/breathing-apparatus-seats-3.webp',
  './assets/geraete/rescue-ropes-7.webp',
  './assets/geraete/hand-lamps-charger-3.webp',
  './assets/geraete/thermal-camera.webp',
  './assets/geraete/scba-control-board.webp',
  './assets/geraete/alarm-spare-glass.webp',
  './assets/geraete/masks-net-3.webp',
  './assets/geraete/folded-signs-4.webp',
  './assets/geraete/work-gloves-4.webp',
  './assets/geraete/safety-vests-bag-9.webp',
  './assets/geraete/bolt-cutter-small.webp',
  './assets/geraete/crowbar-small.webp',
  './assets/geraete/barrier-tapes-flat-2.webp',
  './assets/geraete/wool-blanket.webp',
  './assets/geraete/chemical-tape-1.webp',
  './assets/geraete/ffp2-carton.webp',
  './assets/geraete/overalls-6.webp',
  './assets/geraete/axe-orange.webp',
  './assets/geraete/bolt-cutter-tubes.webp',
  './assets/geraete/bow-saw-steel.webp',
  './assets/geraete/flashers-orange-2.webp',
  './assets/geraete/wheel-chocks-white-2.webp',
  './assets/geraete/reel-frame-standard.webp',
  './assets/geraete/reel-frame-water.webp',
  './assets/geraete/reel-hoses-yellow.webp',
  './assets/geraete/reel-hoses-white.webp',
  './assets/geraete/reel-cover.webp',
  './assets/geraete/reel-crank.webp',
  './assets/geraete/air-hose-black.webp',
  './assets/geraete/air-hose-red.webp',
  './assets/geraete/air-hose-yellow.webp',
  './assets/geraete/basin-ropes-4.webp',
  './assets/geraete/basket-stretcher-set.webp',
  './assets/geraete/bit-ratchet-set.webp',
  './assets/geraete/c-hose-yellow.webp',
  './assets/geraete/cable-puller.webp',
  './assets/geraete/chain-box.webp',
  './assets/geraete/chain-oil.webp',
  './assets/geraete/chainsaw-lf-set.webp',
  './assets/geraete/chainsaw-set.webp',
  './assets/geraete/chemical-suit-orange.webp',
  './assets/geraete/chemical-suit-set-set.webp',
  './assets/geraete/chisels-2.webp',
  './assets/geraete/claw-bar.webp',
  './assets/geraete/cleaning-cloth.webp',
  './assets/geraete/cluster-hooks-2.webp',
  './assets/geraete/combi-can-set.webp',
  './assets/geraete/combi-spout.webp',
  './assets/geraete/cordless-drill.webp',
  './assets/geraete/cut-gloves.webp',
  './assets/geraete/cutoff-saw-set.webp',
  './assets/geraete/cutoff-tool-pouch.webp',
  './assets/geraete/cutter-knife.webp',
  './assets/geraete/cutting-discs.webp',
  './assets/geraete/cylinder-puller.webp',
  './assets/geraete/defibrillator-batteries-2.webp',
  './assets/geraete/defibrillator-set.webp',
  './assets/geraete/diamond-disc.webp',
  './assets/geraete/disc-tools.webp',
  './assets/geraete/door-case-machine-set.webp',
  './assets/geraete/door-case-tools-set.webp',
  './assets/geraete/drill-bit-box.webp',
  './assets/geraete/drill-case-set.webp',
  './assets/geraete/edge-covers.webp',
  './assets/geraete/edge-guard.webp',
  './assets/geraete/electric-chainsaw-set.webp',
  './assets/geraete/electrodes-adult.webp',
  './assets/geraete/electrodes-child.webp',
  './assets/geraete/escape-hood-pouch.webp',
  './assets/geraete/evacuation-mat.webp',
  './assets/geraete/fall-arresters-2-set.webp',
  './assets/geraete/fall-arresters-pair.webp',
  './assets/geraete/felling-wedges-2.webp',
  './assets/geraete/felling-wedges-alu-2.webp',
  './assets/geraete/ffp-masks-2.webp',
  './assets/geraete/ffp-masks-4.webp',
  './assets/geraete/floor-nozzle.webp',
  './assets/geraete/folded-signs-4-set.webp',
  './assets/geraete/folded-signs-set.webp',
  './assets/geraete/folding-basin-set.webp',
  './assets/geraete/folding-rule.webp',
  './assets/geraete/folding-sign-open.webp',
  './assets/geraete/folding-signs-set.webp',
  './assets/geraete/full-view-goggles.webp',
  './assets/geraete/glass-punch.webp',
  './assets/geraete/glass-saw.webp',
  './assets/geraete/grinder-case-set.webp',
  './assets/geraete/ground-pegs-3.webp',
  './assets/geraete/guy-ropes-3.webp',
  './assets/geraete/hammer-black.webp',
  './assets/geraete/hammer-red.webp',
  './assets/geraete/hand-pump.webp',
  './assets/geraete/hex-keys.webp',
  './assets/geraete/hollow-nozzle-red.webp',
  './assets/geraete/hook-knife.webp',
  './assets/geraete/hose-clamps.webp',
  './assets/geraete/hose-pack-c-set.webp',
  './assets/geraete/insulating-tapes.webp',
  './assets/geraete/key-t-handle.webp',
  './assets/geraete/lifting-bag-controller.webp',
  './assets/geraete/lifting-bag-kit-set.webp',
  './assets/geraete/lifting-bag-small.webp',
  './assets/geraete/lifting-bags-large-2.webp',
  './assets/geraete/lock-picks-10.webp',
  './assets/geraete/mains-cable.webp',
  './assets/geraete/manifold-c-cc.webp',
  './assets/geraete/manifold-levers-set.webp',
  './assets/geraete/manifold-wheels-set.webp',
  './assets/geraete/marker-pen.webp',
  './assets/geraete/metal-drills.webp',
  './assets/geraete/milling-bits.webp',
  './assets/geraete/milling-tool.webp',
  './assets/geraete/multimeter.webp',
  './assets/geraete/open-wrenches-2.webp',
  './assets/geraete/open-wrenches.webp',
  './assets/geraete/opening-sheets-2.webp',
  './assets/geraete/packing-tape.webp',
  './assets/geraete/pin-punches.webp',
  './assets/geraete/pipe-pliers.webp',
  './assets/geraete/pliers-combi-blue.webp',
  './assets/geraete/pliers-combi-red.webp',
  './assets/geraete/pliers-cut-blue.webp',
  './assets/geraete/pliers-cut-red.webp',
  './assets/geraete/pliers-needle-bent.webp',
  './assets/geraete/pliers-needle.webp',
  './assets/geraete/pliers-pincer.webp',
  './assets/geraete/pliers-round.webp',
  './assets/geraete/pocket-torch.webp',
  './assets/geraete/power-cable-prcd.webp',
  './assets/geraete/pressure-regulator.webp',
  './assets/geraete/pry-bars-3.webp',
  './assets/geraete/pull-screws-3.webp',
  './assets/geraete/puller-pouch.webp',
  './assets/geraete/pump-crate-set.webp',
  './assets/geraete/repeater-antenna.webp',
  './assets/geraete/repeater-batteries-2.webp',
  './assets/geraete/repeater-case-set.webp',
  './assets/geraete/repeater-charger.webp',
  './assets/geraete/repeater-handset.webp',
  './assets/geraete/repeater-speaker.webp',
  './assets/geraete/rescue-cloth-red.webp',
  './assets/geraete/rescue-cloth-white.webp',
  './assets/geraete/rescue-knife.webp',
  './assets/geraete/rescue-ropes-7-set.webp',
  './assets/geraete/rescue-saw-set.webp',
  './assets/geraete/rescue-scissors.webp',
  './assets/geraete/ring-wrenches.webp',
  './assets/geraete/rope-ratchet.webp',
  './assets/geraete/sabre-blades.webp',
  './assets/geraete/sabre-saw-case-set.webp',
  './assets/geraete/sabre-saw.webp',
  './assets/geraete/safety-goggles-2.webp',
  './assets/geraete/safety-goggles.webp',
  './assets/geraete/saw-tool-pouch.webp',
  './assets/geraete/scoop-stretcher.webp',
  './assets/geraete/screwdriver-bit.webp',
  './assets/geraete/screwdrivers-cross-2.webp',
  './assets/geraete/screwdrivers-flat-4.webp',
  './assets/geraete/screwdrivers-flat-5.webp',
  './assets/geraete/side-cutter.webp',
  './assets/geraete/spatula.webp',
  './assets/geraete/splinter-set-set.webp',
  './assets/geraete/splinter-shield-square.webp',
  './assets/geraete/splinter-shield-triangle.webp',
  './assets/geraete/step-drill.webp',
  './assets/geraete/strainer-guard.webp',
  './assets/geraete/stretcher-sling.webp',
  './assets/geraete/suction-hand-tube.webp',
  './assets/geraete/suction-hose-black.webp',
  './assets/geraete/suction-hose-grey.webp',
  './assets/geraete/suction-strainer-set.webp',
  './assets/geraete/suction-tube-nozzle.webp',
  './assets/geraete/suction-tubes-2.webp',
  './assets/geraete/support-bag-set.webp',
  './assets/geraete/support-struts-3.webp',
  './assets/geraete/support-wedge.webp',
  './assets/geraete/tape-measure.webp',
  './assets/geraete/tape-sling.webp',
  './assets/geraete/thl-box-set.webp',
  './assets/geraete/toolbox-blue-set.webp',
  './assets/geraete/tow-cable-box-set.webp',
  './assets/geraete/tow-shackles-2.webp',
  './assets/geraete/triangle-key.webp',
  './assets/geraete/trim-lever.webp',
  './assets/geraete/tripod-folded-set.webp',
  './assets/geraete/tripod-single-set.webp',
  './assets/geraete/under-suit-blue.webp',
  './assets/geraete/vacuum-kit-set.webp',
  './assets/geraete/vacuum-mattress-set.webp',
  './assets/geraete/wet-vacuum-trolley-set.webp',
  './assets/geraete/winch-cable.webp',
  './assets/geraete/winch-case-set.webp',
  './assets/geraete/winch-lever.webp',
  './assets/geraete/winch-toolbox.webp',
  './assets/geraete/wire-ropes-eyes-2.webp',
  './assets/geraete/wood-wedges-2.webp',
  './assets/geraete/wood-wedges-6.webp',
  './assets/app-logo.jpg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/apple-touch-icon.png',
  './assets/hilfe/start.jpg',
  './assets/hilfe/ueben-start.jpg',
  './assets/hilfe/ueben-frage.jpg',
  './assets/hilfe/gezielt-ueben.jpg',
  './assets/hilfe/pruefung.jpg',
  './assets/hilfe/auswertung.jpg',
  './assets/hilfe/statistik.jpg',
  './assets/hilfe/lernmaterial.jpg',
  './assets/hilfe/profile.jpg',
  './assets/hilfe/admin-einladungslink.jpg',
  './assets/hilfe/admin-freischaltlinks.jpg',
  './assets/hilfe/admin-fehler-melden.jpg',
  './assets/hilfe/admin-gemeldete-fehler.jpg',
  './assets/hilfe/dev-exporte.jpg',
  './assets/hilfe/dev-wappen-name.jpg',
  './assets/hilfe/dev-fragebogen.jpg',
  './assets/hilfe/dev-pruefungsbedingungen.jpg',
  './assets/hilfe/dev-fragenliste.jpg',
  './assets/hilfe/dev-frage-bearbeiten.jpg',
  './assets/hilfe/dev-zugangs-pins.jpg',
  './assets/hilfe/dev-dokument.jpg'
];

// Prüft, ob ein Cache veraltet ist: nur frühere App-Caches mit eigenem Präfix, nie der aktuelle oder der PDF-Cache.
function shouldDeleteCacheKey(key) {
  return typeof key === 'string' && key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME;
}

// Prüft, ob eine Datei zum Start nötig ist (Seite, Skripte, Styles, Standarddaten); Bilder und Icons nicht.
function isCoreAsset(asset) {
  return asset === './' || asset === './index.html' || /\.(js|css)(\?|$)/.test(asset);
}

// Speichert alle Dateien vorab. Scheitert eine Kerndatei, scheitert die ganze Installation:
// Dann bleibt die bisherige Version mit ihrem Cache aktiv und offline nutzbar. Bilder und Icons dürfen fehlen.
// cache: 'reload' umgeht den HTTP-Cache des Browsers, damit keine ältere Fassung gespeichert wird.
async function precacheAssets() {
  const cache = await caches.open(CACHE_NAME);
  const load = (asset) => cache.add(new Request(asset, { cache: 'reload' }));
  await Promise.all(
    ASSETS_TO_CACHE.map((asset) => (isCoreAsset(asset) ? load(asset) : load(asset).catch(() => {})))
  );
}

// Installieren: erst nach vollständig gespeicherten Kerndateien übernehmen. skipWaiting lässt die neue
// Version aktiv werden, ohne dass alle Tabs geschlossen werden müssen.
self.addEventListener('install', (event) => {
  event.waitUntil(precacheAssets().then(() => self.skipWaiting()));
});

// Aktivieren: veraltete App-Caches löschen und bereits offene Seiten übernehmen.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter(shouldDeleteCacheKey).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

// Prüft, ob eine Anfrage ein PDF unter docs/ der eigenen Seite betrifft.
function isLocalPdfRequest(requestUrl, baseOrigin) {
  try {
    const parsed = new URL(requestUrl);
    if (baseOrigin && parsed.origin !== baseOrigin) return false;
    const pathLower = parsed.pathname.toLowerCase();
    return pathLower.includes('/docs/') && pathLower.endsWith('.pdf');
  } catch (e) {
    return false;
  }
}

// Wertet einen Range-Header wie "bytes=0-1023" aus. PDF-Betrachter laden große Dateien stückweise.
function parseByteRange(rangeHeader, totalLength) {
  if (!rangeHeader || typeof rangeHeader !== 'string' || !Number.isFinite(totalLength) || totalLength <= 0) {
    return { valid: false };
  }
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return { valid: false };

  const startStr = match[1];
  const endStr = match[2];
  if (startStr === '' && endStr === '') return { valid: false };

  let start;
  let end;

  // Form "bytes=-500" bedeutet: die letzten 500 Bytes der Datei
  if (startStr === '') {
    const suffixLength = parseInt(endStr, 10);
    if (!Number.isFinite(suffixLength) || suffixLength <= 0) return { valid: false };
    start = Math.max(0, totalLength - suffixLength);
    end = totalLength - 1;
  } else {
    start = parseInt(startStr, 10);
    end = endStr === '' ? totalLength - 1 : parseInt(endStr, 10);
  }

  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start > end || start >= totalLength) {
    return { valid: false };
  }

  return {
    valid: true,
    start,
    end: Math.min(end, totalLength - 1)
  };
}

// Liefert den angefragten Ausschnitt eines gespeicherten PDFs (206) oder 416 bei ungültigem Bereich.
// Nötig, weil der Cache nur ganze Dateien zurückgibt.
async function createRangeResponse(cachedResponse, rangeHeader) {
  const buffer = await cachedResponse.arrayBuffer();
  const total = buffer.byteLength;
  const parsed = parseByteRange(rangeHeader, total);

  if (!parsed.valid) {
    return new Response(null, {
      status: 416,
      statusText: 'Range Not Satisfiable',
      headers: {
        'Content-Range': `bytes */${total}`,
        'Accept-Ranges': 'bytes'
      }
    });
  }

  const sliced = buffer.slice(parsed.start, parsed.end + 1);
  const headers = new Headers(cachedResponse.headers);
  if (!headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/pdf');
  }
  headers.set('Content-Range', `bytes ${parsed.start}-${parsed.end}/${total}`);
  headers.set('Content-Length', String(sliced.byteLength));
  headers.set('Accept-Ranges', 'bytes');

  return new Response(sliced, {
    status: 206,
    statusText: 'Partial Content',
    headers
  });
}

// Lokale PDFs: mit Netz immer die aktuelle Datei vom Server (Network-First),
// ohne Netz die offline gespeicherte Fassung aus dem PDF-Cache.
async function handleLocalPdfFetch(request) {
  try {
    return await fetch(request);
  } catch (_) {
    // Netz nicht erreichbar -> Offline-Fassung aus dem PDF-Cache
  }
  const pdfCache = await caches.open(PDF_CACHE_NAME);
  const cachedPdf = await pdfCache.match(request.url);
  if (cachedPdf) {
    const rangeHeader = request.headers.get('range');
    if (rangeHeader) {
      return createRangeResponse(cachedPdf, rangeHeader);
    }
    return cachedPdf;
  }
  return new Response(
    'Dieses PDF ist aktuell nicht offline gespeichert. Bitte verbinde dich mit dem Internet und tippe bei dem Dokument auf „Offline speichern“.',
    { status: 503, statusText: 'Service Unavailable', headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  );
}

// Prüft, ob ein Abruf die Sperr-Datei data/sperre.json betrifft (App-Sperre)
function isAppLockRequest(requestUrl) {
  try {
    return /\/data\/sperre\.json$/.test(new URL(requestUrl).pathname);
  } catch (e) {
    return false;
  }
}

// Prüft, ob eine Antwort im App-Cache landen darf: nur erfolgreiche eigene Dateien,
// keine API-Aufrufe und keine Adressen mit Token, Einladung oder Freischaltung.
function shouldCacheNetworkResponse(requestUrl, baseOrigin, response) {
  if (!response || response.status !== 200) return false;
  try {
    const parsed = new URL(requestUrl);
    if (baseOrigin && parsed.origin !== baseOrigin) return false;
    if (parsed.pathname.includes('/api/')) return false;
    const sensitiveParams = ['token', 'invite', 'ctoken', 'unlock'];
    if (sensitiveParams.some((key) => parsed.searchParams.has(key))) return false;
    return true;
  } catch (e) {
    return false;
  }
}

// Sucht ohne Netz eine passende Antwort im App-Cache: erst genau, dann ohne Cache-Buster (?v=...),
// bei Seitenaufrufen zuletzt index.html.
async function matchCachedFallback(request) {
  const cache = await caches.open(CACHE_NAME);
  const exact = await cache.match(request);
  if (exact) return exact;

  const ignoreSearchMatch = await cache.match(request, { ignoreSearch: true });
  if (ignoreSearchMatch) return ignoreSearchMatch;

  if (request.mode === 'navigate') {
    const indexFallback = await cache.match('./index.html');
    if (indexFallback) return indexFallback;
  }
  return undefined;
}

// Alle Abrufe: PDFs gesondert, sonst Network-First. Erfolgreiche Antworten aktualisieren den Cache,
// ohne Netz greift der Cache. Das Speichern läuft in waitUntil, damit der Browser den Service Worker
// nicht vorher beendet; scheitert es (z. B. Speicher voll), bleibt die Antwort trotzdem gültig.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const baseOrigin = self.location && self.location.origin;
  // App-Sperre nie aus dem Cache und nie hineinlegen: der Browser fragt direkt das Netz,
  // ohne Netz scheitert der Abruf und die App nutzt den gemerkten Zustand.
  if (isAppLockRequest(event.request.url)) return;

  if (isLocalPdfRequest(event.request.url, baseOrigin)) {
    event.respondWith(handleLocalPdfFetch(event.request));
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (shouldCacheNetworkResponse(event.request.url, baseOrigin, networkResponse)) {
          const responseClone = networkResponse.clone();
          event.waitUntil(
            caches.open(CACHE_NAME)
              .then((cache) => cache.put(event.request, responseClone))
              .catch(() => {})
          );
        }
        return networkResponse;
      })
      .catch(() => matchCachedFallback(event.request))
  );
});
