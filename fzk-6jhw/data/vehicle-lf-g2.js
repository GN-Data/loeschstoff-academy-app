// Fahrzeugkunde: Gerätefach G2 auf der Beifahrerseite des Löschfahrzeugs 41/1. Format und Maße: siehe Kopf von data/vehicle-rc4.js.
// Die Maße sind die des ganzen Fahrzeugs: u auf Seite B ist 4,34 - x, d zählt von der Außenseite; Straße bei v = 0.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'LF-G2',
  title: 'G2 Beifahrerseite vorn',
  vehicle: 'Löschfahrzeug',
  bay: true,
  yaw: 2.84,
  pitch: 0.1,
  infosUnverified: true,
  size: { width: 8.68, height: 3.35, depth: 2.53 },
  body: 'bay-lf-g2',
  rails: [],
  panels: [],
  bars: [],
  shelves: [],
  compartments: [
    {
      id: 'LF-G2_1', name: 'Auszug oben', face: 'B', at: 0.03, opening: [3.6, 5.1, 2.02, 2.58], box: 0.72, carrier: 'slide-lf-g2-top', pull: 0.6, view: [4.35, 2.35, 1.6, -10, 0.45],
      items: [
        { name: 'Rettungssäge', count: 1, model: 'rescue-saw',
          info: 'Motorsäge mit Benzinmotor für Rettungsarbeiten, zum Beispiel zum Öffnen von Dächern. Der Tiefenbegrenzer legt fest, wie tief die Kette schneidet. Dabei sind Werkzeug und eine Ersatzkette.',
          rest: [4.3, 2.13, 0.36, 0, 90, 0], out: [4.25, 2.72, -0.7, 0, -20, 0],
          parts: [
            { name: 'Werkzeug', model: 'saw-tool-pouch' },
            { name: 'Ersatzkette', model: 'chain-box' }
          ] },
        { name: 'Kettensäge', count: 1, model: 'chainsaw',
          info: 'Motorsäge mit Benzinmotor zum Sägen von Holz. Nur mit Schnittschutzkleidung und Helm benutzen. Dabei sind Werkzeug, eine Ersatzkette, zwei Keile aus Kunststoff und zwei aus Holz.',
          rest: [4.75, 2.17, 0.47, 0, 90, -10], out: [4.85, 2.72, -0.7, 0, -20, 0],
          picture: 'chainsaw-lf-set',
          parts: [
            { name: 'Werkzeug', model: 'saw-tool-pouch' },
            { name: 'Ersatzkette', model: 'chain-box' },
            { name: 'Fällkeil aus Kunststoff', count: 2, model: 'felling-wedges-2' },
            { name: 'Holzkeil', count: 2, model: 'wood-wedges-2' }
          ] },
        { name: 'Säbelsäge mit Zubehör', count: 1, model: 'sabre-saw-case',
          info: 'Elektrische Säge mit hin- und hergehendem Sägeblatt. Je nach Blatt schneidet sie Holz oder Metall. Säge und Zubehör liegen im Koffer.',
          rest: [4.065, 2.13, 0.4, 0, 90, 0], out: [3.95, 2.35, -0.75, 35, 0, 0],
          parts: [
            { name: 'Säbelsäge', model: 'sabre-saw' },
            { name: 'Ersatzsägeblätter', model: 'sabre-blades' },
            { name: 'Schutzbrille', model: 'safety-goggles' },
            { name: 'FFP2-Maske', count: 2, model: 'ffp-masks-2' },
            { name: 'Markierungsstift', model: 'marker-pen' }
          ] },
        { name: 'Teleskop-Dreibeinstativ', count: 1, model: 'tripod-folded',
          info: 'Ausziehbares Stativ bis 4,7 m Höhe. Darauf kommt die Scheinwerferbrücke. Drei Abspannseile sichern es gegen Umkippen.',
          rest: [3.7, 2.1, 0.4, 90, 0, 0], out: [3.5, 2.45, -0.75, 0, 0, 0],
          parts: [
            { name: 'Abspannseil', count: 3, model: 'guy-ropes-3' }
          ] },
        { name: 'Helmset für die Kettensäge', count: 2, model: 'forestry-helmets-2',
          info: 'Helm mit Gittervisier und Gehörschutz für Arbeiten mit der Kettensäge.',
          rest: [4.705, 2.2, 0.56, 0, 0, 0], out: [4.55, 2.3, -0.8, 0, 0, 0] },
        { name: 'Schnittschutzhose grün', count: 1, model: 'saw-trousers-lf-green',
          info: 'Schützt die Beine bei Arbeiten mit der Kettensäge.',
          rest: [4.95, 2.1, 0.27, 0, 90, 0], out: [5.2, 2.15, -0.8, 62, 0, 0] },
        { name: 'Schnittschutzjacke', count: 1, model: 'saw-jacket',
          info: 'Gehört zur Schutzkleidung für Arbeiten mit der Kettensäge.',
          rest: [3.83, 2.2, 0.3, 0, 90, 0], out: [3.75, 2.75, -0.75, 25, 0, 0] },
        { name: 'Kombikanister Kettensäge', count: 1, model: 'combi-can',
          info: 'Zwei Kammern in einem Kanister: Kraftstoff und Öl für die Sägekette.',
          rest: [4.96, 2.18, 0.61, 0, 90, 0], out: [5.3, 2.6, -0.75, 0, -20, 0],
          parts: [
            { name: 'Ausgießer', model: 'combi-spout' }
          ] }
      ]
    },
    {
      id: 'LF-G2_2', name: 'Auszug Mitte', face: 'B', at: 0.03, opening: [3.6, 5.1, 1.16, 1.64], box: 1.2, carrier: 'slide-lf-g2-middle', pull: 0.75, view: [4.35, 1.6, 1.7, -10, 0.42],
      items: [
        { name: 'Trennschleifer', count: 1, model: 'cutoff-saw',
          info: 'Motorgerät mit schnell drehender Trennscheibe für Metall oder Stein. Beim Trennen entstehen Funken, deshalb Schutzbrille tragen und den Brandschutz sicherstellen.',
          rest: [4.24, 1.33, 0.36, 0, 90, 0], out: [4.2, 1.95, -0.75, 0, -20, 0],
          parts: [
            { name: 'Ersatzscheibe', model: 'diamond-disc' },
            { name: 'Werkzeug für den Scheibenwechsel', model: 'disc-tools' },
            { name: 'Werkzeugtasche mit Schlüsseln und Schraubendreher', model: 'cutoff-tool-pouch' },
            { name: 'FFP-Maske', count: 4, model: 'ffp-masks-4' },
            { name: 'Schutzbrille', model: 'safety-goggles' }
          ] },
        { name: 'Kabeltrommel 50 m', count: 2, model: 'cable-reels-blue-2',
          info: 'Bringt Strom vom Stromerzeuger zum Gerät. Eine Trommel hat eine fest verbaute Deltabox. Das Kabel immer ganz abrollen, sonst kann es zu heiß werden.',
          rest: [4.84, 1.39, 0.44, 0, 0, 0], out: [4.95, 1.6, -0.85, 0, -25, 0] },
        { name: 'Kraftstoffkanister 10 L', count: 2, model: 'fuel-canisters-2',
          info: 'Vorrat an Kraftstoff für den Stromerzeuger und die Motorgeräte. Zum Nachtanken den Motor abstellen und Zündquellen fernhalten.',
          rest: [3.83, 1.4, 0.75, 0, 0, 0], out: [3.65, 1.95, -0.75, 0, 20, 0] },
        { name: 'Ausgießer für den Kraftstoffkanister', count: 1, model: 'canister-spout',
          info: 'Wird auf den Kraftstoffkanister gesetzt, um ohne Verschütten zu betanken.',
          rest: [3.83, 1.25, 1.05, 0, 0, 90], out: [3.95, 1.5, -0.85, 0, 0, 0] },
        { name: 'Schnittschutzhose schwarz', count: 1, model: 'saw-trousers-lf-black',
          info: 'Schützt die Beine bei Arbeiten mit der Kettensäge. Einlagen im Stoff bremsen die laufende Kette.',
          rest: [3.83, 1.25, 0.31, 0, 0, 0], out: [3.55, 1.4, -0.8, 62, 0, 0] },
        { name: 'Deltabox', count: 1, model: 'delta-box',
          info: 'Verteiler mit drei Steckdosen. Damit lassen sich mehrere Geräte an ein Stromkabel anschließen.',
          rest: [4.8, 1.26, 0.9, 0, 0, 0], out: [4.42, 1.42, -1.05, 15, 0, 0] },
        { name: 'Transportkarre', count: 1, model: 'hand-truck',
          info: 'Zusammenklappbare Karre mit zwei Rädern für schwere Geräte. Rote Spanngummis halten die Ladung.',
          rest: [4.35, 1.38, 1.12, 0, 0, 90], out: [5.35, 1.55, -0.85, 0, -15, 0] }
      ]
    },
    {
      id: 'LF-G2_3', name: 'Unten', face: 'B', at: 0.03, opening: [3.6, 5.1, 0.47, 1.12], view: [4.4, 0.95, 1.6, -10, 0.2],
      items: [
        { name: 'Stromerzeuger 11 kVA', count: 1, model: 'generator-11',
          info: 'Ein Benzinmotor treibt einen Generator an. Er liefert Strom für Beleuchtung und Geräte und steht auf einem Auszug. Wegen der Abgase läuft er nur im Freien. Verbraucher erst einschalten, wenn der Motor läuft.',
          rest: [4.46, 0.83, 0.42, 0, 0, 0], out: [4.5, 0.95, -0.7, 0, -15, 0] },
        { name: 'Scheinwerferbrücke mit 2 Halogenstrahlern', count: 1, model: 'light-bridge-steel',
          info: 'Tragegestell mit zwei Scheinwerfern und ihren Kabeln. Sie kommt auf das Dreibeinstativ und leuchtet die Einsatzstelle von oben aus. Den Strom liefert der Stromerzeuger.',
          rest: [3.72, 0.82, 0.36, 0, 90, 90], out: [3.75, 1.0, -0.8, 0, 15, 0] },
        { name: 'Bolzenschneider groß', count: 1, model: 'bolt-cutter-tubes',
          info: 'Zum Durchtrennen von Ketten, Bügelschlössern und Stäben.',
          rest: [5.08, 0.7, 0.55, 0, 90, 0], out: [4.6, 1.2, -0.85, 0, 0, 8] }
      ]
    }
  ]
});
