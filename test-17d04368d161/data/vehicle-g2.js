// Fahrzeugkunde: Gerätefach G2 des Gerätewagens 59/1 auf der Beifahrerseite. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Am Fahrzeug stehen keine Fachnummern, deshalb tragen die Fächer Namen (name). Seite A ist die offene Seite.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'G2',
  title: 'G2 Beifahrerseite',
  vehicle: 'Gerätewagen',
  bay: true,
  yaw: 0.25,
  infosUnverified: true,
  size: { width: 1.3, height: 2.15, depth: 1.2 },
  body: 'bay-g2',
  rails: [],
  panels: [['B', 0, 1.3, 0.51, 2.15, 0.006], ['C', 0, 1.2, 0.51, 2.15, 0.006], ['C', 0.44, 1.2, 0, 0.51, 0.006],
    ['D', 0, 1.2, 0.51, 2.15, 0.006], ['D', 0, 0.76, 0, 0.51, 0.006]],
  bars: [],
  shelves: [[-0.65, 0.65, 2.15, -0.6, 0.6]],
  compartments: [
    {
      id: 'G2_1', name: 'Auszug oben links', face: 'A', opening: [0.05, 0.49, 1.1, 1.66], view: [0.55, 1.42, 0.86, 17],
      items: [
        { name: 'Feuerlöscher AB Schaum 6\u00a0L', count: 1, model: 'extinguisher-foam',
          info: 'Für brennbare feste Stoffe wie Holz und Papier (Brandklasse A) und für brennbare Flüssigkeiten (Brandklasse B).',
          rest: [0.4, 1.3, 0.28, 0, -70, 0], out: [0.42, 1.32, -0.5, 0, 0, 0] },
        { name: 'Feuerlöscher ABC Pulver 6 kg', count: 1, model: 'extinguisher-powder',
          info: 'Für brennbare feste Stoffe, Flüssigkeiten und Gase (Brandklassen A, B und C). Das Pulver verschmutzt die Umgebung stark.',
          rest: [0.4, 1.28, 0.55, 0, 80, 0], out: [0.82, 1.5, -0.5, 0, 0, 0] },
        { name: 'Feuerlöscher CO₂ 5 kg', count: 1, model: 'extinguisher-co2',
          info: 'Für brennbare Flüssigkeiten (Brandklasse B). Kohlendioxid löscht ohne Rückstände. In engen Räumen besteht Erstickungsgefahr.',
          rest: [0.4, 1.34, 0.82, 0, 80, 0], out: [1.2, 1.34, -0.5, 0, 0, 0] },
        { name: 'Warnblitzleuchte LED „Feuerwehr“', count: 4, model: 'flash-lights',
          info: 'Gelbe Blitzleuchte zum Absichern der Einsatzstelle im Verkehr. Im Fahrzeug steckt sie in ihrer Ladehalterung.',
          rest: [0.17, 1.342, 0.17, 0, 0, 0], out: [0.24, 1.5, -0.55, 0, 50, -90] }
      ]
    },
    {
      id: 'G2_2', name: 'Oben Mitte', face: 'A', opening: [0.51, 0.8, 1.06, 1.66],
      items: [
        { name: 'Scheinwerferbrücke für 2x LED-Scheinwerfer', count: 1, model: 'light-bridge',
          info: 'Tragegestell mit zwei LED-Scheinwerfern und ihren Kabeln. Sie kommt auf das Dreibeinstativ und leuchtet die Einsatzstelle von oben aus. Den Strom liefert der Stromerzeuger.',
          rest: [0.65, 1.235, 0.42, 0, 90, 0], out: [0.65, 1.38, -0.55, 0, 20, 0] }
      ]
    },
    {
      id: 'G2_3', name: 'Oben rechts', face: 'A', opening: [0.82, 1.25, 1.06, 1.46],
      items: [
        { name: 'Kabeltrommel 20 m mit Deltabox', count: 1, model: 'fixed-reel',
          info: 'Fest eingebaute Kabeltrommel. Das Kabel wird aus dem Fahrzeug herausgezogen, am Ende sitzt eine Verteilerdose mit Steckdosen.',
          rest: [0.99, 1.27, 0.14, 0, 0, 0], out: [0.72, 1.2, -0.5, 0, 0, 0] },
        { name: 'Kabeltrommel Kunststoff 50 m', count: 1, model: 'yellow-reel',
          info: 'Bringt Strom vom Stromerzeuger zum Gerät. Das Kabel immer ganz abrollen, sonst kann es zu heiß werden.',
          rest: [1.04, 1.21, 0.5, 0, 0, 0], out: [1.32, 1.2, -0.45, 0, -20, 0] }
      ]
    },
    {
      id: 'G2_7', name: 'Ganz oben rechts', face: 'A', opening: [0.82, 1.25, 1.48, 1.72],
      items: [
        { name: 'Blaue Kiste (leer)', count: 1, model: 'blue-crate',
          rest: [1.04, 1.59, 0.42, 0, 0, 0], out: [1.05, 1.62, -0.5, 10, -18, 0] }
      ]
    },
    {
      id: 'G2_4', name: 'Schublade Mitte', face: 'A', opening: [0.05, 0.95, 0.68, 0.92], box: 1.1, drawer: 0.15, view: [0.4, 1.0, 1.08, 17],
      items: [
        { name: 'Stab-Fast-System', count: 1, model: 'support-bag',
          info: 'Stützen zum Stabilisieren, zum Beispiel für ein verunfalltes Fahrzeug. In den beiden gelben Taschen liegen drei Standardstützen, ein Sicherungskeil und ein Hakenmesser.',
          rest: [0.21, 0.8, 0.57, -90, 0, 0], out: [-0.42, 1.2, -0.35, 0, 0, 0],
          parts: [
            { name: 'Standardstütze', count: 3, model: 'support-struts-3' },
            { name: 'Sicherungskeil', model: 'support-wedge' },
            { name: 'Hakenmesser', model: 'hook-knife' }
          ] },
        { name: 'Feuerpatsche mit Stiel', count: 4, model: 'fire-beaters',
          info: 'Zum Ausschlagen von kleinen Bodenfeuern, zum Beispiel bei einem Wiesenbrand.',
          rest: [0.62, 0.731, 0.565, -90, 0, 0], out: [-0.1, 1.2, -0.35, 0, 0, 0] },
        { name: 'Schaufel mit Stiel', count: 3, model: 'shovels',
          info: 'Zum Aufnehmen von losem Material, zum Beispiel Bindemittel oder Erde.',
          rest: [0.66, 0.787, 0.582, -90, 0, 0], out: [0.2, 1.2, -0.35, 0, 0, 0] },
        { name: 'Brechstange', count: 1, model: 'crowbar',
          info: 'Langer Hebel zum Aufbrechen, Anheben und Verschieben schwerer Teile.',
          rest: [0.787, 0.712, 0.575, -90, 0, 0], out: [0.45, 1.2, -0.35, 0, -60, 0] },
        { name: 'Mehrzweckstiel Alu', count: 3, model: 'alu-handles',
          info: 'Passt auf die Straßenbesen und Wasserabzieher, die ohne Stiel in derselben Schublade liegen.',
          rest: [0.822, 0.755, 0.57, 0, -90, 90], out: [0.68, 1.2, -0.35, 0, 0, 0] },
        { name: 'Absperrstangen', count: 7, model: 'barrier-stakes-7',
          info: 'Werden in den Boden gesteckt oder eingeschlagen. An den Haken wird das Absperrband geführt, um den Gefahrenbereich abzusperren.',
          rest: [0.885, 0.75, 0.58, -90, 0, 0], out: [0.95, 1.2, -0.35, 0, -50, 0] },
        { name: 'Straßenbesen ohne Stiel', count: 4, model: 'broom-heads',
          info: 'Besenköpfe zum Reinigen der Fahrbahn. Vor dem Kehren kommt ein Mehrzweckstiel darauf.',
          rest: [0.557, 0.785, 0.2, -90, 0, 0], out: [-0.2, 0.42, -0.6, 0, 12, 0] },
        { name: 'Wasserabzieher ohne Stiel', count: 3, model: 'squeegee-heads',
          info: 'Schieben Wasser auf glatten Böden mit der Gummilippe zusammen. Vor der Arbeit kommt ein Mehrzweckstiel darauf.',
          rest: [0.41, 0.762, 0.64, 0, 90, 0], out: [0.42, 0.42, -0.6, 55, 0, 0] },
        { name: 'Absperrband auf Abroller', count: 1, model: 'tape-dispenser',
          info: 'Kennzeichnet den Gefahrenbereich, damit ihn niemand unbeabsichtigt betritt. Es wird zum Beispiel zwischen den Absperrstangen gespannt.',
          rest: [0.53, 0.8, 0.5, 35, 0, 0], out: [0.85, 0.42, -0.6, 0, -40, 0] },
        { name: 'Axt klein', count: 1, model: 'small-axe',
          info: 'Kleine Axt mit Holzstiel zum Hacken und Spalten von Holz.',
          rest: [0.8, 0.832, 0.48, 90, 0, 0], out: [1.15, 0.45, -0.6, 0, 0, 0] }
      ]
    },
    {
      id: 'G2_5', name: 'Rechts, oberer Halter', face: 'A', opening: [0.97, 1.24, 0.82, 1.0], view: [1.0, 0.95, 0.75, 17],
      items: [
        { name: 'Teleskop-Dreibeinstativ 4,7 m', count: 1, model: 'tripod-single',
          info: 'Standfuß für Beleuchtung. Die drei Beine ganz spreizen, die Mitte lässt sich nach oben ausziehen. So leuchtet das Licht von oben und blendet weniger. Das Stativ wird immer abgespannt. Dafür sind drei Seile und Erdnägel dabei.',
          rest: [1.105, 0.9, 0.56, 90, 0, 0], out: [1.0, 0.95, -0.45, 0, 0, 0],
          parts: [
            { name: 'Abspannseil', count: 3, model: 'guy-ropes-3' },
            { name: 'Erdnagel', count: 3, model: 'ground-pegs-3' }
          ] }
      ]
    },
    {
      id: 'G2_8', name: 'Rechts, mittlerer Halter', face: 'A', opening: [0.97, 1.24, 0.665, 0.81], view: [1.0, 0.9, 0.85, 17],
      items: [
        { name: 'Faltsignal „Feuerwehr“', count: 2, model: 'folded-signs',
          info: 'Zusammenklappbares Warnzeichen. Es wird aufgestellt und warnt den Verkehr vor der Einsatzstelle.',
          rest: [1.105, 0.74, 0.47, -90, 0, 0], out: [1.0, 0.9, -0.35, 0, 0, 0],
          parts: [{ name: 'Faltsignal aufgestellt', model: 'folding-sign-open' }] }
      ]
    },
    {
      id: 'G2_9', name: 'Rechts, unterer Halter', face: 'A', opening: [0.97, 1.24, 0.545, 0.655], view: [1.0, 0.85, 0.72, 17],
      items: [
        { name: 'Abgasschlauch', count: 1, model: 'exhaust-hose',
          info: 'Wird an den Abgasanschluss des Stromerzeugers gesteckt und leitet die Abgase von der Arbeitsstelle weg.',
          rest: [1.1, 0.6, 0.5, 90, 0, 0], out: [1.0, 0.9, -0.45, 0, 0, 0] }
      ]
    },
    {
      id: 'G2_6', name: 'Boden', face: 'A', opening: [0.05, 0.94, 0.03, 0.61],
      items: [
        { name: 'Stromerzeuger', count: 1, model: 'generator-case',
          info: 'Ein Motor treibt einen Generator an. Er liefert Strom für Beleuchtung und Geräte und sitzt auf einem Auszug. Wegen der Abgase läuft er nur im Freien. Verbraucher erst einschalten, wenn der Motor läuft. Vor dem Abstellen alle Verbraucher ausschalten.',
          rest: [0.62, 0.34, 0.42, 0, 0, 0], out: [0.72, 0.42, -0.55, 0, -14, 0] },
        { name: 'Kraftstoffkanister 20\u00a0L', count: 1, model: 'fuel-can',
          info: 'Vorrat an Kraftstoff für den Stromerzeuger. Zum Nachtanken den Motor abstellen und Zündquellen fernhalten.',
          rest: [0.2, 0.26, 0.3, 0, 90, 0], out: [0.05, 0.42, -0.5, 0, 30, 0] },
        { name: 'Ausgießer für Kraftstoffkanister', count: 1, model: 'canister-spout',
          info: 'Wird auf den Kanister gesetzt, damit beim Nachtanken nichts danebenläuft.',
          rest: [0.1, 0.5, 0.2, 0, 90, 0], out: [0.12, 0.9, -0.5, 0, 0, 0] }
      ]
    }
  ]
});
