/**
 * Storage & Data Layer – LÖSCHSTOFF ACADEMY
 * Verwaltet Profile, individuellen Lernfortschritt, Prüfungsstatistiken,
 * Einladungslinks & Zugangsberechtigungen, Admin-, Partner- & Dev-Rollen,
 * Fragebögen sowie JSON-, CSV- und Excel-(.xlsx)-Import/Export.
 */

// Schlüssel aller Einträge im localStorage
const STORAGE_KEYS = {
  PROFILES: 'fw_test-17d04368d161_profiles_v1',
  ACTIVE_PROFILE: 'fw_test-17d04368d161_active_profile_v1',
  CUSTOM_CATALOGS: 'fw_test-17d04368d161_catalogs_v1',
  ADMIN_PIN: 'fw_test-17d04368d161_admin_pin_v1',
  PARTNER_PIN: 'fw_test-17d04368d161_partner_pin_v1',
  INVITES: 'fw_test-17d04368d161_invites_v1',
  AUTH_TOKEN: 'fw_test-17d04368d161_auth_v1',
  APP_CONFIG: 'fw_test-17d04368d161_app_config_v1',
  DOCUMENTS: 'fw_test-17d04368d161_documents_v1',
  THEME: 'fw_test-17d04368d161_theme_v1',
  USER_BRANDING: 'fw_test-17d04368d161_user_branding_v1',
  STORAGE_MIGRATION_VERSION: 'fw_test-17d04368d161_storage_migration_v1',
  CATALOG_INVITES: 'fw_test-17d04368d161_catalog_invites_v1',
  UNLOCKED_CATALOGS: 'fw_test-17d04368d161_unlocked_catalogs_v1',
  CATALOG_SEEN_VERSIONS: 'fw_test-17d04368d161_seen_catalog_versions_v1',
  INSTALL_HINT_SEEN: 'fw_test-17d04368d161_install_hint_seen_v1',
  INTRO_SEEN: 'fw_test-17d04368d161_intro_seen_v1',
  PRIVILEGED_DEVICE: 'fw_test-17d04368d161_privileged_device_v1',
  NEW_CATALOGS: 'fw_test-17d04368d161_new_catalogs_v1',
  QUESTION_REPORTS: 'fw_test-17d04368d161_question_reports_v1',
  APP_LOCK: 'fw_test-17d04368d161_app_lock_v1',
  RUNNING_SESSIONS: 'fw_test-17d04368d161_running_sessions_v1'
};

// Erlaubte Werte der App-Sperre in data/sperre.json (gleiche Liste wie APP_LOCK_VALUES in server.js)
const APP_LOCK_VALUES = ['keine', 'standard', 'neutral', 'beide'];
// So lange wartet der Start höchstens auf data/sperre.json, danach gilt der gemerkte Zustand
const APP_LOCK_FETCH_TIMEOUT_MS = 5000;

// Arten einer Fehlermeldung zu einer Frage (Schlüssel → Anzeigetext)
const QUESTION_REPORT_CATEGORIES = {
  question: 'Fragetext',
  correct: 'Richtige Antwort falsch',
  answer: 'Antworttext',
  explanation: 'Erklärung',
  image: 'Bild',
  other: 'Sonstiges'
};

// Länge des gespeicherten Fragetext-Ausschnitts und Höchstlänge der Beschreibung einer Fehlermeldung
const QUESTION_REPORT_EXCERPT_LENGTH = 80;
const QUESTION_REPORT_MAX_LENGTH = 1000;

// So viele Tage bleibt „🆕 Neu“ nach dem ersten Üben bzw. der ersten Prüfung mit einem neuen Fragebogen stehen
const NEW_CATALOG_KEEP_DAYS = 3;

// Einladungs-PIN und Lehrgangs-Code gelten 4 Stunden ab Erstellung (abgerundet auf 10 Minuten).
// Die Toleranz erlaubt, dass die Uhr des Admin-Geräts etwas vorgeht.
const INVITE_VALIDITY_MS = 4 * 60 * 60 * 1000;
const INVITE_SLOT_MS = 10 * 60 * 1000;
const INVITE_CLOCK_SKEW_MS = 10 * 60 * 1000;

// Zentrale Zugangs-PINs nur als Salt-Hash, nie im Klartext. server.js ersetzt die Werte, wenn eine PIN
// im Entwickler-Bereich (Karte 5) geändert wird; lokal geänderte Admin- bzw. Partner-PINs haben Vorrang.
// Ein leerer Hash heißt: Diese PIN wurde noch nicht festgelegt und öffnet nichts.
const DEFAULT_PIN_HASHES = {
  DEV_SALT: 'la_dev_345a899a',
  DEV_HASH: '15c22669',
  ADMIN_SALT: 'la_adm_c4e5dc85',
  ADMIN_HASH: '3d6bf3d5',
  PARTNER_SALT: 'la_par_cc111d30',
  PARTNER_HASH: 'b57e5299'
};

// Rangfolge der Gerätevermerke: Ein höherer Vermerk wird nie heruntergestuft
const PRIVILEGED_ROLE_RANK = { partner: 1, admin: 2, dev: 3 };

// Farben, die neue Profile der Reihe nach automatisch bekommen
const AVATAR_COLORS = [
  '#D32F2F', '#1976D2', '#388E3C', '#F57C00', '#7B1FA2', '#00796B', '#C2185B', '#455A64'
];

// Farbauswahl im Dialog „+ Neues Profil“
const PROFILE_PICKER_COLORS = [
  '#DC2626', '#EA580C', '#D97706', '#16A34A',
  '#0284C7', '#2563EB', '#7C3AED', '#DB2777'
];

// Höchstlänge aller PIN-Eingaben; muss MAX_PIN_LENGTH in server.js entsprechen (npm test prüft das)
const PIN_MAX_LENGTH = 64;

// Teilnehmer-Profilsicherung (Datei-Export/-Import)
const PROFILE_BACKUP_APP_ID = 'loeschstoff-academy-profil';
const PROFILE_BACKUP_VERSION = 1;
const PROFILE_BACKUP_CHECKSUM_PREFIX = 'loeschstoff-profil-v1|';
const PROFILE_BACKUP_MAX_BYTES = 5 * 1024 * 1024;
// Kleinere Sicherung: Einzelauswertungen nur für die neuesten Runden im Verlauf
const PROFILE_BACKUP_KEEP_DETAILS = 5;
// Verlauf: eigenes Limit je Modus, damit viele Übungen keine Prüfungsergebnisse verdrängen
const HISTORY_LIMITS = { exam: 50, practice: 100 };
// So viele Einzelauswertungen entfernt die Notkürzung bei vollem Speicher je Versuch
const HISTORY_TRIM_STEP = 5;
const PROFILE_BACKUP_INVALID_MSG = 'Diese Datei ist keine gültige Profil-Sicherung der LÖSCHSTOFF ACADEMY.';
const PROFILE_BACKUP_MODIFIED_MSG = 'Diese Sicherungsdatei wurde verändert und kann nicht geladen werden.';

// Zählt die Bytes eines Textes in UTF-8 (so groß wird die Sicherungsdatei); Umlaute zählen doppelt
function utf8ByteLength(text) {
  let bytes = 0;
  for (const ch of text) {
    const code = ch.codePointAt(0);
    bytes += code < 0x80 ? 1 : code < 0x800 ? 2 : code < 0x10000 ? 3 : 4;
  }
  return bytes;
}

// Datenschicht der App: liest und speichert alle Daten im localStorage des Geräts
class AppStorage {
  // Legt den leeren Zustand an und lädt danach alle gespeicherten Daten
  constructor() {
    this.catalogs = [];
    this.profiles = [];
    this.activeProfileId = null;
    this.userBranding = null;
    this.devAppConfig = null;
    this.appConfig = this.getDefaultAppConfig();
    this.documents = [];
    this.invites = [];
    // Zuletzt gelesene bzw. geschriebene Fassung der Profile; zeigt, ob ein anderes Fenster inzwischen gespeichert hat
    this.profilesStoredRaw = null;
    // true, wenn dasselbe Profil hier und in einem anderen Fenster geändert wurde und hier nicht gespeichert ist
    this.profileConflict = false;
    this.onProfilesChanged = null;
    this.onProfileConflict = null;
    this.init();
    this.listenForExternalProfileChanges();
  }

