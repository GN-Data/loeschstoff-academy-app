/**
 * Erweiterung von FeuerwehrApp: Anleitung in drei Stufen (Issue #110)
 * - Teilnehmer im Reiter „📲 App-Infos“ (für alle sichtbar)
 * - Admin am Ende des Admin-Bereichs, Entwickler am Ende des Entwicklerbereichs (nur dort sichtbar)
 * Die Bilder liegen in assets/hilfe/, stehen in sw.js (ASSETS_TO_CACHE) und entstehen mit
 * scripts/hilfe-screenshots.js. npm test prüft, dass jedes Bild existiert und im Service Worker steht.
 */

// Nur erweitern, wenn js/app.js schon geladen ist (Reihenfolge in index.html)
if (typeof FeuerwehrApp !== 'undefined') {
  // Zeigt einen Knopf der App als nicht anklickbares Abbild im Anleitungstext
  const helpBtn = (label, variant = 'outline') => {
    const cls = variant === 'bookmark' ? 'bookmark-btn' : `btn btn-sm btn-${variant}`;
    return `<span class="${cls} help-btn-sample">${label}</span>`;
  };

  // Zeigt einen Screenshot aus assets/hilfe/
  const helpImg = (file, alt) => `
    <figure class="help-figure">
      <img src="assets/hilfe/${file}" alt="${alt}" loading="lazy" />
    </figure>
  `;

  // Zeichnet eine Anleitungskarte mit aufklappbaren Themen
  FeuerwehrApp.prototype.renderHelpCard = function(title, subtitle, topics) {
    return `
      <div class="card help-card">
        <div class="card-header">
          <div>
            <h3 class="card-title">${title}</h3>
            <p class="card-subtitle">${subtitle}</p>
          </div>
        </div>
        <div class="help-topics">
          ${topics.map(t => `
            <details class="help-topic">
              <summary>${t.title}</summary>
              <div class="help-body">${t.html}</div>
            </details>
          `).join('')}
        </div>
      </div>
    `;
  };

  // Anleitung für Teilnehmer im Reiter „📲 App-Infos“
  FeuerwehrApp.prototype.renderParticipantHelpCard = function() {
    const topics = [
      {
        title: '🏠 Startseite und Fragebogen',
        html: `
          ${helpImg('start.jpg', 'Startseite mit Fragebogen und Lernstand')}
          <p>Der Reiter <strong>„🎯 Üben & Prüfung“</strong> ist die Startseite.</p>
          <ul>
            <li>Oben stehen Name und Wappen deiner Feuerwehr. Ein Tipp auf das Wappen vergrößert es.</li>
            <li>${helpBtn('📊 Meine Statistik')} öffnet den Reiter <strong>„📊 Statistik“</strong>.</li>
            <li>Gibt es mehrere Fragebögen, wählst du in der Karte <strong>„1. Fragebogen wählen“</strong> einen aus der Liste. Hinter jedem Titel steht, wie viel Prozent du sicher weißt. Neue Fragebögen tragen „🆕“.</li>
            <li>Die Leiste darunter zeigt deinen Lernstand: <strong>„✓ Sicher gewusst“</strong>, <strong>„✗ Fehlerfragen“</strong> und <strong>„○ Offen“</strong>. Sicher gewusst heißt: mindestens einmal geübt und nicht auf der Fehlerliste.</li>
            <li>Eine Frage, die du in einer Prüfung nicht beantwortet hast, zählt als Fehlerfrage und bleibt zugleich offen. Dann erklärt ein Hinweis unter der Leiste, warum die Zahlen zusammen mehr als die Fragenzahl ergeben.</li>
          </ul>
          <p>Kommt ein Fragebogen dazu oder ändert sich einer, erscheint beim Start einmal ein Hinweis. Er schließt über <strong>„✓ Verstanden“</strong>.</p>
          <p>Oben rechts in der Kopfzeile wechselt der Design-Knopf (z. B. <strong>„🌓 Auto“</strong>, auf schmalen Handys nur <strong>„🌓“</strong>) bei jedem Tipp zwischen Automatisch, Hell und Dunkel. Lange Namen werden dort mit „…“ gekürzt. Ein Tipp auf deinen Namen daneben öffnet das Menü <strong>„Profil wechseln“</strong>. Ein Tipp auf ein Profil wechselt direkt dorthin. <strong>„👥 Profile verwalten“</strong> öffnet den Reiter <strong>„👥 Profile“</strong>. Läuft gerade eine Übung oder Prüfung, fragt die App vor dem Wechsel nach.</p>
        `
      },
      {
        title: '🔓 Lehrgang freischalten',
        html: `
          <p>Manche Fragebögen sind gesperrt. Dafür bekommst du von deinem Admin einen Freischaltlink und einen Freischaltcode.</p>
          <ol>
            <li>Öffne den Freischaltlink auf dem Gerät, auf dem du die App nutzt.</li>
            <li>Auf der Startseite erscheint <strong>„🔓 Lehrgang freischalten“</strong>. Gib den Code im Feld <strong>„Freischaltcode eingeben“</strong> ein.</li>
            <li>Tippe auf ${helpBtn('🔓 Fragebogen freischalten', 'primary')}. ${helpBtn('Abbrechen')} schließt die Eingabe ohne Freischaltung.</li>
          </ol>
          <p>Öffnet sich der Link nicht in der App, z. B. in der installierten App auf dem iPhone: Tippe in der Karte <strong>„1. Fragebogen“</strong> auf ${helpBtn('🔓 Freischaltlink einfügen')}. Füge den Link oder die ganze Nachricht deines Admins ein und tippe auf ${helpBtn('Weiter', 'primary')}. Danach erscheint <strong>„🔓 Lehrgang freischalten“</strong>. Ein mitgeschickter Code steht schon im Feld. Der Knopf erscheint nur, solange es noch gesperrte Fragebögen gibt.</p>
          <p>Der Fragebogen bleibt danach auf diesem Gerät freigeschaltet, auch ohne Internet.</p>
          <p>Der Code gilt nur 4 Stunden. Ist er abgelaufen, bitte deinen Admin um einen neuen Code. Der Link bleibt gleich.</p>
        `
      },
      {
        title: '📚 Fragen üben',
        html: `
          ${helpImg('ueben-start.jpg', 'Karte Fragen üben mit den Übungsarten')}
          <p>In der Karte <strong>„📚 Fragen üben“</strong> wählst du, was du üben willst:</p>
          <ul>
            <li><strong>„Alle Fragen üben“</strong>: der ganze Fragebogen.</li>
            <li><strong>„Bestimmten Bereich üben“</strong>: Trage <strong>„Von Frage“</strong> und <strong>„Bis Frage“</strong> ein oder tippe auf einen der vorgegebenen Bereiche.</li>
            <li><strong>„Gezielt Fehler & offene Fragen“</strong>: siehe <strong>„🔁 Gezielt üben und ⭐ Merkliste“</strong>.</li>
          </ul>
          <p>Darunter gilt für alle drei Übungsarten: <strong>„In Reihenfolge üben (1, 2, 3 …)“</strong> stellt die Fragen nach ihrer Nummer statt gemischt. Die Antworten werden weiter gemischt.</p>
          <p>${helpBtn('▶ Übung jetzt starten', 'success')} startet die Übung.</p>
          ${helpImg('ueben-frage.jpg', 'Beantwortete Übungsfrage mit Erklärung')}
          <p>Tippe eine Antwort an. Sie wird grün (<strong>„✓ Richtig“</strong>) oder rot (<strong>„✗ Falsch“</strong>). Oben steht die Nummer der Frage (z. B. <strong>„Frage Nr. 31“</strong>), darunter, wie viele richtige Antworten es gibt. Erst wenn du alle richtigen Antworten gefunden hast, erscheint der Weiter-Knopf. Gibt es zur Frage eine Erklärung, steht sie im Kasten <strong>„💡 Erklärung / Merksatz“</strong>.</p>
          <ul>
            <li>${helpBtn('☆ Merken', 'bookmark')} rechts neben der Fragennummer setzt die Frage auf deine Merkliste. Dann steht dort <strong>„⭐ Gemerkt“</strong>. Ein weiterer Tipp nimmt sie wieder herunter.</li>
            <li>Hat eine Frage ein Bild, vergrößert ein Tipp darauf es.</li>
            <li>${helpBtn('Weiter zur nächsten Frage →', 'success')} geht weiter. Nach der letzten Frage heißt der Knopf <strong>„Übung abschließen & Auswertung anzeigen →“</strong>.</li>
            <li>${helpBtn('✕ Beenden')} beendet die Übung nach einer Rückfrage.</li>
          </ul>
          <p>Eine falsch beantwortete Frage kommt auf die Fehlerliste. Sie verschwindet erst, wenn du sie zweimal hintereinander richtig beantwortest.</p>
        `
      },
      {
        title: '🔁 Gezielt üben und ⭐ Merkliste',
        html: `
          ${helpImg('gezielt-ueben.jpg', 'Fenster Gezielt üben mit vier Listen')}
          <p>Tippe in der Karte „📚 Fragen üben“ auf <strong>„Gezielt Fehler & offene Fragen“</strong>. Es öffnet sich das Fenster <strong>„🎯 Gezielt üben“</strong> mit vier Listen:</p>
          <ul>
            <li><strong>„✗ Fehlerfragen“</strong>: falsch beantwortet und noch nicht zweimal hintereinander richtig.</li>
            <li><strong>„○ Offene Fragen“</strong>: noch nie geübt.</li>
            <li><strong>„1× Nur einmal geübt“</strong>: genau einmal geübt, egal ob richtig oder falsch.</li>
            <li><strong>„⭐ Merkliste“</strong>: Fragen, die du mit dem Stern markiert hast.</li>
          </ul>
          <p>Hake eine oder mehrere Listen an. Fragen, die in mehreren Listen stehen, kommen nur einmal dran.</p>
          <ul>
            <li><strong>„Anzahl:“</strong> <strong>„Alle“</strong> oder 10, 20 bzw. 30 Fragen je Runde. Fehlerfragen und offene Fragen kommen dabei zuerst dran. Gibt es weniger Fragen, kommen alle dran, keine doppelt.</li>
            <li><strong>„In Reihenfolge üben (1, 2, 3 …)“</strong> ist dieselbe Einstellung wie auf der Startseite.</li>
          </ul>
          <p>Der Knopf <strong>„▶ … Frage(n) üben“</strong> startet die Übung mit diesen Fragen. Hast du das Fenster geschlossen, öffnet ${helpBtn('▶ Übung jetzt starten', 'success')} es wieder.</p>
        `
      },
      {
        title: '🎓 Prüfungssimulation',
        html: `
          ${helpImg('pruefung.jpg', 'Laufende Prüfung mit Fragenübersicht')}
          <p>Die Karte <strong>„🎓 Prüfungssimulation“</strong> zeigt die Prüfungsbedingungen: Anzahl der zufälligen Fragen, Bestehensgrenze und Zeitlimit. Der Knopf <strong>„📝 Prüfung starten (… Fragen)“</strong> startet die Prüfung.</p>
          <p>In der Prüfung gibt es keine Rückmeldung. Tippe die Antworten an, die du für richtig hältst. Sie werden mit ✕ markiert. Ein zweiter Tipp nimmt die Wahl zurück.</p>
          <ul>
            <li>Die nummerierten Kästchen oben zeigen alle Fragen. Beantwortete Fragen sind markiert. Ein Tipp springt zur Frage.</li>
            <li>${helpBtn('← Zurück')} und ${helpBtn('Nächste Frage →', 'navy')} blättern.</li>
            <li>Bei der letzten Frage erscheint ${helpBtn('🎓 Prüfung abgeben & auswerten', 'primary')}. Abgesetzt darunter gibt ${helpBtn('Prüfung vorzeitig abgeben & auswerten', 'danger-outline')} jederzeit ab. Vor dem Abgeben fragt die App nach, bei offenen Fragen mit deren Anzahl.</li>
            <li>Hat die Prüfung ein Zeitlimit, läuft oben rechts die Zeit (⏱). Ist sie abgelaufen, wird die Prüfung ausgewertet.</li>
            <li>Mit ${helpBtn('☆ Merken', 'bookmark')} merkst du dir Fragen auch in der Prüfung, z. B. geratene.</li>
            <li>${helpBtn('✕ Beenden')} bricht die Prüfung nach einer Rückfrage ab. Der Lernstand bleibt dann unverändert, gesetzte Sterne bleiben erhalten.</li>
          </ul>
          <p>Unbeantwortete Fragen zählen als Fehler.</p>
        `
      },
      {
        title: '🏆 Auswertung',
        html: `
          ${helpImg('auswertung.jpg', 'Auswertung einer Prüfung')}
          <p>Nach einer Prüfung siehst du das Ergebnis: <strong>„BESTANDEN!“</strong> oder <strong>„NICHT BESTANDEN“</strong>, den Prozentwert, die Zahl der richtigen und falschen Fragen und die Dauer. Nach einer Übung steht dort <strong>„Übung abgeschlossen“</strong> mit deiner Trefferquote und einem Vorschlag für den nächsten Schritt.</p>
          <ul>
            <li>${helpBtn('← Zurück zur Übersicht')} führt zur Startseite.</li>
            <li>Der Knopf <strong>„🔁 … falsche Frage(n) jetzt gezielt üben“</strong> übt nur die falschen Fragen dieses Durchgangs.</li>
            <li>Unter <strong>„Einzelauswertung der Fragen“</strong> filterst du mit <strong>„Alle“</strong>, <strong>„✗ Falsch“</strong> und <strong>„✓ Richtig“</strong>. Bei vielen Fragen stehen zuerst 40 da; mit ${helpBtn('Mehr anzeigen')} kommen weitere dazu.</li>
            <li>Zu jeder Frage siehst du deine Wahl und die Lösung: <strong>„✓ Deine Wahl (Richtig)“</strong>, <strong>„✗ Deine Wahl (Falsch)“</strong> und <strong>„✓ Richtige Antwort (nicht gewählt)“</strong>.</li>
          </ul>
        `
      },
      {
        title: '📊 Statistik',
        html: `
          ${helpImg('statistik.jpg', 'Statistik mit Lernstand und Prüfungen')}
          <p>Der Reiter <strong>„📊 Statistik“</strong> zeigt deinen Lernstand für einen Fragebogen. Oben rechts wählst du einen anderen Fragebogen.</p>
          <ul>
            <li><strong>„Katalog gemeistert“</strong>, <strong>„Prüfungen bestanden“</strong> und <strong>„Ø Prüfungs-Ergebnis“</strong> fassen deinen Stand zusammen.</li>
            <li>Der Knopf <strong>„🎯 … Problemfrage(n) jetzt üben“</strong> übt alle Fragen deiner Fehlerliste.</li>
            <li>${helpBtn('Fortschritt zurücksetzen', 'danger-outline')} löscht nach einer Rückfrage Lernstand und Verlauf dieses Fragebogens. Mit dem Haken <strong>„⭐ Merkliste ebenfalls leeren“</strong> wird auch die Merkliste geleert, sonst bleibt sie erhalten.</li>
            <li><strong>„🕓 Letzte Prüfungen & Übungen“</strong> listet deine Durchgänge. Über <strong>Alle</strong>, <strong>Prüfungen</strong> und <strong>Übungen</strong> filterst du die Liste, <strong>„Weitere anzeigen“</strong> zeigt ältere Einträge. ${helpBtn('Details')} öffnet die Auswertung eines Durchgangs.</li>
          </ul>
        `
      },
      {
        title: '📚 Lernmaterial',
        html: `
          ${helpImg('lernmaterial.jpg', 'Lernmaterial mit Dokument und Offline-Knopf')}
          <p>Der Reiter <strong>„📚 Lernmaterial“</strong> enthält Dienstvorschriften, Lehrgangsunterlagen und Merkblätter.</p>
          <ul>
            <li>${helpBtn('📖 Dokument öffnen / ansehen', 'navy')} öffnet das Dokument.</li>
            <li>${helpBtn('📥 Offline speichern')} speichert ein PDF auf dem Gerät. Danach steht <strong>„✅ Offline verfügbar“</strong> daran, und du kannst es ohne Internet öffnen. Ohne diesen Schritt steht dort <strong>„☁️ Nur online“</strong>.</li>
            <li>${helpBtn('🗑 Offline entfernen')} löscht die gespeicherte Fassung wieder.</li>
          </ul>
          <p>Offline gespeicherte PDFs hält die App aktuell, wenn du den Reiter mit Internet öffnest (je Datei höchstens alle 30 Minuten).</p>
          <p>Wurde ein offline gespeichertes PDF umbenannt oder entfernt, steht es unten unter <strong>„🗂 Offline gespeichert, aber nicht mehr in der Liste“</strong> mit seiner Größe. Mit ${helpBtn('🗑 Entfernen')} löschst du es. Von selbst löscht die App nichts.</p>
        `
      },
      {
        title: '👥 Profile und Design',
        html: `
          ${helpImg('profile.jpg', 'Benutzer-Profile mit Sichern und Wiederherstellen')}
          <p>Im Reiter <strong>„👥 Profile“</strong> hat jede Person ein eigenes Profil mit eigenem Lernstand. So können mehrere Personen ein Gerät nutzen.</p>
          <ul>
            <li>Ein Tipp auf ein Profil macht es zum aktiven Profil (<strong>„Aktiv“</strong>).</li>
            <li>${helpBtn('+ Neues Profil', 'primary')} legt ein weiteres Profil an: Namen eingeben, Farbe wählen, <strong>„Profil erstellen“</strong>.</li>
            <li>${helpBtn('✏️')} ändert Name und Farbe eines Profils. Lernstand und Verlauf bleiben erhalten.</li>
            <li>Das Papierkorb-Symbol löscht ein Profil nach einer Rückfrage. Es erscheint erst ab zwei Profilen, das letzte Profil bleibt immer.</li>
            <li>In der Karte <strong>„🎨 Darstellung & Design-Modus“</strong> wählst du <strong>„☀️ Hell“</strong>, <strong>„🌙 Dunkel“</strong> oder <strong>„🌓 Automatisch“</strong>. Automatisch folgt der Einstellung des Geräts.</li>
          </ul>
        `
      }
    ];

    // Name und Wappen ändern Teilnehmer nur bei eigenem Feuerwehr-Branding (Karte nur dann im Reiter „Profile“)
    if (this.storage.isCustomBrandingMode()) {
      topics.push({
        title: '🚒 Deine Feuerwehr',
        html: `
          <p>Im Reiter <strong>„👥 Profile“</strong> änderst du in der Karte <strong>„🚒 Deine Feuerwehr (Name & Wappen)“</strong> Name und Wappen deiner Feuerwehr. Beides bleibt auf deinem Gerät und wird bei App-Updates nicht überschrieben.</p>
          <ul>
            <li>Unter <strong>„Wappen deiner Feuerwehr hochladen (.png, .svg, .jpg)“</strong> wählst du ein Bild. ${helpBtn('Wappen entfernen', 'danger-outline')} entfernt es wieder.</li>
            <li>Den Namen trägst du unter <strong>„Name deiner Feuerwehr“</strong> ein und tippst auf ${helpBtn('Speichern', 'navy')}.</li>
            <li>Fehlt das Wappen noch, ergänzt du es auch auf der Startseite über das Feld <strong>„Wappen deiner Feuerwehr“</strong> → <strong>„hier hinzufügen“</strong>.</li>
          </ul>
        `
      });
    }

    topics.push(
      {
        title: '💾 Profil sichern und wiederherstellen',
        html: `
          <p>Lernstand und Profile liegen nur auf diesem Gerät. Sichere dein Profil deshalb ab und zu als Datei.</p>
          <ul>
            <li>Reiter <strong>„👥 Profile“</strong> → ${helpBtn('💾 Profil sichern')} speichert das aktive Profil als Datei.</li>
            <li>${helpBtn('📂 Profil wiederherstellen')} lädt eine Sicherung als zusätzliches Profil. Vorhandene Profile bleiben unverändert.</li>
          </ul>
          <p>Die einzelnen Schritte, auch für ein neues Gerät, stehen in diesem Reiter in der Karte <strong>„💾 Profil sichern & wiederherstellen“</strong>.</p>
        `
      },
      {
        title: '📲 App installieren und Einführung',
        html: `
          <p>Wie du die App auf dem Handy installierst, steht in diesem Reiter in der Karte <strong>„📲 App direkt auf Android & iOS installieren (ohne Store)“</strong>.</p>
          <p>${helpBtn('▶️ Einführung ansehen')} zeigt die Einführung vom ersten Start noch einmal.</p>
        `
      }
    );

    return this.renderHelpCard('📖 Anleitung', 'Alle Funktionen der App Schritt für Schritt erklärt', topics);
  };

  // Anleitung für den Admin-Bereich (erscheint nur dort, also nur bei freigeschaltetem Admin-Bereich)
  FeuerwehrApp.prototype.renderAdminHelpCard = function() {
    const lockBtn = '<span class="btn btn-sm help-btn-sample help-btn-lock">🔒 Sperren</span>';
    const topics = [
      {
        title: '🎟 Einladungslink für die App',
        html: `
          ${helpImg('admin-einladungslink.jpg', 'Zeile App-Einladungslink vor dem Erstellen')}
          <p>Mit dem Einladungslink und einer PIN schalten neue Teilnehmer die App auf ihrem Gerät frei.</p>
          <ul>
            <li>${helpBtn('Link erstellen', 'primary')} erzeugt den Link mit einer 6-stelligen PIN und kopiert beides.</li>
            <li>${helpBtn('📋 Link + PIN kopieren', 'primary')} kopiert Link und PIN mit einem kurzen Text. Den fügst du z. B. in WhatsApp oder eine E-Mail ein.</li>
            <li>${helpBtn('📤 Teilen', 'navy')} öffnet das Teilen-Menü des Handys mit demselben Text. Der Knopf erscheint nur, wenn der Browser Teilen kann.</li>
            <li>${helpBtn('🔗 Nur Link kopieren')} kopiert nur den Link. Die PIN gibst du dann getrennt weiter.</li>
            <li>Das Papierkorb-Symbol löscht den Link.</li>
          </ul>
          <p>Die PIN gilt 4 Stunden. Die Zeile zeigt, bis wann. Danach verschwindet die PIN, und es erscheint ${helpBtn('Neue PIN erstellen', 'primary')}. Der Link bleibt gleich, du schickst nur die neue PIN. Das gilt auch, wenn ein Teilnehmer später ein neues Gerät einrichtet.</p>
          <p>Nach dem Löschen lassen sich für den alten Link keine neuen PINs mehr erstellen. ${helpBtn('Link erstellen', 'primary')} erzeugt dann einen neuen Link. Bereits freigeschaltete Geräte bleiben freigeschaltet.</p>
        `
      },
      {
        title: '🎓 Lehrgangs-Freischaltlinks',
        html: `
          ${helpImg('admin-freischaltlinks.jpg', 'Zeile eines Freischaltlinks vor dem Erstellen')}
          <p>Gesperrte Fragebögen sehen Teilnehmer erst, wenn sie sie mit einem Freischaltlink freischalten. Für jeden gesperrten Fragebogen gibt es eine eigene Zeile.</p>
          <ul>
            <li>${helpBtn('Link erstellen', 'primary')} erzeugt den Link mit einem 6-stelligen Freischaltcode und kopiert beides.</li>
            <li>${helpBtn('📋 Link + Code kopieren', 'primary')} und ${helpBtn('🔗 Nur Link kopieren')} funktionieren wie beim Einladungslink.</li>
            <li>Der Code gilt 4 Stunden. Danach erscheint ${helpBtn('Neuen Code erstellen', 'primary')}, der Link bleibt gleich.</li>
            <li>Das Papierkorb-Symbol löscht den Link. Bereits freigeschaltete Geräte behalten den Fragebogen.</li>
          </ul>
          <p>Einladungslink und Freischaltlinks sind getrennt. Neue Teilnehmer bekommen zuerst den Einladungslink mit PIN und danach die Freischaltlinks ihrer Lehrgänge.</p>
          <p>Welche Fragebögen gesperrt sind, legt der Entwickler fest. Auf deinem Gerät sind immer alle Fragebögen sichtbar.</p>
        `
      },
      {
        title: '⚠️ Fehler in Fragen melden',
        html: `
          ${helpImg('admin-fehler-melden.jpg', 'Fenster Fehler melden')}
          <p>Auf deinem Gerät steht an jeder Frage ${helpBtn('⚠️ Fehler melden', 'bookmark')}: beim Üben, in der Prüfung und in der Auswertung. Teilnehmer sehen diesen Knopf nicht.</p>
          <ol>
            <li>Tippe bei der Frage auf <strong>„⚠️ Fehler melden“</strong>.</li>
            <li>Wähle unter <strong>„Art des Fehlers“</strong>, was falsch ist: <strong>„Fragetext“</strong>, <strong>„Richtige Antwort falsch“</strong>, <strong>„Antworttext“</strong>, <strong>„Erklärung“</strong>, <strong>„Bild“</strong> oder <strong>„Sonstiges“</strong>.</li>
            <li>Beschreibe unter <strong>„Was ist falsch?“</strong> kurz den Fehler. Das Feld ist Pflicht.</li>
            <li>Tippe auf <strong>„Speichern“</strong>.</li>
          </ol>
          <p>Pro Frage gibt es eine Meldung. Danach heißt der Knopf <strong>„⚠️ Gemeldet“</strong>, und ein Tipp öffnet die Meldung zum Bearbeiten. In der Prüfung läuft die Zeit beim Melden weiter.</p>
        `
      },
      {
        title: '📤 Gemeldete Fehler senden',
        html: `
          ${helpImg('admin-gemeldete-fehler.jpg', 'Karte Gemeldete Fehler mit einer Meldung')}
          <p>Die Karte <strong>„⚠️ Gemeldete Fehler“</strong> listet alle Meldungen dieses Geräts mit dem Status <strong>„noch nicht gesendet“</strong>, <strong>„kopiert, nicht bestätigt“</strong> oder <strong>„gesendet am …“</strong>.</p>
          <ul>
            <li>${helpBtn('📤 Neue Meldungen senden', 'navy')} sendet nur die noch nicht gesendeten Meldungen als Text an den Entwickler.</li>
            <li>${helpBtn('Alle erneut senden')} sendet alle Meldungen noch einmal.</li>
            <li>${helpBtn('Bearbeiten')} ändert eine Meldung. Danach gilt sie wieder als „noch nicht gesendet“.</li>
            <li>${helpBtn('Löschen')} entfernt eine Meldung nach einer Rückfrage.</li>
          </ul>
          <p>Beim Senden öffnet sich ein Fenster mit dem Text. Ohne Haken bei <strong>„Profilnamen mitsenden“</strong> steht kein Name im Text. ${helpBtn('📤 Teilen', 'navy')} öffnet auf dem Handy das Teilen-Menü, z. B. für WhatsApp oder E-Mail. ${helpBtn('📋 Kopieren')} legt den Text in die Zwischenablage. Ist die Nachricht verschickt, tippe auf ${helpBtn('Als gesendet markieren', 'primary')}. Erst dann gilt die Meldung als gesendet.</p>
        `
      },
      {
        title: '🔑 Admin-PIN ändern',
        html: `
          <ul>
            <li>${helpBtn('PIN ändern', 'navy')} öffnet ein Fenster. Gib die neue PIN unter <strong>„Neue PIN“</strong> und <strong>„PIN bestätigen“</strong> ein (mindestens 4 Zeichen) und tippe auf <strong>„Speichern“</strong>.</li>
            <li>Die neue PIN gilt nur auf diesem Gerät. Auf anderen Geräten gilt weiter die bisherige Admin-PIN.</li>
            <li>${helpBtn('PIN auf Standard zurücksetzen')} setzt die PIN nach einer Rückfrage auf die Standard-PIN zurück. Kennst du die Standard-PIN nicht, frag beim Entwickler nach.</li>
          </ul>
        `
      },
      {
        title: '🔒 Admin-Bereich sperren',
        html: `
          <p>${lockBtn} oben im Admin-Bereich blendet den Bereich aus und führt zur Startseite. Zum erneuten Öffnen brauchst du deine Admin-PIN.</p>
        `
      }
    ];

    return this.renderHelpCard('📖 Anleitung: Admin-Bereich', 'Einladungslinks, Freischaltlinks, gemeldete Fehler und PIN', topics);
  };

  // Anleitung für den Entwicklerbereich (erscheint nur dort, also nur bei freigeschaltetem Entwicklerbereich)
  FeuerwehrApp.prototype.renderDevHelpCard = function() {
    const lockBtn = '<span class="btn btn-sm help-btn-sample help-btn-lock">🔒 Sperren</span>';
    const topics = [
      {
        title: '🧭 Überblick',
        html: `
          <ul>
            <li>Der Entwicklerbereich schaltet den Admin-Bereich mit frei. ${lockBtn} sperrt beide Bereiche und blendet die Reiter aus.</li>
            <li>Am PC über <code>START_APP.bat</code> (<code>localhost</code>) schreibt der Server Änderungen direkt in die Projektdateien: Fragebögen bei jeder Änderung, Wappen und Name beim Speichern in Karte 1, Dokumente beim Speichern im Reiter <strong>„📚 Lernmaterial“</strong>. Bei allen Geräten kommen sie an, sobald die Dateien committet und gemergt sind.</li>
            <li>Schlägt das Speichern fehl, erscheint <strong>„Speichern fehlgeschlagen. Läuft START_APP.bat? (Fehler: …)“</strong>, und es ändert sich nichts.</li>
            <li>Auf dem Handy, auf GitHub Pages und per <code>file:///</code> bleiben Fragebogen-Änderungen nur auf dem Gerät. Wappen, Name, Dokumente und zentrale PINs lassen sich dort nicht ändern.</li>
            <li>Auf Admin- und Entwicklergeräten sind immer alle Fragebögen sichtbar, und an jeder Frage steht <strong>„⚠️ Fehler melden“</strong> (siehe Anleitung im Admin-Bereich).</li>
          </ul>
        `
      },
      {
        title: '💾 Exporte',
        html: `
          ${helpImg('dev-exporte.jpg', 'Kopf des Entwicklerbereichs mit Exporten')}
          <ul>
            <li><strong>„💾 Fragen (.js)“</strong> lädt alle Fragebögen als <code>defaultCatalogs.js</code> herunter.</li>
            <li><strong>„💾 Fragen (.json)“</strong> lädt sie als <code>frageboegen.json</code> herunter.</li>
            <li><strong>„ℹ️ Info“</strong> erklärt, wofür die Exporte da sind.</li>
          </ul>
          <p>Am PC über <code>START_APP.bat</code> dienen die Exporte nur als Backup. Wer Fragen am Handy, auf GitHub Pages oder per <code>file:///</code> bearbeitet hat, exportiert beide Dateien und ersetzt sie am PC in <code>data/</code>. Alternativ importiert er die <code>.json</code> am PC im Fragen-Editor. Das überschreibt Änderungen, die inzwischen am PC gemacht wurden. Vor dem Commit deshalb den Git-Diff prüfen.</p>
        `
      },
      {
        title: '🚒 1. Feuerwehr-Wappen & Name',
        html: `
          ${helpImg('dev-wappen-name.jpg', 'Karte 1 mit Wappen und Name')}
          <ul>
            <li>Unter <strong>„Eigenes Feuerwehr-Logo / Wappen hochladen (.png, .svg, .jpg)“</strong> eine Datei wählen. Das zeigt nur eine Vorschau. Übernommen wird das Wappen erst mit ${helpBtn('Wappen speichern', 'navy')}.</li>
            <li>Den Namen unter <strong>„Name der Feuerwehr im Startseiten-Banner“</strong> eintragen und ${helpBtn('Name speichern', 'navy')} tippen.</li>
            <li>Der Server schreibt beides nach <code>data/einstellungen.json</code> und <code>data/defaultConfig.js</code>. Ohne <code>START_APP.bat</code> zeigt die Karte nur Wappen und Name mit dem Hinweis <strong>„ℹ️ Wappen und Name lassen sich nur am PC über START_APP.bat ändern.“</strong></li>
            <li>Läuft das Gerät im neutralen Modus, steht oben in der Karte ein Hinweis mit ${helpBtn('Test-Modus beenden (zurück zum Standard)')}. Der Knopf entfernt Feuerwehrname und Wappen des neutralen Modus von diesem Gerät.</li>
          </ul>
        `
      },
      {
        title: '📋 2. Fragenkatalog auswählen oder neu hinzufügen',
        html: `
          ${helpImg('dev-fragebogen.jpg', 'Karte 2 mit Auswahl und Datei-Import')}
          <ul>
            <li>Die Liste oben wählt den Fragebogen, den die Karten 3 und 4 bearbeiten. Gesperrte Fragebögen tragen 🔒.</li>
            <li><strong>„📥 Fragen aus Datei importieren (Excel .xlsx, CSV oder JSON)“</strong>: Datei wählen und ${helpBtn('Datei importieren', 'navy')} tippen. Bei CSV und Excel ist das Ziel der ausgewählte Fragebogen, wahlweise mit <strong>„Fragen ersetzen (Standard)“</strong> oder <strong>„Zusätzliche Fragen anhängen (fortlaufend nummeriert)“</strong>.</li>
            <li>${helpBtn('📄 CSV-Vorlage')} lädt eine Vorlage mit den Spalten <code>Nummer;Frage;AntwortA;AntwortB;AntwortC;AntwortD;Richtig;Erklärung;Bild</code>. Mehrere richtige Antworten stehen mit Komma in <code>Richtig</code>, z. B. <code>A,B</code>.</li>
            <li>${helpBtn('+ Neuer Fragebogen', 'primary')} legt einen leeren Fragebogen an: Name, Untertitel, Anzahl Prüfungsfragen, Bestehensgrenze und auf Wunsch <strong>„🔓 Immer offen für alle Teilnehmer (Standard: gesperrt)“</strong>. Das Zeitlimit steht danach auf 45 Minuten.</li>
            <li>${helpBtn('🗑 Katalog löschen', 'danger-outline')} löscht den ausgewählten Fragebogen nach einer Rückfrage. Der Knopf erscheint nur bei mehr als einem Fragebogen.</li>
            <li>${helpBtn('🔄 Auf Standard-Fragebögen zurücksetzen')} verwirft nach einer Rückfrage alle lokalen Fragebogen-Änderungen und lädt wieder <code>data/defaultCatalogs.js</code>.</li>
          </ul>
        `
      },
      {
        title: '🎓 3. Prüfungsbedingungen',
        html: `
          ${helpImg('dev-pruefungsbedingungen.jpg', 'Karte 3 mit den Prüfungsbedingungen')}
          <ul>
            <li><strong>„Titel des Fragebogens“</strong> und <strong>„Untertitel / Beschreibung“</strong>.</li>
            <li><strong>„Anzahl Prüfungsfragen (Zufall)“</strong>, <strong>„Bestehensgrenze (%)“</strong> und <strong>„Zeitlimit in Minuten (0 = ohne)“</strong>.</li>
            <li><strong>„🔓 Immer offen für alle Teilnehmer (kein Freischaltlink nötig)“</strong>: Ohne Haken ist der Fragebogen für Teilnehmer gesperrt. Sie brauchen dann einen Freischaltlink aus dem Admin-Bereich.</li>
            <li>${helpBtn('✓ Prüfungsbedingungen & Titel speichern', 'primary')} übernimmt die Werte.</li>
          </ul>
        `
      },
      {
        title: '✏️ 4. Fragenkatalog bearbeiten',
        html: `
          ${helpImg('dev-fragenliste.jpg', 'Karte 4 mit Suche und Fragenliste')}
          <ul>
            <li>Das Suchfeld findet Fragen nach Fragetext oder Fragenummer.</li>
            <li>${helpBtn('✏️')} öffnet eine Frage im Editor. Das Papierkorb-Symbol löscht sie.</li>
            <li>${helpBtn('+ Neue Frage hinzufügen', 'success')} öffnet einen leeren Editor.</li>
          </ul>
          ${helpImg('dev-frage-bearbeiten.jpg', 'Fragen-Editor')}
          <ul>
            <li><strong>„Frage-Nr.“</strong> und <strong>„Fragetext“</strong>.</li>
            <li>2 bis 6 Antworten. Der Haken vor einer Antwort markiert sie als richtig. Mehrere Haken ergeben eine Frage mit mehreren richtigen Antworten. ${helpBtn('+ Weitere Antwortmöglichkeit')} fügt eine Antwort hinzu, ${helpBtn('✕', 'danger-outline')} entfernt eine.</li>
            <li><strong>„Erklärung / Hinweis beim Üben (optional)“</strong> erscheint beim Üben im Kasten <strong>„💡 Erklärung / Merksatz“</strong>.</li>
            <li><strong>„🖼 Bild zur Frage hinterlegen (optional für Symbole, Skizzen, Tafeln)“</strong>: Das Bild wird auf höchstens 1000 px verkleinert und komprimiert. ${helpBtn('Bild entfernen', 'danger-outline')} löscht es.</li>
            <li>${helpBtn('Frage speichern', 'success')} prüft, ob Fragetext, mindestens 2 Antworten und eine richtige Antwort vorhanden sind.</li>
          </ul>
          <p>Steht im Fragebogen das Feld <code>explanationsUnverified: true</code>, zeigt der Erklärungskasten beim Üben, in der Auswertung und im Verlauf den Hinweis, dass die Erklärung noch nicht fachlich geprüft ist. Einen Schalter dafür gibt es nicht. Das Feld wird in <code>data/defaultCatalogs.js</code> und <code>data/frageboegen.json</code> gesetzt oder entfernt.</p>
        `
      },
      {
        title: '🔑 5. Zugangs-PINs',
        html: `
          ${helpImg('dev-zugangs-pins.jpg', 'Karte 5 mit den drei PIN-Knöpfen')}
          <ul>
            <li>${helpBtn('Entwickler-PIN ändern', 'navy')}, ${helpBtn('Admin-PIN ändern', 'navy')} und ${helpBtn('Partner-PIN ändern', 'navy')} öffnen das Fenster zum PIN-Ändern.</li>
            <li>Der Server ersetzt die PIN als Hash in <code>js/storage.js</code> und trägt sie in <code>PRIVAT_ADMIN.md</code> ein. Auf allen Geräten gilt sie, sobald die Änderung committet und gemergt ist, auf diesem Rechner nach dem Neuladen.</li>
            <li>Eine PIN, die einer der beiden anderen zentralen PINs entspricht, lehnt der Server ab.</li>
            <li>Das geht nur am Entwicklungsrechner über <code>START_APP.bat</code>. Sonst sind die Knöpfe gesperrt.</li>
            <li>Admin und Partner-Admin sehen im Admin-Bereich beide die Karte <strong>„🔑 Admin-PIN ändern“</strong>. Eine dort geänderte PIN gilt nur auf dem jeweiligen Gerät und hat dort Vorrang vor der zentralen PIN.</li>
          </ul>
        `
      },
      {
        title: '🔒 6. App-Sperre',
        html: `
          <ul>
            <li>Die Karte zeigt den aktuellen Zustand: <strong>„Nicht gesperrt“</strong>, <strong>„Gesperrt: Standard“</strong>, <strong>„Gesperrt: Neutral“</strong> oder <strong>„Gesperrt: Standard und Neutral“</strong>.</li>
            <li>${helpBtn('Sperren …', 'navy')} öffnet ein Fenster mit der Auswahl <strong>„Standard“</strong>, <strong>„Neutral“</strong> oder <strong>„Beide“</strong>. ${helpBtn('Sperren', 'primary')} speichert die Auswahl.</li>
            <li>${helpBtn('Entsperren', 'danger-outline')} erscheint nur bei einer Sperre und hebt sie nach einer Rückfrage auf.</li>
            <li>Der Server schreibt den Wert nach <code>data/sperre.json</code>. Auf den veröffentlichten Seiten wirkt er, sobald die Änderung in <code>main</code> gemergt ist. Auf diesem Rechner wirkt er nach dem Neuladen.</li>
            <li>Gesperrte Geräte zeigen nur den Hinweis <strong>„Diese App ist zurzeit gesperrt.“</strong> Am Entwicklungsrechner gibt es zusätzlich ${helpBtn('Schließen (nur am Entwicklungsrechner)')}, damit der Entwickler-Bereich zum Entsperren erreichbar bleibt.</li>
            <li>Das geht nur am Entwicklungsrechner über <code>START_APP.bat</code>. Sonst sind die Knöpfe gesperrt.</li>
          </ul>
        `
      },
      {
        title: '🎟 Einladungslinks beim Entwickler',
        html: `
          <p>Im Admin-Bereich sieht nur der Entwickler zwei Zeilen: <strong>„🚒 Standard-Link (eigene Feuerwehr)“</strong> und <strong>„🌐 Neutraler Link (andere Feuerwehr)“</strong>. Admin und Partner-Admin sehen nur die Zeile <strong>„🔗 App-Einladungslink“</strong>. Beim Admin steht der Standard-Link dahinter, beim Partner-Admin der neutrale.</p>
          <ul>
            <li>Standard-Link: Die App startet mit Name und Wappen aus <code>data/defaultConfig.js</code> und übernimmt deren Updates.</li>
            <li>Neutraler Link: Der Empfänger legt Feuerwehrnamen (Pflicht) und Wappen (optional) selbst fest.</li>
          </ul>
        `
      },
      {
        title: '📚 Dokumente pflegen',
        html: `
          ${helpImg('dev-dokument.jpg', 'Fenster Neues Dokument')}
          <p>Dokumente pflegt der Entwickler im Reiter <strong>„📚 Lernmaterial“</strong>, nur am PC über <code>START_APP.bat</code>. Sonst steht dort <strong>„ℹ️ Dokumente lassen sich nur am PC über START_APP.bat ändern.“</strong></p>
          <ul>
            <li>${helpBtn('+ Dokument hinzufügen', 'primary')} öffnet das Fenster <strong>„📄 Neues Dokument / PDF bereitstellen“</strong> mit Titel, Kategorie und Kurzbeschreibung.</li>
            <li><strong>Option A</strong>: eine PDF hochladen. Der Server legt sie in <code>docs/</code> ab. Hat die PDF eines anderen Dokuments denselben Namen, hängt er eine Nummer an.</li>
            <li><strong>Option B</strong>: ein <code>https://</code>-Link oder eine vorhandene PDF in <code>docs/</code>, z. B. <code>docs/datei.pdf</code>.</li>
            <li>${helpBtn('✏️ Ändern / Datei austauschen')} bearbeitet ein Dokument. ${helpBtn('🗑 Löschen', 'danger-outline')} löscht es nach einer Rückfrage.</li>
            <li>Eine ausgetauschte oder gelöschte PDF wandert nach <code>docs/archiv/</code>, sofern kein anderes Dokument sie nutzt. <code>docs/archiv/</code> wird nicht veröffentlicht.</li>
            <li>Eine PDF darf höchstens etwa 11 MB groß sein.</li>
          </ul>
        `
      },
      {
        title: '🖼 Bilder dieser Anleitung',
        html: `
          <p>Die Bilder der Anleitung liegen in <code>assets/hilfe/</code>. Nach Änderungen an der Oberfläche erzeugt <code>node scripts/hilfe-screenshots.js</code> sie neu (Ablauf: <code>ANLEITUNG_ENTWICKLER.md</code>).</p>
        `
      }
    ];

    return this.renderHelpCard('📖 Anleitung: Entwicklerbereich', 'Alle Funktionen für Fragebögen, Dokumente, Branding und PINs', topics);
  };
}
