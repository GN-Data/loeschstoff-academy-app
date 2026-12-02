// Export-Hilfen fuer Dokumente und Einstellungen (Download im Entwickler-Bereich, js/app-exports.js)

// Liefert die aktuellen Dokumente als formatiertes JSON.
AppStorage.prototype.exportDocumentsAsJson = function() {
  return JSON.stringify(this.documents || [], null, 2);
};

// Liefert die Einstellungen als formatiertes JSON: lokale Entwickler-Aenderungen, sonst den Standard.
AppStorage.prototype.exportAppConfigAsJson = function() {
  const cfg = typeof this.getDevAppConfig === 'function' ? this.getDevAppConfig() : (this.appConfig || {});
  return JSON.stringify(cfg, null, 2);
};