  // Berechnet einen Inhalts-Hash (keine Verschlüsselung), um Datenstände zu vergleichen
  computeContentHash(value) {
    const str = typeof value === 'string' ? value : JSON.stringify(value);
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= ch + ((i + 1) & 0xff);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    return (h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0');
  }

  // Liefert die Standard-Einstellungen aus data/defaultConfig.js mit Rückfallwerten
  getDefaultAppConfig() {
    const raw = (typeof window !== 'undefined' && window.DEFAULT_APP_CONFIG) ? window.DEFAULT_APP_CONFIG : {};
    return {
      logo: raw.logo || 'assets/app-logo.jpg',
      feuerwehrName: raw.feuerwehrName || 'Freiwillige Feuerwehr',
      theme: ['light', 'dark', 'auto'].includes(raw.theme) ? raw.theme : 'auto'
    };
  }

  // Liefert eine Kopie der Standard-Dokumente aus data/defaultDocuments.js
  getDefaultDocuments() {
    return (typeof window !== 'undefined' && Array.isArray(window.DEFAULT_DOCUMENTS) && window.DEFAULT_DOCUMENTS.length > 0)
      ? JSON.parse(JSON.stringify(window.DEFAULT_DOCUMENTS))
      : [];
  }

  // Einmalige Bestands-Migration: entfernt alte Vollkopien von Einstellungen und Dokumenten,
  // ein selbst gewähltes Farbschema bleibt erhalten
  migrateLegacyStorage() {
    try {
      if (localStorage.getItem(STORAGE_KEYS.STORAGE_MIGRATION_VERSION) === '2') return;

      const savedConfig = localStorage.getItem(STORAGE_KEYS.APP_CONFIG);
      if (savedConfig) {
        try {
          const parsed = JSON.parse(savedConfig);
          const defaultCfg = this.getDefaultAppConfig();
          if (
            parsed &&
            ['light', 'dark', 'auto'].includes(parsed.theme) &&
            parsed.theme !== defaultCfg.theme &&
            !localStorage.getItem(STORAGE_KEYS.THEME)
          ) {
            localStorage.setItem(STORAGE_KEYS.THEME, parsed.theme);
          }
        } catch (_) {}
      }

      // Alte Vollkopien entfernen, damit Standard-Updates sofort greifen
      localStorage.removeItem(STORAGE_KEYS.APP_CONFIG);
      localStorage.removeItem(STORAGE_KEYS.DOCUMENTS);
      localStorage.setItem(STORAGE_KEYS.STORAGE_MIGRATION_VERSION, '2');
    } catch (_) {}
  }

  // Lädt das eigene Feuerwehr-Branding aus dem neutralen Einladungslink, falls vorhanden
  loadUserBranding() {
    this.userBranding = null;
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER_BRANDING);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.mode === 'custom') {
          this.userBranding = {
            mode: 'custom',
            feuerwehrName: String(parsed.feuerwehrName || ''),
            logo: String(parsed.logo || ''),
            setupComplete: Boolean(parsed.setupComplete)
          };
        }
      }
    } catch (_) {
      this.userBranding = null;
    }
  }

  // Baut die aktiven Einstellungen aus dem Standard (data/defaultConfig.js),
  // bei eigenem Branding mit dessen Name und Wappen
  loadAppConfig() {
    const defaultCfg = this.getDefaultAppConfig();
    const currentTheme = this.getTheme();
    this.devAppConfig = {
      logo: defaultCfg.logo,
      feuerwehrName: defaultCfg.feuerwehrName,
      theme: currentTheme
    };

    // Eigenes Branding hat Vorrang vor dem Entwickler-Stand
    if (this.isCustomBrandingMode()) {
      this.appConfig = {
        logo: this.userBranding.logo || '',
        feuerwehrName: this.userBranding.feuerwehrName || '',
        theme: currentTheme
      };
    } else {
      this.appConfig = Object.assign({}, this.devAppConfig);
    }
  }

  // Lädt die Dokumente aus dem Standard (data/defaultDocuments.js)
  loadDocuments() {
    this.documents = this.getDefaultDocuments();
  }

  // Lädt beim Start alle Daten in fester Reihenfolge
  init() {
    this.migrateLegacyStorage();
    this.loadUserBranding();
    this.loadAppConfig();
    this.loadDocuments();

    // Einladungen laden
    this.invites = this.getInvites();

    // Profile laden und aktives Profil bestimmen
    try {
      const savedProfiles = localStorage.getItem(STORAGE_KEYS.PROFILES);
      this.profiles = savedProfiles ? JSON.parse(savedProfiles) : [];
      this.profilesStoredRaw = savedProfiles;
    } catch (e) {
      this.profiles = [];
    }

    const savedActive = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE);
    if (savedActive && this.profiles.some(p => p.id === savedActive)) {
      this.activeProfileId = savedActive;
    } else if (this.profiles.length > 0) {
      this.activeProfileId = this.profiles[0].id;
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE, this.activeProfileId);
    }

    // Fragebögen laden (Standard oder lokale Entwickler-Änderungen)
    this.loadCatalogs();
  }

  // Lädt die Fragebögen: lokale Entwickler-Änderungen, solange der Standard gleich ist, sonst den Standard
  loadCatalogs() {
    const defaults = Array.isArray(window.DEFAULT_CATALOGS)
      ? JSON.parse(JSON.stringify(window.DEFAULT_CATALOGS))
      : [];
    const defaultHash = this.computeContentHash(defaults);

    try {
      const customRaw = localStorage.getItem(STORAGE_KEYS.CUSTOM_CATALOGS);
      if (customRaw) {
        const parsed = JSON.parse(customRaw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          if (parsed.baseHash === defaultHash && Array.isArray(parsed.catalogs) && parsed.catalogs.length > 0) {
            this.catalogs = parsed.catalogs;
            return;
          }
          localStorage.removeItem(STORAGE_KEYS.CUSTOM_CATALOGS);
        } else if (Array.isArray(parsed)) {
          // Veraltetes Array-Format ohne baseHash entfernen, damit App-Updates greifen
          localStorage.removeItem(STORAGE_KEYS.CUSTOM_CATALOGS);
        }
      }
    } catch (e) {
      console.warn('Fehler beim Laden benutzerdefinierter Fragebögen:', e);
    }

    this.catalogs = defaults;
  }

  // ==================== APP-SPERRE (data/sperre.json) ====================

  // Liefert die Adresse der Sperr-Datei. Die dev-Vorschau liest die Datei der veröffentlichten App,
  // damit niemand über die Vorschau-Adresse ausweicht.
  getAppLockUrl() {
    const pathName = typeof location !== 'undefined' && location ? String(location.pathname || '') : '';
    const isDevPreview = /(^|\/)dev-7k9m(\/|$)/.test(pathName);
    return isDevPreview ? '../data/sperre.json' : './data/sperre.json';
  }

  // Liest den gemerkten Wert der App-Sperre; nie gemerkt oder ungültig = 'keine'
  getStoredAppLock() {
    const value = localStorage.getItem(STORAGE_KEYS.APP_LOCK);
    return APP_LOCK_VALUES.includes(value) ? value : 'keine';
  }

  // Lädt die Sperr-Datei ohne Zwischenspeicher und merkt sich einen gültigen Wert.
  // Ohne Verbindung, bei Fehlern oder unbekannten Werten bleibt der gemerkte Wert stehen.
  async refreshAppLock() {
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), APP_LOCK_FETCH_TIMEOUT_MS) : null;
    try {
      const response = await fetch(`${this.getAppLockUrl()}?t=${Date.now()}`, {
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      });
      if (response.ok) {
        const data = await response.json();
        const value = data && data.gesperrt;
        if (APP_LOCK_VALUES.includes(value)) {
          localStorage.setItem(STORAGE_KEYS.APP_LOCK, value);
        }
      }
    } catch (_) {
      // Offline, file:// oder Zeitüberschreitung -> gemerkter Wert gilt
    } finally {
      if (timer) clearTimeout(timer);
    }
    return this.getStoredAppLock();
  }

  // Prüft, ob ein Sperr-Wert dieses Gerät trifft (neutral = neutraler Link oder neutraler Modus)
  isAppLockedFor(value, isNeutralDevice) {
    if (value === 'beide') return true;
    return value === (isNeutralDevice ? 'neutral' : 'standard');
  }

  // Lässt den lokalen Server die App-Sperre nach data/sperre.json schreiben. Liefert { ok, error }.
  async saveAppLock(value) {
    const result = await this.postToDevServer('/api/save-lock', { gesperrt: value });
    return result.ok ? { ok: true } : result;
  }

  // Prüft, ob die App über den lokalen Entwicklungsserver (localhost) läuft
  isLocalDevServerHost() {
    try {
      if (!location || !location.protocol || !location.protocol.startsWith('http')) return false;
      const host = String(location.hostname || '').toLowerCase();
      // Browser liefern IPv6-Adressen in eckigen Klammern (location.hostname = '[::1]')
      return ['localhost', '127.0.0.1', '[::1]', '::1'].includes(host);
    } catch (_) {
      return false;
    }
  }

  // Speichert die Fragebögen lokal; am lokalen Server zusätzlich in die Dateien unter data/
  saveCatalogs() {
    this.catalogSignatureCache = new WeakMap();
    const defaults = Array.isArray(window.DEFAULT_CATALOGS) ? window.DEFAULT_CATALOGS : [];
    const payload = {
      baseHash: this.computeContentHash(defaults),
      catalogs: this.catalogs
    };
    const devServer = this.isLocalDevServerHost();
    try {
      localStorage.setItem(STORAGE_KEYS.CUSTOM_CATALOGS, JSON.stringify(payload));
      this.catalogBrowserStorageFull = false;
    } catch (err) {
      // Am PC landet der Stand trotzdem über server.js in data/; voller Browserspeicher ist dort nur ein Hinweis
      if (!devServer) {
        if (typeof alert === 'function') {
          alert('Speicherplatz im Browser (localStorage) ist voll. Bitte große Bilder verkleinern oder nicht benötigte lokale Daten entfernen.');
        }
        throw err;
      }
      this.catalogBrowserStorageFull = true;
    }
    if (devServer) this.queueCatalogServerSave(JSON.parse(JSON.stringify(this.catalogs)));
  }

  // Live-Speicherung über server.js: Aufträge laufen nacheinander, damit die letzte Fassung in der Datei landet.
  // Beim ersten Fehler einmal ein Fenster, danach nur der Hinweis im Entwickler-Reiter bis zum nächsten Erfolg.
  queueCatalogServerSave(catalogs) {
    this.catalogSaveQueue = (this.catalogSaveQueue || Promise.resolve()).then(async () => {
      const result = await this.postToDevServer('/api/save-catalogs', catalogs);
      if (result.ok) {
        this.catalogSaveError = '';
        this.catalogSaveErrorAlerted = false;
      } else {
        this.catalogSaveError = result.error;
        if (!this.catalogSaveErrorAlerted && typeof alert === 'function') {
          this.catalogSaveErrorAlerted = true;
          alert(`Speichern fehlgeschlagen. Läuft START_APP.bat? (Fehler: ${result.error})`);
        }
      }
      if (typeof this.onCatalogSaveStatus === 'function') this.onCatalogSaveStatus();
      return result;
    });
    return this.catalogSaveQueue;
  }

  // Verwirft lokale Änderungen an den Fragebögen und lädt den Standard
  resetCatalogsToDefault() {
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_CATALOGS);
    this.catalogs = Array.isArray(window.DEFAULT_CATALOGS)
      ? JSON.parse(JSON.stringify(window.DEFAULT_CATALOGS))
      : [];
    return this.catalogs;
  }

  // Liefert alle Fragebögen, auch gesperrte
  getCatalogs() {
    return this.catalogs;
  }

  // Sucht einen Fragebogen über seine ID
  getCatalogById(id) {
    if (!id) return null;
    return this.catalogs.find(c => c.id === id) || null;
  }

  // Ersetzt einen vorhandenen Fragebogen oder fügt ihn neu hinzu und speichert
  upsertCatalog(catalog) {
    const idx = this.catalogs.findIndex(c => c.id === catalog.id);
    if (idx >= 0) {
      this.catalogs[idx] = catalog;
    } else {
      this.catalogs.push(catalog);
    }
    this.saveCatalogs();
    return catalog;
  }

  // Löscht einen Fragebogen und speichert
  deleteCatalog(catalogId) {
    this.catalogs = this.catalogs.filter(c => c.id !== catalogId);
    this.saveCatalogs();
  }

  // ==================== EINSTELLUNGEN, LOGO & EIGENES BRANDING ====================

  // Liefert die aktiven Einstellungen (bei eigenem Branding mit dessen Name und Wappen)
  getAppConfig() {
    return this.appConfig;
  }

  // Liefert die Einstellungen im Entwickler-Stand (ohne eigenes Branding)
  getDevAppConfig() {
    return this.devAppConfig || this.getDefaultAppConfig();
  }

  // Lässt den lokalen Server Wappen und Feuerwehrname in data/einstellungen.json und data/defaultConfig.js
  // schreiben und übernimmt danach den neuen Stand. Liefert { ok, error }.
  async saveDevAppConfig({ logo, feuerwehrName }) {
    const current = this.getDevAppConfig();
    const result = await this.postToDevServer('/api/save-config', {
      logo: logo !== undefined ? logo : current.logo,
      feuerwehrName: feuerwehrName !== undefined ? feuerwehrName : current.feuerwehrName
    });
    if (result.ok) {
      window.DEFAULT_APP_CONFIG = result.result;
      this.loadAppConfig();
    }
    return result;
  }

  // Liefert das eigene Branding oder null
  getUserBranding() {
    return this.userBranding;
  }

  // Prüft, ob das Gerät mit eigenem Feuerwehr-Branding läuft
  isCustomBrandingMode() {
    return Boolean(this.userBranding && this.userBranding.mode === 'custom');
  }

  // Schaltet eigenes Branding ein; Name und Wappen folgen bei der Einrichtung
  enableCustomBrandingMode() {
    if (this.userBranding && this.userBranding.mode === 'custom') {
      return this.userBranding;
    }
    this.userBranding = {
      mode: 'custom',
      feuerwehrName: '',
      logo: '',
      setupComplete: false
    };
    try {
      localStorage.setItem(STORAGE_KEYS.USER_BRANDING, JSON.stringify(this.userBranding));
    } catch (_) {}
    this.loadAppConfig();
    return this.userBranding;
  }

  // Ändert Name, Wappen oder Einrichtungsstand des eigenen Brandings; bei vollem Speicher bleibt der alte Stand
  setUserBranding(updates = {}) {
    const current = (this.userBranding && this.userBranding.mode === 'custom')
      ? this.userBranding
      : { mode: 'custom', feuerwehrName: '', logo: '', setupComplete: false };

    const next = {
      mode: 'custom',
      feuerwehrName: updates.feuerwehrName !== undefined ? String(updates.feuerwehrName || '').trim() : current.feuerwehrName,
      logo: updates.logo !== undefined ? String(updates.logo || '') : current.logo,
      setupComplete: updates.setupComplete !== undefined ? Boolean(updates.setupComplete) : current.setupComplete
    };

    const previous = this.userBranding ? { ...this.userBranding } : null;
    this.userBranding = next;
    try {
      localStorage.setItem(STORAGE_KEYS.USER_BRANDING, JSON.stringify(next));
    } catch (err) {
      this.userBranding = previous;
      if (typeof alert === 'function') {
        alert('Speicherplatz im Browser (localStorage) ist voll. Bitte ein kleineres Wappen wählen oder nicht benötigte lokale Daten entfernen.');
      }
      throw err;
    }
    this.loadAppConfig();
    return next;
  }

  // Entfernt nur das eigene Wappen
  clearUserBrandingLogo() {
    return this.setUserBranding({ logo: '' });
  }

  // Entfernt das eigene Branding komplett (zurück zum Standard)
  clearUserBranding() {
    this.userBranding = null;
    try {
      localStorage.removeItem(STORAGE_KEYS.USER_BRANDING);
    } catch (_) {}
    this.loadAppConfig();
  }

  // Prüft, ob das eigene Branding noch eingerichtet werden muss (Name fehlt oder Einrichtung offen)
  needsCustomBrandingSetup() {
    if (!this.isCustomBrandingMode()) return false;
    return !this.userBranding.setupComplete || !String(this.userBranding.feuerwehrName || '').trim();
  }

  // Liefert das Farbschema des Geräts (hell, dunkel oder automatisch)
  getTheme() {
    try {
      const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
      if (['light', 'dark', 'auto'].includes(savedTheme)) {
        return savedTheme;
      }
    } catch (_) {}
    return this.getDefaultAppConfig().theme; // 'light' | 'dark' | 'auto'
  }

  // Speichert das Farbschema des Geräts
  setTheme(mode) {
    if (!['light', 'dark', 'auto'].includes(mode)) mode = 'auto';
    try {
      localStorage.setItem(STORAGE_KEYS.THEME, mode);
    } catch (_) {}
    if (this.appConfig) this.appConfig.theme = mode;
    if (this.devAppConfig) this.devAppConfig.theme = mode;
    return mode;
  }

  // ==================== DOKUMENTE & PDFS ====================

  // Liefert alle Dokumente
  getDocuments() {
    return this.documents || [];
  }

  // Sucht ein Dokument über seine ID
  getDocumentById(docId) {
    return (this.documents || []).find(d => d.id === docId) || null;
  }

  // Lässt den lokalen Server die Dokumentenliste schreiben (optional mit hochgeladener PDF für ein Dokument)
  // und übernimmt danach den neuen Stand. Liefert { ok, error }.
  async saveDocumentsToServer(documents, upload = null) {
    const result = await this.postToDevServer('/api/save-documents', { documents, upload });
    if (result.ok) {
      window.DEFAULT_DOCUMENTS = result.result;
      this.loadDocuments();
    }
    return result;
  }

  // Legt ein Dokument oben in der Liste an oder ändert ein vorhandenes (Datum auf heute) und speichert über den Server.
  // upload: { fileName, data } mit der PDF als Base64, falls eine Datei hochgeladen wurde.
  async saveDocument(doc, upload = null) {
    const today = new Date().toISOString().slice(0, 10);
    const docs = this.getDocuments().map(d => Object.assign({}, d));
    const idx = doc.id ? docs.findIndex(d => d.id === doc.id) : -1;
    const saved = Object.assign({}, idx >= 0 ? docs[idx] : {}, doc, {
      id: doc.id || ('doc_' + Date.now()),
      date: today
    });
    if (idx >= 0) {
      docs[idx] = saved;
    } else {
      docs.unshift(saved);
    }
    return this.saveDocumentsToServer(docs, upload ? Object.assign({ docId: saved.id }, upload) : null);
  }

  // Löscht ein Dokument über den Server (die PDF wandert dort nach docs/archiv/)
  async deleteDocument(docId) {
    return this.saveDocumentsToServer(this.getDocuments().filter(d => d.id !== docId));
  }

  // ==================== PROFILE ====================

  // Liefert alle Profile des Geräts
  getProfiles() {
    return this.profiles;
  }

  // Liefert das aktive Profil oder null
  getActiveProfile() {
    return this.profiles.find(p => p.id === this.activeProfileId) || null;
  }

  // Wechselt das aktive Profil
  setActiveProfile(profileId) {
    if (this.profiles.some(p => p.id === profileId)) {
      this.activeProfileId = profileId;
      localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE, profileId);
      return this.getActiveProfile();
    }
    return null;
  }

  // Merkt beim aktiven Profil den zuletzt gewählten Fragebogen
  setLastCatalogId(catalogId) {
    const prof = this.getActiveProfile();
    if (!prof || !catalogId || prof.lastCatalogId === catalogId) return;
    prof.lastCatalogId = catalogId;
    this.saveProfiles();
  }

  // Liefert den gemerkten Fragebogen des aktiven Profils, wenn er sichtbar ist, sonst den ersten sichtbaren
  getPreferredCatalogId() {
    const visible = this.getVisibleCatalogs();
    const lastId = this.getActiveProfile()?.lastCatalogId;
    return (visible.find(c => c.id === lastId) || visible[0])?.id || '';
  }

  // Legt ein neues Profil an und macht es zum aktiven Profil
  createProfile(name, color = null) {
    const cleanName = (name || '').trim();
    if (!cleanName) return null;

    const chosenColor = color || AVATAR_COLORS[this.profiles.length % AVATAR_COLORS.length];
    const newProfile = {
      id: 'prof_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
      name: cleanName,
      color: chosenColor,
      createdAt: new Date().toISOString(),
      progress: {}, // { [catalogId]: { [questionNumber]: { practicedCount, mistakeStreakNeeded, bookmarked, updatedAt } } }
      history: []   // Abgeschlossene Übungen und Prüfungen, neueste zuerst
    };

    this.profiles.push(newProfile);
    this.activeProfileId = newProfile.id;
    this.saveProfiles();
    localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE, newProfile.id);
    return newProfile;
  }

  // Ändert Name oder Farbe eines Profils
  updateProfile(profileId, updates) {
    const prof = this.profiles.find(p => p.id === profileId);
    if (!prof) return null;
    if (updates.name) prof.name = updates.name.trim();
    if (updates.color) prof.color = updates.color;
    this.saveProfiles();
    return prof;
  }

  // Löscht ein Profil. Das letzte Profil bleibt immer erhalten (Profil ist Pflicht).
  deleteProfile(profileId) {
    if (this.profiles.length <= 1) return false;
    this.profiles = this.profiles.filter(p => p.id !== profileId);
    this.clearRunningSession(profileId);
    if (this.activeProfileId === profileId) {
      this.activeProfileId = this.profiles.length > 0 ? this.profiles[0].id : null;
      if (this.activeProfileId) {
        localStorage.setItem(STORAGE_KEYS.ACTIVE_PROFILE, this.activeProfileId);
      } else {
        localStorage.removeItem(STORAGE_KEYS.ACTIVE_PROFILE);
      }
    }
    this.saveProfiles();
    return true;
  }

  // ==================== MEHRERE FENSTER ====================

  // Übernimmt Profiländerungen aus einem anderen Fenster derselben App (gleicher Ursprung), solange hier nichts offen ist
  listenForExternalProfileChanges() {
    if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') return;
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEYS.PROFILES && event.key !== null) return;
      // Bei einem Konflikt bleibt der eigene Stand im Arbeitsspeicher, bis die Übernahme bestätigt ist
      if (this.profileConflict) return;
      this.adoptStoredProfiles();
      if (typeof this.onProfilesChanged === 'function') this.onProfilesChanged();
    });
  }

  // Lädt die Profile neu aus dem Gerätespeicher; ungespeicherte Änderungen dieses Fensters werden verworfen
  adoptStoredProfiles() {
    let raw = null;
    let parsed = [];
    try {
      raw = localStorage.getItem(STORAGE_KEYS.PROFILES);
      parsed = raw ? JSON.parse(raw) : [];
    } catch (_) {
      parsed = [];
    }
    this.profiles = Array.isArray(parsed) ? parsed : [];
    this.profilesStoredRaw = raw;
    this.profileConflict = false;
    if (!this.profiles.some(p => p.id === this.activeProfileId)) {
      const savedActive = localStorage.getItem(STORAGE_KEYS.ACTIVE_PROFILE);
      const fallback = this.profiles.find(p => p.id === savedActive) || this.profiles[0];
      this.activeProfileId = fallback ? fallback.id : null;
    }
  }

  // Führt den eigenen Stand mit dem eines anderen Fensters profilweise zusammen.
  // Je Profil gewinnt die Seite, die es seit dem letzten Lesen geändert hat; haben beide dasselbe Profil
  // geändert, wird nichts zusammengeführt (keine gemischten Fehlerfolgen), sondern ein Konflikt gemeldet.
  mergeProfilesWithStored(baseRaw, storedRaw) {
    const parseList = (raw) => {
      try {
        const list = raw ? JSON.parse(raw) : [];
        return Array.isArray(list) ? list : [];
      } catch (_) {
        return [];
      }
    };
    const toMap = (list) => new Map(list.filter(p => p && p.id).map(p => [p.id, JSON.stringify(p)]));
    const base = toMap(parseList(baseRaw));
    const theirsList = parseList(storedRaw);
    const theirs = toMap(theirsList);
    const mine = toMap(this.profiles);

    const conflicts = [];
    const merged = [];
    const ids = new Set([...theirsList.map(p => p && p.id), ...this.profiles.map(p => p && p.id)].filter(Boolean));
    for (const id of ids) {
      const b = base.has(id) ? base.get(id) : null;
      const t = theirs.has(id) ? theirs.get(id) : null;
      const m = mine.has(id) ? mine.get(id) : null;
      const mineChanged = m !== b;
      const theirsChanged = t !== b;
      let result = t;
      if (mineChanged && theirsChanged && m !== t) {
        conflicts.push(id);
      } else if (mineChanged) {
        result = m;
      }
      if (result !== null) merged.push(JSON.parse(result));
    }
    return { profiles: merged, conflicts };
  }

  // Speichert alle Profile; bei vollem Speicher werden alte Einzelauswertungen gekürzt und erneut gespeichert.
  // Hat ein anderes Fenster seit dem letzten Lesen gespeichert, werden beide Stände profilweise zusammengeführt.
  // Wurde dasselbe Profil in beiden Fenstern geändert, wird nicht geschrieben: Konflikt-Hinweis, Rückgabe false
  // (mit throwOnConflict ein Fehler mit code 'PROFILE_CONFLICT').
  // alertWhenFull: false, wenn der Aufrufer den vollen Speicher selbst sichtbar meldet.
  saveProfiles({ alertWhenFull = true, throwOnConflict = false } = {}) {
    // Web Locks gehen hier nicht: Sie arbeiten nur asynchron, der Aufrufer braucht das Ergebnis sofort.
    // localStorage schreibt je Fenster am Stück, deshalb genügt der Abgleich direkt vor dem Schreiben.
    let storedRaw = null;
    try {
      storedRaw = localStorage.getItem(STORAGE_KEYS.PROFILES);
    } catch (_) {}
    if (storedRaw !== this.profilesStoredRaw) {
      const { profiles, conflicts } = this.mergeProfilesWithStored(this.profilesStoredRaw, storedRaw);
      if (conflicts.length > 0) {
        this.profileConflict = true;
        if (typeof this.onProfileConflict === 'function') this.onProfileConflict();
        if (throwOnConflict) {
          const conflictErr = new Error('Profil wurde in einem anderen Fenster geändert.');
          conflictErr.code = 'PROFILE_CONFLICT';
          throw conflictErr;
        }
        return false;
      }
      this.profiles = profiles;
      if (!this.profiles.some(p => p.id === this.activeProfileId)) {
        this.activeProfileId = this.profiles.length > 0 ? this.profiles[0].id : null;
      }
    }
    this.profileConflict = false;
    try {
      this.writeProfiles();
      return true;
    } catch (err) {
      // Bei vollem Speicher schrittweise die Einzelauswertungen der ältesten Runden entfernen, bis es passt.
      // Ergebnisse (Prozent, bestanden) bleiben im Verlauf.
      const candidates = this.getHistoryDetailTrimOrder();
      for (let start = 0; start < candidates.length; start += HISTORY_TRIM_STEP) {
        candidates.slice(start, start + HISTORY_TRIM_STEP).forEach(entry => {
          delete entry.items;
          delete entry.answers;
        });
        try {
          this.writeProfiles();
          return true;
        } catch (_) {}
      }
      if (alertWhenFull && typeof alert === 'function') {
        alert('Speicherplatz im Browser (localStorage) ist voll. Bitte nicht benötigte lokale Daten oder alte Profile entfernen.');
      }
      throw err;
    }
  }

  // Reihenfolge der Notkürzung: zuerst große Einträge im alten Format (items), dann kompakte; jeweils die ältesten zuerst
  getHistoryDetailTrimOrder() {
    const withDetails = [];
    for (const prof of this.profiles) {
      if (!Array.isArray(prof.history)) continue;
      prof.history.forEach(entry => {
        if (entry && (entry.items || entry.answers)) withDetails.push(entry);
      });
    }
    const time = (entry) => Date.parse(entry.timestamp) || 0;
    return withDetails.sort((a, b) => (a.items ? 0 : 1) - (b.items ? 0 : 1) || time(a) - time(b));
  }

  // Schreibt die Profile und merkt sich die geschriebene Fassung für den Abgleich mit anderen Fenstern
  writeProfiles() {
    const raw = JSON.stringify(this.profiles);
    localStorage.setItem(STORAGE_KEYS.PROFILES, raw);
    this.profilesStoredRaw = raw;
  }

  // ==================== UNTERBROCHENE RUNDE ====================

  // Liest alle gesicherten laufenden Runden ({ [profileId]: Runde })
  getRunningSessions() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.RUNNING_SESSIONS) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  // Liefert die gesicherte laufende Runde eines Profils oder null
  getRunningSession(profileId) {
    const saved = profileId ? this.getRunningSessions()[profileId] : null;
    return saved && typeof saved === 'object' && Array.isArray(saved.items) ? saved : null;
  }

  // Sichert die laufende Runde eines Profils. Ein voller Speicher hält die Runde nicht auf.
  saveRunningSession(profileId, data) {
    if (!profileId) return;
    const all = this.getRunningSessions();
    all[profileId] = data;
    try {
      localStorage.setItem(STORAGE_KEYS.RUNNING_SESSIONS, JSON.stringify(all));
    } catch (_) {}
  }

  // Löscht die gesicherte Runde eines Profils (nach Abgabe, Verwerfen oder Löschen des Profils)
  clearRunningSession(profileId) {
    const all = this.getRunningSessions();
    if (!profileId || !(profileId in all)) return;
    delete all[profileId];
    try {
      if (Object.keys(all).length === 0) {
        localStorage.removeItem(STORAGE_KEYS.RUNNING_SESSIONS);
      } else {
        localStorage.setItem(STORAGE_KEYS.RUNNING_SESSIONS, JSON.stringify(all));
      }
    } catch (_) {}
  }

  // Prüfsumme der Fragen eines Fragebogens; eine gesicherte Runde passt nur zum unveränderten Bogen
  getCatalogQuestionsHash(catalog) {
    return catalog ? this.computeContentHash(catalog.questions || []) : '';
  }

  // ==================== PROFIL SICHERN & WIEDERHERSTELLEN ====================

  // Berechnet die Prüfsumme einer Sicherung, um nachträglich veränderte Dateien zu erkennen
  computeProfileBackupChecksum(backupWithoutChecksum) {
    return this.computeContentHash(PROFILE_BACKUP_CHECKSUM_PREFIX + JSON.stringify(backupWithoutChecksum));
  }

  // Erstellt die Sicherungsdatei eines Profils: Lernstand, Verlauf, freigeschaltete Bögen, ggf. Branding.
  // Bewusst ohne Freischaltung, PINs, Einladungen und Geräte-Vermerk (AGENTS.md §7).
  // withoutOlderDetails: kleinere Sicherung, Einzelauswertungen nur für die neuesten Runden.
  // ok sagt, ob sich die Datei mit denselben Prüfungen wie beim Einlesen wieder einlesen lässt.
  buildProfileBackup(profileId, { withoutOlderDetails = false } = {}) {
    const prof = this.profiles.find(p => p.id === profileId);
    if (!prof) return null;

    let history = Array.isArray(prof.history) ? prof.history : [];
    if (withoutOlderDetails) {
      history = history.map((entry, i) => {
        if (i < PROFILE_BACKUP_KEEP_DETAILS || !entry || !(entry.items || entry.answers)) return entry;
        const { items, answers, ...summary } = entry;
        return summary;
      });
    }

    const backup = {
      app: PROFILE_BACKUP_APP_ID,
      version: PROFILE_BACKUP_VERSION,
      exportedAt: new Date().toISOString(),
      profile: {
        name: prof.name,
        color: prof.color,
        createdAt: prof.createdAt,
        progress: prof.progress || {},
        history
      },
      unlockedCatalogIds: this.getUnlockedCatalogIds()
    };

    const fwName = this.isCustomBrandingMode() ? String(this.userBranding.feuerwehrName || '').trim() : '';
    if (fwName) {
      backup.branding = { feuerwehrName: fwName, logo: this.userBranding.logo || '' };
    }
    backup.checksum = this.computeProfileBackupChecksum(backup);

    // Dateiname ohne Umlaute und Sonderzeichen
    const safeName = String(prof.name || '')
      .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
      .replace(/Ä/g, 'Ae').replace(/Ö/g, 'Oe').replace(/Ü/g, 'Ue').replace(/ß/g, 'ss')
      .replace(/[^A-Za-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'Profil';
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

    // Kompakt ohne Einrückung, damit die Datei unter der Grenze fürs Einlesen bleibt
    const json = JSON.stringify(backup);
    return {
      fileName: `loeschstoff-profil-${safeName}-${date}.json`,
      json,
      ok: this.parseProfileBackup(json).success === true
    };
  }

  // Liest eine Sicherungsdatei ein: Aufbau und Prüfsumme prüfen, danach Inhalte bereinigen
  parseProfileBackup(text) {
    // Prüft, ob ein Wert ein einfaches Objekt ist (kein Array, nicht null)
    const isPlainObject = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
    const invalid = { success: false, error: PROFILE_BACKUP_INVALID_MSG };

    // Aufbau prüfen
    if (typeof text !== 'string' || utf8ByteLength(text) > PROFILE_BACKUP_MAX_BYTES) return invalid;
    let raw;
    try {
      raw = JSON.parse(text);
    } catch (_) {
      return invalid;
    }
    if (!isPlainObject(raw) || raw.app !== PROFILE_BACKUP_APP_ID) return invalid;
    if (typeof raw.version !== 'number' || raw.version < 1 || raw.version > PROFILE_BACKUP_VERSION) return invalid;
    const p = raw.profile;
    if (!isPlainObject(p) || typeof p.name !== 'string' || !p.name.trim()) return invalid;
    if (!isPlainObject(p.progress) || !Array.isArray(p.history)) return invalid;

    // Prüfsumme vor dem Bereinigen prüfen (Feldreihenfolge wie in der Datei)
    const { checksum, ...withoutChecksum } = raw;
    if (typeof checksum !== 'string' || checksum !== this.computeProfileBackupChecksum(withoutChecksum)) {
      return { success: false, error: PROFILE_BACKUP_MODIFIED_MSG };
    }

    // Bereinigen: nur gültige Einträge, bekannte Farben und vorhandene gesperrte Bögen übernehmen
    const progress = {};
    let practicedCount = 0;
    let bookmarkedCount = 0;
    Object.keys(p.progress).forEach(catId => {
      const catProgress = p.progress[catId];
      if (!isPlainObject(catProgress)) return;
      progress[catId] = {};
      Object.keys(catProgress).forEach(qKey => {
        const entry = catProgress[qKey];
        if (!isPlainObject(entry)) return;
        progress[catId][qKey] = entry;
        if (Number(entry.practicedCount) > 0) practicedCount++;
        if (entry.bookmarked === true) bookmarkedCount++;
      });
    });

    const allowedColors = AVATAR_COLORS.concat(PROFILE_PICKER_COLORS);
    const unlockedCatalogIds = Array.isArray(raw.unlockedCatalogIds)
      ? [...new Set(raw.unlockedCatalogIds.filter(id =>
          typeof id === 'string' && this.catalogs.some(c => c.id === id && c.requiresUnlock !== false)))]
      : [];

    let branding = null;
    if (isPlainObject(raw.branding) && typeof raw.branding.feuerwehrName === 'string' && raw.branding.feuerwehrName.trim()) {
      const logo = typeof raw.branding.logo === 'string' && raw.branding.logo.startsWith('data:image/') ? raw.branding.logo : '';
      branding = { feuerwehrName: raw.branding.feuerwehrName.trim(), logo };
    }

    return {
      success: true,
      backup: {
        checksum,
        exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : '',
        profile: {
          name: p.name.trim().slice(0, 60),
          color: allowedColors.includes(p.color) ? p.color : AVATAR_COLORS[0],
          createdAt: typeof p.createdAt === 'string' ? p.createdAt : new Date().toISOString(),
          progress,
          history: this.limitHistory(p.history.filter(isPlainObject))
        },
        unlockedCatalogIds,
        branding,
        stats: { practicedCount, bookmarkedCount, catalogCount: unlockedCatalogIds.length }
      }
    };
  }

  // Hängt bei gleichem Namen „(Backup)“ bzw. „(Backup 2)“ usw. an
  getUniqueBackupProfileName(name) {
    const taken = new Set(this.profiles.map(p => String(p.name || '').toLowerCase()));
    if (!taken.has(name.toLowerCase())) return name;
    let candidate = `${name} (Backup)`;
    for (let n = 2; taken.has(candidate.toLowerCase()); n++) {
      candidate = `${name} (Backup ${n})`;
    }
    return candidate;
  }

  // Legt die Sicherung als zusätzliches Profil an; vorhandene Profile werden nie überschrieben.
  // Liefert das Ergebnis je Bestandteil: success nur, wenn Profil, Lehrgangsfreigaben und ggf. Branding
  // übernommen sind; failedParts nennt fehlende Teile. Dieselbe Sicherung erneut einlesen legt kein
  // weiteres Profil an, sondern holt nur die fehlenden Teile nach.
  restoreProfileBackup(backup, { applyBranding = false } = {}) {
    // Profil
    let profile = backup.checksum ? this.profiles.find(p => p.restoredFrom === backup.checksum) : null;
    if (!profile) {
      const snapshot = JSON.stringify(this.profiles);
      profile = {
        id: 'prof_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        name: this.getUniqueBackupProfileName(backup.profile.name),
        color: backup.profile.color,
        createdAt: backup.profile.createdAt,
        progress: backup.profile.progress,
        history: backup.profile.history,
        restoredFrom: backup.checksum || ''
      };
      this.profiles.push(profile);
      try {
        this.saveProfiles({ alertWhenFull: false, throwOnConflict: true });
      } catch (err) {
        // Speicher voll oder Konflikt mit einem anderen Fenster: Profile auf den Stand vor dem Einspielen zurücksetzen
        this.profiles = JSON.parse(snapshot);
        return {
          success: false,
          error: err && err.code === 'PROFILE_CONFLICT'
            ? 'Profile wurden in einem anderen Fenster geändert. Bitte den Stand aus dem anderen Fenster übernehmen und die Sicherung erneut einlesen.'
            : 'Der Speicherplatz auf diesem Gerät reicht für die Sicherung nicht aus. Deine vorhandenen Profile sind unverändert.'
        };
      }
    }
    try {
      this.setActiveProfile(profile.id);
    } catch (_) {
      // Aktives Profil gilt bis zum Neuladen auch ohne gespeicherte Auswahl
    }

    // Lehrgangsfreigaben und Branding
    const failedParts = [];
    try {
      backup.unlockedCatalogIds.forEach(id => this.unlockCatalogLocally(id));
    } catch (_) {
      failedParts.push('Freigeschaltete Lehrgänge');
    }
    if (applyBranding && backup.branding && this.isCustomBrandingMode()) {
      try {
        this.setUserBranding({
          feuerwehrName: backup.branding.feuerwehrName,
          logo: backup.branding.logo,
          setupComplete: true
        });
      } catch (_) {
        failedParts.push('Feuerwehr-Name und Wappen');
      }
    }

    return { success: failedParts.length === 0, profile, failedParts };
  }

  // ==================== LERNSTAND & STATISTIK ====================

  // Liefert den Lernstand-Eintrag einer Frage und legt ihn bei Bedarf mit Startwerten an
  getQuestionProgressEntry(profile, catalogId, questionNumber) {
    if (!profile.progress) profile.progress = {};
    if (!profile.progress[catalogId]) profile.progress[catalogId] = {};
    const qKey = String(questionNumber);
    const entry = profile.progress[catalogId][qKey] || {};
    entry.practicedCount = Number(entry.practicedCount) || 0;
    entry.mistakeStreakNeeded = Number(entry.mistakeStreakNeeded) || 0;
    entry.bookmarked = entry.bookmarked === true;
    profile.progress[catalogId][qKey] = entry;
    return entry;
  }

  // Speichert das Ergebnis einer beantworteten Frage im aktiven Profil.
  // Fehlerliste: Ein Fehler setzt mistakeStreakNeeded auf 2, jede richtige Antwort zählt 1 herunter.
  // countAsPracticed erhöht practicedCount (Übung: erst bei „Weiter“; Prüfung: nur bei beantworteten Fragen).
  recordQuestionResult(catalogId, questionNumber, { correct, countAsPracticed }) {
    const profile = this.getActiveProfile();
    if (!profile) return;
    this.applyQuestionResult(profile, catalogId, questionNumber, { correct, countAsPracticed });
    this.saveProfiles();
  }

  // Trägt das Ergebnis einer Frage in ein Profil ein, ohne zu speichern
  applyQuestionResult(profile, catalogId, questionNumber, { correct, countAsPracticed }) {
    const entry = this.getQuestionProgressEntry(profile, catalogId, questionNumber);
    if (correct) {
      entry.mistakeStreakNeeded = Math.max(0, entry.mistakeStreakNeeded - 1);
    } else {
      entry.mistakeStreakNeeded = 2;
    }
    if (countAsPracticed) entry.practicedCount += 1;
    entry.updatedAt = new Date().toISOString();
  }

  // Prüft, ob eine Frage auf der Merkliste steht
  isQuestionBookmarked(catalogId, questionNumber, profile = this.getActiveProfile()) {
    const entry = profile && profile.progress && profile.progress[catalogId]
      && profile.progress[catalogId][String(questionNumber)];
    return Boolean(entry && entry.bookmarked === true);
  }

  // Setzt eine Frage auf die Merkliste oder nimmt sie herunter
  toggleQuestionBookmark(catalogId, questionNumber) {
    const profile = this.getActiveProfile();
    if (!profile) return false;
    const entry = this.getQuestionProgressEntry(profile, catalogId, questionNumber);
    entry.bookmarked = !entry.bookmarked;
    this.saveProfiles();
    return entry.bookmarked;
  }

  // Speichert eine abgeschlossene Übung oder Prüfung im Verlauf (kompakt, Limits je Modus siehe HISTORY_LIMITS)
  recordSessionHistory(sessionSummary) {
    const profile = this.getActiveProfile();
    if (!profile) return;
    this.applySessionHistory(profile, sessionSummary);
    this.saveProfiles();
  }

  // Trägt eine Runde in den Verlauf eines Profils ein, ohne zu speichern
  applySessionHistory(profile, sessionSummary) {
    if (!Array.isArray(profile.history)) profile.history = [];

    profile.history.unshift({
      id: 'sess_' + Date.now(),
      timestamp: new Date().toISOString(),
      ...this.compactSessionSummary(sessionSummary)
    });
    profile.history = this.limitHistory(profile.history);
  }

  // Verkleinert eine Auswertung für den Verlauf: je Frage nur [Fragenummer, richtig (1/0), gewählte Antworten].
  // Die gewählten Antworten sind ein Bitfeld über die Antwort-Positionen im Fragebogen (Bit 0 = erste Antwort).
  // Texte, Erklärungen und Bilder werden beim Anzeigen aus dem Fragebogen geholt (Bezug ist die Fragenummer).
  compactSessionSummary(sessionSummary) {
    const { items, ...summary } = sessionSummary || {};
    if (!Array.isArray(items)) return summary;
    const canCompact = items.every(it => it && Array.isArray(it.answers) && it.answers.every(a => Number.isInteger(a.idx)));
    if (!canCompact) return { ...summary, items };
    summary.answers = items.map(it => [
      it.questionNumber,
      it.isCorrect ? 1 : 0,
      it.answers.reduce((mask, a) => (a.userSelected ? mask | (1 << a.idx) : mask), 0)
    ]);
    return summary;
  }

  // Kürzt den Verlauf (neueste zuerst) auf die Limits je Modus
  limitHistory(history) {
    const counts = { exam: 0, practice: 0 };
    return history.filter(entry => {
      const mode = entry && entry.mode === 'exam' ? 'exam' : 'practice';
      counts[mode] += 1;
      return counts[mode] <= HISTORY_LIMITS[mode];
    });
  }

  // Liefert, ob ein Verlaufseintrag eine Einzelauswertung hat (altes oder kompaktes Format)
  historyEntryHasDetails(entry) {
    return Boolean(entry && (Array.isArray(entry.items) || Array.isArray(entry.answers)));
  }

  // Baut aus einem Verlaufseintrag die Auswertung zum Anzeigen. Alte Einträge (items) bleiben unverändert.
  // Kompakte Einträge holen die Texte aus dem Fragebogen; fehlende Fragen werden markiert (missing).
  expandHistoryEntry(entry) {
    if (!entry || Array.isArray(entry.items) || !Array.isArray(entry.answers)) return entry;
    const catalog = this.getCatalogById(entry.catalogId);
    const byNumber = new Map((catalog?.questions || []).map(q => [q.number, q]));
    const items = entry.answers.filter(Array.isArray).map(([number, correct, mask]) => {
      const q = byNumber.get(number);
      if (!q) {
        return { questionNumber: number, question: '', explanation: '', isCorrect: correct === 1, answers: [], missing: true };
      }
      return {
        questionNumber: number,
        question: q.question,
        explanation: q.explanation || '',
        image: q.image || '',
        isCorrect: correct === 1,
        answers: (q.answers || []).map((a, i) => ({
          text: a.text,
          isCorrect: Boolean(a.isCorrect),
          userSelected: (Number(mask) & (1 << i)) !== 0
        }))
      };
    });
    const { answers, ...summary } = entry;
    return { ...summary, items };
  }

  // Speichert eine abgegebene Prüfung: Lernstand aller Fragen und Verlaufseintrag in einem Schreibvorgang.
  // Bei vollem Speicher oder einem Konflikt mit einem anderen Fenster bleibt der alte Stand erhalten
  // (auch im Arbeitsspeicher), damit ein erneuter Versuch genau einmal zählt. Liefert true bei Erfolg.
  recordExamSubmission(catalogId, questionResults, sessionSummary) {
    const profile = this.getActiveProfile();
    if (!profile) return true;
    const snapshot = JSON.stringify(this.profiles);

    questionResults.forEach(r => this.applyQuestionResult(profile, catalogId, r.questionNumber, r));
    this.applySessionHistory(profile, sessionSummary);
    try {
      this.saveProfiles({ alertWhenFull: false, throwOnConflict: true });
      return true;
    } catch (_) {
      this.profiles = JSON.parse(snapshot);
      return false;
    }
  }

  // Setzt Lernstand und Verlauf eines Fragebogens zurück, auf Wunsch bleibt die Merkliste erhalten
  resetProfileCatalogProgress(catalogId, { keepBookmarks = true } = {}) {
    const profile = this.getActiveProfile();
    if (!profile) return;
    if (profile.progress && profile.progress[catalogId]) {
      const kept = {};
      if (keepBookmarks) {
        for (const [qKey, entry] of Object.entries(profile.progress[catalogId])) {
          if (entry && entry.bookmarked === true) kept[qKey] = { bookmarked: true };
        }
      }
      if (Object.keys(kept).length > 0) {
        profile.progress[catalogId] = kept;
      } else {
        delete profile.progress[catalogId];
      }
    }
    if (Array.isArray(profile.history)) {
      profile.history = profile.history.filter(h => h.catalogId !== catalogId);
    }
    this.saveProfiles();
  }

  // Berechnet die Statistik eines Fragebogens: Lernstand, Übungslisten und Prüfungsergebnisse
  getCatalogStatsForProfile(catalogId, profile = this.getActiveProfile()) {
    const catalog = this.getCatalogById(catalogId);
    if (!catalog) {
      return {
        totalQuestions: 0,
        masteredCount: 0,
        wrongCount: 0,
        unseenCount: 0,
        masteredPercent: 0,
        examsCount: 0,
        examsPassed: 0,
        passRate: 0,
        avgExamPercent: 0,
        lastExam: null,
        practicedOnceCount: 0,
        bookmarkedCount: 0,
        wrongQuestionNumbers: [],
        unseenQuestionNumbers: [],
        practicedOnceQuestionNumbers: [],
        bookmarkedQuestionNumbers: []
      };
    }

    const totalQuestions = catalog.questions.length;
    const catProgress = (profile && profile.progress && profile.progress[catalogId]) || {};

    // Die vier Übungslisten dürfen sich überschneiden; „gemeistert“ und „Fehlerfragen“ schließen sich aus.
    let masteredCount = 0;
    const wrongQuestionNumbers = [];
    const unseenQuestionNumbers = [];
    const practicedOnceQuestionNumbers = [];
    const bookmarkedQuestionNumbers = [];

    for (const q of catalog.questions) {
      const p = catProgress[String(q.number)] || {};
      const practiced = Number(p.practicedCount) || 0;
      const onMistakeList = (Number(p.mistakeStreakNeeded) || 0) > 0;
      if (onMistakeList) wrongQuestionNumbers.push(q.number);
      if (practiced === 0) unseenQuestionNumbers.push(q.number);
      if (practiced === 1) practicedOnceQuestionNumbers.push(q.number);
      if (p.bookmarked === true) bookmarkedQuestionNumbers.push(q.number);
      if (practiced >= 1 && !onMistakeList) masteredCount++;
    }
    const wrongCount = wrongQuestionNumbers.length;
    const unseenCount = unseenQuestionNumbers.length;

    const masteredPercent = totalQuestions > 0 ? Math.round((masteredCount / totalQuestions) * 100) : 0;

    // Prüfungsstatistik aus dem Verlauf
    const history = (profile && Array.isArray(profile.history))
      ? profile.history.filter(h => h.catalogId === catalogId)
      : [];
    const exams = history.filter(h => h.mode === 'exam');
    const examsCount = exams.length;
    const examsPassed = exams.filter(e => e.passed).length;
    const passRate = examsCount > 0 ? Math.round((examsPassed / examsCount) * 100) : 0;
    const avgExamPercent = examsCount > 0
      ? Math.round(exams.reduce((acc, e) => acc + (e.percentage || 0), 0) / examsCount)
      : 0;

    return {
      totalQuestions,
      masteredCount,
      wrongCount,
      unseenCount,
      masteredPercent,
      examsCount,
      examsPassed,
      passRate,
      avgExamPercent,
      lastExam: exams[0] || null,
      history,
      practicedOnceCount: practicedOnceQuestionNumbers.length,
      bookmarkedCount: bookmarkedQuestionNumbers.length,
      wrongQuestionNumbers,
      unseenQuestionNumbers,
      practicedOnceQuestionNumbers,
      bookmarkedQuestionNumbers
    };
  }

  // ==================== FEHLER IN FRAGEN MELDEN (ADMIN-, PARTNER- & ENTWICKLERGERÄTE) ====================

  // Liefert alle Meldungen dieses Geräts (älteste zuerst)
  getQuestionReports() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.QUESTION_REPORTS);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list.filter(r => r && r.id) : [];
    } catch (_) {
      return [];
    }
  }

  // Speichert alle Meldungen; false, wenn der Speicher voll ist
  saveQuestionReports(reports) {
    try {
      localStorage.setItem(STORAGE_KEYS.QUESTION_REPORTS, JSON.stringify(reports));
      return true;
    } catch (_) {
      return false;
    }
  }

  // Liefert die Meldung zu einer Frage (eine pro Frage und Gerät) oder null
  getQuestionReportFor(catalogId, questionNumber) {
    return this.getQuestionReports().find(r =>
      r.catalogId === catalogId && Number(r.questionNumber) === Number(questionNumber)) || null;
  }

  // Legt eine Meldung an oder ändert die vorhandene zur selben Frage.
  // Titel und Ausschnitt werden nur beim Anlegen übernommen, damit sie nach Änderungen am Bogen erhalten bleiben.
  saveQuestionReport({ catalogId, catalogTitle = '', questionNumber, questionText = '', category, description }) {
    const cleanDescription = String(description || '').trim().slice(0, QUESTION_REPORT_MAX_LENGTH);
    if (!cleanDescription) return { success: false, error: 'Bitte beschreibe kurz, was falsch ist.' };
    if (!catalogId || !Number.isFinite(Number(questionNumber))) return { success: false, error: 'Die Frage wurde nicht gefunden.' };

    const cleanCategory = QUESTION_REPORT_CATEGORIES[category] ? category : 'other';
    const profile = this.getActiveProfile();
    const now = new Date().toISOString();
    const reports = this.getQuestionReports();
    let report = reports.find(r => r.catalogId === catalogId && Number(r.questionNumber) === Number(questionNumber));

    if (report) {
      // Geänderte Meldung gilt wieder als ungesendet, damit sie bei „Neue Meldungen senden“ mitgeht
      Object.assign(report, { category: cleanCategory, description: cleanDescription, updatedAt: now, sentAt: null, sharedAt: null });
      if (profile) report.profileName = profile.name;
    } else {
      const text = String(questionText || '').replace(/\s+/g, ' ').trim();
      report = {
        id: 'rep_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7),
        catalogId,
        catalogTitle: String(catalogTitle || ''),
        questionNumber: Number(questionNumber),
        questionExcerpt: text.length > QUESTION_REPORT_EXCERPT_LENGTH
          ? text.slice(0, QUESTION_REPORT_EXCERPT_LENGTH).trim() + ' …'
          : text,
        category: cleanCategory,
        description: cleanDescription,
        profileName: profile ? profile.name : '',
        createdAt: now,
        updatedAt: now,
        sharedAt: null,
        sentAt: null
      };
      reports.push(report);
    }

    if (!this.saveQuestionReports(reports)) {
      return { success: false, error: 'Der Speicher des Geräts ist voll. Die Meldung konnte nicht gespeichert werden.' };
    }
    return { success: true, report };
  }

  // Löscht eine Meldung
  deleteQuestionReport(reportId) {
    const reports = this.getQuestionReports();
    const next = reports.filter(r => r.id !== reportId);
    if (next.length === reports.length) return false;
    return this.saveQuestionReports(next);
  }

  // Markiert die übergebenen Meldungen als gesendet
  markQuestionReportsSent(reportIds, now = new Date()) {
    const ids = new Set(reportIds);
    const sentAt = now.toISOString();
    const reports = this.getQuestionReports();
    reports.forEach(r => { if (ids.has(r.id)) r.sentAt = sentAt; });
    return this.saveQuestionReports(reports);
  }

  // Markiert Meldungen als geteilt bzw. kopiert (Zwischenstand); als gesendet gelten sie erst nach Bestätigung (#178)
  markQuestionReportsShared(reportIds, now = new Date()) {
    const ids = new Set(reportIds);
    const sharedAt = now.toISOString();
    const reports = this.getQuestionReports();
    reports.forEach(r => { if (ids.has(r.id) && !r.sentAt) r.sharedAt = sharedAt; });
    return this.saveQuestionReports(reports);
  }

  // Baut den Nachrichtentext (reiner Text für WhatsApp oder E-Mail); enthält nie PINs oder Tokens.
  // Ohne includeNames entfallen die Profilnamen (sparsame Weitergabe, #178).
  buildQuestionReportMessage(reports, now = new Date(), { includeNames = true } = {}) {
    const pad = n => String(n).padStart(2, '0');
    const date = `${pad(now.getDate())}.${pad(now.getMonth() + 1)}.${now.getFullYear()}`;
    const names = [...new Set(reports.map(r => r.profileName).filter(Boolean))];
    const lines = [
      'LÖSCHSTOFF ACADEMY – Fehlermeldungen',
      includeNames ? `Von: ${names.length > 0 ? names.join(', ') : 'unbekannt'} · ${date}` : `Datum: ${date}`
    ];

    reports.forEach((r, idx) => {
      // Folgezeilen einrücken, damit jede Meldung als Block lesbar bleibt
      const description = String(r.description || '').split('\n').map(line => '   ' + line.trim()).join('\n');
      lines.push(
        '',
        `${idx + 1}) ${r.catalogTitle || r.catalogId} – Frage ${r.questionNumber}`,
        ...(r.questionExcerpt ? [`   „${r.questionExcerpt}“`] : []),
        `   Art: ${QUESTION_REPORT_CATEGORIES[r.category] || QUESTION_REPORT_CATEGORIES.other}`,
        description
      );
    });
    return lines.join('\n');
  }

  // ==================== ROLLEN & PINS (ENTWICKLER, ADMIN & PARTNER) ====================

  // Erzeugt für eine eigene PIN einen Eintrag mit zufälligem Salt und Hash (nie Klartext)
  createHashedPinRecord(pin) {
    const cleanPin = String(pin || '').trim();
    const salt = Math.floor(0x1000 + Math.random() * 0xefff).toString(16).padStart(4, '0');
    return {
      salt,
      hash: this.hashPinWithSalt(cleanPin, salt)
    };
  }

  // Prüft eine PIN gegen die eigene gespeicherte PIN. null heißt: keine eigene PIN, es gilt die Standard-PIN.
  verifyStoredCustomPin(storageKey, cleanPin) {
    let raw = null;
    try {
      raw = localStorage.getItem(storageKey);
    } catch (_) {
      return null;
    }
    if (!raw) return null;

    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.salt && parsed.hash) {
        return this.hashPinWithSalt(cleanPin, parsed.salt) === parsed.hash;
      }
    } catch (_) {}

    // Migration alter Klartext-Einträge auf Salt-Hash bei erfolgreichem Login
    if (cleanPin === raw) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(this.createHashedPinRecord(cleanPin)));
      } catch (_) {}
      return true;
    }
    return false;
  }

  // Prüft eine PIN gegen den zentralen Hash einer Rolle ('DEV', 'ADMIN' oder 'PARTNER'); leerer Hash passt nie
  matchesCentralPin(cleanPin, rolePrefix) {
    const hash = DEFAULT_PIN_HASHES[`${rolePrefix}_HASH`];
    if (!cleanPin || !hash) return false;
    return this.hashPinWithSalt(cleanPin, DEFAULT_PIN_HASHES[`${rolePrefix}_SALT`]) === hash;
  }

  // Prüft die Entwickler-PIN gegen den zentralen Hash (gilt auf allen Geräten gleich)
  verifyDevPin(pin) {
    return this.matchesCentralPin(String(pin || '').trim(), 'DEV');
  }

  // Schickt Daten aus dem Entwickler-Bereich an den lokalen Server (server.js).
  // Liefert { ok, result } oder { ok: false, error } mit einem Text für die Anzeige.
  async postToDevServer(url, payload) {
    if (!this.isLocalDevServerHost()) {
      return { ok: false, error: 'Nur am Entwicklungsrechner über START_APP.bat möglich.' };
    }
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const answer = await response.json().catch(() => ({}));
      if (response.ok && answer.ok) return { ok: true, result: answer.result };
      return { ok: false, error: answer.error || `Der Server meldet Fehler ${response.status}.` };
    } catch (_) {
      return { ok: false, error: 'Der lokale Server ist nicht erreichbar. Bitte START_APP.bat starten.' };
    }
  }

  // Lässt den lokalen Server eine zentrale PIN ('dev', 'admin' oder 'partner') in js/storage.js und PRIVAT_ADMIN.md schreiben.
  // Liefert { ok, error }; die PIN steht nur im Request-Body.
  async saveCentralPin(role, pin) {
    const result = await this.postToDevServer('/api/save-pins', { role, pin });
    return result.ok ? { ok: true } : result;
  }

  // Prüft die Admin-PIN (eigene PIN, sonst Standard-Hash)
  verifyAdminPin(pin) {
    const cleanPin = String(pin || '').trim();
    if (!cleanPin) return false;
    const customCheck = this.verifyStoredCustomPin(STORAGE_KEYS.ADMIN_PIN, cleanPin);
    if (customCheck !== null) return customCheck;
    return this.matchesCentralPin(cleanPin, 'ADMIN');
  }

  // Prüft die Partner-PIN (eigene PIN, sonst Standard-Hash; ohne Standard-Hash gibt es keine Partner-PIN)
  verifyPartnerPin(pin) {
    const cleanPin = String(pin || '').trim();
    if (!cleanPin) return false;
    const customCheck = this.verifyStoredCustomPin(STORAGE_KEYS.PARTNER_PIN, cleanPin);
    if (customCheck !== null) return customCheck;
    return this.matchesCentralPin(cleanPin, 'PARTNER');
  }

  // Ordnet eine PIN der Rolle 'admin', 'partner' oder 'dev' zu (sonst null). Auf diesem Gerät selbst gewählte
  // PINs gehen vor: Trifft jemand dabei zufällig eine zentrale PIN, landet er trotzdem in seiner eigenen Rolle.
  // Die Entwickler-PIN kommt zuletzt, weil sie nur zentral existiert.
  resolvePrivilegedPinRole(pin) {
    const cleanPin = String(pin || '').trim();
    if (!cleanPin) return null;
    const ownAdmin = this.verifyStoredCustomPin(STORAGE_KEYS.ADMIN_PIN, cleanPin);
    const ownPartner = this.verifyStoredCustomPin(STORAGE_KEYS.PARTNER_PIN, cleanPin);
    if (ownAdmin === true) return 'admin';
    if (ownPartner === true) return 'partner';
    if (ownAdmin === null && this.matchesCentralPin(cleanPin, 'ADMIN')) return 'admin';
    if (ownPartner === null && this.matchesCentralPin(cleanPin, 'PARTNER')) return 'partner';
    if (this.verifyDevPin(cleanPin)) return 'dev';
    return null;
  }

  // Speichert eine eigene Admin-PIN als Hash
  setAdminPin(newPin) {
    const cleanPin = String(newPin || '').trim();
    if (!cleanPin) return;
    localStorage.setItem(STORAGE_KEYS.ADMIN_PIN, JSON.stringify(this.createHashedPinRecord(cleanPin)));
  }

  // Entfernt die eigene Admin-PIN; danach gilt wieder die Standard-PIN
  resetAdminPin() {
    localStorage.removeItem(STORAGE_KEYS.ADMIN_PIN);
  }

  // Speichert eine eigene Partner-PIN als Hash
  setPartnerPin(newPin) {
    const cleanPin = String(newPin || '').trim();
    if (!cleanPin) return;
    localStorage.setItem(STORAGE_KEYS.PARTNER_PIN, JSON.stringify(this.createHashedPinRecord(cleanPin)));
  }

  // Entfernt die eigene Partner-PIN; danach gilt wieder die Standard-Partner-PIN
  resetPartnerPin() {
    localStorage.removeItem(STORAGE_KEYS.PARTNER_PIN);
  }

  // ==================== TOKENS (OHNE BACKEND / SERVER) ====================

  // Berechnet den Hash aus PIN und Salt (FNV-1a, 8 Hex-Zeichen). Reicht für den Offline-Abgleich,
  // ist aber keine starke Verschlüsselung.
  hashPinWithSalt(pin, salt) {
    const str = String(pin).trim() + ':' + String(salt);
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193);
    }
    return (h >>> 0).toString(16).padStart(8, '0');
  }

  // Erzeugt einen zufälligen Schlüssel für einen Link (12 Hex-Zeichen). Er steht im Link und bleibt fest.
  generateInviteKey() {
    const bytes = new Uint8Array(6);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    return Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');
  }

  // Liefert den Zeitabschnitt (10 Minuten) zu einem Zeitpunkt
  getInviteSlot(timeMs = Date.now()) {
    return Math.floor(timeMs / INVITE_SLOT_MS);
  }

  // Liefert das Ende der Gültigkeit (ms) einer PIN aus diesem Zeitabschnitt
  getInviteSlotExpiry(slot) {
    return slot * INVITE_SLOT_MS + INVITE_VALIDITY_MS;
  }

  // Liefert alle Zeitabschnitte, deren PIN jetzt gilt. Eine leicht vorgehende Uhr beim Admin wird toleriert.
  getValidInviteSlots(timeMs = Date.now()) {
    const slots = [];
    const newest = this.getInviteSlot(timeMs + INVITE_CLOCK_SKEW_MS);
    for (let slot = newest; this.getInviteSlotExpiry(slot) > timeMs; slot--) {
      slots.push(slot);
    }
    return slots;
  }

  // Berechnet die 6-stellige Einladungs-PIN aus Schlüssel, Link-Art und Zeitabschnitt.
  // Die Link-Art steckt in der Rechnung, damit sich &brand=custom nicht von Hand entfernen oder anhängen lässt.
  computeInvitePin(key, brandingMode, slot) {
    const mode = brandingMode === 'custom' ? 'custom' : 'standard';
    const h = parseInt(this.hashPinWithSalt(`${String(key).trim()}|${mode}|${slot}`, 'invite'), 16);
    return String(h % 1000000).padStart(6, '0');
  }

  // Prüft offline, ob die PIN in einem gültigen Zeitabschnitt zu Schlüssel und Link-Art passt
  verifyInvitePin(key, pin, brandingMode = 'standard', timeMs = Date.now()) {
    const cleanPin = String(pin || '').trim();
    if (!key || !/^\d{6}$/.test(cleanPin)) return false;
    return this.getValidInviteSlots(timeMs).some(slot => this.computeInvitePin(key, brandingMode, slot) === cleanPin);
  }

  // Berechnet den 6-stelligen Lehrgangs-Code aus Schlüssel, Fragebogen-ID und Zeitabschnitt.
  // Ohne verwechselbare Zeichen (0/O/1/I).
  computeCatalogCode(key, catalogId, slot) {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let h = parseInt(this.hashPinWithSalt(`${String(key).trim()}|${String(catalogId).trim()}|${slot}`, 'catalog'), 16);
    let code = '';
    // 32 Zeichen = 5 Bit je Zeichen; 6 Zeichen brauchen 30 der 32 Hash-Bits
    for (let i = 0; i < 6; i++) {
      code += chars[h & 31];
      h >>>= 5;
    }
    return code;
  }

  // Prüft offline, ob der Code in einem gültigen Zeitabschnitt zu Schlüssel und Fragebogen passt
  verifyCatalogCode(key, catalogId, code, timeMs = Date.now()) {
    const cleanCode = String(code || '').trim().toUpperCase();
    if (!key || !catalogId || !cleanCode) return false;
    return this.getValidInviteSlots(timeMs).some(slot => this.computeCatalogCode(key, catalogId, slot) === cleanCode);
  }

  // Liefert die aktuelle PIN bzw. den Code eines gespeicherten Links samt Ablaufzeit, oder null, wenn abgelaufen
  getCurrentInviteSecret(invite, timeMs = Date.now()) {
    if (!invite || !invite.key || !Number.isFinite(invite.pinSlot)) return null;
    const expiresAt = this.getInviteSlotExpiry(invite.pinSlot);
    if (expiresAt <= timeMs) return null;
    const value = invite.catalogId
      ? this.computeCatalogCode(invite.key, invite.catalogId, invite.pinSlot)
      : this.computeInvitePin(invite.key, invite.brandingMode, invite.pinSlot);
    return { value, expiresAt };
  }

  // ==================== EINLADUNGEN & ZUGANG ====================

  // Liefert die auf diesem Admin-Gerät erstellten Einladungslinks
  getInvites() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.INVITES);
      if (saved) {
        const list = JSON.parse(saved);
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  // Speichert die Einladungslinks
  saveInvites(invites) {
    this.invites = invites;
    localStorage.setItem(STORAGE_KEYS.INVITES, JSON.stringify(invites));
  }

  // Genau ein Einladungslink je Art ('standard' oder 'custom'); der neueste Eintrag gilt.
  getInviteByMode(brandingMode = 'standard') {
    const mode = brandingMode === 'custom' ? 'custom' : 'standard';
    return this.getInvites().find(i => (i.brandingMode === 'custom' ? 'custom' : 'standard') === mode) || null;
  }

  // Legt den Link dieser Art mit neuem Schlüssel und einer ab jetzt gültigen PIN an.
  // Gibt es für die Art schon einen Link, wird dieser zurückgegeben.
  createInvite(brandingMode = 'standard') {
    const cleanBrandingMode = brandingMode === 'custom' ? 'custom' : 'standard';
    const existing = this.getInviteByMode(cleanBrandingMode);
    if (existing) return existing;

    const newInvite = {
      id: 'inv_' + Date.now(),
      key: this.generateInviteKey(),
      brandingMode: cleanBrandingMode,
      pinSlot: this.getInviteSlot(),
      createdAt: new Date().toISOString()
    };

    const invites = this.getInvites();
    invites.unshift(newInvite);
    this.saveInvites(invites);
    return newInvite;
  }

  // Erstellt für den vorhandenen Link dieser Art eine neue, ab jetzt gültige PIN. Der Link bleibt gleich.
  renewInvitePin(brandingMode = 'standard') {
    const mode = brandingMode === 'custom' ? 'custom' : 'standard';
    const invites = this.getInvites();
    const invite = invites.find(i => (i.brandingMode === 'custom' ? 'custom' : 'standard') === mode);
    if (!invite) return null;
    invite.pinSlot = this.getInviteSlot();
    this.saveInvites(invites);
    return invite;
  }

  // Entfernt den Link dieser Art samt Schlüssel. Danach lassen sich für den alten Link keine PINs mehr erstellen.
  deleteInvite(brandingMode = 'standard') {
    const mode = brandingMode === 'custom' ? 'custom' : 'standard';
    const invites = this.getInvites().filter(i => (i.brandingMode === 'custom' ? 'custom' : 'standard') !== mode);
    this.saveInvites(invites);
  }

  // ==================== LEHRGANGS-FREISCHALTUNG (EINZELNE FRAGEBÖGEN) ====================

  // Liefert die auf diesem Admin-Gerät erstellten Freischaltlinks
  getCatalogInvites() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CATALOG_INVITES);
      if (saved) {
        const list = JSON.parse(saved);
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  // Speichert die Freischaltlinks
  saveCatalogInvites(invites) {
    localStorage.setItem(STORAGE_KEYS.CATALOG_INVITES, JSON.stringify(invites));
  }

  // Genau ein Freischaltlink je Fragebogen; der neueste Eintrag gilt.
  getCatalogInviteFor(catalogId) {
    return this.getCatalogInvites().find(i => i.catalogId === catalogId) || null;
  }

  // Legt den Freischaltlink mit neuem Schlüssel und einem ab jetzt gültigen Code an.
  // Gibt es für den Fragebogen schon einen Link, wird dieser zurückgegeben.
  createCatalogInvite(catalogId) {
    const catalog = this.catalogs.find(c => c.id === catalogId);
    if (!catalog) return null;
    const existing = this.getCatalogInviteFor(catalogId);
    if (existing) return existing;

    const newInvite = {
      id: 'cinv_' + Date.now() + '_' + Math.random().toString(36).slice(2, 5),
      catalogId,
      catalogTitle: catalog.title,
      key: this.generateInviteKey(),
      pinSlot: this.getInviteSlot(),
      createdAt: new Date().toISOString()
    };

    const invites = this.getCatalogInvites();
    invites.unshift(newInvite);
    this.saveCatalogInvites(invites);
    return newInvite;
  }

  // Erstellt für den vorhandenen Freischaltlink einen neuen, ab jetzt gültigen Code. Der Link bleibt gleich.
  renewCatalogCode(catalogId) {
    const invites = this.getCatalogInvites();
    const invite = invites.find(i => i.catalogId === catalogId);
    if (!invite) return null;
    invite.pinSlot = this.getInviteSlot();
    this.saveCatalogInvites(invites);
    return invite;
  }

  // Entfernt den Freischaltlink samt Schlüssel. Bereits freigeschaltete Geräte behalten den Fragebogen.
  deleteCatalogInvite(catalogId) {
    const invites = this.getCatalogInvites().filter(i => i.catalogId !== catalogId);
    this.saveCatalogInvites(invites);
  }

  // Liefert die IDs der auf diesem Gerät freigeschalteten Fragebögen
  getUnlockedCatalogIds() {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.UNLOCKED_CATALOGS);
      if (saved) {
        const list = JSON.parse(saved);
        if (Array.isArray(list)) return list;
      }
    } catch (_) {}
    return [];
  }

  // Prüft, ob ein Fragebogen sichtbar ist: offen, Admin-/Partner-/Entwicklergerät oder freigeschaltet
  isCatalogUnlocked(catalogId) {
    const catalog = this.catalogs.find(c => c.id === catalogId);
    if (!catalog) return false;
    if (catalog.requiresUnlock === false) return true;
    if (this.isPrivilegedDevice()) return true;
    return this.getUnlockedCatalogIds().includes(catalogId);
  }

  // Liefert alle Fragebögen, die auf diesem Gerät sichtbar sind
  getVisibleCatalogs() {
    return this.catalogs.filter(c => this.isCatalogUnlocked(c.id));
  }

  // Dauerhafter Vermerk „Admin-, Partner- bzw. Entwicklergerät“ (eigener Schlüssel, nie in der Profilsicherung)
  getPrivilegedDeviceRole() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PRIVILEGED_DEVICE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && PRIVILEGED_ROLE_RANK[parsed.role]) return parsed.role;
      }
    } catch (_) {}
    return null;
  }

  // Prüft, ob das Gerät als Admin-, Partner- oder Entwicklergerät vermerkt ist
  isPrivilegedDevice() {
    return this.getPrivilegedDeviceRole() !== null;
  }

  // Nach erfolgreicher Admin-, Partner- oder Entwickler-PIN: Gerät dauerhaft merken (nie herunterstufen)
  markPrivilegedDevice(role) {
    if (!PRIVILEGED_ROLE_RANK[role]) return;
    const current = this.getPrivilegedDeviceRole();
    if (current && PRIVILEGED_ROLE_RANK[current] >= PRIVILEGED_ROLE_RANK[role]) return;

    const visibleBefore = new Set(this.getVisibleCatalogs().map(c => c.id));
    localStorage.setItem(STORAGE_KEYS.PRIVILEGED_DEVICE, JSON.stringify({ role, since: new Date().toISOString() }));

    // Nur die dadurch neu sichtbaren Bögen als gesehen speichern (offene Änderungen bleiben im Hinweis)
    if (localStorage.getItem(STORAGE_KEYS.CATALOG_SEEN_VERSIONS) !== null) {
      const newlyVisibleIds = this.getVisibleCatalogs()
        .filter(c => !visibleBefore.has(c.id))
        .map(c => c.id);
      if (newlyVisibleIds.length > 0) this.acknowledgeCatalogUpdates(newlyVisibleIds);
    }
  }

  // Schaltet einen Fragebogen auf diesem Gerät frei
  unlockCatalogLocally(catalogId) {
    const ids = this.getUnlockedCatalogIds();
    if (!ids.includes(catalogId)) {
      ids.push(catalogId);
      localStorage.setItem(STORAGE_KEYS.UNLOCKED_CATALOGS, JSON.stringify(ids));
    }
    // Neu freigeschalteten Katalog direkt als gesehen markieren, falls bereits ein Vergleichsstand existiert
    if (localStorage.getItem(STORAGE_KEYS.CATALOG_SEEN_VERSIONS) !== null) {
      const catalog = this.catalogs.find(c => c.id === catalogId);
      if (catalog) {
        const seen = this.getSeenCatalogVersions();
        seen[catalogId] = this.getCatalogVersionSignature(catalog);
        this.saveSeenCatalogVersions(seen);
      }
    }
  }

  // Berechnet den Inhalts-Hash eines Fragebogens für den Update-Hinweis
  // Gemerkt je Fragebogen-Objekt; saveCatalogs() leert den Speicher, weil der Editor Bögen direkt ändert (#169)
  getCatalogVersionSignature(catalog) {
    if (!catalog) return '';
    if (!this.catalogSignatureCache) this.catalogSignatureCache = new WeakMap();
    if (this.catalogSignatureCache.has(catalog)) return this.catalogSignatureCache.get(catalog);
    const signature = this.computeContentHash({
      title: catalog.title || '',
      subtitle: catalog.subtitle || '',
      updatedAt: catalog.updatedAt || '',
      examConfig: catalog.examConfig || null,
      questions: Array.isArray(catalog.questions) ? catalog.questions : []
    });
    this.catalogSignatureCache.set(catalog, signature);
    return signature;
  }

  // Liefert den zuletzt gesehenen Stand je Fragebogen
  getSeenCatalogVersions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CATALOG_SEEN_VERSIONS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch (_) {}
    return {};
  }

  // Speichert den zuletzt gesehenen Stand je Fragebogen
  saveSeenCatalogVersions(versionMap) {
    localStorage.setItem(STORAGE_KEYS.CATALOG_SEEN_VERSIONS, JSON.stringify(versionMap || {}));
  }

  // Liefert sichtbare Fragebögen, die neu sind oder sich seit dem letzten Ansehen geändert haben
  getUpdatedVisibleCatalogs() {
    // Entwicklergeräte bekommen keinen Update-Hinweis
    if (this.getPrivilegedDeviceRole() === 'dev') return [];
    const visible = this.getVisibleCatalogs();
    const raw = localStorage.getItem(STORAGE_KEYS.CATALOG_SEEN_VERSIONS);

    // Beim allerersten Start auf einem Gerät aktuellen Stand still als gesehen speichern
    if (raw === null) {
      const initialMap = {};
      for (const cat of visible) {
        initialMap[cat.id] = this.getCatalogVersionSignature(cat);
      }
      this.saveSeenCatalogVersions(initialMap);
      return [];
    }

    const seen = this.getSeenCatalogVersions();
    return visible.filter(cat => seen[cat.id] !== this.getCatalogVersionSignature(cat));
  }

  // Ausstehende Hinweise getrennt nach neuen (noch nie gesehenen) und inhaltlich geänderten Bögen
  getCatalogUpdateGroups() {
    const pending = this.getUpdatedVisibleCatalogs();
    const seen = this.getSeenCatalogVersions();
    return {
      added: pending.filter(cat => seen[cat.id] === undefined),
      changed: pending.filter(cat => seen[cat.id] !== undefined)
    };
  }

  // Liefert die Vermerke für „🆕 Neu“ ({ <catalogId>: { since, openedAt } })
  getNewCatalogMarks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.NEW_CATALOGS);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return {};
  }

  // Speichert die Vermerke für „🆕 Neu“
  saveNewCatalogMarks(marks) {
    localStorage.setItem(STORAGE_KEYS.NEW_CATALOGS, JSON.stringify(marks || {}));
  }

  // IDs der Bögen mit „🆕 Neu“: neu erkannte werden vermerkt, abgelaufene und nicht mehr sichtbare entfernt
  getNewCatalogIds(now = new Date()) {
    if (this.getPrivilegedDeviceRole() === 'dev') return [];
    const marks = this.getNewCatalogMarks();
    const before = JSON.stringify(marks);

    for (const cat of this.getCatalogUpdateGroups().added) {
      if (!marks[cat.id]) marks[cat.id] = { since: now.toISOString(), openedAt: null };
    }

    const visibleIds = new Set(this.getVisibleCatalogs().map(c => c.id));
    const keepMs = NEW_CATALOG_KEEP_DAYS * 24 * 60 * 60 * 1000;
    for (const id of Object.keys(marks)) {
      const openedAt = marks[id] && marks[id].openedAt ? Date.parse(marks[id].openedAt) : NaN;
      if (!visibleIds.has(id) || (!Number.isNaN(openedAt) && now.getTime() - openedAt > keepMs)) {
        delete marks[id];
      }
    }

    if (JSON.stringify(marks) !== before) this.saveNewCatalogMarks(marks);
    return Object.keys(marks);
  }

  // Erstes Üben bzw. erste Prüfung mit einem neuen Bogen: ab jetzt läuft die Frist für „🆕 Neu“
  markCatalogOpened(catalogId, now = new Date()) {
    const marks = this.getNewCatalogMarks();
    if (marks[catalogId] && !marks[catalogId].openedAt) {
      marks[catalogId].openedAt = now.toISOString();
      this.saveNewCatalogMarks(marks);
    }
  }

  // Speichert den aktuellen Stand als gesehen: alle sichtbaren oder nur die genannten Fragebögen
  acknowledgeCatalogUpdates(catalogIds = null) {
    const visible = this.getVisibleCatalogs();
    const seen = this.getSeenCatalogVersions();
    const targetIds = Array.isArray(catalogIds) ? new Set(catalogIds) : null;

    for (const cat of visible) {
      if (!targetIds || targetIds.has(cat.id)) {
        seen[cat.id] = this.getCatalogVersionSignature(cat);
      }
    }
    this.saveSeenCatalogVersions(seen);
  }

  // Schaltet einen Fragebogen per Code frei: zuerst über den Schlüssel im Link, sonst über lokal gespeicherte Links.
  // Ein abgelaufener Code bekommt dieselbe Meldung wie ein falscher.
  unlockCatalogWithCode(catalogId, enteredCode, urlToken = '') {
    const cleanCode = String(enteredCode || '').trim().toUpperCase();
    if (!cleanCode) {
      return { success: false, error: 'Bitte gib einen Freischaltcode ein.' };
    }

    const catalog = this.catalogs.find(c => c.id === catalogId);
    if (!catalog) {
      return { success: false, error: 'Dieser Fragebogen wurde in der App nicht gefunden.' };
    }

    // 1. Prüfung gegen den Schlüssel im Freischaltlink (mathematisch & offline)
    if (urlToken && this.verifyCatalogCode(urlToken, catalogId, cleanCode)) {
      this.unlockCatalogLocally(catalogId);
      return { success: true, catalog };
    }

    // 2. Prüfung gegen lokal auf dem Admin-Gerät gespeicherte Freischaltlinks
    const invites = this.getCatalogInvites();
    const matchingInvite = invites.find(inv => inv.catalogId === catalogId && this.verifyCatalogCode(inv.key, catalogId, cleanCode));
    if (matchingInvite) {
      this.unlockCatalogLocally(catalogId);
      return { success: true, catalog };
    }

    return { success: false, error: 'Falscher Freischaltcode! Bitte prüfe deine Eingabe oder den Link vom Administrator.' };
  }

  // Merker: Hinweis „App installieren“ nach dem ersten Profil wurde schon angezeigt
  isInstallHintSeen() {
    try {
      return localStorage.getItem(STORAGE_KEYS.INSTALL_HINT_SEEN) === '1';
    } catch (_) {
      return false;
    }
  }

  // Merkt sich, dass der Hinweis „App installieren“ angezeigt wurde
  markInstallHintSeen() {
    try {
      localStorage.setItem(STORAGE_KEYS.INSTALL_HINT_SEEN, '1');
    } catch (_) {}
  }

  // Merker: Einführung (Bedienungsanleitung) wurde bei der Ersteinrichtung schon geöffnet
  isIntroSeen() {
    try {
      return localStorage.getItem(STORAGE_KEYS.INTRO_SEEN) === '1';
    } catch (_) {
      return false;
    }
  }

  // Merkt sich, dass die Einführung geöffnet wurde
  markIntroSeen() {
    try {
      localStorage.setItem(STORAGE_KEYS.INTRO_SEEN, '1');
    } catch (_) {}
  }

  // Prüft, ob das Gerät für die App freigeschaltet ist
  isDeviceAuthorized() {
    try {
      const auth = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (auth) return true;
    } catch (_) {}
    return false;
  }

  // Liefert die gespeicherte Freischaltung (Rolle, Zeitpunkt) oder null
  getAuthInfo() {
    try {
      const auth = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      if (auth) return JSON.parse(auth);
    } catch (_) {}
    return null;
  }

  // Schaltet das Gerät mit einer PIN frei. Reihenfolge: Admin-, Partner- und Entwickler-PIN (über
  // resolvePrivilegedPinRole), Schlüssel im Einladungslink, lokal gespeicherte Einladungslinks.
  // Eine abgelaufene Einladungs-PIN bekommt dieselbe Meldung wie eine falsche.
  authorizeDevice(enteredPin, urlToken = '', brandingMode = 'standard') {
    const cleanPin = String(enteredPin || '').trim();
    if (!cleanPin) {
      return { success: false, error: 'Bitte gib eine PIN ein.' };
    }
    const requestedMode = brandingMode === 'custom' ? 'custom' : 'standard';

    // 1. Admin-, Partner- oder Entwickler-PIN; die Partner-PIN setzt das Gerät fest in den neutralen Modus
    const privilegedRole = this.resolvePrivilegedPinRole(cleanPin);
    if (privilegedRole) {
      if (privilegedRole === 'partner') this.enableCustomBrandingMode();
      const titles = { dev: 'Entwickler-Vollzugriff', admin: 'Administrator', partner: 'Partner-Admin' };
      const title = titles[privilegedRole];
      const authData = { role: privilegedRole, title, authorizedAt: new Date().toISOString() };
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, JSON.stringify(authData));
      return { success: true, role: privilegedRole };
    }

    // 2. Schlüssel im Einladungslink: PIN, Link-Art aus der Adresse und Zeitabschnitt müssen passen (offline, ohne Backend)
    if (urlToken && this.verifyInvitePin(urlToken, cleanPin, requestedMode)) {
      if (requestedMode === 'custom') {
        this.enableCustomBrandingMode();
      }
      const authData = {
        role: 'user',
        token: urlToken,
        brandingMode: requestedMode,
        authorizedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, JSON.stringify(authData));
      return { success: true, role: 'user', brandingMode: requestedMode };
    }

    // 3. Lokal auf dem Admin-Gerät gespeicherte Einladungslinks; die Link-Art kommt aus dem gespeicherten Eintrag
    const invites = this.getInvites();
    const matchingInvite = invites.find(inv => this.verifyInvitePin(inv.key, cleanPin, inv.brandingMode));
    if (matchingInvite) {
      const resolvedMode = matchingInvite.brandingMode === 'custom' ? 'custom' : 'standard';
      if (resolvedMode === 'custom') {
        this.enableCustomBrandingMode();
      }
      const authData = {
        role: 'user',
        token: matchingInvite.key,
        brandingMode: resolvedMode,
        authorizedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, JSON.stringify(authData));
      return { success: true, role: 'user', brandingMode: resolvedMode };
    }

    return { success: false, error: 'Falsche PIN! Bitte prüfe deine Eingabe oder wende dich an deinen Administrator.' };
  }

  // ==================== IMPORT & EXPORT ====================

  // Übernimmt importierte Fragen in einen Fragebogen: ersetzen oder hinten anhängen (fortlaufend nummeriert)
  mergeQuestionsIntoCatalog(catalog, importedQuestions, mode = 'replace') {
    if (!catalog || !Array.isArray(importedQuestions)) return null;
    if (!Array.isArray(catalog.questions)) catalog.questions = [];

    if (mode === 'append' && catalog.questions.length > 0) {
      const maxNum = Math.max(0, ...catalog.questions.map(q => Number(q.number) || 0));
      const appended = importedQuestions.map((q, idx) => ({
        ...q,
        number: maxNum + idx + 1
      }));
      catalog.questions = [...catalog.questions, ...appended];
      return {
        mode: 'append',
        addedCount: appended.length,
        totalCount: catalog.questions.length,
        startNumber: maxNum + 1,
        endNumber: maxNum + appended.length
      };
    }

    // Ersetzen: vorhandene Nummern behalten, fehlende durchzählen
    catalog.questions = importedQuestions.map((q, idx) => ({
      ...q,
      number: Number(q.number) || (idx + 1)
    }));
    return {
      mode: 'replace',
      addedCount: catalog.questions.length,
      totalCount: catalog.questions.length,
      startNumber: catalog.questions[0]?.number || 1,
      endNumber: catalog.questions[catalog.questions.length - 1]?.number || catalog.questions.length
    };
  }

  // Liefert alle Fragebögen als formatiertes JSON
  exportCatalogsAsJson() {
    return JSON.stringify(this.catalogs, null, 2);
  }

  // Importiert Fragebögen aus JSON: prüfen (prepareCatalogImport), dann ergänzen (merge) oder alle ersetzen
  importCatalogsFromJsonString(jsonStr, merge = true) {
    const prepared = this.prepareCatalogImport(jsonStr);
    this.applyCatalogImport(prepared, merge);
    return prepared;
  }

  // Liest Fragebögen aus JSON, ohne etwas zu ändern. Fehlende Angaben (ID, Titel, Prüfungsbedingungen) werden ergänzt,
  // vorhandene aber nie umgedeutet: Jeder Fragebogen muss danach den gemeinsamen Prüfer bestehen,
  // sonst wird die ganze Datei mit allen Meldungen abgelehnt.
  prepareCatalogImport(jsonStr) {
    let parsed;
    try {
      parsed = JSON.parse(jsonStr);
    } catch (_) {
      throw new Error('Die Datei ist kein gültiges JSON.');
    }
    const list = Array.isArray(parsed) ? parsed : [parsed];
    if (list.length === 0) throw new Error('Keine Fragebögen in der JSON-Datei gefunden.');

    const prepared = list.map((item) => {
      if (!item || typeof item !== 'object' || !Array.isArray(item.questions)) return item;
      const exam = item.examConfig && typeof item.examConfig === 'object' ? item.examConfig : {};
      const pick = (value, fallback) => (value === undefined || value === null || value === '' ? fallback : value);
      return {
        ...item,
        id: pick(item.id, 'cat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6)),
        title: pick(item.title, 'Importierter Fragebogen'),
        subtitle: pick(item.subtitle, ''),
        category: pick(item.category, 'Allgemein'),
        icon: pick(item.icon, '🚒'),
        updatedAt: new Date().toISOString().slice(0, 10),
        requiresUnlock: pick(item.requiresUnlock, true),
        explanationsUnverified: item.explanationsUnverified === true,
        examConfig: {
          questionCount: pick(exam.questionCount, Math.max(1, Math.min(50, item.questions.length))),
          passPercentage: pick(exam.passPercentage, 75),
          timeLimitMinutes: pick(exam.timeLimitMinutes, 0)
        }
      };
    });

    const errors = window.CatalogValidator.validateCatalogs(prepared);
    if (errors.length) {
      const err = new Error(`Die Datei enthält Fehler. Es wurde nichts übernommen.\n${window.CatalogValidator.formatErrors(errors)}`);
      err.importErrors = errors;
      throw err;
    }
    return prepared;
  }

  // Übernimmt geprüfte Fragebögen: ergänzen bzw. gleiche ID ersetzen (merge) oder alle Fragebögen ersetzen
  applyCatalogImport(prepared, merge = true) {
    if (merge) {
      for (const cat of prepared) {
        this.upsertCatalog(cat);
      }
    } else {
      this.catalogs = prepared;
      this.saveCatalogs();
    }
  }

  // Bereitet den Import von CSV- oder Excel-Fragen in einen Fragebogen vor, ohne den Bestand zu ändern:
  // liefert die geänderte Kopie, Angaben für die Vorschau und die Meldungen des gemeinsamen Prüfers
  prepareQuestionImport(catalog, importedQuestions, mode = 'replace') {
    const copy = JSON.parse(JSON.stringify(catalog));
    const previousCount = Array.isArray(copy.questions) ? copy.questions.length : 0;
    const info = this.mergeQuestionsIntoCatalog(copy, importedQuestions, mode);
    copy.updatedAt = new Date().toISOString().slice(0, 10);
    return { catalog: copy, info, previousCount, errors: window.CatalogValidator.validateCatalog(copy) };
  }

  // Wandelt Tabellenzeilen (CSV oder Excel) in Fragen um. Ist eine Zeile ungültig (z. B. Lösung fehlt oder ist unklar),
  // bricht der ganze Import mit allen Zeilennummern ab (Fehler mit importErrors).
  parseRowsToQuestions(rows) {
    if (!rows || rows.length === 0) return [];

    // Kopfzeile erkennen: erste Zelle keine Zahl und typische Spaltennamen
    const firstRowStr = rows[0].map(c => String(c || '').toLowerCase().trim());
    const firstCellIsNumber = /^\d+$/.test(firstRowStr[0] || '');
    const hasHeader = !firstCellIsNumber && firstRowStr.some(c =>
      c.includes('frage') || c.includes('question') || c.includes('antwort') || c === 'nr' || c === 'nummer'
    );

    const headerIndices = hasHeader
      ? {
          num: firstRowStr.findIndex(c => c === 'nr' || c === 'nummer' || c === 'number'),
          question: firstRowStr.findIndex(c => c.includes('frage') || c.includes('question')),
          answers: ['a', 'b', 'c', 'd', 'e', 'f']
            .map(l => firstRowStr.findIndex(c => c === `antwort${l}` || c === `antwort ${l}` || c === `answer${l}` || c === `answer ${l}`))
            .filter(idx => idx >= 0),
          correct: firstRowStr.findIndex(c => c.includes('richtig') || c.includes('korrekt') || c.includes('correct') || c.includes('lösung')),
          explanation: firstRowStr.findIndex(c => c.includes('erklärung') || c.includes('erklaerung') || c.includes('hinweis') || c.includes('explanation')),
          image: firstRowStr.findIndex(c => c.includes('bild') || c.includes('image') || c.includes('foto'))
        }
      : null;

    // Zuordnung über die Kopfzeile nur, wenn Fragespalte und mindestens zwei Antwortspalten gefunden wurden
    const useMappedHeader = Boolean(headerIndices && headerIndices.question >= 0 && headerIndices.answers.length >= 2);
    // Prüft, ob ein Wert wie eine Lösungsangabe aussieht (z. B. "B", "A,C", "Antwort 2")
    const looksLikeAnswerSpec = (v) =>
      /^(?:(?:antwort|answer)\s*)?[a-f1-6](?:[\s,;/]+(?:(?:antwort|answer)\s*)?[a-f1-6])*$/i.test(String(v || '').trim());
    const dataRows = hasHeader ? rows.slice(1) : rows;
    const questions = [];
    const rowErrors = [];

    for (let i = 0; i < dataRows.length; i++) {
      const cols = dataRows[i].map(c => String(c ?? '').trim());
      if (cols.every(c => !c)) continue;

      let number = i + 1;
      let questionText = '';
      let rawAnswers = [];
      let correctSpec = '';
      let explanation = '';
      let image = '';

      // Spalten zuordnen: per Kopfzeile, sonst nach Spaltenzahl (Nr + 6 Antworten, 4 Antworten mit oder ohne Nr, freie Form).
      // 9 Spalten gelten nur als 6-Antworten-Format, wenn die letzte wie eine Lösung aussieht;
      // sonst sind es Nr, Frage, 4 Antworten, Lösung, Erklärung und Bild.
      if (useMappedHeader) {
        if (headerIndices.num >= 0 && /^\d+$/.test(cols[headerIndices.num] || '')) {
          number = parseInt(cols[headerIndices.num], 10);
        }
        questionText = cols[headerIndices.question] || '';
        rawAnswers = headerIndices.answers.map(idx => cols[idx] || '');
        correctSpec = headerIndices.correct >= 0 ? (cols[headerIndices.correct] || '') : '';
        explanation = headerIndices.explanation >= 0 ? (cols[headerIndices.explanation] || '') : '';
        image = headerIndices.image >= 0 ? (cols[headerIndices.image] || '') : '';
      } else if (
        (cols.length >= 10 && /^\d+$/.test(cols[0])) ||
        (cols.length === 9 && /^\d+$/.test(cols[0]) && looksLikeAnswerSpec(cols[8]))
      ) {
        number = parseInt(cols[0], 10);
        questionText = cols[1];
        rawAnswers = [cols[2], cols[3], cols[4], cols[5], cols[6], cols[7]];
        correctSpec = cols[8] || '';
        explanation = cols[9] || '';
        image = cols[10] || '';
      } else if (cols.length >= 6) {
        if (/^\d+$/.test(cols[0])) {
          number = parseInt(cols[0], 10);
          questionText = cols[1];
          rawAnswers = [cols[2], cols[3], cols[4], cols[5]];
          correctSpec = cols[6] || '';
          explanation = cols[7] || '';
          image = cols[8] || '';
        } else {
          questionText = cols[0];
          rawAnswers = [cols[1], cols[2], cols[3], cols[4]];
          correctSpec = cols[5] || '';
          explanation = cols[6] || '';
          image = cols[7] || '';
        }
      } else if (cols.length >= 4) {
        questionText = cols[0];
        rawAnswers = cols.slice(1, cols.length - 1);
        correctSpec = cols[cols.length - 1];
      }

      // Zeilennummer wie in der Tabelle (Kopfzeile = Zeile 1)
      const rowLabel = `Zeile ${i + 1 + (hasHeader ? 1 : 0)}`;
      if (!questionText) {
        rowErrors.push(`${rowLabel}: Der Fragetext fehlt.`);
        continue;
      }

      // Antworten mit ihrem Buchstaben merken; leere Zellen zählen nicht als Antwort
      const letterMap = ['A', 'B', 'C', 'D', 'E', 'F'];
      const filled = rawAnswers
        .map((text, idx) => ({ text, letter: letterMap[idx] }))
        .filter((a) => a.text);
      if (filled.length < 2) {
        rowErrors.push(`${rowLabel}: Mindestens 2 Antworten nötig.`);
        continue;
      }

      // Lösung auswerten: Buchstaben (A, B), Nummern (1, 2), zusammengeschrieben (AB) oder „Antwort B“.
      // Ohne eindeutige Lösung wird die Zeile abgelehnt, nie eine Antwort geraten.
      const correctLetters = new Set();
      let specError = '';
      const tokens = correctSpec.toUpperCase().replace(/\b(?:ANTWORT|ANSWER)\b/g, ' ').split(/[,;\s/]+/).filter(Boolean);
      if (!tokens.length) specError = 'Die richtige Antwort fehlt.';
      for (const token of tokens) {
        if (/^[1-6]$/.test(token)) {
          correctLetters.add(letterMap[Number(token) - 1]);
        } else if (/^[A-F]+$/.test(token)) {
          token.split('').forEach((l) => correctLetters.add(l));
        } else {
          specError = `Die Lösung „${correctSpec}“ ist unklar.`;
        }
      }
      const emptyRef = [...correctLetters].find((l) => !filled.some((a) => a.letter === l));
      if (!specError && emptyRef) specError = `Die Lösung „${correctSpec}“ verweist auf die leere Antwort ${emptyRef}.`;
      if (specError) {
        rowErrors.push(`${rowLabel}: ${specError}`);
        continue;
      }

      questions.push({
        number,
        question: questionText,
        explanation,
        image,
        answers: filled.map((a) => ({ text: a.text, isCorrect: correctLetters.has(a.letter) }))
      });
    }

    if (rowErrors.length) {
      const err = new Error(`Die Datei enthält Fehler. Es wurde nichts übernommen.\n${window.CatalogValidator.formatErrors(rowErrors)}`);
      err.importErrors = rowErrors;
      throw err;
    }
    return questions;
  }

  // Liest CSV-Text ein (BOM, Semikolon oder Komma, Anführungszeichen, Zeilenumbrüche in Zellen) und wandelt ihn in Fragen um
  parseCsvToQuestions(csvText) {
    const cleanText = String(csvText || '').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    if (!cleanText.trim()) return [];

    // Trennzeichen aus der ersten Zeile (außerhalb von Anführungszeichen) bestimmen
    let firstLineSemicolons = 0;
    let firstLineCommas = 0;
    let scanQuotes = false;
    for (let i = 0; i < cleanText.length; i++) {
      const ch = cleanText[i];
      if (ch === '"') {
        scanQuotes = !scanQuotes;
      } else if (ch === '\n' && !scanQuotes) {
        break;
      } else if (!scanQuotes) {
        if (ch === ';') firstLineSemicolons++;
        else if (ch === ',') firstLineCommas++;
      }
    }
    const delimiter = firstLineSemicolons >= firstLineCommas ? ';' : ',';

    const rows = [];
    let currentRow = [];
    let current = '';
    let inQuotes = false;

    // Zeichen für Zeichen in Zeilen und Zellen zerlegen; "" innerhalb von Anführungszeichen steht für ein einzelnes "
    for (let i = 0; i < cleanText.length; i++) {
      const ch = cleanText[i];
      if (ch === '"') {
        if (inQuotes && cleanText[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        currentRow.push(current);
        current = '';
      } else if (ch === '\n' && !inQuotes) {
        currentRow.push(current);
        if (currentRow.some(cell => cell.trim().length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        current = '';
      } else {
        current += ch;
      }
    }
    if (current.length > 0 || currentRow.length > 0) {
      currentRow.push(current);
      if (currentRow.some(cell => cell.trim().length > 0)) {
        rows.push(currentRow);
      }
    }

    return this.parseRowsToQuestions(rows);
  }

  // Entpackt aus einer .xlsx-Datei (ZIP) nur die benötigten XML-Dateien, ohne Zusatzbibliothek
  async extractZipXmlEntries(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    const entries = {};

    // Eine Datei entpacken: nur Tabellenblätter und Texte, unkomprimiert oder Deflate
    const readEntryData = async (fileName, compression, compData) => {
      if (fileName !== 'xl/sharedStrings.xml' && !fileName.startsWith('xl/worksheets/sheet')) return;
      if (compression === 0) {
        entries[fileName] = new TextDecoder('utf-8').decode(compData);
      } else if (compression === 8) {
        if (typeof DecompressionStream === 'undefined') {
          throw new Error('Dieser Browser unterstützt das Entpacken von Excel-Dateien (.xlsx) nicht. Bitte nutze einen aktuellen Browser oder importiere als CSV.');
        }
        const ds = new DecompressionStream('deflate-raw');
        const decompressedPromise = new Response(ds.readable).arrayBuffer();
        const writer = ds.writable.getWriter();
        await writer.write(compData);
        await writer.close();
        const decompressedBuf = await decompressedPromise;
        entries[fileName] = new TextDecoder('utf-8').decode(decompressedBuf);
      }
    };

    // 1. Central Directory (zuverlässig auch bei Data-Descriptor-Flags / compressedSize === 0)
    let eocdOffset = -1;
    const minOffset = Math.max(0, bytes.length - 65557);
    for (let i = bytes.length - 22; i >= minOffset; i--) {
      if (view.getUint32(i, true) === 0x06054b50) {
        eocdOffset = i;
        break;
      }
    }

    if (eocdOffset >= 0) {
      const totalEntries = view.getUint16(eocdOffset + 10, true);
      let cdOffset = view.getUint32(eocdOffset + 16, true);
      for (let i = 0; i < totalEntries && cdOffset + 46 <= bytes.length; i++) {
        if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
        const compression = view.getUint16(cdOffset + 10, true);
        const compressedSize = view.getUint32(cdOffset + 20, true);
        const nameLen = view.getUint16(cdOffset + 28, true);
        const extraLen = view.getUint16(cdOffset + 30, true);
        const commentLen = view.getUint16(cdOffset + 32, true);
        const localHeaderOffset = view.getUint32(cdOffset + 42, true);
        const fileName = new TextDecoder('utf-8').decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));

        if (localHeaderOffset + 30 <= bytes.length && view.getUint32(localHeaderOffset, true) === 0x04034b50) {
          const lhNameLen = view.getUint16(localHeaderOffset + 26, true);
          const lhExtraLen = view.getUint16(localHeaderOffset + 28, true);
          const dataStart = localHeaderOffset + 30 + lhNameLen + lhExtraLen;
          const compData = bytes.subarray(dataStart, dataStart + compressedSize);
          await readEntryData(fileName, compression, compData);
        }
        cdOffset += 46 + nameLen + extraLen + commentLen;
      }
      return entries;
    }

    // 2. Fallback: Local File Header sequentiell lesen
    let offset = 0;
    while (offset + 30 <= bytes.length) {
      const sig = view.getUint32(offset, true);
      if (sig !== 0x04034b50) break;
      const compression = view.getUint16(offset + 8, true);
      const compressedSize = view.getUint32(offset + 18, true);
      const fileNameLen = view.getUint16(offset + 26, true);
      const extraLen = view.getUint16(offset + 28, true);
      const fileName = new TextDecoder('utf-8').decode(bytes.subarray(offset + 30, offset + 30 + fileNameLen));
      const dataStart = offset + 30 + fileNameLen + extraLen;
      const compData = bytes.subarray(dataStart, dataStart + compressedSize);
      await readEntryData(fileName, compression, compData);
      offset = dataStart + compressedSize;
    }
    return entries;
  }

  // Liest eine Excel-Datei (.xlsx) ein und wandelt das erste Tabellenblatt in Fragen um
  async parseXlsxFileToQuestions(arrayBuffer) {
    const entries = await this.extractZipXmlEntries(arrayBuffer);

    // Gemeinsame Texte (sharedStrings) laden; Zellen verweisen per Nummer darauf
    const parser = new DOMParser();
    const sharedStrings = [];
    if (entries['xl/sharedStrings.xml']) {
      const ssDoc = parser.parseFromString(entries['xl/sharedStrings.xml'], 'application/xml');
      const siNodes = ssDoc.getElementsByTagName('si');
      for (let i = 0; i < siNodes.length; i++) {
        const tNodes = siNodes[i].getElementsByTagName('t');
        let text = '';
        for (let j = 0; j < tNodes.length; j++) {
          text += tNodes[j].textContent || '';
        }
        sharedStrings.push(text);
      }
    }

    // Erstes Tabellenblatt suchen
    const sheetKey = Object.keys(entries).find(k => k.startsWith('xl/worksheets/sheet1')) ||
                     Object.keys(entries).find(k => k.startsWith('xl/worksheets/sheet'));
    if (!sheetKey) {
      throw new Error('Kein Tabellenblatt in der Excel-Datei gefunden.');
    }

    const sheetDoc = parser.parseFromString(entries[sheetKey], 'application/xml');
    const rowNodes = sheetDoc.getElementsByTagName('row');
    const rows = [];

    // Wandelt Spaltenbuchstaben (A, B, ..., AA) in einen Index ab 0 um
    const colLettersToIndex = (cellRef) => {
      const match = String(cellRef || '').match(/[A-Z]+/);
      if (!match) return 0;
      const letters = match[0];
      let idx = 0;
      for (let i = 0; i < letters.length; i++) {
        idx = idx * 26 + (letters.charCodeAt(i) - 64);
      }
      return idx - 1;
    };

    // Zeilen einlesen; fehlende Zellen auffüllen, damit die Spalten nicht verrutschen
    for (let r = 0; r < rowNodes.length; r++) {
      const cNodes = rowNodes[r].getElementsByTagName('c');
      const rowArr = [];
      for (let c = 0; c < cNodes.length; c++) {
        const cell = cNodes[c];
        const cellRef = cell.getAttribute('r');
        const colIdx = cellRef ? colLettersToIndex(cellRef) : c;
        const type = cell.getAttribute('t');
        const vNode = cell.getElementsByTagName('v')[0];
        const isNode = cell.getElementsByTagName('is')[0];
        let val = '';
        if (type === 's' && vNode) {
          val = sharedStrings[parseInt(vNode.textContent, 10)] || '';
        } else if (type === 'inlineStr' && isNode) {
          val = isNode.textContent || '';
        } else if (vNode) {
          val = vNode.textContent || '';
        }
        rowArr[colIdx] = val;
      }
      for (let k = 0; k < rowArr.length; k++) {
        if (rowArr[k] === undefined) rowArr[k] = '';
      }
      if (rowArr.some(x => String(x).trim().length > 0)) {
        rows.push(rowArr);
      }
    }

    return this.parseRowsToQuestions(rows);
  }
}

// Bewertet Übung oder Prüfung ohne Oberfläche und Speicher.
// questions: je Frage die Antworten als { isCorrect, chosen }; chosen = angetippt (Übung) bzw. gewählt (Prüfung).
// Richtig ist eine Frage nur, wenn genau die richtigen Antworten gewählt sind.
// Unbeantwortet zählt nie als richtig, auch nicht bei einer Frage ohne markierte Lösung.
function scoreQuestions(questions, passPercentage) {
  const results = questions.map(answers =>
    answers.some(a => a.chosen) &&
    answers.every(a => Boolean(a.isCorrect) === Boolean(a.chosen))
  );
  const total = questions.length;
  const correctCount = results.filter(Boolean).length;
  const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  return { results, total, correctCount, percentage, passed: percentage >= passPercentage };
}

// Für js/app.js global bereitstellen und die Datenschicht einmal anlegen
window.scoreQuestions = scoreQuestions;
window.PIN_MAX_LENGTH = PIN_MAX_LENGTH;
window.AVATAR_COLORS = AVATAR_COLORS;
window.PROFILE_PICKER_COLORS = PROFILE_PICKER_COLORS;
window.PROFILE_BACKUP_MAX_BYTES = PROFILE_BACKUP_MAX_BYTES;
window.PROFILE_BACKUP_KEEP_DETAILS = PROFILE_BACKUP_KEEP_DETAILS;
window.PROFILE_BACKUP_INVALID_MSG = PROFILE_BACKUP_INVALID_MSG;
window.appStorage = new AppStorage();
