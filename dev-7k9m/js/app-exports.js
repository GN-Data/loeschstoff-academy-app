/**
 * Erweiterung von FeuerwehrApp: Downloads der Export-Toolbar im Entwickler-Bereich
 * 1) Frageboegen als data/defaultCatalogs.js (die .json-Fassung laedt js/app.js herunter)
 * 2) Dokumente als data/defaultDocuments.js bzw. data/dokumente.json
 * 3) Einstellungen / Branding als data/defaultConfig.js bzw. data/einstellungen.json
 * Dazu das Info-Fenster hinter dem Button "Info", warum es .js- und .json-Exporte gibt.
 */

// Nur erweitern, wenn js/app.js schon geladen ist (Reihenfolge in index.html)
if (typeof FeuerwehrApp !== 'undefined') {
  // Laedt die Dokumente als dokumente.json herunter.
  FeuerwehrApp.prototype.downloadDocumentsJson = function() {
    const jsonStr = this.storage.exportDocumentsAsJson();
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'dokumente.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Laedt die Einstellungen als einstellungen.json herunter.
  FeuerwehrApp.prototype.downloadConfigJson = function() {
    const jsonStr = this.storage.exportAppConfigAsJson();
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'einstellungen.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Laedt die Dokumente als defaultDocuments.js herunter (fuer file:/// und GitHub Pages).
  FeuerwehrApp.prototype.downloadDefaultDocumentsJs = function() {
    const docs = this.storage.getDocuments();
    const jsContent = `/**\n * Standard-Dokumente & Dienstvorschriften für LÖSCHSTOFF ACADEMY\n */\n\nwindow.DEFAULT_DOCUMENTS = ${JSON.stringify(docs, null, 2)};\n`;
    const blob = new Blob([jsContent], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'defaultDocuments.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Laedt die Einstellungen als defaultConfig.js herunter (fuer file:/// und GitHub Pages).
  FeuerwehrApp.prototype.downloadDefaultConfigJs = function() {
    const cfg = this.storage.getDevAppConfig ? this.storage.getDevAppConfig() : this.storage.getAppConfig();
    const jsContent = `/**\n * Standard-App-Konfiguration für LÖSCHSTOFF ACADEMY\n */\n\nwindow.DEFAULT_APP_CONFIG = ${JSON.stringify(cfg, null, 2)};\n`;
    const blob = new Blob([jsContent], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'defaultConfig.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Laedt die Frageboegen als defaultCatalogs.js herunter (fuer file:/// und GitHub Pages).
  FeuerwehrApp.prototype.downloadDefaultCatalogsJs = function() {
    const cats = this.storage.getCatalogs();
    const jsContent = `/**\n * Standard-Fragebögen für LÖSCHSTOFF ACADEMY\n */\n\nwindow.DEFAULT_CATALOGS = ${JSON.stringify(cats, null, 2)};\n`;
    const blob = new Blob([jsContent], { type: 'application/javascript;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'defaultCatalogs.js';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  // Oeffnet das Info-Fenster, warum es .js- und .json-Exporte gibt.
  FeuerwehrApp.prototype.openExportInfoModal = function() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:560px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h3 style="margin:0; font-size:1.15rem; display:flex; align-items:center; gap:8px;">
              ℹ️ Warum gibt es .js und .json Exporte?
            </h3>
            <button class="btn btn-outline btn-sm" onclick="app.closeModal()">✕</button>
          </div>

          <div style="background:rgba(22, 163, 74, 0.1); border:1.5px solid #16A34A; border-radius:8px; padding:12px 14px; margin-bottom:14px;">
            <div style="font-weight:800; color:#16A34A; margin-bottom:4px; font-size:0.95rem;">
              🚀 Schnell-Zusammenfassung für GitHub:
            </div>
            <p style="margin:0; font-size:0.86rem; line-height:1.5; color:var(--text-main);">
              Für das Veröffentlichen auf <strong>GitHub Pages</strong> lade die <strong>.js-Dateien</strong> und die zugehörigen <strong>.json-Dateien</strong> herunter und lege sie synchron im Ordner <code>data/</code> ab:
            </p>
            <ul style="margin:6px 0 0 0; padding-left:20px; font-size:0.84rem; line-height:1.5; font-family:monospace;">
              <li>data/defaultCatalogs.js ↔ data/frageboegen.json</li>
              <li>data/defaultDocuments.js ↔ data/dokumente.json</li>
              <li>data/defaultConfig.js ↔ data/einstellungen.json</li>
            </ul>
            <p style="margin:6px 0 0 0; font-size:0.82rem; color:var(--text-muted);">
              Die App liest diese direkt ein und alle Benutzer auf GitHub Pages haben sofort denselben Stand wie du!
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

  // Export-Methoden und Info-Modal sind direkt an FeuerwehrApp.prototype angebunden;
  // die Export-Toolbar und der Sperren-Button werden direkt in js/app.js gerendert.
}
