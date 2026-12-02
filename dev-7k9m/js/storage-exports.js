// Export helpers for Documents and Config
AppStorage.prototype.exportDocumentsAsJson = function() {
  return JSON.stringify(this.documents || [], null, 2);
};

AppStorage.prototype.exportAppConfigAsJson = function() {
  const cfg = typeof this.getDevAppConfig === 'function' ? this.getDevAppConfig() : (this.appConfig || {});
  return JSON.stringify(cfg, null, 2);
};
