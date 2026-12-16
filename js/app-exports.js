/**
 * Erweiterung von FeuerwehrApp: Downloads der Export-Toolbar im Entwickler-Bereich
 * Fragebögen als data/defaultCatalogs.js (die .json-Fassung lädt js/app.js herunter).
 * Dazu das Info-Fenster hinter dem Button "Info", wofür die Exporte da sind.
 */

// Nur erweitern, wenn js/app.js schon geladen ist (Reihenfolge in index.html)
if (typeof FeuerwehrApp !== 'undefined') {
  // Lädt die Fragebögen als defaultCatalogs.js herunter (für file:/// und GitHub Pages).
  FeuerwehrApp.prototype.downloadDefaultCatalogsJs = function() {
    const cats = this.storage.getCatalogs();
    const jsContent = `/**\n * Standard-Fragebögen für LÖSCHSTOFF ACADEMY\n */\n\nwindow.DEFAULT_CATALOGS = ${JSON.stringify(cats, null, 2)};\n`;
    this.downloadTextFile(jsContent, 'defaultCatalogs.js', 'application/javascript;charset=utf-8');
  };

  // Öffnet das Info-Fenster: wann die Exporte nötig sind und warum es .js- und .json-Dateien gibt.
  FeuerwehrApp.prototype.openExportInfoModal = function() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:560px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h3 style="margin:0; font-size:1.15rem; display:flex; align-items:center; gap:8px;">
              ℹ️ Wofür sind die Exporte?
            </h3>
            <button class="btn btn-outline btn-sm" onclick="app.closeModal()">✕</button>
          </div>

          <div style="background:rgba(22, 163, 74, 0.1); border:1.5px solid #16A34A; border-radius:8px; padding:12px 14px; margin-bottom:14px;">
            <div style="font-weight:800; color:var(--success-label); margin-bottom:4px; font-size:0.95rem;">
              💻 Am PC über START_APP.bat
            </div>
            <p style="margin:0; font-size:0.86rem; line-height:1.5; color:var(--text-main);">
              Fragebögen, Wappen, Feuerwehrname und Dokumente landen beim Speichern automatisch in den Projektdateien unter <code>data/</code> bzw. <code>docs/</code>. Der Export der Fragen dient hier nur als <strong>Backup</strong>.
            </p>
          </div>

          <div style="background:rgba(2, 132, 199, 0.1); border:1.5px solid #0284C7; border-radius:8px; padding:12px 14px; margin-bottom:14px;">
            <div style="font-weight:800; color:#0284C7; margin-bottom:4px; font-size:0.95rem;">
              📱 Fragen am Handy, auf GitHub Pages oder per file:/// bearbeitet
            </div>
            <p style="margin:0; font-size:0.86rem; line-height:1.5; color:var(--text-main);">
              Die Änderungen bleiben auf diesem Gerät. Exportiere beide Dateien und ersetze sie am PC im Ordner <code>data/</code> (oder importiere die <code>.json</code> am PC im Fragen-Editor):
            </p>
            <ul style="margin:6px 0 0 0; padding-left:20px; font-size:0.84rem; line-height:1.5; font-family:monospace;">
              <li>data/defaultCatalogs.js ↔ data/frageboegen.json</li>
            </ul>
            <p style="margin:6px 0 0 0; font-size:0.82rem; color:var(--text-muted);">
              Achtung: Das überschreibt Änderungen, die du inzwischen am PC gemacht hast. Prüfe vor dem Commit den Git-Diff.
            </p>
          </div>

          <div style="margin-bottom:14px;">
            <h4 style="margin:0 0 4px 0; font-size:0.92rem; color:var(--text-main);">
              📄 1. Warum die .js-Dateien (.js)?
            </h4>
            <p style="margin:0; font-size:0.84rem; color:var(--text-muted); line-height:1.45;">
              Wird die App lokal auf einem Rechner ohne Server geöffnet (z.B. per Doppelklick als <code>file:///...</code> oder vom USB-Stick), blockieren Browser das Nachladen externer JSON-Dateien aus Sicherheitsgründen (CORS). Eine <code>.js</code>-Datei funktioniert dagegen <strong>immer 100% fehlerfrei und sofort</strong>!
            </p>
          </div>

          <div style="margin-bottom:16px;">
            <h4 style="margin:0 0 4px 0; font-size:0.92rem; color:var(--text-main);">
              💾 2. Wofür sind die .json-Dateien (.json)?
            </h4>
            <p style="margin:0; font-size:0.84rem; color:var(--text-muted); line-height:1.45;">
              JSON ist das weltweite Datenstandardformat. Es dient als Rohdaten-Sicherung und eignet sich ideal, falls du Fragen oder Daten in anderen Programmen, Tabellen oder mit einer KI weiterverarbeiten willst.
            </p>
          </div>

          <button class="btn btn-navy" style="width:100%;" onclick="app.closeModal()">
            Verstanden, schließen
          </button>
        </div>
      </div>
    `;
  };

  // Export-Methode und Info-Modal sind direkt an FeuerwehrApp.prototype angebunden;
  // die Export-Toolbar und der Sperren-Button werden direkt in js/app.js gerendert.
}
