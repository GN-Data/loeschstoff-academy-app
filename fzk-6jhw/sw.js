// Service Worker: hält die App offline verfügbar (Network-First, Cache als Rückfall)
// und liefert manuell offline gespeicherte PDFs aus.

// Für die dev-Vorschau ersetzt .github/workflows/pages.yml die Cache-Namen durch eine Fassung mit "-dev",
// damit sich Produktiv-App und Vorschau auf derselben Domain nicht gegenseitig die Caches löschen.
const CACHE_PREFIX = 'loeschstoff-academy-fzk-v';
// Nach jeder Änderung an Skripten, Styles oder Daten hochzählen, damit installierte Apps die neue Version laden
const CACHE_NAME = 'loeschstoff-academy-fzk-v230';
// Eigener Cache für PDFs ("Offline speichern" in js/app.js); passt nicht zum Präfix und bleibt bei Updates erhalten
const PDF_CACHE_NAME = 'loeschstoff-academy-fzk-pdfs-v1';
// Dateien, die beim Installieren vorab gespeichert werden (neue Dateien hier ergänzen).
// Skripte und Styles mit genau denselben Adressen (inkl. ?v=) wie in index.html, Bilder mit ihrer Prüfsumme als ?v=
// (setzt scripts/version-anheben.js); npm test prüft beides.
// Dazu gehören alle Bilder der Anleitung (assets/hilfe, js/app-help.js); npm test prüft, dass keins fehlt.
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css?v=61',
  './data/defaultConfig.js?v=10',
  './data/defaultDocuments.js?v=9',
  './data/defaultCatalogs.js?v=16',
  './data/vehicle-rc1.js?v=2',
  './data/vehicle-rc2.js?v=6',
  './data/vehicle-rc3.js?v=6',
  './data/vehicle-rc4.js?v=27',
  './data/vehicle-rc5.js?v=7',
  './data/vehicle-rc6.js?v=7',
  './data/vehicle-g1.js?v=6',
  './data/vehicle-g2.js?v=10',
  './data/vehicle-mzf-gr.js?v=4',
  './data/vehicle-hab-g1.js?v=4',
  './data/vehicle-hab-g2.js?v=3',
  './data/vehicle-hab-kabine.js?v=1',
  './data/vehicle-hab-aussen.js?v=3',
  './data/vehicle-mzf-kabine.js?v=5',
  './data/vehicle-klappfach.js?v=4',
  './data/vehicle-lf-g1.js?v=8',
  './data/vehicle-lf-g3.js?v=7',
  './data/vehicle-lf-g5.js?v=4',
  './data/vehicle-lf-klappfach-links.js?v=6',
  './data/vehicle-lf-g2.js?v=10',
  './data/vehicle-lf-g4.js?v=6',
  './data/vehicle-lf-g6.js?v=7',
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
  './data/fahrzeug-gw.js?v=14',
  './data/fahrzeug-mzf.js?v=4',
  './data/fahrzeug-hab.js?v=5',
  './data/fahrzeug-lf.js?v=14',
  './js/storage-validator.js?v=1',
  './js/storage.js?v=51',
  './js/app.js?v=102',
  './js/app-exports.js?v=15',
  './js/app-help.js?v=13',
  './js/vehicle-3d.js?v=58',
  './js/vehicle-crew.js?v=1',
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
  './js/vehicle-models-lf.js?v=3',
  './js/vehicle-models-mzf-kabine.js?v=5',
  './js/vehicle-models-hab.js?v=14',
  './js/vehicle-models-lf-links.js?v=10',
  './js/vehicle-models-lf-rechts.js?v=10',
  './js/vehicle-models-zubehoer.js?v=2',
  './js/vehicle-models-lf-heck.js?v=8',
  './js/vehicle-logo.js?v=1',
  './js/vehicle-models-lf-kabine.js?v=7',
  './js/vehicle-body-gw.js?v=13',
  './js/vehicle-body-mzf.js?v=8',
  './js/vehicle-body-hab.js?v=9',
  './js/vehicle-body-lf.js?v=12',
  './js/app-vehicles.js?v=61',
  './js/lib/three-0.159.0.min.js',
  './assets/geraete/alu-handles.webp?v=63a94d03',
  './assets/geraete/alu-rings.webp?v=99b925a9',
  './assets/geraete/area-light.webp?v=c27b05f2',
  './assets/geraete/axe-long.webp?v=caef7908',
  './assets/geraete/ball-valve.webp?v=2a7dbdb8',
  './assets/geraete/barrier-stakes-7.webp?v=9e441180',
  './assets/geraete/barrier-stakes.webp?v=b2392fd6',
  './assets/geraete/barrier-tapes-2.webp?v=9261a8a1',
  './assets/geraete/barrier-tape-red-white.webp?v=0fc76a56',
  './assets/geraete/barrier-tape.webp?v=b96010a2',
  './assets/geraete/battery-fan.webp?v=aa0fa994',
  './assets/geraete/bay-cab.webp?v=dc231d6e',
  './assets/geraete/bay-flap.webp?v=cded7847',
  './assets/geraete/bay-g1-swing.webp?v=99e4dc5e',
  './assets/geraete/bay-g1.webp?v=628f4b67',
  './assets/geraete/bay-g2.webp?v=bc161a84',
  './assets/geraete/bay-hab-g1.webp?v=ea1e2bd0',
  './assets/geraete/bay-hab-g2.webp?v=c0a82b2c',
  './assets/geraete/bay-mzf-cab.webp?v=fa0a4d7f',
  './assets/geraete/bay-mzf-rear.webp?v=244e4a00',
  './assets/geraete/bin-bags.webp?v=c1f2ba8c',
  './assets/geraete/binder-cans-row.webp?v=01bd181a',
  './assets/geraete/binder-cans-stack.webp?v=f8e75f90',
  './assets/geraete/binder-cans.webp?v=efb64034',
  './assets/geraete/binder-fleece.webp?v=19394e0a',
  './assets/geraete/black-reel.webp?v=c1c34707',
  './assets/geraete/blue-crate.webp?v=b47e8146',
  './assets/geraete/bolt-cutter.webp?v=7a44d4b5',
  './assets/geraete/bottle-jack-blue.webp?v=6e890648',
  './assets/geraete/bottle-jack.webp?v=d6c0683d',
  './assets/geraete/bow-saw.webp?v=f49b394e',
  './assets/geraete/breathing-apparatus-2.webp?v=c980fee6',
  './assets/geraete/breathing-apparatus-racked-2.webp?v=c980fee6',
  './assets/geraete/breathing-apparatus.webp?v=c980fee6',
  './assets/geraete/broom-heads.webp?v=9fbc97bc',
  './assets/geraete/buckets.webp?v=c44749c4',
  './assets/geraete/cable-ties.webp?v=1bcdf860',
  './assets/geraete/canister-spout.webp?v=6e120b02',
  './assets/geraete/car-first-aid.webp?v=6911e51b',
  './assets/geraete/chainsaw.webp?v=1f2459a7',
  './assets/geraete/check-valve.webp?v=9d01ac36',
  './assets/geraete/chemical-gloves.webp?v=34aa9b91',
  './assets/geraete/chemical-suit-set.webp?v=68d82c38',
  './assets/geraete/chemical-tape.webp?v=af507280',
  './assets/geraete/club-hammer.webp?v=c4e00f0c',
  './assets/geraete/combi-can.webp?v=49c1e718',
  './assets/geraete/command-vest.webp?v=044a4f67',
  './assets/geraete/coupling-wrenches-2.webp?v=62c86265',
  './assets/geraete/crate-hab-1.webp?v=0f9711ff',
  './assets/geraete/crate-hab-2.webp?v=6b15f0b6',
  './assets/geraete/crate-hab-3.webp?v=42124a3a',
  './assets/geraete/crate-hab-4.webp?v=155d8203',
  './assets/geraete/crate-hab-5.webp?v=9f41b683',
  './assets/geraete/crate-hab-6.webp?v=ff12dd54',
  './assets/geraete/crate-mzf-cable.webp?v=e7a8b564',
  './assets/geraete/crate-mzf-vests.webp?v=e840ba72',
  './assets/geraete/crowbar.webp?v=4b7fc63c',
  './assets/geraete/defibrillator.webp?v=2e1db9f7',
  './assets/geraete/dish-soap-bottle.webp?v=22711480',
  './assets/geraete/dish-soap.webp?v=ea98f310',
  './assets/geraete/disposable-gloves.webp?v=a388fc2c',
  './assets/geraete/drain-covers.webp?v=83d69798',
  './assets/geraete/drill-case.webp?v=b08583ea',
  './assets/geraete/drip-trays.webp?v=b9be6b73',
  './assets/geraete/duct-fan.webp?v=9643d205',
  './assets/geraete/duct-tape.webp?v=3526c75f',
  './assets/geraete/ducts.webp?v=53315963',
  './assets/geraete/dustpan-set.webp?v=3400b6c6',
  './assets/geraete/dustpan-sets.webp?v=3b1aaa6d',
  './assets/geraete/edge-rider.webp?v=d0326935',
  './assets/geraete/electric-chainsaw.webp?v=ea864c54',
  './assets/geraete/emergency-backpack.webp?v=d3194621',
  './assets/geraete/emergency-bag.webp?v=d26cb779',
  './assets/geraete/escape-hood-bag-large.webp?v=d92b091a',
  './assets/geraete/escape-hood-bag-long.webp?v=4d02211c',
  './assets/geraete/escape-hood-bag.webp?v=8a2a2ff8',
  './assets/geraete/exhaust-hose.webp?v=f92903b7',
  './assets/geraete/extinguisher-co2-small.webp?v=455229d3',
  './assets/geraete/extinguisher-co2.webp?v=7c556af2',
  './assets/geraete/extinguisher-foam.webp?v=de5a7061',
  './assets/geraete/extinguisher-powder.webp?v=f4548e20',
  './assets/geraete/fall-arresters-2.webp?v=8f0ec778',
  './assets/geraete/feed-cable.webp?v=92815623',
  './assets/geraete/fire-beaters.webp?v=4bae603d',
  './assets/geraete/fire-blanket.webp?v=b5e8ed28',
  './assets/geraete/fixed-reel.webp?v=42504c64',
  './assets/geraete/flash-lights.webp?v=59c21e56',
  './assets/geraete/flashers-slim.webp?v=dfee7cdd',
  './assets/geraete/flashers-yellow.webp?v=34845a20',
  './assets/geraete/foam-head.webp?v=92f4e40a',
  './assets/geraete/foil-ducts.webp?v=4f0891e6',
  './assets/geraete/folded-signs.webp?v=1923e507',
  './assets/geraete/folding-basin.webp?v=0f732143',
  './assets/geraete/folding-signs.webp?v=1923e507',
  './assets/geraete/forestry-helmet.webp?v=8ec3220f',
  './assets/geraete/fuel-can.webp?v=9637081b',
  './assets/geraete/generator-case.webp?v=4e038dae',
  './assets/geraete/generator.webp?v=3cbeb0c8',
  './assets/geraete/glove-carton.webp?v=6e46da04',
  './assets/geraete/grinder-case.webp?v=14b16980',
  './assets/geraete/guy-sets.webp?v=a0989f3f',
  './assets/geraete/halligan-maul.webp?v=12a05372',
  './assets/geraete/halligan.webp?v=b737884e',
  './assets/geraete/hammer.webp?v=c25e5a30',
  './assets/geraete/hand-lamp.webp?v=cdec5b41',
  './assets/geraete/hand-lamps-2.webp?v=eca0d5bc',
  './assets/geraete/hand-radio-analog.webp?v=2e9cb6e1',
  './assets/geraete/hand-radio.webp?v=5830f13c',
  './assets/geraete/hand-radios-2.webp?v=5eb5d313',
  './assets/geraete/hand-radios-3.webp?v=24b2ae01',
  './assets/geraete/head-immobilizer.webp?v=2139b066',
  './assets/geraete/hollow-nozzle-c.webp?v=e7909322',
  './assets/geraete/hose-b-20.webp?v=7604f562',
  './assets/geraete/hose-c-5.webp?v=a4a3661d',
  './assets/geraete/hose-c-basket.webp?v=2fe9b4e6',
  './assets/geraete/hose-ropes-3.webp?v=548c41f6',
  './assets/geraete/hose-straps-2.webp?v=39fdd460',
  './assets/geraete/hoses-c-20.webp?v=e0fa5446',
  './assets/geraete/hydrant-key-red.webp?v=4b103879',
  './assets/geraete/hydrant-key.webp?v=48c2b37f',
  './assets/geraete/hydraulic-unit.webp?v=68c9f638',
  './assets/geraete/ice-scraper-set.webp?v=586ec169',
  './assets/geraete/lift-control.webp?v=ef9afa8e',
  './assets/geraete/lifting-bag-kit.webp?v=4954d3c4',
  './assets/geraete/light-bridge.webp?v=d111582c',
  './assets/geraete/light-control.webp?v=5677d4bd',
  './assets/geraete/manhole-hooks.webp?v=0e0c0d78',
  './assets/geraete/manifold-levers.webp?v=baf6066d',
  './assets/geraete/manifold-wheels.webp?v=71e5633b',
  './assets/geraete/masks-2.webp?v=79f463e0',
  './assets/geraete/mast-light.webp?v=166d7292',
  './assets/geraete/onboard-tools.webp?v=3191482f',
  './assets/geraete/orange-cable.webp?v=f9faebc7',
  './assets/geraete/phase-changer.webp?v=e0d615d7',
  './assets/geraete/placeholder.webp?v=c97c9e69',
  './assets/geraete/plastic-sheet.webp?v=240f3f6a',
  './assets/geraete/pressure-hoses-b.webp?v=f4014ef4',
  './assets/geraete/pressure-hoses-c.webp?v=19595ac9',
  './assets/geraete/pulley-block.webp?v=7f405d9b',
  './assets/geraete/radiator-mat.webp?v=8f25d2eb',
  './assets/geraete/rescue-cutter.webp?v=2b69c8f3',
  './assets/geraete/rescue-ram-long.webp?v=05738b3f',
  './assets/geraete/rescue-ram-short.webp?v=8f780d7b',
  './assets/geraete/rescue-ropes-2.webp?v=4b09e4ec',
  './assets/geraete/rescue-ropes-3.webp?v=6e7d8358',
  './assets/geraete/rescue-ropes-row-3.webp?v=6e7d8358',
  './assets/geraete/rescue-spreader.webp?v=90989297',
  './assets/geraete/room-mzf.webp?v=764bd597',
  './assets/geraete/rope-bags.webp?v=fb4c675c',
  './assets/geraete/round-slings.webp?v=ad7e260b',
  './assets/geraete/rubber-boots.webp?v=5d6fe9a6',
  './assets/geraete/safety-vests-7.webp?v=95f4bf31',
  './assets/geraete/saw-jacket.webp?v=0370d43d',
  './assets/geraete/saw-trousers-black.webp?v=6f4b0caf',
  './assets/geraete/saw-trousers.webp?v=9fb9c8e2',
  './assets/geraete/scrub-brush.webp?v=540f86b3',
  './assets/geraete/shackles.webp?v=88bec6c7',
  './assets/geraete/shoe-covers.webp?v=6dfe6577',
  './assets/geraete/shovels.webp?v=b2b3c250',
  './assets/geraete/side-brushes.webp?v=273b72e9',
  './assets/geraete/sill-adapter.webp?v=f75f3cfa',
  './assets/geraete/slide-hab.webp?v=482a9717',
  './assets/geraete/slide-mzf.webp?v=cccba231',
  './assets/geraete/small-axe.webp?v=02f51d86',
  './assets/geraete/snow-shovel.webp?v=d8165f67',
  './assets/geraete/spare-bottles-2.webp?v=d9e19cfe',
  './assets/geraete/wheel-chock-steel.webp?v=88c3748d',
  './assets/geraete/generator-hab.webp?v=4ae3a962',
  './assets/geraete/fuel-canister.webp?v=f788308e',
  './assets/geraete/bottle-jack-light.webp?v=29578cc7',
  './assets/geraete/warning-triangles-yellow-2.webp?v=6860a056',
  './assets/geraete/hand-radios-hab-3.webp?v=70d18e74',
  './assets/geraete/bay-hab-outside.webp?v=1025a0d7',
  './assets/geraete/bay-hab-cab.webp?v=86e9547e',
  './assets/geraete/room-hab.webp?v=4dab266c',
  './assets/geraete/spare-clothes.webp?v=5ca72aba',
  './assets/geraete/spider-straps.webp?v=37576866',
  './assets/geraete/spineboard.webp?v=f77a6069',
  './assets/geraete/splinter-set.webp?v=4d122a8b',
  './assets/geraete/splitting-maul.webp?v=d8fd7364',
  './assets/geraete/spreader.webp?v=38be8254',
  './assets/geraete/squeegee-heads.webp?v=5463f00e',
  './assets/geraete/squeegees.webp?v=b759194f',
  './assets/geraete/stab-pack.webp?v=79dc2b36',
  './assets/geraete/staging-sheet.webp?v=d738ae63',
  './assets/geraete/standpipe-b.webp?v=03a6fd75',
  './assets/geraete/stop-paddle.webp?v=f00ba566',
  './assets/geraete/stop-paddles-2.webp?v=eb17fb14',
  './assets/geraete/strap-crate.webp?v=9b0dd66d',
  './assets/geraete/straps.webp?v=bb3f0e6b',
  './assets/geraete/street-brooms.webp?v=038edc46',
  './assets/geraete/stretcher-folded.webp?v=458ec42d',
  './assets/geraete/stretcher-strap-set.webp?v=71f7094e',
  './assets/geraete/submersible-pump-large.webp?v=49843a87',
  './assets/geraete/submersible-pump-small.webp?v=bd9e08fe',
  './assets/geraete/support-bag.webp?v=e0c26707',
  './assets/geraete/sweeper.webp?v=905ea5fe',
  './assets/geraete/tape-dispenser.webp?v=55f2db2c',
  './assets/geraete/telescopic-ladder.webp?v=d9fde231',
  './assets/geraete/telescopic-rod.webp?v=08c48aea',
  './assets/geraete/thl-box.webp?v=6e0b2e42',
  './assets/geraete/tool-bag.webp?v=8fec4122',
  './assets/geraete/tow-ball.webp?v=cb15076d',
  './assets/geraete/tow-cable.webp?v=37a82336',
  './assets/geraete/traffic-cones-6.webp?v=097c60de',
  './assets/geraete/traffic-cones.webp?v=0ef8a811',
  './assets/geraete/tray-mzf.webp?v=4fd1d58d',
  './assets/geraete/tripod-single.webp?v=b105152c',
  './assets/geraete/tripods.webp?v=109dfeab',
  './assets/geraete/tub-trolley.webp?v=31a2c9cf',
  './assets/geraete/turbo-fan.webp?v=bcd3a12a',
  './assets/geraete/underground-hydrant-key.webp?v=0b4f8ede',
  './assets/geraete/utility-rope.webp?v=fb4c675c',
  './assets/geraete/vacuum-kit.webp?v=56cb9dc2',
  './assets/geraete/vehicle-gw.webp?v=6ad9ddca',
  './assets/geraete/vehicle-hab.webp?v=9656a043',
  './assets/geraete/vehicle-lf.webp?v=779c9266',
  './assets/geraete/bay-lf-roof.webp?v=ffc76b0a',
  './assets/geraete/bay-lf-box-left.webp?v=8ada11d7',
  './assets/geraete/bay-lf-box-right.webp?v=25c20f17',
  './assets/geraete/section-ladders-4.webp?v=e05f99c7',
  './assets/geraete/extension-ladder-3.webp?v=4869215c',
  './assets/geraete/hose-bridges-4.webp?v=83bd987b',
  './assets/geraete/water-cannon-lf.webp?v=88cf5a82',
  './assets/geraete/heat-suits-2.webp?v=581ff92b',
  './assets/geraete/hygiene-box.webp?v=60b43072',
  './assets/geraete/spare-clothes-6.webp?v=5ca72aba',
  './assets/geraete/foam-pipe-combi.webp?v=6bd9abc5',
  './assets/geraete/ladder-connector.webp?v=6fd8bd63',
  './assets/geraete/monitor-stand.webp?v=42c74294',
  './assets/geraete/brooms-red-2.webp?v=d9001145',
  './assets/geraete/shovels-red-3.webp?v=a514daa9',
  './assets/geraete/spade-t.webp?v=7c80bf1b',
  './assets/geraete/dung-hooks-2.webp?v=2ba97214',
  './assets/geraete/squeegees-blue-3.webp?v=b759194f',
  './assets/geraete/cab-support-pole.webp?v=908ea4ab',
  './assets/geraete/tow-bar.webp?v=a0e7b765',
  './assets/geraete/anchor-bag.webp?v=7c6ce021',
  './assets/geraete/fire-beaters-fan-4.webp?v=4bae603d',
  './assets/geraete/ceiling-hook.webp?v=d291a1b9',
  './assets/geraete/vehicle-mzf.webp?v=613edd8d',
  './assets/geraete/vest-breathing-control.webp?v=d9361e7c',
  './assets/geraete/vest-group-leader.webp?v=b4f8a0d5',
  './assets/geraete/vest-incident-commander.webp?v=ca71c43d',
  './assets/geraete/vest-platoon-leader.webp?v=947736a6',
  './assets/geraete/waders.webp?v=aaca6234',
  './assets/geraete/warning-lights-2.webp?v=59c21e56',
  './assets/geraete/warning-lights-upright-2.webp?v=59c21e56',
  './assets/geraete/warning-triangle-case.webp?v=6c099f5b',
  './assets/geraete/warning-triangle-cases-2.webp?v=3c8ad1fb',
  './assets/geraete/warning-triangle.webp?v=61bc2936',
  './assets/geraete/water-ramp.webp?v=4501cc1a',
  './assets/geraete/wet-vacuum.webp?v=7c9f6187',
  './assets/geraete/wheel-chocks.webp?v=b7444252',
  './assets/geraete/winch-case.webp?v=345eee85',
  './assets/geraete/wool-blankets-2.webp?v=f340195f',
  './assets/geraete/wool-blankets-3.webp?v=9f08be35',
  './assets/geraete/yellow-reel.webp?v=8eaa7dd0',
  './assets/geraete/yellow-reels.webp?v=eb03ada4',
  './assets/geraete/bay-lf-g1.webp?v=8139821f',
  './assets/geraete/slide-lf-g1-top.webp?v=9ba72096',
  './assets/geraete/slide-lf-g1-middle.webp?v=9196fcc8',
  './assets/geraete/slide-lf-g1-bottom.webp?v=096fc464',
  './assets/geraete/bay-lf-g3.webp?v=1a8e1ce9',
  './assets/geraete/slide-lf-g3.webp?v=e3449771',
  './assets/geraete/bay-lf-g5.webp?v=81567522',
  './assets/geraete/slide-lf-g5.webp?v=79f6a54e',
  './assets/geraete/bay-lf-flap-left.webp?v=b2cfa8f0',
  './assets/geraete/tubs-grey-2.webp?v=6687a1de',
  './assets/geraete/escape-hoods-6.webp?v=750e8fb1',
  './assets/geraete/vacuum-mattress.webp?v=eb6debf3',
  './assets/geraete/pulley-kit-bag.webp?v=0d9ce587',
  './assets/geraete/fall-arrest-sack.webp?v=8ac5a04e',
  './assets/geraete/basket-stretcher.webp?v=23f28b32',
  './assets/geraete/stretchers-grey-2.webp?v=458ec42d',
  './assets/geraete/climbing-helmets-4.webp?v=1bcc4d19',
  './assets/geraete/crowbars-2.webp?v=1a78e117',
  './assets/geraete/door-case-tools.webp?v=530032d9',
  './assets/geraete/door-case-machine.webp?v=26508100',
  './assets/geraete/sledge-hammer.webp?v=827a61a0',
  './assets/geraete/hose-pack-c.webp?v=aff7a837',
  './assets/geraete/barrier-stakes-iron-10.webp?v=26441ca7',
  './assets/geraete/tow-cable-box.webp?v=0b5a267f',
  './assets/geraete/fire-axe.webp?v=294ea917',
  './assets/geraete/toolbox-blue.webp?v=88c2811d',
  './assets/geraete/repeater-case.webp?v=bade5d15',
  './assets/geraete/fan-trolley.webp?v=95399804',
  './assets/geraete/wood-crate.webp?v=690e1789',
  './assets/geraete/breathing-apparatus-sides-2.webp?v=c980fee6',
  './assets/geraete/jump-cushion.webp?v=c2d8a5f7',
  './assets/geraete/smoke-curtains-2.webp?v=c613a8c6',
  './assets/geraete/smoke-curtain-open.webp?v=e0adcfb9',
  './assets/geraete/spare-bottles-rack-6.webp?v=7d54f83d',
  './assets/geraete/filter-box.webp?v=17ba8d86',
  './assets/geraete/suction-hoses-4.webp?v=08b62e4b',
  './assets/geraete/traffic-cones-lying-5.webp?v=f22984d3',
  './assets/geraete/flash-lights-row-4.webp?v=59c21e56',
  './assets/geraete/pump-crate.webp?v=f3381f65',
  './assets/geraete/hose-baskets-long-4.webp?v=4cb5bb54',
  './assets/geraete/hose-b-roll.webp?v=f288bc2c',
  './assets/geraete/hose-b-yellow.webp?v=726fb1e7',
  './assets/geraete/hose-b-light.webp?v=9662aa79',
  './assets/geraete/foam-tank.webp?v=fac03535',
  './assets/geraete/saw-trousers-lf-green.webp?v=6b42281f',
  './assets/geraete/saw-trousers-lf-black.webp?v=c79f9bb8',
  './assets/geraete/pressure-valve-b.webp?v=250e0bcd',
  './assets/geraete/adapter-b-c.webp?v=bad0a25c',
  './assets/geraete/bay-lf-g2.webp?v=28fedc16',
  './assets/geraete/slide-lf-g2-top.webp?v=e1d0df77',
  './assets/geraete/slide-lf-g2-middle.webp?v=50b018b2',
  './assets/geraete/slide-lf-g2-bottom.webp?v=530975dc',
  './assets/geraete/bay-lf-g4.webp?v=f1ee9590',
  './assets/geraete/bay-lf-g6.webp?v=a11af7a5',
  './assets/geraete/slide-lf-g6-extinguishers.webp?v=0d39c2bf',
  './assets/geraete/slide-lf-g6-wall.webp?v=2864d2ab',
  './assets/geraete/slide-lf-g4-tank.webp?v=bf84b33d',
  './assets/geraete/bay-lf-flap-right.webp?v=c7cadc33',
  './assets/geraete/rescue-saw.webp?v=a7d32382',
  './assets/geraete/sabre-saw-case.webp?v=0d615973',
  './assets/geraete/tripod-folded.webp?v=d2b8a3b1',
  './assets/geraete/forestry-helmets-2.webp?v=8dba2517',
  './assets/geraete/cutoff-saw.webp?v=b9d06c19',
  './assets/geraete/cable-reels-blue-2.webp?v=866a2d26',
  './assets/geraete/delta-box.webp?v=b80948c2',
  './assets/geraete/hand-truck.webp?v=9079342c',
  './assets/geraete/fuel-canisters-2.webp?v=a71c6884',
  './assets/geraete/generator-11.webp?v=4b42e07c',
  './assets/geraete/light-bridge-steel.webp?v=da19f697',
  './assets/geraete/foam-cans-3.webp?v=d0bb35b9',
  './assets/geraete/wet-vacuum-trolley.webp?v=4642a2ce',
  './assets/geraete/rope-hose-holders-5.webp?v=548c41f6',
  './assets/geraete/hose-rolls-4.webp?v=46383d62',
  './assets/geraete/foam-attachment.webp?v=3f943754',
  './assets/geraete/hydro-shield.webp?v=ff8864a9',
  './assets/geraete/hollow-nozzles-c-3.webp?v=d3e56195',
  './assets/geraete/foam-inductor.webp?v=4e085eba',
  './assets/geraete/manhole-hooks-chain-2.webp?v=29382f3e',
  './assets/geraete/nozzles-bm-2.webp?v=bf8207bd',
  './assets/geraete/ball-valve-c-d.webp?v=e2eab61b',
  './assets/geraete/hygiene-tap.webp?v=4f7855e2',
  './assets/geraete/hand-crank.webp?v=2dc65ec9',
  './assets/geraete/bay-lf-gr.webp?v=f9cf3e2e',
  './assets/geraete/slide-lf-gr.webp?v=a4919391',
  './assets/geraete/bay-lf-chassis.webp?v=99efded1',
  './assets/geraete/collecting-piece.webp?v=0f301331',
  './assets/geraete/blind-cap-a.webp?v=03d179a3',
  './assets/geraete/suction-strainer.webp?v=68665f97',
  './assets/geraete/hose-short-yellow.webp?v=6a93457f',
  './assets/geraete/utility-ropes-2.webp?v=fb4c675c',
  './assets/geraete/coupling-wrench.webp?v=62c86265',
  './assets/geraete/coupling-wrenches-3.webp?v=62c86265',
  './assets/geraete/hose-reel-standard.webp?v=96c66ae7',
  './assets/geraete/hose-reel-water.webp?v=612cdbc9',
  './assets/geraete/hose-reel-loaded.webp?v=87e69536',
  './assets/geraete/wheel-chocks-row-2.webp?v=e0fd957e',
  './assets/geraete/room-lf.webp?v=930ac066',
  './assets/geraete/bay-lf-cab.webp?v=ab5f9b2a',
  './assets/geraete/lid-lf-bench-1.webp?v=e2009027',
  './assets/geraete/lid-lf-bench-2.webp?v=f9d41e16',
  './assets/geraete/stop-paddles-rack-2.webp?v=eb17fb14',
  './assets/geraete/hand-radios-lf-3.webp?v=de1d3475',
  './assets/geraete/hand-radios-black-3.webp?v=8d4a8dc7',
  './assets/geraete/flasher-wall.webp?v=31856d96',
  './assets/geraete/gas-detector-station.webp?v=942f7b13',
  './assets/geraete/function-vests-7.webp?v=9db69768',
  './assets/geraete/breathing-apparatus-seats-3.webp?v=c980fee6',
  './assets/geraete/rescue-ropes-7.webp?v=d36c0cc8',
  './assets/geraete/hand-lamps-charger-3.webp?v=eca0d5bc',
  './assets/geraete/thermal-camera.webp?v=da67669b',
  './assets/geraete/scba-control-board.webp?v=8f2c9350',
  './assets/geraete/alarm-spare-glass.webp?v=e366783e',
  './assets/geraete/masks-net-3.webp?v=79f463e0',
  './assets/geraete/folded-signs-4.webp?v=31c09cfd',
  './assets/geraete/work-gloves-4.webp?v=4f9af0b9',
  './assets/geraete/safety-vests-bag-9.webp?v=a72f7c60',
  './assets/geraete/bolt-cutter-small.webp?v=a45dd3a6',
  './assets/geraete/crowbar-small.webp?v=a1252281',
  './assets/geraete/barrier-tapes-flat-2.webp?v=83ce6749',
  './assets/geraete/wool-blanket.webp?v=7a90ab1c',
  './assets/geraete/chemical-tape-1.webp?v=1fdaeed2',
  './assets/geraete/ffp2-carton.webp?v=155b1b62',
  './assets/geraete/overalls-6.webp?v=780b4e5c',
  './assets/geraete/axe-orange.webp?v=49645b15',
  './assets/geraete/bolt-cutter-tubes.webp?v=161ea032',
  './assets/geraete/bow-saw-steel.webp?v=31d6065e',
  './assets/geraete/flashers-orange-2.webp?v=64194c47',
  './assets/geraete/wheel-chocks-white-2.webp?v=60efcdc0',
  './assets/geraete/reel-frame-standard.webp?v=8859847d',
  './assets/geraete/reel-frame-water.webp?v=c897b911',
  './assets/geraete/reel-hoses-yellow.webp?v=db6551d0',
  './assets/geraete/reel-hoses-white.webp?v=84ef542e',
  './assets/geraete/reel-cover.webp?v=c06c28aa',
  './assets/geraete/reel-crank.webp?v=876161b1',
  './assets/geraete/air-hose-black.webp?v=b645f356',
  './assets/geraete/air-hose-red.webp?v=8a72784b',
  './assets/geraete/air-hose-yellow.webp?v=2eb9ccae',
  './assets/geraete/basin-ropes-4.webp?v=b118f535',
  './assets/geraete/bit-ratchet-set.webp?v=2bfeb74d',
  './assets/geraete/c-hose-yellow.webp?v=16abc56f',
  './assets/geraete/cable-puller.webp?v=fd07ff40',
  './assets/geraete/chain-box.webp?v=6e84c9d0',
  './assets/geraete/chain-oil.webp?v=46deeb8c',
  './assets/geraete/chemical-suit-orange.webp?v=51214e88',
  './assets/geraete/chisels-2.webp?v=ec47abae',
  './assets/geraete/claw-bar.webp?v=6e5e989c',
  './assets/geraete/cleaning-cloth.webp?v=c60d66e7',
  './assets/geraete/cluster-hooks-2.webp?v=fb62d98f',
  './assets/geraete/combi-spout.webp?v=31a9f071',
  './assets/geraete/cordless-drill.webp?v=f51942a2',
  './assets/geraete/cut-gloves.webp?v=7f60e60b',
  './assets/geraete/cutoff-tool-pouch.webp?v=c5c73dd6',
  './assets/geraete/cutter-knife.webp?v=08d6450b',
  './assets/geraete/cutting-discs.webp?v=6a82a7d0',
  './assets/geraete/cylinder-puller.webp?v=900f2f40',
  './assets/geraete/defibrillator-batteries-2.webp?v=34368b19',
  './assets/geraete/diamond-disc.webp?v=1ce058de',
  './assets/geraete/disc-tools.webp?v=33ec1129',
  './assets/geraete/drill-bit-box.webp?v=901faeda',
  './assets/geraete/edge-covers.webp?v=7c13f5d7',
  './assets/geraete/edge-guard.webp?v=a433e934',
  './assets/geraete/electrodes-adult.webp?v=99ca7d02',
  './assets/geraete/electrodes-child.webp?v=aa79702c',
  './assets/geraete/escape-hood-pouch.webp?v=95981e06',
  './assets/geraete/evacuation-mat.webp?v=737477a4',
  './assets/geraete/fall-arresters-pair.webp?v=b4b0448d',
  './assets/geraete/felling-wedges-2.webp?v=3793d048',
  './assets/geraete/felling-wedges-alu-2.webp?v=3cb9dfaa',
  './assets/geraete/ffp-masks-2.webp?v=0537bb39',
  './assets/geraete/ffp-masks-4.webp?v=3e25982e',
  './assets/geraete/floor-nozzle.webp?v=aee55d80',
  './assets/geraete/folding-rule.webp?v=1ee8785f',
  './assets/geraete/folding-sign-open.webp?v=3e9e662e',
  './assets/geraete/full-view-goggles.webp?v=33e48ab0',
  './assets/geraete/glass-punch.webp?v=970f9bf3',
  './assets/geraete/glass-saw.webp?v=092c376e',
  './assets/geraete/ground-pegs-3.webp?v=9fc53caf',
  './assets/geraete/guy-ropes-3.webp?v=3a95418a',
  './assets/geraete/hammer-black.webp?v=63669757',
  './assets/geraete/hammer-red.webp?v=568d2856',
  './assets/geraete/hand-pump.webp?v=98dc62cf',
  './assets/geraete/hex-keys.webp?v=a17c6d65',
  './assets/geraete/hollow-nozzle-red.webp?v=dbe2fa05',
  './assets/geraete/hook-knife.webp?v=4e221509',
  './assets/geraete/hose-clamps.webp?v=fb30c48d',
  './assets/geraete/insulating-tapes.webp?v=6e57d71d',
  './assets/geraete/key-t-handle.webp?v=aedc214a',
  './assets/geraete/lifting-bag-controller.webp?v=f39a92be',
  './assets/geraete/lifting-bag-small.webp?v=753ed1ce',
  './assets/geraete/lifting-bags-large-2.webp?v=71265281',
  './assets/geraete/lock-picks-10.webp?v=0b4458f2',
  './assets/geraete/mains-cable.webp?v=c4e0b4cf',
  './assets/geraete/manifold-c-cc.webp?v=d5e942bd',
  './assets/geraete/marker-pen.webp?v=21a2c02e',
  './assets/geraete/metal-drills.webp?v=3d6cc906',
  './assets/geraete/milling-bits.webp?v=b83d930b',
  './assets/geraete/milling-tool.webp?v=67b1e6b8',
  './assets/geraete/multimeter.webp?v=3e557d7f',
  './assets/geraete/open-wrenches-2.webp?v=adda4fe4',
  './assets/geraete/open-wrenches.webp?v=dc9fa636',
  './assets/geraete/opening-sheets-2.webp?v=97e53b1a',
  './assets/geraete/packing-tape.webp?v=6180817a',
  './assets/geraete/pin-punches.webp?v=de64b34b',
  './assets/geraete/pipe-pliers.webp?v=81728931',
  './assets/geraete/pliers-combi-blue.webp?v=63af6e11',
  './assets/geraete/pliers-combi-red.webp?v=8f874737',
  './assets/geraete/pliers-cut-blue.webp?v=4997ff20',
  './assets/geraete/pliers-cut-red.webp?v=db0d7a95',
  './assets/geraete/pliers-needle-bent.webp?v=cfa3e2a7',
  './assets/geraete/pliers-needle.webp?v=25ec35c6',
  './assets/geraete/pliers-pincer.webp?v=8ac3d416',
  './assets/geraete/pliers-round.webp?v=dc2b2d74',
  './assets/geraete/pocket-torch.webp?v=21a08c05',
  './assets/geraete/power-cable-prcd.webp?v=8b259765',
  './assets/geraete/pressure-regulator.webp?v=6db042b1',
  './assets/geraete/pry-bars-3.webp?v=683edef0',
  './assets/geraete/pull-screws-3.webp?v=864e921c',
  './assets/geraete/puller-pouch.webp?v=fc2a8d38',
  './assets/geraete/repeater-antenna.webp?v=159957bb',
  './assets/geraete/repeater-batteries-2.webp?v=af707591',
  './assets/geraete/repeater-charger.webp?v=edb09294',
  './assets/geraete/repeater-handset.webp?v=9a385626',
  './assets/geraete/repeater-speaker.webp?v=f7763bd7',
  './assets/geraete/rescue-cloth-red.webp?v=b65df518',
  './assets/geraete/rescue-cloth-white.webp?v=e068b343',
  './assets/geraete/rescue-knife.webp?v=a5bf660d',
  './assets/geraete/rescue-scissors.webp?v=a63a2de4',
  './assets/geraete/ring-wrenches.webp?v=14349b32',
  './assets/geraete/rope-ratchet.webp?v=99d5160c',
  './assets/geraete/sabre-blades.webp?v=f63f44cf',
  './assets/geraete/sabre-saw.webp?v=c98eed1e',
  './assets/geraete/safety-goggles-2.webp?v=97f85b86',
  './assets/geraete/safety-goggles.webp?v=9fe1792c',
  './assets/geraete/saw-tool-pouch.webp?v=1306088a',
  './assets/geraete/scoop-stretcher.webp?v=0d182e14',
  './assets/geraete/screwdriver-bit.webp?v=b5dd44fd',
  './assets/geraete/screwdrivers-cross-2.webp?v=c9ea3ee8',
  './assets/geraete/screwdrivers-flat-4.webp?v=00f1441a',
  './assets/geraete/screwdrivers-flat-5.webp?v=0bc4a9fc',
  './assets/geraete/side-cutter.webp?v=ba3ae2d5',
  './assets/geraete/spatula.webp?v=1683b253',
  './assets/geraete/splinter-shield-square.webp?v=4c8679dd',
  './assets/geraete/splinter-shield-triangle.webp?v=d293e1d6',
  './assets/geraete/step-drill.webp?v=d27cf85f',
  './assets/geraete/strainer-guard.webp?v=877fbd01',
  './assets/geraete/stretcher-sling.webp?v=633c71db',
  './assets/geraete/suction-hand-tube.webp?v=6d4c49da',
  './assets/geraete/suction-hose-black.webp?v=c494adad',
  './assets/geraete/suction-hose-grey.webp?v=56ba75ef',
  './assets/geraete/suction-tube-nozzle.webp?v=621b3068',
  './assets/geraete/suction-tubes-2.webp?v=da935cee',
  './assets/geraete/support-struts-3.webp?v=ccecc648',
  './assets/geraete/support-wedge.webp?v=ee29fe18',
  './assets/geraete/tape-measure.webp?v=70a83410',
  './assets/geraete/tape-sling.webp?v=97c4644f',
  './assets/geraete/tow-shackles-2.webp?v=59edd6a8',
  './assets/geraete/triangle-key.webp?v=2e0607ff',
  './assets/geraete/trim-lever.webp?v=adfa533a',
  './assets/geraete/under-suit-blue.webp?v=53256042',
  './assets/geraete/winch-cable.webp?v=aba17061',
  './assets/geraete/winch-lever.webp?v=76369589',
  './assets/geraete/winch-toolbox.webp?v=ebf94928',
  './assets/geraete/wire-ropes-eyes-2.webp?v=e8db4f6f',
  './assets/geraete/wood-wedges-2.webp?v=b0f1c9fd',
  './assets/geraete/wood-wedges-6.webp?v=4f1e7a19',
  './assets/app-logo.jpg?v=e029857f',
  './assets/icon-192.png?v=ee981f0f',
  './assets/icon-512.png?v=1b2a5a46',
  './assets/apple-touch-icon.png?v=ff54a997',
  './assets/hilfe/start.jpg?v=9c86c03c',
  './assets/hilfe/ueben-start.jpg?v=0a4a39e7',
  './assets/hilfe/ueben-frage.jpg?v=6aa3c83f',
  './assets/hilfe/gezielt-ueben.jpg?v=1709e13b',
  './assets/hilfe/pruefung.jpg?v=05c11afc',
  './assets/hilfe/auswertung.jpg?v=a0b0191c',
  './assets/hilfe/statistik.jpg?v=269e2655',
  './assets/hilfe/lernmaterial.jpg?v=b347ecd4',
  './assets/hilfe/profile.jpg?v=ecdea57a',
  './assets/hilfe/admin-einladungslink.jpg?v=9c68a822',
  './assets/hilfe/admin-freischaltlinks.jpg?v=96d7e583',
  './assets/hilfe/admin-fehler-melden.jpg?v=99e037af',
  './assets/hilfe/admin-gemeldete-fehler.jpg?v=27f12144',
  './assets/hilfe/dev-exporte.jpg?v=6733166e',
  './assets/hilfe/dev-wappen-name.jpg?v=ba2874cd',
  './assets/hilfe/dev-fragebogen.jpg?v=14d9863a',
  './assets/hilfe/dev-pruefungsbedingungen.jpg?v=88faa7cf',
  './assets/hilfe/dev-fragenliste.jpg?v=4b7cdf29',
  './assets/hilfe/dev-frage-bearbeiten.jpg?v=bb7dc5f2',
  './assets/hilfe/dev-zugangs-pins.jpg?v=fa1498d4',
  './assets/hilfe/dev-dokument.jpg?v=5eda8500'
];

