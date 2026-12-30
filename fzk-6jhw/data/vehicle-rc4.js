// Fahrzeugkunde: Rollcontainer RC4 mit Fächern und Geräten (Issue #10). Jeder Rollcontainer hat eine eigene Datei data/vehicle-<kennung>.js.
// Nur Name, Fach, Anzahl und Erklärung; Seriennummern, Eigentümer und Barcodes gehören nicht in die öffentliche App.
//
// Maße in Metern. Jede Seite (A vorn, B hinten, C und D Stirnseiten) hat eigene Koordinaten:
// u von links nach rechts und v von unten nach oben, wie man vor der Seite steht; Tiefe d zeigt ins Innere.
//   rails           Höhen der Querprofile, die rundum laufen (unten und oben sind immer Profile)
//   panels / bars   [Seite, u0, u1, v0, v1]  geschlossene Platten / Profile; mit Tiefe d als sechstem Wert liegen sie im Inneren
//   low             { width, height, roof }  niedrigeres Ende an Seite C: Breite von der Seite C aus, Höhe und Beginn der Deckplatte
//   handle          Höhe des roten Zuggriffs, ohne Angabe 0.61
//   opening         [u0, u1, v0, v1]         Öffnung des Fachs auf der Seite face
//   name            Name des Fachs, wenn am Fahrzeug keine Fachnummer steht; ohne label steht dann kein Schild am Modell
//   view            [u, v, radius, winkel, neigung]  Bildausschnitt beim Öffnen, wenn der übliche für lange oder viele Geräte zu eng ist;
//                   winkel (Grad, darf fehlen) dreht den Blick seitlich, negativ von links; neigung (Bogenmaß, darf fehlen) blickt von oben
//   cut             Tiefe, ab der die Nahansicht zeichnet; was davor liegt und das Fach verdeckt, wird abgeschnitten
//   onDoor          true: Fach an einer Fahrzeugtür oder auf einem Deckel; am ganzen Fahrzeug zeichnet die Tür oder der Deckel seine Geräte mit
//   at              Tiefe, in der die Öffnung liegt, wenn sie nicht in der Außenseite sitzt
//   alsoOn          weitere Seiten, von denen aus man das Fach sieht: [Seite, u0, u1, v0, v1]
//   touch           zusätzliche Tippfläche an dem Teil, hinter dem das Fach verdeckt liegt: [Seite, u0, u1, v0, v1, Tiefe]
//   flap / strap    true: Klappe / roter Gurt vor dem Fach, 'upright' für einen senkrechten Gurt
//   flap            statt true auch ein eigener Deckel: { model, at: [v, d] Scharnier, turn: Öffnungswinkel in Grad, negativ nach oben }
//   box             true: graue Kiste, oben offen, bis zur Mitte des Containers; beim Öffnen fährt sie heraus.
//                   Eine Zahl statt true ist die Tiefe einer kürzeren oder längeren Kiste.
//                   Ist sie auch in echt leer: items: []
//   drawer          Wandhöhe eines Auszugs aus Riffelblech statt der grauen Kiste, nur zusammen mit box
//   carrier         Zeichnung eines eigenen Auszugs oder einer eigenen Wanne statt der grauen Kiste, nur zusammen mit box; Ursprung unten in der Mitte
//   pull            wie weit Kiste oder Auszug herausfährt, ohne Angabe 0.24
//   together        true: Die Geräte des Fachs gehören zusammen und kommen auch beim Antippen eines Geräts gemeinsam heraus
//   detail          Kennung einer eigenen Ansicht (Datei data/vehicle-<kennung>.js mit quiz: false), in der man das Fach abgenommen von allen Seiten ansieht;
//                   sie steht nur hier und gehört zu keinem Bereich des Fahrzeugs
//   below           Bereich des Fahrzeugs, der unter dem Fach liegt; ein Knopf führt dorthin
//   info            kurze Erklärung, entfällt bei Geräten, die sich selbst erklären; infosUnverified: true zeigt den Hinweis „noch nicht fachlich geprüft“
//   rest / out      Lage im Fach / herausgezogen: [u, v, d, rx, ry, rz], Drehung in Grad
//   on              Stelle eines früheren Geräts im selben Fach (ab 0), auf dem dieses liegt; kommt jenes allein heraus, fährt dieses mit
//   parts           Zubehör: [{ name, count, model }], count nur ab 2. Es liegt neben dem Gerät, wenn man das Gerät antippt; seinen Platz berechnet die Ansicht.
//                   model zeichnet das Teil flach von vorn (+z) und bei mehreren Stück alle zusammen
//   picture         eigener Bildname statt <model>-set, wenn dasselbe Gerät woanders anderes Zubehör hat
//   model           Name eines Geräts aus js/vehicle-models-*.js; 'placeholder', solange ein Bild fehlt.
//                   Fehlt auch der Name, heißt das Gerät „Gerät unbekannt“ und wird nicht abgefragt.
//   body            eigene Bauform statt des Gestells: Name aus js/vehicle-models-*.js, Ursprung unten am Fahrgestell
//   bay             true: Gerätefach im Fahrzeug statt Rollcontainer; seinen Platz bekommt es in data/fahrzeug-<kennung>.js
//   yaw / pitch     Blickwinkel und Neigung auf den ganzen Container (Bogenmaß); radius: Bildausschnitt dabei, kleiner ist näher
//   swing           { x, z, body } Schwenkwand: Drehachse und Bauform, aufgeschwenkt gezeichnet; ihre Fächer tragen swing: true
//   word            Wort für das Modell in Hinweisen, ohne Angabe „Container“ oder „Fahrzeug“
//   quiz            false: keine Fragen, zum Beispiel bei einer eigenen Ansicht (detail). Wenige Geräte sind kein Grund: Falsche Antworten kommen dann aus den anderen Fächern des Fahrzeugs
// Container ohne feste Beladung: compartments: [] und eine Erklärung als info beim Rollcontainer.
(window.DEFAULT_VEHICLE_UNITS = window.DEFAULT_VEHICLE_UNITS || []).push({
  id: 'RC4',
  title: 'RC4 Be- und Entlüftung',
  vehicle: 'Gerätewagen',
  size: { width: 1.2, height: 1.65, depth: 0.8 },
  rails: [0.67, 1.005],
  panels: [
    ['A', 0.06, 1.14, 1.028, 1.6], ['A', 0.06, 0.585, 0.693, 0.983],
    ['B', 0.62, 1.14, 0.693, 0.983],
    ['C', 0.06, 0.74, 1.028, 1.6],
    ['D', 0.06, 0.74, 1.028, 1.6], ['D', 0.06, 0.74, 0.693, 0.983]
  ],
  bars: [
    ['A', 0.585, 0.63, 0.693, 0.983], ['A', 0.585, 0.63, 0.08, 0.648],
    ['B', 0.575, 0.62, 0.693, 0.983], ['B', 0.74, 0.785, 0.08, 0.648],
    ['C', 0.29, 0.33, 0.08, 0.648],
    ['D', 0.5, 0.54, 0.693, 0.983], ['D', 0.06, 0.74, 0.24, 0.28], ['D', 0.06, 0.74, 0.4, 0.44], ['D', 0.44, 0.48, 0.28, 0.4]
  ],
  // Einlegeböden [x0, x1, y, z0, z1] im Innenraum
  shelves: [
    [-0.57, 0.57, 0.67, -0.37, 0.37], [-0.57, 0.57, 1.005, -0.37, 0.37], [-0.57, -0.17, 0.36, -0.37, -0.09]
  ],
  compartments: [
    {
      id: 'RC4_1', face: 'A', opening: [0.63, 1.14, 0.08, 0.648], label: [0.885, 0.04],
      alsoOn: [['D', 0.06, 0.4, 0.08, 0.648]],
      items: [
        { name: 'Be- und Entlüftungsgerät', count: 1, model: 'duct-fan',
          info: 'EX-geschützter elektrischer Lüfter. Er bläst Frischluft in einen Bereich oder saugt Rauch und Dämpfe ab. Die Luft wird über angeschlossene Lutten geführt. Dazu gehören die Kabeltrommel EX (RC4_6), der Phasenwender (RC4_8), die Lutten (RC4_9) und der Leichtschaumvorsatz (RC4_3).',
          rest: [0.885, 0.31, 0.22, 0, 0, 0], out: [0.93, 0.36, -0.5, 0, -28, 0] }
      ]
    },
    {
      id: 'RC4_2', face: 'A', opening: [0.06, 0.585, 0.08, 0.648], label: [0.32, 0.04],
      alsoOn: [['C', 0.33, 0.74, 0.08, 0.648]],
      items: [
        { name: 'Turbolüfter', count: 1, model: 'turbo-fan',
          info: 'Tragbarer Überdrucklüfter mit Elektromotor. Zuerst eine Abluftöffnung schaffen, durch die der Rauch entweichen kann. Dann drückt der Lüfter vor dem Zugang Luft in das Gebäude.',
          rest: [0.32, 0.325, 0.16, 0, 0, 0], out: [0.3, 0.32, -0.5, 0, 26, 0] },
        { name: 'Verlängerungskabel orange', count: 1, model: 'orange-cable',
          info: 'Verlängert den Stromanschluss für den elektrischen Turbolüfter im selben Fach.',
          rest: [0.3, 0.55, 0.26, -60, 0, 0], out: [0.3, 0.78, -0.42, -15, 0, 0] }
      ]
    },
    {
      id: 'RC4_3', face: 'A', opening: [0.63, 1.14, 0.693, 0.983], label: [0.885, 1.005], flap: true,
      items: [
        { name: 'Leichtschaumvorsatz', count: 1, model: 'foam-head',
          info: 'Wird an der Seite mit dem Luftaustritt vor das Be- und Entlüftungsgerät gesetzt. Wasser mit Schaummittel wird auf das Sieb gesprüht. Der Luftstrom macht daraus Leichtschaum, mit dem sich Räume füllen lassen.',
          rest: [0.87, 0.835, 0.25, -90, 0, 0], out: [0.885, 0.98, -0.5, 0, -32, 0] }
      ]
    },
    {
      id: 'RC4_4', face: 'C', opening: [0.06, 0.74, 0.693, 0.983], label: [0.4, 1.005], strap: true,
      items: [
        { name: 'Turbolüfter Akku', count: 1, model: 'battery-fan',
          info: 'Überdrucklüfter mit Akku. Er braucht am Einsatzort weder Kabel noch Stromerzeuger und stößt keine Abgase aus.',
          rest: [0.4, 0.845, 0.29, -90, 0, 180], out: [0.4, 0.95, -0.5, 0, 28, 0] }
      ]
    },
    {
      id: 'RC4_5', face: 'B', opening: [0.785, 1.14, 0.08, 0.348], label: [0.96, 0.04], strap: true,
      alsoOn: [['C', 0.06, 0.29, 0.08, 0.348]],
      items: [
        { name: 'Kabeltrommel Kunststoff 50 m', count: 1, model: 'yellow-reel',
          info: 'Bringt Strom vom Stromerzeuger zum Gerät. Das Kabel immer ganz abrollen, sonst kann es zu heiß werden.',
          rest: [0.965, 0.215, 0.15, 0, 0, 0], out: [0.965, 0.3, -0.45, 0, -38, 0] }
      ]
    },
    {
      id: 'RC4_6', face: 'B', opening: [0.06, 0.74, 0.08, 0.648], label: [0.4, 0.04], strap: 'upright',
      alsoOn: [['D', 0.4, 0.74, 0.08, 0.648]],
      items: [
        { name: 'Kabeltrommel EX-geschützt 400/230 V', count: 1, model: 'black-reel',
          info: 'Kabeltrommel für explosionsgefährdete Bereiche. Ihre Bauart soll verhindern, dass Funken oder heiße Teile Gase und Dämpfe entzünden. Sie versorgt Geräte mit 400 V und 230 V. Das Kabel immer ganz abrollen, sonst kann es zu heiß werden.',
          rest: [0.4, 0.265, 0.18, 0, 0, 0], out: [0.4, 0.34, -0.5, 8, 24, 0] }
      ]
    },
    {
      id: 'RC4_7', face: 'B', opening: [0.785, 1.14, 0.375, 0.648], label: [0.96, 0.67], strap: true,
      alsoOn: [['C', 0.06, 0.29, 0.375, 0.648]],
      items: [
        { name: 'Kabeltrommel Kunststoff 50 m', count: 1, model: 'yellow-reel',
          info: 'Bringt Strom vom Stromerzeuger zum Gerät. Das Kabel immer ganz abrollen, sonst kann es zu heiß werden.',
          rest: [0.965, 0.5, 0.15, 0, 0, 0], out: [0.965, 0.66, -0.45, 0, -38, 0] }
      ]
    },
    {
      id: 'RC4_8', face: 'B', opening: [0.06, 0.575, 0.693, 0.983], label: [0.32, 1.005], flap: true,
      items: [
        { name: 'Phasenwender für Be- und Entlüftungsgerät', count: 1, model: 'phase-changer',
          info: 'Vertauscht zwei Phasen des Drehstroms und ändert so die Drehrichtung des Motors. Er hilft, wenn das Be- und Entlüftungsgerät falsch herum läuft.',
          rest: [0.32, 0.775, 0.2, 0, 0, 0], out: [0.32, 0.95, -0.45, 25, -20, 0] }
      ]
    },
    {
      id: 'RC4_9', face: 'B', opening: [0.06, 1.14, 1.028, 1.6], label: [0.6, 1.625], flap: true,
      items: [
        { name: 'Lutten', count: 3, model: 'ducts',
          info: 'Dicke, biegsame Schläuche für Luft. Sie werden an das Be- und Entlüftungsgerät angeschlossen und leiten Frischluft hinein oder Rauch und Dämpfe hinaus. Anders als Folienlutten behalten sie auch beim Ansaugen ihre Form.',
          rest: [0.6, 1.25, 0.32, 0, 0, 0], out: [0.6, 1.2, -0.42, 8, 0, 0] },
        { name: 'Alu-Ringe (Luttenverbinder)', count: 2, model: 'alu-rings',
          info: 'Verbinden zwei Lutten zu einer längeren Leitung. Die Enden der Lutten werden über den Ring geschoben.',
          rest: [0.6, 1.25, 0.07, 0, 0, 0], out: [0.34, 1.72, -0.62, 12, 20, 0] },
        { name: 'Spannbänder', count: 5, model: 'straps',
          info: 'Halten die Lutten am Alu-Ring oder am Be- und Entlüftungsgerät fest, damit sie im Luftstrom nicht abrutschen.',
          rest: [0.6, 1.07, 0.1, -90, 0, 0], out: [0.62, 0.83, -0.68, -20, 0, 0] },
        { name: 'Folienlutten', count: 2, model: 'foil-ducts',
          info: 'Leichte Lutten aus dünner Folie, die aufgerollt wenig Platz brauchen. Sie öffnen sich erst durch den Luftdruck. Deshalb werden sie nur an der Seite angeschlossen, an der die Luft austritt. Nicht bei explosiven Gasen und Dämpfen verwenden.',
          rest: [0.6, 1.5, 0.2, 0, 0, 0], out: [0.92, 1.72, -0.6, 10, -18, 0] }
      ]
    }
  ]
});