// Prüft, ob ein Cache veraltet ist: nur frühere App-Caches mit eigenem Präfix, nie der aktuelle oder der PDF-Cache.
function shouldDeleteCacheKey(key) {
  return typeof key === 'string' && key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME;
}

// Prüft, ob eine Datei zum Start nötig ist (Seite, Skripte, Styles, Standarddaten); Bilder und Icons nicht.
function isCoreAsset(asset) {
  return asset === './' || asset === './index.html' || /\.(js|css)(\?|$)/.test(asset);
}

// Prüft, ob eine Adresse zu einem Bild oder Icon unter assets/ gehört
function isImageAsset(url) {
  return /\/assets\/[^?]+\.(webp|jpg|png)(\?|$)/.test(url);
}

// Speichert alle Dateien vorab. Scheitert eine Kerndatei, scheitert die ganze Installation:
// Dann bleibt die bisherige Version mit ihrem Cache aktiv und offline nutzbar. Bilder und Icons dürfen fehlen.
// cache: 'reload' umgeht den HTTP-Cache des Browsers, damit keine ältere Fassung gespeichert wird.
// Unveränderte Bilder kommen aus dem Cache der bisherigen Version: Gleiche Prüfsumme heißt gleiches Bild.
async function precacheAssets() {
  const cache = await caches.open(CACHE_NAME);
  const load = (asset) => cache.add(new Request(asset, { cache: 'reload' }));
  const reuse = async (asset) => {
    const known = isImageAsset(asset) && await caches.match(asset);
    return known ? cache.put(asset, known) : load(asset);
  };
  await Promise.all(
    ASSETS_TO_CACHE.map((asset) => (isCoreAsset(asset) ? load(asset) : reuse(asset).catch(() => {})))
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

// Legt eine Antwort in den App-Cache. Vorab gespeicherte Bilder bleiben, wie sie sind: Die App ruft sie ohne
// Prüfsumme auf, sonst lägen sie doppelt im Speicher.
async function storeResponse(request, response) {
  const cache = await caches.open(CACHE_NAME);
  if (isImageAsset(request.url) && await cache.match(request, { ignoreSearch: true })) return;
  await cache.put(request, response);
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
          event.waitUntil(storeResponse(event.request, responseClone).catch(() => {}));
        }
        return networkResponse;
      })
      .catch(() => matchCachedFallback(event.request))
  );
});
