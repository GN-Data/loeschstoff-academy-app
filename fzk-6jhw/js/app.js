/**
 * LÖSCHSTOFF ACADEMY – Hauptanwendungslogik
 * Wissen. Trainieren. Einsatzbereit.
 * Entwickelt von Nico Galicki
 */

// Papierkorb-Symbol für Löschen-Buttons
const TRASH_ICON_SVG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';

// Offline gespeicherte PDFs werden je Datei höchstens alle 30 Minuten auf neuere Fassungen geprüft (#177)
const OFFLINE_DOC_REFRESH_INTERVAL_MS = 30 * 60 * 1000;

// Lange Listen (Einzelauswertung, Fragen-Editor) zeigen zunächst so viele Einträge, Rest über „Mehr anzeigen“ (#169)
const LIST_PAGE_SIZE = 40;
// Verzögerung der Suche im Fragen-Editor, damit nicht bei jedem Tastendruck neu gezeichnet wird (#169)
const DEV_SEARCH_DELAY_MS = 200;

// Namen der Profilfarben (PROFILE_PICKER_COLORS in js/storage.js) für Screenreader und Tooltip
const PROFILE_COLOR_NAMES = {
  '#DC2626': 'Rot', '#EA580C': 'Orange', '#D97706': 'Bernstein', '#16A34A': 'Grün',
  '#0284C7': 'Hellblau', '#2563EB': 'Blau', '#7C3AED': 'Violett', '#DB2777': 'Pink'
};

// Oberfläche der App: zeichnet alle Ansichten als HTML und reagiert auf Eingaben.
// Die Daten liegen in AppStorage (js/storage.js), erreichbar über this.storage.
class FeuerwehrApp {
  // Legt den Anfangszustand der Oberfläche fest und startet die App
  constructor() {
    this.storage = window.appStorage;
    // Ergebnis der Live-Speicherung der Fragebögen nur im Hinweisfeld zeigen (kein Neuzeichnen, Eingaben bleiben)
    this.storage.onCatalogSaveStatus = () => {
      const box = document.getElementById('dev-catalog-save-status');
      if (box) box.innerHTML = this.renderCatalogSaveStatus();
    };
    // Profile aus einem anderen Fenster übernommen: neu zeichnen, außer während einer laufenden Runde
    this.storage.onProfilesChanged = () => {
      if (this.session && !this.session.finished) return;
      this.render();
    };
    // Dasselbe Profil wurde auch in einem anderen Fenster geändert: Hinweis oben zeigen, ohne Eingaben zu verlieren
    this.storage.onProfileConflict = () => {
      const box = document.getElementById('profile-conflict-box');
      if (box) box.innerHTML = this.renderProfileConflictNotice();
    };
    this.currentTab = 'home'; // 'home' | 'docs' | 'stats' | 'profiles' | 'admin' | 'dev' | 'install'
    this.selectedCatalogId = this.storage.getPreferredCatalogId();
    this.catalogProfileId = null; // Profil, zu dem die aktuelle Fragebogen-Auswahl gehört

    // Einstellungen für die Übung
    this.practiceModeType = 'all'; // 'all' | 'range' | 'mistakes'
    // Fragenbereich; null = erster Vorschlag des gewählten Fragebogens (#180)
    this.rangeFrom = null;
    this.rangeTo = null;
    this.targetedLists = { wrong: false, unseen: false, practicedOnce: false, bookmarked: false };
    this.practiceLimit = 0; // Höchstzahl Fragen je Runde; 0 = alle (#185)
    this.practiceOrdered = false; // Fragen nach Nummer statt gemischt (#188)

    // Laufende Übung oder Prüfung
    this.session = null;

    // Auswertung nach Übung oder Prüfung
    this.lastResult = null;
    this.resultFilter = 'all'; // 'all' | 'wrong' | 'correct'
    this.historyFilter = 'all'; // Verlauf in der Statistik: 'all' | 'exam' | 'practice'
    this.historyLimit = 20; // So viele Verlaufseinträge zeigt die Statistik, „Weitere anzeigen“ erhöht

    // Rollen, Admin- und Entwickler-Bereich, Einrichtung und Einführung
    this.adminUnlocked = false;
    this.devUnlocked = false;
    this.devPendingLogo = null; // ausgewähltes, noch nicht gespeichertes Wappen im Entwickler-Bereich
    this.partnerSession = false; // Admin-Bereich wurde mit der Partner-PIN geöffnet
    this.reportDraft = null; // Frage im offenen Melde-Fenster
    this.pendingReportIds = null; // Meldungen im Fenster zum manuellen Kopieren
    this.pendingProfileBackup = null;
    this.installHintAfterBranding = false;
    this.introPage = 0;
    this.introTouchStartPos = null;
    this.devEditingCatalogId = this.selectedCatalogId;
    this.devSearchQuery = '';
    this.devVisibleCount = LIST_PAGE_SIZE;
    this.devSearchTimer = null;
    this.evalVisibleCount = LIST_PAGE_SIZE;
    this.evalPageKey = null;
    this.catalogImageMaps = new WeakMap();
    this.devImportMode = 'replace'; // 'replace' | 'append'
    this.urlInviteToken = '';
    this.urlBrandingMode = 'standard'; // 'standard' | 'custom'
    this.onboardingFwName = '';
    this.onboardingPendingLogo = '';
    this.onboardingProfileColor = window.PROFILE_PICKER_COLORS[0];

    // Offline-PDF-Cache (manuell pro Dokument gesteuert; eigener Präfix auf /fzk-6jhw/)
    const isDevPreview = typeof window !== 'undefined' &&
      window.location &&
      /(^|\/)fzk-6jhw(\/|$)/.test(String(window.location.pathname || ''));
    this.offlinePdfCacheName = isDevPreview
      ? 'loeschstoff-academy-fzk-pdfs-v1'
      : 'loeschstoff-academy-pdfs-v1';
    this.offlineDocUrls = new Set();
    this.offlineDocSizes = new Map();
    this.offlineDocCheckedAt = new Map();
    this.pdfBlobUrl = null;
    this.offlineBusyUrls = new Set();
    this.offlineCacheLoaded = false;
    this.pendingCatalogUnlock = null;
    this.logoClickCounter = 0;
    this.logoClickTimer = null;
    this.logoClickBlockedUntil = 0;
    this.logoZoomTimer = null;

    // App-Sperre (data/sperre.json): Der Start zeichnet mit dem gemerkten Wert, damit ein gesperrtes Gerät auch
    // offline gesperrt bleibt. Die Datei wird im Hintergrund nachgeladen; ein geänderter Wert sperrt bzw. entsperrt sofort.
    this.appLockValue = this.storage.getStoredAppLock();
    this.appLockCardValue = this.appLockValue;
    this.appLockDismissed = false;
    // Prüfungsabgabe, die wegen vollem Speicher noch nicht gespeichert ist (Hinweis in der Auswertung)
    this.pendingExamSave = null;

    // Zurückgehaltener Installationsdialog des Browsers (Android / Chrome)
    this.deferredInstallPrompt = null;
    this.timerInterval = null;

    // Zurück-Taste und Zurück-Geste (#267): eigene Schritte im Browser-Verlauf, siehe setupBackNavigation
    this.backPosition = 0; // so viele eigene Schritte liegen vor dem aktuellen
    this.backTouched = false; // seit dem letzten Zurück wurde die App bedient
    this.backCorrecting = false; // ein selbst ausgelöstes history.go läuft noch
    this.cleanAddress = ''; // Adresse ohne Einladungs-Schlüssel, falls einer entfernt wurde

    this.init();
  }

  // Startet die App: Farbschema, Link-Parameter auswerten, Ereignisse anmelden, Daten laden, zeichnen
  init() {
    this.applyTheme();
    if (window.matchMedia) {
      try {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
          if (this.storage.getTheme() === 'auto') {
            this.applyTheme();
          }
        });
      } catch (_) {}
    }

    // URL-Check für Einladungstoken, Entwickler- oder Admin-Modus
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const hash = window.location.hash || '';

      // Token aus URL (?token=xyz oder ?invite=xyz oder #token=xyz)
      let t = urlParams.get('token') || urlParams.get('invite');
      if (!t && hash.startsWith('#token=')) t = hash.replace('#token=', '').split('&')[0];
      if (!t && hash.startsWith('#invite=')) t = hash.replace('#invite=', '').split('&')[0];
      if (t) {
        this.urlInviteToken = t.trim();
      }

      const brandParam = (urlParams.get('brand') || '').trim().toLowerCase();
      if (brandParam === 'custom' || hash.includes('brand=custom')) {
        this.urlBrandingMode = 'custom';
      }

      // Freischaltlink für einen einzelnen Fragebogen (?unlock=...&ctoken=...)
      const unlockCatId = urlParams.get('unlock');
      const unlockToken = urlParams.get('ctoken');
      if (unlockCatId && unlockToken) {
        this.pendingCatalogUnlock = {
          catalogId: unlockCatId.trim(),
          token: unlockToken.trim()
        };
      }
    } catch (_) {}

    // Blob-Adresse eines offline geöffneten PDFs erst beim Verlassen der Seite freigeben (#177)
    window.addEventListener('pagehide', () => this.revokePdfBlobUrl());
    // Installationsdialog des Browsers zurückhalten, damit er später per Button geöffnet werden kann
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.deferredInstallPrompt = e;
      this.render();
    });

    // Prüfungs-Timer nach Rückkehr in die App nachziehen; Escape schließt Fenster (außer dem PIN-Fenster)
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden && this.session && this.session.mode === 'exam' && !this.session.finished && this.session.endTimestamp > 0) {
          this.syncExamTimer();
        }
      });
      this.setupAccessibilityObservers();
      this.setupBackNavigation();
      document.addEventListener('focusin', (e) => {
        const mr = document.getElementById('modal-root');
        if (mr && mr.contains(e.target) && e.target.id) this.modalFocusId = e.target.id;
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Tab') this.trapModalFocus(e);
        if (e.key === 'Escape') {
          const mr = document.getElementById('modal-root');
          if (mr && mr.innerHTML.trim() && !mr.querySelector('[data-lock-modal="1"]')) {
            this.closeModal();
          }
        }
      });
    }

    if (this.storage.isDeviceAuthorized()) {
      this.requestPersistentStorage();
      // Bereits freigeschaltet: ein erneut geöffneter Einladungslink wird nicht gebraucht
      if (this.urlInviteToken) this.removeInviteFromAddress();
    }

    // Gültigen Fragebogen auswählen und sofort mit dem gemerkten Sperrwert zeichnen (kein Warten auf das Netz)
    this.selectedCatalogId = this.storage.getPreferredCatalogId();
    if (this.pendingCatalogUnlock && this.storage.isCatalogUnlocked(this.pendingCatalogUnlock.catalogId)) {
      this.rememberCatalog(this.pendingCatalogUnlock.catalogId);
      this.pendingCatalogUnlock = null;
    }

    this.render();
    this.syncBackSteps(); // nach dem Neuladen überzählige Schritte abbauen
    this.finishExpiredRunningExam();
    this.refreshAppLockInBackground();
  }

  // Lädt data/sperre.json im Hintergrund; nur bei geändertem Wert wird gesperrt bzw. entsperrt
  async refreshAppLockInBackground() {
    const value = await this.storage.refreshAppLock();
    if (value === this.appLockValue) return;
    this.appLockValue = value;
    this.appLockCardValue = value;
    this.render();
  }

  // Setzt das Farbschema auf der Seite; bei "auto" nach der Einstellung des Geräts
  applyTheme() {
    const mode = this.storage.getTheme(); // 'light' | 'dark' | 'auto'
    let resolved = mode;
    if (mode === 'auto') {
      const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
      resolved = prefersDark ? 'dark' : 'light';
    }
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('data-theme', resolved);
    }
    return resolved;
  }

  // Speichert ein Farbschema und zeichnet neu
  setTheme(mode) {
    this.storage.setTheme(mode);
    this.applyTheme();
    this.render();
  }

  // Wechselt reihum zwischen automatisch, hell und dunkel
  cycleTheme() {
    const current = this.storage.getTheme();
    const order = ['auto', 'light', 'dark'];
    const next = order[(order.indexOf(current) + 1) % order.length];
    this.setTheme(next);
  }

  // 5-Klick-Toggle auf das Logo: öffnet das PIN-Fenster oder sperrt Admin- und Entwicklerbereich wieder.
  // Ein einzelner Klick zeigt das Logo groß.
  handleLogoSecretClick(e) {
    if (e) e.stopPropagation();
    // Nach dem 5. Klick 5 s Sperrzeit: versehentliche weitere Klicks bewirken nichts.
    if (Date.now() < this.logoClickBlockedUntil) return;
    const logoSrc = e && e.currentTarget ? e.currentTarget.src : '';
    // Alle 5 Klicks müssen innerhalb von 3 s ab dem ersten Klick erfolgen.
    if (this.logoClickCounter === 0) {
      this.logoClickTimer = setTimeout(() => {
        this.logoClickCounter = 0;
      }, 3000);
    }
    this.logoClickCounter++;

    // Ein einzelner Klick (kein zweiter innerhalb von 0,4 s) öffnet das Logo groß.
    clearTimeout(this.logoZoomTimer);
    if (this.logoClickCounter === 1) {
      this.logoZoomTimer = setTimeout(() => {
        const modalRoot = document.getElementById('modal-root');
        // Nicht öffnen, solange ein anderes Fenster (z. B. das PIN-Fenster) offen ist.
        if (this.logoClickCounter === 1 && !(modalRoot && modalRoot.innerHTML.trim())) {
          this.openImageLightbox(logoSrc, 'LÖSCHSTOFF ACADEMY');
        }
      }, 400);
    }

    if (this.logoClickCounter >= 5) {
      clearTimeout(this.logoClickTimer);
      this.logoClickCounter = 0;
      this.logoClickBlockedUntil = Date.now() + 5000;
      if (this.adminUnlocked || this.devUnlocked) {
        this.lockAdminArea();
      } else {
        this.openPrivilegedPinModal();
      }
    }
  }

  // Öffnet das neutrale PIN-Fenster für Admin- und Entwicklerbereich
  openPrivilegedPinModal() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    // Hintergrund-Klick schließt erst nach der 5-s-Sperrzeit (ein versehentlicher 6. Logo-Klick landet hier).
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this && Date.now() >= app.logoClickBlockedUntil) app.closeModal()">
        <div class="modal-box" style="max-width:420px; text-align:center;">
          <div style="font-size:2.2rem; margin-bottom:6px;">🔒</div>
          <h3 style="margin:0 0 6px 0; font-size:1.2rem;">Erweiterter Zugang</h3>
          <p style="margin:0 0 16px 0; font-size:0.86rem; color:var(--text-muted);">
            Bitte gib deine Zugangs-PIN ein.
          </p>
          <form onsubmit="event.preventDefault(); app.submitPrivilegedPin();">
            <div class="input-group" style="text-align:left; margin-bottom:16px;">
              <label for="privileged-pin-input">PIN eingeben</label>
              <input type="password" id="privileged-pin-input" class="form-input" placeholder="PIN eingeben" autocomplete="off" maxlength="${PIN_MAX_LENGTH}" required />
            </div>
            <div style="display:flex; gap:10px;">
              <button type="button" class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
              <button type="submit" class="btn btn-primary" style="flex:2">Entsperren</button>
            </div>
          </form>
          <div style="margin-top:14px; text-align:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="app.resetPrivilegedPinsPrompt()" style="font-size:0.75rem; color:var(--text-muted);">
              PIN auf Standard zurücksetzen
            </button>
          </div>
        </div>
      </div>
    `;
    setTimeout(() => document.getElementById('privileged-pin-input')?.focus(), 0);
  }

  // Prüft die PIN aus dem PIN-Fenster, merkt das Gerät und öffnet den passenden Bereich
  submitPrivilegedPin() {
    const input = document.getElementById('privileged-pin-input');
    const pin = input?.value.trim();
    if (!pin) {
      alert('Bitte gib eine PIN ein.');
      input?.focus();
      return;
    }

    // Gleiche Prüfreihenfolge wie auf dem Sperrbildschirm (selbst gewählte PINs zuerst, Entwickler-PIN zuletzt)
    const role = this.storage.resolvePrivilegedPinRole(pin);
    if (role === 'dev') {
      this.storage.markPrivilegedDevice('dev');
      this.devUnlocked = true;
      this.adminUnlocked = true;
      this.partnerSession = false;
      this.closeModal();
      this.switchTab('dev');
      return;
    }

    if (role === 'admin') {
      this.storage.markPrivilegedDevice('admin');
      this.adminUnlocked = true;
      this.devUnlocked = false;
      this.partnerSession = false;
      this.closeModal();
      this.switchTab('admin');
      return;
    }

    // Partner-PIN: Gerät fest in den neutralen Modus; fehlt noch der Feuerwehrname, folgt die Einrichtung
    if (role === 'partner') {
      this.storage.markPrivilegedDevice('partner');
      this.storage.enableCustomBrandingMode();
      this.adminUnlocked = true;
      this.devUnlocked = false;
      this.partnerSession = true;
      this.closeModal();
      this.switchTab('admin');
      return;
    }

    alert('Falsche PIN!');
    input?.focus();
  }

  // Setzt nach Rückfrage die lokal geänderte Admin- und Partner-PIN auf den Standard zurück
  // (das neutrale PIN-Fenster weiß nicht, wer davor sitzt)
  resetPrivilegedPinsPrompt() {
    const confirmed = confirm('Soll eine lokal geänderte Zugangs-PIN wirklich auf den Standard zurückgesetzt werden?');
    if (!confirmed) return;
    this.storage.resetAdminPin();
    this.storage.resetPartnerPin();
    alert('Die Zugangs-PIN wurde auf den Standard zurückgesetzt.');
    document.getElementById('privileged-pin-input')?.focus();
  }

  // ==================== UTILITIES ====================

  // Maskiert Sonderzeichen, damit Texte sicher in HTML eingesetzt werden können
  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // Prüft, ob eine Dokument-Adresse erlaubt ist: http(s), PDF als data: oder relativer Pfad.
  // Wird von scripts/check.js aus dieser Datei herausgeschnitten und getestet; der Rumpf endet an der ersten Zeile "  }".
  isSafeDocumentUrl(url) {
    const clean = String(url || '').trim();
    if (!clean) return false;
    if (clean.startsWith('//')) return false;
    if (/^https?:\/\//i.test(clean)) return true;
    if (/^data:application\/pdf(;base64)?,/i.test(clean)) return true;
    const colonIdx = clean.indexOf(':');
    const slashIdx = clean.indexOf('/');
    // Relativer Pfad ohne Schema-Doppelpunkt vor dem ersten Slash
    return colonIdx === -1 || (slashIdx !== -1 && colonIdx > slashIdx);
  }

  // Lädt einen Text als Datei herunter (Exporte, CSV-Vorlage, Profilsicherung)
  downloadTextFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    // Erst später freigeben: Manche Browser brechen den Download sonst ab
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Liefert eine zufällig gemischte Kopie (Fisher-Yates)
  shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Formatiert einen Zeitpunkt deutsch mit Datum und Uhrzeit
  formatDate(isoStr) {
    if (!isoStr) return '';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (_) {
      return isoStr;
    }
  }

  // Formatiert Sekunden als mm:ss
  formatSeconds(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  // Liefert die auf diesem Gerät sichtbaren Fragebögen
  getVisibleCatalogs() {
    return this.storage.getVisibleCatalogs();
  }

  // Liefert den gewählten Fragebogen, sonst den ersten sichtbaren
  getSelectedCatalog() {
    const visible = this.getVisibleCatalogs();
    return visible.find(c => c.id === this.selectedCatalogId) || visible[0] || null;
  }

  // Liefert das aktive Profil. Ohne Profil kommt man nicht bis hierher (Pflicht-Profil-Bildschirm); reine Absicherung.
  ensureActiveProfile() {
    return this.storage.getActiveProfile();
  }

  // ==================== NAVIGATION ====================

  // Wechselt den Bereich; eine laufende Übung oder Prüfung wird nach Rückfrage beendet
  switchTab(tab) {
    if (!this.confirmEndRunningSession()) return;
    this.lastResult = null;
    this.currentTab = tab;
    if (tab === 'docs') {
      this.offlineCacheLoaded = false;
      this.refreshOfflineDocs();
    }
    window.scrollTo({ top: 0, behavior: this.scrollBehavior() });
    this.render();
  }

  // ==================== ZURÜCK-TASTE UND ZURÜCK-GESTE (#267) ====================

  // Meldet die Zurück-Taste an. Für jede offene Ebene liegt ein Schritt im Verlauf des Browsers.
  // Neue Schritte entstehen nur nach einer Bedienung: Chrome überspringt sonst alle Schritte der App.
  setupBackNavigation() {
    if (!window.history || !window.history.pushState) return;
    // Beim Schließen eines Fensters soll die Seite nicht springen
    window.history.scrollRestoration = 'manual';
    this.backPosition = this.readBackPosition(window.history.state);
    window.addEventListener('popstate', (e) => this.onHistoryMoved(e.state));
    // Erst nach den Reaktionen der App abgleichen, daher setTimeout
    const onUse = (e) => {
      if (e.key !== 'Escape') this.backTouched = true;
      setTimeout(() => this.syncBackSteps(), 0);
    };
    ['pointerup', 'click', 'keydown'].forEach(type => window.addEventListener(type, onUse, true));
    // Nach dem Verlassen soll die Nachfrage beim nächsten Öffnen nicht mehr dastehen
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && this.isExitPromptOpen()) this.closeModal();
    });
  }

  // Liest aus einem Verlaufseintrag, der wievielte Schritt der App er ist
  readBackPosition(state) {
    return (state && Number(state.backPosition)) || 0;
  }

  // Der Browser hat sich im Verlauf bewegt: bei Zurück die oberste Ebene schließen
  onHistoryMoved(state) {
    const before = this.backPosition;
    this.backPosition = this.readBackPosition(state);
    if (this.cleanAddress && window.location.href !== this.cleanAddress) this.replaceAddress(this.cleanAddress);
    if (this.backCorrecting) {
      this.backCorrecting = false;
    } else if (this.backPosition < before) {
      this.backTouched = false;
      this.getBackSteps().pop()?.();
    }
    this.syncBackSteps();
  }

  // Offene Ebenen von unten nach oben; jeder Eintrag schließt seine Ebene
  getBackSteps() {
    // Auf der Startseite mit offener Nachfrage verlässt das nächste Zurück die App
    if (this.isExitPromptOpen()) return [];
    const steps = [];
    // Sperrbildschirm, App-Sperre und Einrichtung haben kein Grundgerüst; dort verlässt Zurück die App
    if (document.querySelector('.app-shell')) {
      steps.push(() => this.openExitPrompt());
      if (this.currentTab !== 'home') steps.push(() => this.switchTab('home'));
      if (this.session) {
        steps.push(() => { if (this.confirmEndRunningSession()) this.render(); });
      } else if (this.lastResult) {
        steps.push(() => { this.lastResult = null; this.render(); });
      }
      if (this.vehicleTrainer) steps.push(...this.vehicleTrainer.getBackSteps());
    }
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot && modalRoot.innerHTML.trim()) {
      steps.push(() => { if (!modalRoot.querySelector('[data-lock-modal="1"]')) this.closeModal(); });
    }
    return steps;
  }

  // Gleicht den Verlauf mit den offenen Ebenen ab: fehlende Schritte anlegen, überzählige zurückgehen
  syncBackSteps() {
    if (this.backCorrecting || !window.history || !window.history.pushState) return;
    const wanted = this.getBackSteps().length;
    if (wanted < this.backPosition) {
      this.backCorrecting = true;
      window.history.go(wanted - this.backPosition);
    } else if (this.backTouched) {
      while (this.backPosition < wanted) {
        this.backPosition++;
        window.history.pushState({ backPosition: this.backPosition }, '');
      }
    }
  }

  // Ersetzt die Adresse, ohne den gemerkten Schritt zu verlieren
  replaceAddress(url) {
    this.cleanAddress = url;
    window.history.replaceState(window.history.state || {}, '', url);
  }

  // Nachfrage vor dem Verlassen. Eine Web-App darf sich nicht selbst schließen, deshalb verlässt erst das nächste Zurück die App.
  openExitPrompt() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-exit-prompt="1" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:380px; text-align:center;">
          <h3 style="margin:0 0 8px 0;">App beenden?</h3>
          <p style="margin:0 0 16px 0; font-size:0.92rem; line-height:1.45;">
            Möchtest du die App wirklich beenden? Dann geh noch einmal zurück.
          </p>
          <button type="button" class="btn btn-primary btn-block" onclick="app.closeModal()">Bleiben</button>
        </div>
      </div>
    `;
  }

  // Steht gerade die Nachfrage vor dem Verlassen offen?
  isExitPromptOpen() {
    return Boolean(document.querySelector('[data-exit-prompt]'));
  }

  // Fragt bei laufender Übung oder Prüfung nach und beendet sie; false, wenn abgebrochen wurde
  confirmEndRunningSession() {
    if (!this.session || this.session.finished) return true;
    const msg = this.session.mode === 'exam'
      ? 'Möchtest du die laufende Prüfung wirklich abbrechen?'
      : 'Möchtest du die laufende Übung wirklich beenden?';
    if (!confirm(msg)) return false;
    this.stopTimer();
    this.storage.clearRunningSession(this.session.profileId);
    this.session = null;
    return true;
  }

  // Öffnet unter dem Profil-Knopf das Schnellmenü zum Profilwechsel
  openProfileMenu() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    const profiles = this.storage.getProfiles();
    const active = this.storage.getActiveProfile();
    modalRoot.innerHTML = `
      <div class="modal-backdrop profile-menu-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box profile-menu" aria-label="Profil wechseln">
          <div class="profile-menu-title">Profil wechseln</div>
          ${profiles.map(p => {
            const isAct = active && active.id === p.id;
            const initials = p.name.split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2);
            return `
              <button type="button" class="profile-menu-item ${isAct ? 'active' : ''}" ${isAct ? 'aria-current="true"' : ''}
                      data-profile-id="${this.escapeHtml(p.id)}" onclick="app.chooseProfileFromMenu(this.dataset.profileId)">
                <span class="profile-avatar" style="background:${p.color}" aria-hidden="true">${this.escapeHtml(initials)}</span>
                <span class="profile-menu-name">${this.escapeHtml(p.name)}</span>
                ${isAct ? '<span class="profile-menu-check" aria-hidden="true">✓</span>' : ''}
              </button>
            `;
          }).join('')}
          <button type="button" class="profile-menu-item profile-menu-manage" onclick="app.closeModal(); app.switchTab('profiles');">
            👥 Profile verwalten
          </button>
        </div>
      </div>
    `;
  }

  // Wechselt aus dem Schnellmenü in ein anderes Profil; eine laufende Übung oder Prüfung wird vorher bestätigt beendet
  chooseProfileFromMenu(profileId) {
    this.closeModal();
    const active = this.storage.getActiveProfile();
    if (active && active.id === profileId) return;
    if (!this.confirmEndRunningSession()) return;
    this.lastResult = null;
    this.storage.setActiveProfile(profileId);
    this.render();
  }

  // Wählt einen Fragebogen und merkt ihn beim aktiven Profil
  rememberCatalog(catalogId) {
    this.selectedCatalogId = catalogId;
    this.storage.setLastCatalogId(catalogId);
  }

  // Übernimmt nach einem Profilwechsel den gemerkten Fragebogen des neuen Profils
  syncSelectedCatalog() {
    const prof = this.storage.getActiveProfile();
    if (!prof || prof.id === this.catalogProfileId) return;
    this.catalogProfileId = prof.id;
    // Profil ohne gemerkten Bogen (neu angelegt oder aus Sicherung) übernimmt die aktuelle Auswahl
    if (!prof.lastCatalogId && this.getVisibleCatalogs().some(c => c.id === this.selectedCatalogId)) {
      this.storage.setLastCatalogId(this.selectedCatalogId);
      return;
    }
    this.selectedCatalogId = this.storage.getPreferredCatalogId();
  }

  // Wählt einen Fragebogen und passt den Fragenbereich an dessen Fragenzahl an
  selectCatalog(catalogId) {
    this.rememberCatalog(catalogId);
    const cat = this.getSelectedCatalog();
    if (cat && cat.questions.length > 0) {
      const nums = cat.questions.map(q => q.number);
      this.ensureRangeWithin(Math.min(...nums), Math.max(...nums));
    }
    this.render();
  }

  // Bereichsvorschläge aus den Fragenummern: bis zu vier gleich große Blöcke, Blockgröße auf 5 gerundet.
  // Ein kleiner Rest kommt zum letzten Block. Unter 10 Fragen gibt es keine Vorschläge (#180).
  getRangeSuggestions(minNum, maxNum) {
    const count = maxNum - minNum + 1;
    if (!(count >= 10)) return [];
    const size = Math.max(5, Math.ceil(count / 4 / 5) * 5);
    const blocks = [];
    for (let from = minNum; from <= maxNum; from += size) blocks.push([from, Math.min(maxNum, from + size - 1)]);
    const last = blocks[blocks.length - 1];
    if (blocks.length > 1 && last[1] - last[0] + 1 < size / 2) {
      blocks.pop();
      blocks[blocks.length - 1][1] = last[1];
    }
    return blocks;
  }

  // Setzt den Bereich auf den ersten Vorschlag, wenn er fehlt oder außerhalb des Fragebogens liegt
  ensureRangeWithin(minNum, maxNum) {
    const inside = n => Number.isFinite(n) && n >= minNum && n <= maxNum;
    if (inside(this.rangeFrom) && inside(this.rangeTo)) return;
    [this.rangeFrom, this.rangeTo] = this.getRangeSuggestions(minNum, maxNum)[0] || [minNum, maxNum];
  }

  // ==================== ZUGANGSSCHUTZ / LOCK SCREEN ====================

  // Sperrbildschirm mit einem PIN-Feld; ohne Schlüssel in der Adresse zusätzlich ein Feld zum Einfügen des Einladungslinks.
  // Der Feuerwehr-Name erscheint nur bei normalem Einladungslink in der Adresse.
  renderLockScreen() {
    const appConfig = this.storage.getAppConfig();
    const isNeutralLock = this.urlBrandingMode === 'custom' || this.storage.isCustomBrandingMode();
    const hasToken = Boolean(this.urlInviteToken);
    const showInternalFireDept = hasToken && !isNeutralLock;
    const fwName = showInternalFireDept
      ? (appConfig.feuerwehrName || 'Freiwillige Feuerwehr')
      : '';

    return `
      <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; padding:20px; background:linear-gradient(135deg, #0F172A 0%, #1E293B 100%);">
        <div class="card" style="max-width:440px; width:100%; border:1px solid rgba(255,255,255,0.15); box-shadow:0 14px 40px rgba(0,0,0,0.55); text-align:center; padding:32px 24px;">
          <img src="assets/app-logo.jpg" alt="LÖSCHSTOFF ACADEMY Logo"
               style="width:84px; height:84px; border-radius:20px; object-fit:cover; margin:0 auto 14px auto; box-shadow:0 6px 20px rgba(198,40,40,0.35); border:2px solid var(--border-color); display:block;" />

          ${showInternalFireDept ? `
          <div style="font-size:0.75rem; font-weight:800; text-transform:uppercase; letter-spacing:0.08em; color:var(--accent-text); margin-bottom:4px;">
            🚒 ${this.escapeHtml(fwName)}
          </div>` : ''}
          <h1 style="font-size:1.4rem; font-weight:900; margin:0 0 4px 0; letter-spacing:0.03em; color:var(--text-main);">
            LÖSCHSTOFF <span style="color:var(--accent-text);">ACADEMY</span>
          </h1>
          <div style="font-size:0.72rem; font-weight:700; text-transform:uppercase; letter-spacing:0.08em; color:var(--text-muted); margin-bottom:18px;">
            Wissen. Trainieren. Einsatzbereit.
          </div>

          ${this.isIosDevice() && !this.isRunningAsInstalledApp() ? this.renderIosInstallFirstNote() : ''}

          <div style="background:var(--bg-subtle); border-radius:12px; padding:14px; text-align:left; font-size:0.86rem; line-height:1.45; color:var(--text-main); margin-bottom:20px; border:1px solid var(--border-color);">
            ${hasToken
              ? (isNeutralLock
                  ? `🔒 <strong>Neutraler Einladungslink erkannt:</strong><br/>Bitte gib die 6-stellige Zugangs-PIN ein. Direkt danach richtest du deine eigene Feuerwehr und dein Benutzerprofil ein (funktioniert danach auch komplett offline).`
                  : `🔒 <strong>Einladungslink erkannt:</strong><br/>Bitte gib die 6-stellige Zugangs-PIN ein, um die App auf diesem Gerät dauerhaft freizuschalten (funktioniert danach auch komplett offline).`)
              : `🔒 <strong>Geschützter App-Zugang:</strong><br/>Füge die Nachricht deines Admins mit Einladungslink und PIN ein. Steht die PIN nicht darin, gib sie unten ein.`}
          </div>

          <form onsubmit="event.preventDefault(); app.submitLockPin();">
            ${hasToken ? '' : `
            <div class="input-group" style="text-align:left; margin-bottom:14px;">
              <label for="lock-link-input" style="text-align:center; display:block; font-weight:700;">Einladungslink oder ganze Nachricht einfügen</label>
              <textarea id="lock-link-input" class="form-input" rows="3" placeholder="Hier einfügen"
                        autocomplete="off" autocapitalize="off" spellcheck="false"
                        style="font-size:0.85rem; resize:vertical; word-break:break-all;"
                        oninput="app.onLockLinkInput(event)" autofocus></textarea>
              <div style="font-size:0.78rem; color:var(--text-muted); text-align:center; margin-top:4px;">Am einfachsten die ganze Nachricht kopieren. Link und PIN werden dann erkannt.</div>
              <div id="lock-link-status" style="display:none; font-size:0.84rem; font-weight:700; text-align:center; margin-top:8px;"></div>
            </div>`}
            <div class="input-group" style="text-align:left; margin-bottom:18px;">
              <label for="lock-pin-input" style="text-align:center; display:block; font-weight:700;">PIN eingeben</label>
              <input type="password" id="lock-pin-input" class="form-input"
                     placeholder="PIN"
                     autocomplete="off" maxlength="${PIN_MAX_LENGTH}" style="font-weight:900; font-size:1.3rem; text-align:center; letter-spacing:0.25em; padding:12px;" required ${hasToken ? 'autofocus' : ''} />
            </div>

            <button type="submit" class="btn btn-primary btn-block" style="padding:13px; font-size:1rem; font-weight:800;">
              🔓 App freischalten & starten
            </button>
          </form>
        </div>
      </div>
    `;
  }

  // Liest aus einem eingefügten Text (nur Link oder ganze Nachricht vom Admin) Einladungs- bzw. Freischaltlink und PIN/Code.
  // Schlüssel haben immer 12 Hex-Zeichen (generateInviteKey). Über die feste Länge bleibt der Schlüssel richtig,
  // auch wenn ein Handy beim Einfügen die Zeilenumbrüche entfernt und Text direkt an den Link klebt.
  parseInviteText(text) {
    const raw = String(text || '');
    const result = { inviteToken: '', brandingMode: 'standard', catalogId: '', catalogToken: '', pin: '', code: '' };

    // Link-Bestandteile wie beim Start über die Adresse
    const tokenMatch = raw.match(/[?&#](?:token|invite)=([0-9a-f]{12})/i);
    if (tokenMatch) result.inviteToken = tokenMatch[1].toLowerCase();
    if (/[?&#]brand=custom/i.test(raw)) result.brandingMode = 'custom';
    const unlockMatch = raw.match(/[?&]unlock=([^&#\s]+)/);
    const ctokenMatch = raw.match(/[?&]ctoken=([0-9a-f]{12})/i);
    if (unlockMatch && ctokenMatch) {
      try {
        result.catalogId = decodeURIComponent(unlockMatch[1]).trim();
      } catch (_) {
        result.catalogId = unlockMatch[1].trim();
      }
      result.catalogToken = ctokenMatch[1].toLowerCase();
    }

    // PIN bzw. Code erst ohne Links suchen, damit Ziffern aus dem Schlüssel nicht als PIN gelten
    const rest = raw.replace(/https?:\/\/\S+/gi, ' ').replace(/\S*(?:token|invite|unlock|ctoken|brand)=\S*/gi, ' ');
    const pinMatch = rest.match(/PIN:?\s*(\d{6})(?!\d)/i) || rest.match(/(?:^|\s)(\d{6})(?=$|[\s.,;)])/);
    if (pinMatch) result.pin = pinMatch[1];
    const codeMatch = rest.match(/Freischaltcode:?\s*([A-Z2-9]{6})(?![A-Z0-9])/i);
    const onlyWord = rest.trim();
    if (codeMatch) {
      result.code = codeMatch[1].toUpperCase();
    } else if (/^[A-Z2-9]{6}$/i.test(onlyWord)) {
      result.code = onlyWord.toUpperCase();
    }
    return result;
  }

  // Sperrbildschirm: wertet den eingefügten Einladungslink aus, trägt eine mitgelieferte PIN ein und zeigt das Ergebnis
  onLockLinkInput(event) {
    const linkInput = document.getElementById('lock-link-input');
    const pinInput = document.getElementById('lock-pin-input');
    const status = document.getElementById('lock-link-status');
    if (!linkInput || !pinInput || !status) return;

    const parsed = this.parseInviteText(linkInput.value);
    let message = '';
    let color = 'var(--success-label)';
    if (parsed.inviteToken && parsed.pin) {
      pinInput.value = parsed.pin;
      message = '✅ Einladungslink und PIN erkannt';
    } else if (parsed.inviteToken) {
      message = '✅ Einladungslink erkannt. Gib jetzt die PIN ein.';
      // Nur nach dem Einfügen ins PIN-Feld springen; beim Abtippen eines Links würde der Rest sonst dort landen
      if (!pinInput.value && event?.inputType === 'insertFromPaste') pinInput.focus();
    } else if (parsed.catalogId) {
      message = '⚠️ Das ist ein Freischaltlink für einen Lehrgang. Füge zuerst den Einladungslink für die App ein.';
      color = 'var(--danger-label)';
    }
    status.textContent = message;
    status.style.color = color;
    status.style.display = message ? 'block' : 'none';
  }

  // Entfernt Einladungs-Schlüssel (?token=, ?invite=, #token=, #invite=) und brand aus der Adresszeile,
  // damit sie nicht in Verlauf oder Lesezeichen bleiben
  removeInviteFromAddress() {
    if (!window.location || !String(window.location.protocol).startsWith('http') || !window.history || !window.history.replaceState) return;
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete('token');
      u.searchParams.delete('invite');
      u.searchParams.delete('brand');
      if (/^#(token|invite)=/.test(u.hash)) u.hash = '';
      this.replaceAddress(u.toString());
    } catch (_) {}
  }

  // Prüft die PIN vom Sperrbildschirm und schaltet das Gerät frei
  submitLockPin() {
    // Schlüssel aus der Adresse oder aus dem eingefügten Einladungslink
    const linkText = document.getElementById('lock-link-input')?.value.trim() || '';
    const parsed = this.parseInviteText(linkText);
    if (!this.urlInviteToken && !parsed.inviteToken && parsed.catalogId) {
      alert('Das ist ein Freischaltlink für einen Lehrgang. Füge zuerst den Einladungslink für die App ein.');
      return;
    }
    const token = this.urlInviteToken || parsed.inviteToken;
    const brandingMode = this.urlInviteToken ? this.urlBrandingMode : parsed.brandingMode;

    const pin = document.getElementById('lock-pin-input')?.value.trim() || parsed.pin;
    if (!pin) {
      alert('Bitte gib eine PIN ein.');
      return;
    }
    const res = this.storage.authorizeDevice(pin, token, brandingMode);
    if (res.success) {
      this.requestPersistentStorage();
      this.removeInviteFromAddress();
      if (res.role === 'dev' || res.role === 'admin' || res.role === 'partner') {
        this.storage.markPrivilegedDevice(res.role);
      }
      if (res.role === 'dev') {
        this.devUnlocked = true;
        this.adminUnlocked = true;
        this.currentTab = 'dev';
      } else if (res.role === 'admin' || res.role === 'partner') {
        this.adminUnlocked = true;
        this.devUnlocked = false;
        this.partnerSession = res.role === 'partner';
        this.currentTab = 'admin';
      }
      // Wie beim Teilnehmer: Meldung nur, wenn kein Einrichtungs-Bildschirm folgt
      if (!this.storage.needsCustomBrandingSetup() && this.storage.getProfiles().length > 0) {
        alert('Erfolgreich freigeschaltet! Willkommen bei der LÖSCHSTOFF ACADEMY.');
      }
      this.render();
    } else if (!token && linkText) {
      alert('Kein gültiger Einladungslink erkannt. Füge oben den Link aus der Nachricht deines Admins ein.');
    } else if (!token) {
      // Ohne Link passen nur Admin-, Partner- und Entwickler-PIN; Teilnehmern fehlt dann meist der Link
      alert('Falsche PIN oder Einladungslink fehlt. Füge oben den Link aus der Nachricht deines Admins ein.');
    } else {
      alert(res.error || 'Falsche PIN!');
    }
  }

  // Verkleinert ein Wappen auf höchstens 1024 px und komprimiert es (SVG bleibt unverändert).
  // Liefert die kleinere Fassung, damit der localStorage nicht voll läuft.
  compressLogoImageFile(file, callback) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const originalDataUrl = e.target.result;
      if (file.type === 'image/svg+xml') {
        callback(originalDataUrl);
        return;
      }
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1024;
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const isPng = file.type === 'image/png';
          const compressed = isPng
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', 0.85);

          callback(compressed.length < originalDataUrl.length ? compressed : originalDataUrl);
        } catch (_) {
          callback(originalDataUrl);
        }
      };
      img.onerror = () => callback(originalDataUrl);
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  }

  // Einrichtung nach neutralem Einladungslink, Schritt 1: Name und Wappen der eigenen Feuerwehr
  renderCustomBrandingSetupScreen() {
    const fwValue = this.onboardingFwName || this.storage.getUserBranding()?.feuerwehrName || '';
    const logoPreview = this.onboardingPendingLogo || this.storage.getUserBranding()?.logo || '';

    return `
      <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; padding:20px; background:linear-gradient(135deg, #0F172A 0%, #1E293B 100%);">
        <div class="card" style="max-width:480px; width:100%; border:1px solid rgba(255,255,255,0.15); box-shadow:0 14px 40px rgba(0,0,0,0.55); padding:28px 24px;">
          <div style="text-align:center; margin-bottom:18px;">
            <span class="badge badge-green" style="margin-bottom:8px;">✅ Freigeschaltet · Schritt 1 von 2</span>
            <h1 style="font-size:1.35rem; font-weight:900; margin:0 0 6px 0; color:var(--text-main);">
              🚒 Deine Feuerwehr einrichten
            </h1>
            <p style="margin:0; font-size:0.86rem; color:var(--text-muted); line-height:1.45;">
              Gib den Namen deiner Feuerwehr an. Diese Angaben bleiben bei künftigen App-Updates dauerhaft erhalten.
            </p>
          </div>

          ${this.storage.getProfiles().length === 0 ? this.renderBackupImportHint() : ''}

          <form onsubmit="event.preventDefault(); app.submitCustomBrandingSetup();">
            <div class="input-group" style="margin-bottom:16px;">
              <label>Name deiner Feuerwehr *</label>
              <input type="text" id="onboarding-fw-name" class="form-input"
                     placeholder="z. B. Freiwillige Feuerwehr Musterstadt"
                     value="${this.escapeHtml(fwValue)}"
                     oninput="app.onboardingFwName = this.value;"
                     required autofocus />
            </div>

            <div class="input-group" style="margin-bottom:18px;">
              <label>Wappen deiner Feuerwehr (optional)</label>
              ${logoPreview ? `
                <div style="display:flex; align-items:center; gap:14px; padding:12px; border-radius:12px; border:1px solid var(--border-color); background:var(--bg-subtle); flex-wrap:wrap;">
                  <img src="${this.escapeHtml(logoPreview)}" alt="Vorschau Wappen"
                       style="width:64px; height:64px; border-radius:12px; object-fit:contain; background:#FFF; padding:4px; border:1px solid var(--border-color);" />
                  <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                      Anderes Bild wählen
                      <input type="file" accept="image/*" style="display:none;" onchange="app.handleOnboardingLogoUpload(this.files[0])" />
                    </label>
                    <button type="button" class="btn btn-danger-outline btn-sm" onclick="app.clearOnboardingLogo()">
                      Entfernen
                    </button>
                  </div>
                </div>
              ` : `
                <label style="display:flex; flex-direction:column; align-items:center; justify-content:center; gap:6px; padding:18px 14px; border:2px dashed var(--input-border); border-radius:12px; background:var(--bg-subtle); cursor:pointer; text-align:center;">
                  <span style="font-size:1.6rem;">🛡️</span>
                  <span style="font-weight:800; font-size:0.9rem; color:var(--text-main);">Wappen deiner Feuerwehr – hier hinzufügen</span>
                  <span style="font-size:0.78rem; color:var(--text-muted);">PNG, JPG oder SVG auswählen</span>
                  <input type="file" accept="image/*" style="display:none;" onchange="app.handleOnboardingLogoUpload(this.files[0])" />
                </label>
              `}
              <p style="margin:8px 0 0 0; font-size:0.78rem; color:var(--text-muted); line-height:1.4;">
                Hinweis: Das Wappen ist optional. Falls du es gerade nicht griffbereit hast, kannst du es jederzeit später über die Startseite oder im Bereich „Profile“ hinzufügen.
              </p>
            </div>

            <button type="submit" class="btn btn-primary btn-block" style="padding:12px; font-size:1rem; font-weight:800;">
              Weiter zum Benutzerprofil →
            </button>
          </form>
        </div>
      </div>
    `;
  }

  // Übernimmt ein Wappen in der Einrichtung; der eingetippte Name bleibt beim Neuzeichnen erhalten
  handleOnboardingLogoUpload(file) {
    const nameInput = document.getElementById('onboarding-fw-name');
    if (nameInput) this.onboardingFwName = nameInput.value;
    this.compressLogoImageFile(file, (dataUrl) => {
      this.onboardingPendingLogo = dataUrl;
      this.render();
    });
  }

  // Entfernt das Wappen in der Einrichtung; der eingetippte Name bleibt erhalten
  clearOnboardingLogo() {
    const nameInput = document.getElementById('onboarding-fw-name');
    if (nameInput) this.onboardingFwName = nameInput.value;
    this.onboardingPendingLogo = '';
    this.render();
  }

  // Speichert Name und Wappen aus der Einrichtung und führt weiter zum Profil
  submitCustomBrandingSetup() {
    const nameInput = document.getElementById('onboarding-fw-name');
    const name = nameInput?.value.trim();
    if (!name) {
      alert('Bitte gib den Namen deiner Feuerwehr ein.');
      nameInput?.focus();
      return;
    }
    try {
      this.storage.setUserBranding({
        feuerwehrName: name,
        logo: this.onboardingPendingLogo || '',
        setupComplete: true
      });
    } catch (_) {
      return;
    }
    this.onboardingFwName = '';
    this.onboardingPendingLogo = '';
    this.render();
    if (this.installHintAfterBranding) {
      this.installHintAfterBranding = false;
      this.startFirstRunGuide();
    }
  }

  // Pflicht-Bildschirm für das erste Profil (Name und Farbe), wahlweise Sicherung einspielen
  renderMandatoryProfileSetupScreen() {
    const appConfig = this.storage.getAppConfig();
    const isCustom = this.storage.isCustomBrandingMode();
    const fwName = appConfig.feuerwehrName || 'Freiwillige Feuerwehr';
    // Dieselbe Farbliste wie „+ Neues Profil“; die Vorauswahl muss darin vorkommen, sonst ist kein Feld markiert (#179)
    const colors = window.PROFILE_PICKER_COLORS;
    if (!colors.includes(this.onboardingProfileColor)) {
      this.onboardingProfileColor = colors[0];
    }

    return `
      <div style="min-height:100vh; display:flex; align-items:center; justify-content:center; padding:20px; background:linear-gradient(135deg, #0F172A 0%, #1E293B 100%);">
        <div class="card" style="max-width:460px; width:100%; border:1px solid rgba(255,255,255,0.15); box-shadow:0 14px 40px rgba(0,0,0,0.55); padding:28px 24px;">
          <div style="text-align:center; margin-bottom:18px;">
            <span class="badge badge-green" style="margin-bottom:8px;">
              ${isCustom ? '✅ Schritt 2 von 2 · Benutzerprofil' : '✅ Freigeschaltet · Benutzerprofil'}
            </span>
            <div style="font-size:0.75rem; font-weight:800; text-transform:uppercase; letter-spacing:0.06em; color:var(--accent-text); margin-bottom:4px;">
              🚒 ${this.escapeHtml(fwName)}
            </div>
            <h1 style="font-size:1.35rem; font-weight:900; margin:0 0 6px 0; color:var(--text-main);">
              👤 Dein Benutzerprofil anlegen
            </h1>
            <p style="margin:0; font-size:0.86rem; color:var(--text-muted); line-height:1.45;">
              Lege jetzt dein persönliches Profil an, damit dein Lernfortschritt und deine Prüfungsergebnisse gespeichert werden.
            </p>
          </div>

          ${this.renderBackupImportHint()}

          <form onsubmit="event.preventDefault(); app.submitMandatoryProfileSetup();">
            <div class="input-group" style="margin-bottom:14px;">
              <label>Profilname *</label>
              <input type="text" id="onboarding-profile-name" class="form-input"
                     placeholder="z. B. Max Mustermann" required autofocus />
            </div>

            <div class="input-group" style="margin-bottom:20px;">
              ${this.renderColorRadios('onboarding-color', colors, this.onboardingProfileColor, 'app.onboardingProfileColor = this.value;')}
            </div>

            <button type="submit" class="btn btn-primary btn-block" style="padding:12px; font-size:1rem; font-weight:800;">
              Profil erstellen & starten
            </button>
          </form>
        </div>
      </div>
    `;
  }

  // Legt das erste Profil an und startet Installationshinweis bzw. Einführung
  submitMandatoryProfileSetup() {
    const nameInput = document.getElementById('onboarding-profile-name');
    const name = nameInput?.value.trim();
    if (!name) {
      alert('Bitte gib einen Namen für dein Profil ein.');
      nameInput?.focus();
      return;
    }
    const color = this.onboardingProfileColor || window.PROFILE_PICKER_COLORS[0];
    this.storage.createProfile(name, color);
    this.render();
    this.startFirstRunGuide();
  }

  // ==================== HINWEIS „APP INSTALLIEREN“ ====================

  // Bittet den Browser, die Daten der App nicht von selbst zu löschen (ohne Meldung).
  async requestPersistentStorage() {
    try {
      if (!navigator.storage || !navigator.storage.persist || !navigator.storage.persisted) return;
      if (await navigator.storage.persisted()) return;
      await navigator.storage.persist();
    } catch (_) {}
  }

  // Prüft, ob die App installiert läuft (Startbildschirm statt Browser-Tab)
  isRunningAsInstalledApp() {
    try {
      if (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) return true;
    } catch (_) {}
    return window.navigator.standalone === true;
  }

  // Prüft, ob es ein iPhone oder iPad ist
  isIosDevice() {
    const ua = navigator.userAgent || '';
    if (/iPhone|iPad|iPod/.test(ua)) return true;
    // iPadOS meldet sich als „Macintosh“, hat aber einen Touchscreen
    return /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  }

  // Text des Installationshinweises (Profil sichern, privater Modus)
  renderInstallHintText() {
    return `
      <p style="margin:0 0 8px 0;">
        Damit dein Profil und dein Lernstand sicher auf diesem Gerät bleiben, installiere die App am besten jetzt auf deinem Startbildschirm. Bewahre außerdem deinen Einladungslink gut auf. Die PIN gilt nur 4 Stunden. Brauchst du später eine neue, z. B. für ein neues Gerät, bekommst du sie von deinem Admin.
      </p>
      <p style="margin:0;">
        Über „Profile“ → „💾 Profil sichern“ kannst du deinen Stand zusätzlich als Datei aufbewahren und auf einem neuen Gerät wiederherstellen.
      </p>
      <p style="margin:8px 0 0 0;">
        ${this.renderPrivateModeWarning()}
      </p>
    `;
  }

  // Privater Modus lässt sich nicht zuverlässig erkennen, deshalb allgemeiner Hinweis
  renderPrivateModeWarning() {
    return '🕶️ Nicht im privaten Modus (Inkognito) öffnen: Dort lässt sich die App nicht installieren, und beim Schließen wird alles gelöscht.';
  }

  // Warnung für iPhone: Safari kann Daten nicht installierter Seiten löschen. Bewusst ohne feste Frist,
  // weil Apple die Regeln ändern kann und die App sie nicht prüfen kann (#175, ersetzt den 7-Tage-Satz aus #103)
  renderIosStorageWarning() {
    return '⚠️ Auf dem iPhone kann Safari dein Profil und deinen Lernstand löschen, solange die App nicht installiert ist, z. B. wenn du sie länger nicht nutzt. Installiere die App und sichere dein Profil regelmäßig über „Profile“ → „💾 Profil sichern“.';
  }

  // Sperrbildschirm in Safari auf iPhone/iPad: zuerst installieren, weil die installierte App einen eigenen Speicher hat (#175)
  renderIosInstallFirstNote() {
    return `
      <div class="ios-install-first" role="note" style="background:var(--exam-bg); color:var(--exam-text); border-radius:12px; padding:14px; text-align:left; font-size:0.86rem; line-height:1.45; margin-bottom:14px; border:1px solid var(--exam-border);">
        <strong style="display:block; font-size:0.95rem; margin-bottom:4px;">📲 Erst installieren, dann hier einrichten</strong>
        Auf dem iPhone hat die installierte App einen eigenen Speicher. Was du hier in Safari einrichtest, fehlt dort.
        Kopiere zuerst die Nachricht deines Admins. Tippe dann auf das Teilen-Symbol → „Zum Home-Bildschirm“.
        Öffne die App über das neue Symbol und füge die Nachricht dort ein.
      </div>
    `;
  }

  // Hinweis für iPhone: Die installierte App sieht das Safari-Profil nicht, deshalb dort neu einrichten und Safari schließen
  renderIosInstallNote() {
    return '🍎 Nach dem Installieren: Starte die App über das Symbol auf dem Home-Bildschirm und richte dich dort noch einmal ein (Einladungslink oder ganze Nachricht deines Admins einfügen, PIN eingeben, Profil anlegen oder Sicherungsdatei importieren). Ist die PIN inzwischen abgelaufen, bitte deinen Admin um eine neue. Dein bisheriges Profil aus Safari ist dort nicht zu sehen. Freischaltlinks für Lehrgänge fügst du in der App auf der Startseite über „🔓 Freischaltlink einfügen“ ein. Schließe danach den Safari-Tab und nutze nur noch die App.';
  }

  // Ersteinrichtung abgeschlossen: erst der Installationshinweis (nur wenn nicht installiert), danach einmalig die Einführung
  startFirstRunGuide() {
    if (!this.isRunningAsInstalledApp() && !this.storage.isInstallHintSeen()) {
      this.showInstallHint();
      return;
    }
    if (!this.storage.isIntroSeen()) {
      this.openIntro();
    }
  }

  // Zeigt den Hinweis "App installieren"; schließt nur über "Verstanden"
  showInstallHint() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-lock-modal="1">
        <div class="modal-box" style="max-width:440px;">
          <h3 style="margin:0 0 10px 0;">📲 Tipp: App installieren</h3>
          <div style="font-size:0.88rem; color:var(--text-main); line-height:1.5; margin-bottom:10px;">
            ${this.renderInstallHintText()}
          </div>
          ${this.isIosDevice() ? `
            <p style="margin:0 0 10px 0; font-size:0.86rem; font-weight:700; color:var(--text-main); line-height:1.45;">
              ${this.renderIosStorageWarning()}
            </p>
            <p style="margin:0 0 10px 0; font-size:0.86rem; color:var(--text-main); line-height:1.45;">
              ${this.renderIosInstallNote()}
            </p>
          ` : ''}
          <p style="margin:0 0 16px 0; font-size:0.86rem; color:var(--text-muted); line-height:1.45;">
            Wie das geht, findest du jederzeit unter „📲 App-Infos“.
          </p>
          <button class="btn btn-primary btn-block" onclick="app.closeInstallHint()">Verstanden</button>
        </div>
      </div>
    `;
  }

  // Schließt den Installationshinweis und öffnet danach einmalig die Einführung
  closeInstallHint() {
    this.storage.markInstallHintSeen();
    this.closeModal();
    if (!this.storage.isIntroSeen()) {
      this.openIntro();
    }
  }

  // ==================== EINFÜHRUNG (BEDIENUNGSANLEITUNG) ====================

  // Seiten der Einführung (Bedienungsanleitung)
  getIntroPages() {
    return [
      {
        icon: '👋',
        title: 'Willkommen!',
        html: `
          <p>Mit dieser App bereitest du dich auf deine Lehrgänge vor: Fragen üben, Prüfungen unter echten Bedingungen simulieren und Unterlagen nachlesen.</p>
          <p>In wenigen Schritten zeigen wir dir, wie alles funktioniert.</p>
        `
      },
      {
        icon: '🎯',
        title: 'Üben & Prüfung',
        html: `
          <p><strong>Übung:</strong> Nach jeder Antwort siehst du sofort, ob sie richtig war.</p>
          <p><strong>Prüfungssimulation:</strong> Wie in der echten Prüfung, ohne Hilfe. Die Auswertung kommt erst bei der Abgabe.</p>
          <p>Mit dem <strong>⭐ Stern</strong> merkst du dir beim Üben und in der Prüfung wichtige oder geratene Fragen.</p>
        `
      },
      {
        icon: '🔁',
        title: 'Gezielt üben',
        html: `
          <p>Unter „Gezielt Fehler & offene Fragen“ wählst du aus vier Listen: <strong>Fehlerfragen</strong>, <strong>Offene Fragen</strong>, <strong>Nur einmal geübt</strong> und deine <strong>⭐ Merkliste</strong>. Du kannst sie auch kombinieren.</p>
          <p>Eine Fehlerfrage verschwindet erst, wenn du sie 2-mal hintereinander richtig beantwortet hast.</p>
        `
      },
      {
        icon: '📚',
        title: 'Lernmaterial & Statistik',
        html: `
          <p>Im Reiter <strong>📚 Lernmaterial</strong> findest du Dokumente und Vorschriften zum Nachlesen. Einzelne Dokumente kannst du offline speichern.</p>
          <p>Im Reiter <strong>📊 Statistik</strong> siehst du deinen Lernfortschritt und deine Prüfungsergebnisse.</p>
        `
      },
      {
        icon: '💾',
        title: 'Profil sichern',
        html: `
          <p>Dein Profil und dein Lernstand liegen nur auf diesem Gerät.</p>
          <p>Über „Profile“ → „💾 Profil sichern“ bewahrst du deinen Stand als Datei auf. Auf einem neuen Gerät stellst du ihn nach Einladungslink und PIN über „Sicherungsdatei importieren“ wieder her.</p>
          <p>Bewahre deinen Einladungslink gut auf. Die PIN gilt nur 4 Stunden. Eine neue PIN bekommst du von deinem Admin.</p>
        `
      },
      {
        icon: '📲',
        title: 'App installieren',
        html: this.isRunningAsInstalledApp()
          ? '<p><strong>✅ Die App ist bereits installiert.</strong></p><p>Du kannst sofort loslegen.</p>'
          : `
            <p>Installiere die App auf deinem Startbildschirm, damit dein Profil und dein Lernstand sicher auf diesem Gerät bleiben. Sie startet dann wie eine normale App.</p>
            ${this.isIosDevice() ? `<p><strong>${this.renderIosStorageWarning()}</strong></p><p>${this.renderIosInstallNote()}</p>` : ''}
            <p>${this.renderPrivateModeWarning()}</p>
          `
      }
    ];
  }

  // Öffnet die Einführung auf der ersten Seite und merkt sie als gesehen
  openIntro() {
    this.storage.markIntroSeen();
    this.introPage = 0;
    this.renderIntro();
  }

  // Zeichnet die aktuelle Seite der Einführung; auf der letzten Seite mit Installieren-Button
  renderIntro() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    const pages = this.getIntroPages();
    const index = Math.max(0, Math.min(pages.length - 1, this.introPage || 0));
    this.introPage = index;
    const page = pages[index];
    const isLast = index === pages.length - 1;
    const isInstalled = this.isRunningAsInstalledApp();

    let actions;
    if (isLast) {
      actions = `
        ${!isInstalled ? (this.deferredInstallPrompt
          ? '<button class="btn btn-outline btn-block" onclick="app.installFromIntro()">📲 Jetzt installieren</button>'
          : '<button class="btn btn-outline btn-block" onclick="app.closeIntro(true)">So geht\'s</button>') : ''}
        <div class="intro-actions">
          <button class="btn btn-outline" onclick="app.goToIntroPage(${index - 1})">Zurück</button>
          <button class="btn btn-primary" onclick="app.closeIntro(false)">Los geht's</button>
        </div>
      `;
    } else {
      actions = `
        <div class="intro-actions">
          ${index > 0 ? `<button class="btn btn-outline" onclick="app.goToIntroPage(${index - 1})">Zurück</button>` : ''}
          <button class="btn btn-primary" onclick="app.goToIntroPage(${index + 1})">Weiter</button>
        </div>
      `;
    }

    modalRoot.innerHTML = `
      <div class="modal-backdrop">
        <div class="modal-box intro-box" role="dialog" aria-modal="true" aria-label="Einführung"
             ontouchstart="app.introTouchStart(event)" ontouchend="app.introTouchEnd(event)">
          <div class="intro-top">
            <span class="intro-step">Einführung · ${index + 1} von ${pages.length}</span>
            ${!isLast ? '<button type="button" class="intro-skip" onclick="app.closeIntro(false)">Überspringen</button>' : ''}
          </div>
          <div class="intro-page">
            <div class="intro-icon" aria-hidden="true">${page.icon}</div>
            <h3 class="intro-title">${page.title}</h3>
            <div class="intro-text">${page.html}</div>
          </div>
          <div class="intro-dots" aria-hidden="true">
            ${pages.map((_, i) => `<span class="intro-dot ${i === index ? 'active' : ''}"></span>`).join('')}
          </div>
          ${actions}
        </div>
      </div>
    `;
  }

  // Blättert in der Einführung zu einer Seite
  goToIntroPage(index) {
    const count = this.getIntroPages().length;
    if (index < 0 || index >= count) return;
    this.introPage = index;
    this.renderIntro();
  }

  // Merkt sich den Startpunkt einer Wischbewegung in der Einführung
  introTouchStart(event) {
    const touch = event.changedTouches && event.changedTouches[0];
    this.introTouchStartPos = touch ? { x: touch.clientX, y: touch.clientY } : null;
  }

  // Blättert nach einer Wischbewegung vor oder zurück
  introTouchEnd(event) {
    const start = this.introTouchStartPos;
    const touch = event.changedTouches && event.changedTouches[0];
    this.introTouchStartPos = null;
    if (!start || !touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Nur deutliche, waagerechte Wischbewegungen blättern
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    this.goToIntroPage(this.introPage + (dx < 0 ? 1 : -1));
  }

  // Schließt die Einführung, auf Wunsch mit Wechsel zu den Installationsinfos
  closeIntro(openInstallTab) {
    this.closeModal();
    if (openInstallTab) {
      this.switchTab('install');
    }
  }

  // Startet die Installation aus der Einführung und zeichnet sie danach neu
  async installFromIntro() {
    await this.triggerNativeInstall();
    if (document.querySelector('.intro-box')) {
      this.renderIntro();
    }
  }

  // ==================== PROFIL SICHERN & WIEDERHERSTELLEN ====================

  // Hinweis mit Button "Sicherung einspielen" auf den Einrichtungs-Bildschirmen
  renderBackupImportHint() {
    return `
      <div style="background:var(--bg-subtle); border:1px solid var(--border-color); border-radius:12px; padding:14px; margin-bottom:18px; font-size:0.86rem; line-height:1.45; color:var(--text-main);">
        <div style="font-weight:800; margin-bottom:4px;">📂 Du hattest die App schon einmal?</div>
        <div style="color:var(--text-muted); margin-bottom:10px;">Möchtest du ein altes oder vorhandenes Profil aus einer Sicherungsdatei importieren?</div>
        <label class="btn btn-outline btn-block" style="cursor:pointer;">
          Sicherungsdatei importieren
          <input type="file" accept=".json,application/json" style="display:none;"
                 onchange="app.handleProfileBackupFile(this.files[0], 'onboarding'); this.value='';" />
        </label>
      </div>
    `;
  }

  // Sichert das aktive Profil als Datei: wenn möglich über Teilen, sonst als Download.
  // Lässt sich die Datei nicht wieder einlesen (zu groß), wird zuerst die kleinere Sicherung angeboten.
  async saveProfileBackup({ smaller = false } = {}) {
    const profile = this.storage.getActiveProfile();
    if (!profile) return;
    const result = this.storage.buildProfileBackup(profile.id, { withoutOlderDetails: smaller });
    if (!result) return;
    if (!result.ok) {
      if (smaller) {
        this.showProfileBackupMessage('Sicherung nicht möglich', 'Die Sicherung ist auch ohne ältere Einzelauswertungen zu groß, um sie später wieder einzulesen.');
      } else {
        this.showSmallerProfileBackupOffer();
      }
      return;
    }
    this.closeModal();

    try {
      const file = new File([result.json], result.fileName, { type: 'application/json' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
    } catch (err) {
      if (err && err.name === 'AbortError') return;
    }

    // Teilen nicht möglich: als Download speichern
    this.downloadTextFile(result.json, result.fileName, 'application/json;charset=utf-8');
  }

  // Bietet die kleinere Sicherung an, wenn die vollständige zu groß zum Wiedereinlesen wäre.
  // Der Knopf startet das Sichern neu, damit Teilen als direkte Reaktion auf den Klick erlaubt bleibt.
  showSmallerProfileBackupOffer() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:420px;">
          <h3 style="margin:0 0 8px 0;">Sicherung zu groß</h3>
          <p style="font-size:0.88rem; color:var(--text-muted); margin:0 0 16px 0; line-height:1.45;">
            Diese Sicherung wäre zu groß, um sie später wieder einzulesen. Die kleinere Sicherung enthält Lernstand, Merkliste und alle Ergebnisse im Verlauf. Die Einzelauswertungen enthält sie nur für die letzten ${window.PROFILE_BACKUP_KEEP_DETAILS} Runden.
          </p>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <button class="btn btn-primary btn-block" onclick="app.saveProfileBackup({ smaller: true })">Kleinere Sicherung ohne ältere Einzelauswertungen</button>
            <button class="btn btn-outline btn-block" onclick="app.closeModal()">Abbrechen</button>
          </div>
        </div>
      </div>
    `;
  }

  // Zeigt eine Meldung zur Profilsicherung
  showProfileBackupMessage(title, message) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:420px;">
          <h3 style="margin:0 0 8px 0;">${this.escapeHtml(title)}</h3>
          <p style="font-size:0.88rem; color:var(--text-muted); margin:0 0 16px 0; line-height:1.45;">${this.escapeHtml(message)}</p>
          <button class="btn btn-primary btn-block" onclick="app.closeModal()">OK</button>
        </div>
      </div>
    `;
  }

  // Liest eine gewählte Sicherungsdatei ein und zeigt bei Erfolg die Vorschau
  handleProfileBackupFile(file, context) {
    if (!file) return;
    if (file.size > window.PROFILE_BACKUP_MAX_BYTES) {
      this.showProfileBackupMessage('Sicherung nicht geladen', window.PROFILE_BACKUP_INVALID_MSG);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const res = this.storage.parseProfileBackup(String(e.target.result || ''));
      if (!res.success) {
        this.showProfileBackupMessage('Sicherung nicht geladen', res.error);
        return;
      }
      this.pendingProfileBackup = { backup: res.backup, context };
      this.showProfileBackupPreview();
    };
    reader.onerror = () => this.showProfileBackupMessage('Sicherung nicht geladen', window.PROFILE_BACKUP_INVALID_MSG);
    reader.readAsText(file);
  }

  // Vorschau der Sicherung (Name, Lernstand, Fragebögen) vor dem Einspielen
  showProfileBackupPreview() {
    const modalRoot = document.getElementById('modal-root');
    const pending = this.pendingProfileBackup;
    if (!modalRoot || !pending) return;
    const { backup, context } = pending;
    const applyBranding = context === 'onboarding' && this.storage.isCustomBrandingMode() && backup.branding;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.cancelProfileBackupRestore()">
        <div class="modal-box" style="max-width:420px;">
          <h3 style="margin:0 0 8px 0;">📂 Sicherung übernehmen?</h3>
          <div style="font-size:0.88rem; line-height:1.7; color:var(--text-main); margin-bottom:16px;">
            <div><strong>Name:</strong> ${this.escapeHtml(backup.profile.name)}</div>
            <div><strong>Gesichert am:</strong> ${this.escapeHtml(this.formatDate(backup.exportedAt) || 'unbekannt')}</div>
            <div><strong>Geübte Fragen:</strong> ${backup.stats.practicedCount}</div>
            <div><strong>Gemerkte Fragen:</strong> ${backup.stats.bookmarkedCount}</div>
            <div><strong>Freigeschaltete Lehrgänge:</strong> ${backup.stats.catalogCount}</div>
            ${applyBranding ? `<div><strong>Feuerwehr:</strong> ${this.escapeHtml(backup.branding.feuerwehrName)}</div>` : ''}
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" style="flex:1" onclick="app.cancelProfileBackupRestore()">Abbrechen</button>
            <button class="btn btn-primary" style="flex:2" onclick="app.confirmProfileBackupRestore()">Übernehmen</button>
          </div>
        </div>
      </div>
    `;
  }

  // Bricht das Einspielen einer Sicherung ab
  cancelProfileBackupRestore() {
    this.pendingProfileBackup = null;
    this.closeModal();
  }

  // Spielt die Sicherung als zusätzliches Profil ein; in der Einrichtung danach weiter wie beim neuen Profil
  confirmProfileBackupRestore() {
    const pending = this.pendingProfileBackup;
    this.pendingProfileBackup = null;
    if (!pending) return;
    const res = this.storage.restoreProfileBackup(pending.backup, {
      applyBranding: pending.context === 'onboarding'
    });
    if (!res.profile) {
      this.showProfileBackupMessage('Sicherung nicht geladen', res.error);
      return;
    }
    this.closeModal();
    this.render();
    // Profil da, aber ein Bestandteil fehlt: genau benennen; erneutes Einlesen legt kein weiteres Profil an
    if (!res.success) {
      this.showProfileBackupMessage('Sicherung nur teilweise übernommen',
        `Das Profil wurde übernommen. Nicht übernommen: ${res.failedParts.join(', ')}. Der Speicher dieses Geräts ist voll. Bitte Speicher freimachen und dieselbe Sicherung noch einmal einlesen. Dabei entsteht kein weiteres Profil.`);
      return;
    }
    if (pending.context === 'onboarding') {
      // Neutraler Link ohne Branding in der Datei: Hinweis und Einführung erst nach Schritt 1
      if (this.storage.needsCustomBrandingSetup()) {
        this.installHintAfterBranding = true;
      } else {
        this.startFirstRunGuide();
      }
    }
  }

  // ==================== ÜBUNG ODER PRÜFUNG STARTEN ====================

  // Startet eine Übung: alle Fragen, ein Bereich oder vorgegebene Fragen (gezielt üben).
  // Die Reihenfolge gilt für Runden von der Startseite, die Anzahl nur für "Gezielt üben" (useStartOptions).
  startPractice(customQuestions = null, customLabel = null, { useStartOptions = false } = {}) {
    const profile = this.ensureActiveProfile();
    if (!profile) return;

    const catalog = this.getSelectedCatalog();
    if (!catalog || !catalog.questions.length) {
      alert('Dieser Fragebogen enthält noch keine Fragen.');
      return;
    }

    // Fragen auswählen
    let pool = [];
    let modeLabel = customLabel || 'Alle Fragen';

    if (Array.isArray(customQuestions) && customQuestions.length > 0) {
      pool = [...customQuestions];
    } else if (this.practiceModeType === 'range') {
      const nums = catalog.questions.map(q => q.number);
      this.ensureRangeWithin(Math.min(...nums), Math.max(...nums));
      const from = Math.min(this.rangeFrom, this.rangeTo);
      const to = Math.max(this.rangeFrom, this.rangeTo);
      pool = catalog.questions.filter(q => q.number >= from && q.number <= to);
      modeLabel = `Frage ${from} bis ${to}`;
      if (pool.length === 0) {
        alert(`Im Bereich Frage ${from} bis ${to} wurden keine Fragen gefunden.`);
        return;
      }
    } else if (this.practiceModeType === 'mistakes') {
      this.openTargetedPracticeModal({ resetSelection: true });
      return;
    } else {
      pool = [...catalog.questions];
      modeLabel = `Alle Fragen (1–${catalog.questions.length})`;
    }

    // Anzahl nur bei "Gezielt üben" begrenzen (#185, #233) und Reihenfolge festlegen (#188)
    const applyStartOptions = !Array.isArray(customQuestions) || customQuestions.length === 0 || useStartOptions;
    if (useStartOptions && this.practiceLimit > 0 && pool.length > this.practiceLimit) {
      pool = this.pickLimitedPracticeQuestions(pool, catalog, profile, this.practiceLimit);
      modeLabel += ` · ${pool.length} Fragen`;
    }
    if (applyStartOptions && this.practiceOrdered) {
      pool.sort((a, b) => a.number - b.number);
      modeLabel += ' · in Reihenfolge';
    } else {
      pool = this.shuffleArray(pool);
    }

    // Antworten mischen und Sitzung anlegen
    this.storage.markCatalogOpened(catalog.id);

    const items = pool.map(q => {
      const shuffledAnswers = this.shuffleArray(
        q.answers.map((a, idx) => ({
          id: 'ans_' + idx,
          text: a.text,
          isCorrect: Boolean(a.isCorrect),
          clicked: false
        }))
      );
      return {
        questionNumber: q.number,
        question: q.question,
        explanation: q.explanation || '',
        image: q.image || '',
        answers: shuffledAnswers,
        hadWrongClick: false,
        mistakeRecorded: false,
        completed: false,
        recordedInStorage: false
      };
    });

    this.session = {
      mode: 'practice',
      profileId: profile.id,
      catalogId: catalog.id,
      catalogHash: this.storage.getCatalogQuestionsHash(catalog),
      catalogTitle: catalog.title,
      modeLabel,
      startedAt: Date.now(),
      currentIndex: 0,
      items,
      finished: false
    };
    this.persistSession();
    this.lastResult = null;
    window.scrollTo({ top: 0, behavior: this.scrollBehavior() });
    this.render();
  }

  // Wählt höchstens limit Fragen: zuerst Fehlerfragen, dann offene, dann die übrigen; innerhalb jeder Gruppe zufällig (#185)
  pickLimitedPracticeQuestions(pool, catalog, profile, limit) {
    const stats = this.storage.getCatalogStatsForProfile(catalog.id, profile);
    const wrong = new Set(stats.wrongQuestionNumbers);
    const unseen = new Set(stats.unseenQuestionNumbers);
    const rank = q => (wrong.has(q.number) ? 0 : unseen.has(q.number) ? 1 : 2);
    // sort ist stabil: die zufällige Reihenfolge bleibt innerhalb einer Gruppe erhalten
    return this.shuffleArray(pool).sort((a, b) => rank(a) - rank(b)).slice(0, limit);
  }

  // Feste Reihenfolge für alle Übungsarten (#188); onRender zeichnet die Ansicht danach neu
  renderPracticeOrderOption(onRender = 'app.render()') {
    return `
      <label class="practice-options-check">
        <input type="checkbox" ${this.practiceOrdered ? 'checked' : ''}
               onchange="app.practiceOrdered = this.checked; ${onRender};" />
        In Reihenfolge üben (1, 2, 3 …)
      </label>
    `;
  }

  // Anzahl der Fragen je Runde, nur im Fenster "Gezielt üben" (#185, #233)
  renderPracticeLimitOption() {
    const limits = [0, 10, 20, 30];
    return `
      <div class="practice-options-row" role="group" aria-labelledby="practice-limit-label">
        <span id="practice-limit-label" class="practice-options-label">Anzahl:</span>
        <div class="quick-ranges">
          ${limits.map(n => `
            <button type="button" class="chip-btn ${this.practiceLimit === n ? 'active' : ''}" aria-pressed="${this.practiceLimit === n}"
                    onclick="app.practiceLimit=${n}; app.openTargetedPracticeModal();">${n === 0 ? 'Alle' : n}</button>
          `).join('')}
        </div>
      </div>
      ${this.practiceLimit > 0 ? `
        <div class="practice-options-hint">Fehlerfragen und offene Fragen kommen zuerst dran.</div>
      ` : ''}
    `;
  }

  // ==================== GEZIELT ÜBEN: 4 LISTEN ====================

  // Die vier Listen für "Gezielt üben" mit ihren Fragennummern
  getTargetedListDefs(stats) {
    return [
      { key: 'wrong', label: '✗ Fehlerfragen', hint: 'Falsch beantwortet, noch nicht 2-mal in Folge richtig', numbers: stats.wrongQuestionNumbers },
      { key: 'unseen', label: '○ Offene Fragen', hint: 'Noch nie geübt', numbers: stats.unseenQuestionNumbers },
      { key: 'practicedOnce', label: '1× Nur einmal geübt', hint: 'Genau einmal geübt, egal ob richtig oder falsch', numbers: stats.practicedOnceQuestionNumbers },
      { key: 'bookmarked', label: '⭐ Merkliste', hint: 'Von dir per Stern markiert', numbers: stats.bookmarkedQuestionNumbers }
    ];
  }

  // Liefert die Fragen aller angehakten Listen (ohne doppelte)
  getTargetedSelection(catalog, profile) {
    const stats = this.storage.getCatalogStatsForProfile(catalog.id, profile);
    const defs = this.getTargetedListDefs(stats);
    const nums = new Set();
    defs.forEach(d => {
      if (this.targetedLists[d.key]) d.numbers.forEach(n => nums.add(n));
    });
    return { defs, questions: catalog.questions.filter(q => nums.has(q.number)) };
  }

  // Öffnet das Fenster "Gezielt üben" mit den vier Listen zum Anhaken
  openTargetedPracticeModal({ resetSelection = false } = {}) {
    // Beim Öffnen ist keine Liste vorausgewählt; Häkchen gelten nur, solange das Fenster offen ist.
    if (resetSelection) {
      Object.keys(this.targetedLists).forEach(k => { this.targetedLists[k] = false; });
    }
    const profile = this.ensureActiveProfile();
    const catalog = this.getSelectedCatalog();
    const modalRoot = document.getElementById('modal-root');
    if (!profile || !catalog || !modalRoot) return;

    const { defs, questions } = this.getTargetedSelection(catalog, profile);
    const playCount = this.practiceLimit > 0 ? Math.min(questions.length, this.practiceLimit) : questions.length;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:440px;">
          <h3 style="margin:0 0 6px 0;">🎯 Gezielt üben</h3>
          <p style="font-size:0.84rem; color:var(--text-muted); margin:0 0 14px 0;">
            Wähle eine oder mehrere Listen. Fragen, die in mehreren Listen stehen, kommen nur einmal dran.
          </p>
          <div class="targeted-list-options">
            ${defs.map(d => `
              <label class="targeted-list-option ${this.targetedLists[d.key] ? 'selected' : ''} ${d.numbers.length === 0 ? 'empty' : ''}">
                <input type="checkbox" ${this.targetedLists[d.key] ? 'checked' : ''}
                       onchange="app.toggleTargetedList('${d.key}', this.checked)" />
                <span class="targeted-list-text">
                  <strong>${d.label}</strong>
                  <span>${d.numbers.length === 0 ? 'Aktuell leer' : d.hint}</span>
                </span>
                <span class="targeted-list-count">${d.numbers.length}</span>
              </label>
            `).join('')}
          </div>
          <div class="targeted-list-total">
            Zusammen: <strong>${questions.length}</strong> Frage(n)${playCount < questions.length ? ` · davon ${playCount} in dieser Runde` : ''}
          </div>
          <div class="practice-options">
            ${this.renderPracticeLimitOption()}
            ${this.renderPracticeOrderOption('app.render(); app.openTargetedPracticeModal()')}
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
            <button class="btn btn-success" style="flex:2" onclick="app.startTargetedPractice()" ${questions.length === 0 ? 'disabled' : ''}>
              ▶ ${playCount} Frage(n) üben
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Hakt eine Liste an oder ab und zeichnet das Fenster neu
  toggleTargetedList(key, checked) {
    if (!(key in this.targetedLists)) return;
    this.targetedLists[key] = Boolean(checked);
    this.openTargetedPracticeModal();
  }

  // Startet die Übung mit den Fragen der angehakten Listen
  startTargetedPractice() {
    const profile = this.ensureActiveProfile();
    const catalog = this.getSelectedCatalog();
    if (!profile || !catalog) return;
    const { defs, questions } = this.getTargetedSelection(catalog, profile);
    if (questions.length === 0) return;
    const label = defs.filter(d => this.targetedLists[d.key]).map(d => d.label.replace(/^\S+\s/, '')).join(' + ');
    this.closeModal();
    this.startPractice(questions, `Gezielt: ${label}`, { useStartOptions: true });
  }

  // Stern-Button für die Merkliste
  renderBookmarkButton(catalogId, questionNumber) {
    const on = this.storage.isQuestionBookmarked(catalogId, questionNumber);
    return `
      <button type="button" class="bookmark-btn ${on ? 'active' : ''}" aria-pressed="${on}"
              data-cat-id="${this.escapeHtml(catalogId)}"
              onclick="app.toggleBookmark(this.dataset.catId, ${Number(questionNumber)})"
              title="${on ? 'Von der Merkliste entfernen' : 'Auf die Merkliste setzen'}">
        ${on ? '⭐ Gemerkt' : '☆ Merken'}
      </button>
    `;
  }

  // Setzt eine Frage auf die Merkliste oder nimmt sie herunter
  toggleBookmark(catalogId, questionNumber) {
    this.storage.toggleQuestionBookmark(catalogId, Number(questionNumber));
    this.render();
  }

  // Hinweis unter der Erklärung, solange die Erklärungen des Fragebogens nicht fachlich geprüft sind (#114)
  renderUnverifiedExplanationNote(catalogId) {
    if (this.storage.getCatalogById(catalogId)?.explanationsUnverified !== true) return '';
    const reportHint = this.storage.isPrivilegedDevice()
      ? '<br/>Fehler bitte über ⚠️ Fehler melden mit der Art „Erklärung“ mitteilen.'
      : '';
    return `<div class="explanation-unverified">ℹ️ Diese Erklärung wurde automatisch erstellt und ist noch nicht fachlich geprüft.${reportHint}</div>`;
  }

  // ==================== FEHLER IN FRAGEN MELDEN ====================

  // Button „⚠️ Fehler melden“ – nur auf Admin-, Partner- und Entwicklergeräten, nie für Teilnehmer
  renderReportButton(catalogId, questionNumber) {
    if (!this.storage.isPrivilegedDevice()) return '';
    const reported = Boolean(this.storage.getQuestionReportFor(catalogId, questionNumber));
    return `
      <button type="button" class="bookmark-btn report-btn ${reported ? 'active' : ''}"
              data-cat-id="${this.escapeHtml(catalogId)}"
              onclick="app.openQuestionReportModal(this.dataset.catId, ${Number(questionNumber)})"
              title="${reported ? 'Gespeicherte Meldung bearbeiten' : 'Fehler in dieser Frage melden'}">
        ${reported ? '⚠️ Gemeldet' : '⚠️ Fehler melden'}
      </button>
    `;
  }

  // Öffnet das Melde-Fenster; eine vorhandene Meldung zur Frage wird zum Bearbeiten geladen.
  // Fragebogen und Nummer werden hier festgehalten, damit das Speichern auch nach Ablauf der Prüfungszeit klappt.
  openQuestionReportModal(catalogId, questionNumber) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    const existing = this.storage.getQuestionReportFor(catalogId, questionNumber);
    const catalog = this.storage.getCatalogById(catalogId);
    const question = catalog?.questions?.find(q => Number(q.number) === Number(questionNumber));

    this.reportDraft = {
      catalogId,
      questionNumber: Number(questionNumber),
      catalogTitle: existing?.catalogTitle || catalog?.title || catalogId,
      questionText: question?.question || ''
    };
    const excerpt = existing?.questionExcerpt || this.reportDraft.questionText;
    const category = existing?.category || 'question';
    const timerRunning = this.session && this.session.mode === 'exam' && !this.session.finished && this.session.timeLimitSeconds > 0;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:460px;">
          <h3 style="margin:0 0 6px 0;">${existing ? '⚠️ Meldung bearbeiten' : '⚠️ Fehler melden'}</h3>
          <p style="margin:0 0 4px 0; font-size:0.86rem; font-weight:700;">
            ${this.escapeHtml(this.reportDraft.catalogTitle)} · Frage Nr. ${this.reportDraft.questionNumber}
          </p>
          ${excerpt ? `<p class="report-excerpt">„${this.escapeHtml(excerpt)}“</p>` : ''}
          ${timerRunning ? `<p style="margin:0 0 10px 0; font-size:0.8rem; color:var(--text-muted);">⏱ Die Prüfungszeit läuft weiter.</p>` : ''}
          <form onsubmit="event.preventDefault(); app.submitQuestionReport();">
            <div class="input-group" style="margin-bottom:12px;">
              <label for="report-category">Art des Fehlers</label>
              <select id="report-category" class="form-select">
                ${Object.entries(QUESTION_REPORT_CATEGORIES).map(([key, label]) => `
                  <option value="${key}" ${key === category ? 'selected' : ''}>${label}</option>
                `).join('')}
              </select>
            </div>
            <div class="input-group" style="margin-bottom:12px;">
              <label for="report-description">Was ist falsch?</label>
              <textarea id="report-description" class="form-textarea" rows="4" maxlength="${QUESTION_REPORT_MAX_LENGTH}"
                        placeholder="z. B. Tippfehler in Antwort B">${this.escapeHtml(existing?.description || '')}</textarea>
            </div>
            <p id="report-error" role="alert" style="display:none; margin:0 0 12px 0; font-size:0.86rem; font-weight:600; color:var(--danger-label);"></p>
            <div style="display:flex; gap:10px;">
              <button type="button" class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
              <button type="submit" class="btn btn-primary" style="flex:2">Speichern</button>
            </div>
          </form>
        </div>
      </div>
    `;
    setTimeout(() => document.getElementById('report-description')?.focus(), 0);
  }

  // Speichert die Meldung aus dem Melde-Fenster (ohne Beschreibung nur Hinweis)
  submitQuestionReport() {
    const draft = this.reportDraft;
    const descriptionInput = document.getElementById('report-description');
    const categoryInput = document.getElementById('report-category');
    if (!draft || !descriptionInput || !categoryInput) return;

    const result = this.storage.saveQuestionReport({
      ...draft,
      category: categoryInput.value,
      description: descriptionInput.value
    });
    if (!result.success) {
      const errorEl = document.getElementById('report-error');
      if (errorEl) {
        errorEl.textContent = result.error;
        errorEl.style.display = 'block';
      }
      descriptionInput.focus();
      return;
    }
    this.reportDraft = null;
    this.closeModal();
    this.render();
  }

  // Löscht eine Meldung nach Rückfrage (Admin-Reiter)
  confirmDeleteQuestionReport(reportId) {
    const report = this.storage.getQuestionReports().find(r => r.id === reportId);
    if (!report) return;
    if (!confirm(`Meldung zu „${report.catalogTitle}“, Frage ${report.questionNumber} wirklich löschen?`)) return;
    this.storage.deleteQuestionReport(reportId);
    this.render();
  }

  // Abschnitt „⚠️ Gemeldete Fehler“ im Admin-Reiter
  renderQuestionReportsCard() {
    const reports = this.storage.getQuestionReports();
    const unsentCount = reports.filter(r => !r.sentAt).length;

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">⚠️ Gemeldete Fehler</h3>
            <p class="card-subtitle">
              Fehler in Fragen, die auf diesem Gerät beim Üben, in der Prüfung oder in der Auswertung gemeldet wurden. Sende sie als Text an den Entwickler.
            </p>
          </div>
        </div>

        ${reports.length === 0 ? `
          <div style="padding:16px; background:var(--bg-subtle); border-radius:var(--radius-md); border:1px dashed var(--input-border); font-size:0.86rem; color:var(--text-muted);">
            Noch keine Fehler gemeldet.
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:10px; margin-bottom:14px;">
            ${reports.map(r => `
              <div class="report-item">
                <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap; align-items:center;">
                  <strong style="font-size:0.88rem;">${this.escapeHtml(r.catalogTitle)} · Frage ${Number(r.questionNumber)}</strong>
                  <span class="badge ${r.sentAt ? 'badge-green' : r.sharedAt ? 'badge-blue' : 'badge-slate'}">
                    ${r.sentAt ? `gesendet am ${this.escapeHtml(this.formatDate(r.sentAt))}` : r.sharedAt ? 'kopiert, nicht bestätigt' : 'noch nicht gesendet'}
                  </span>
                </div>
                <div style="font-size:0.8rem; color:var(--text-muted); margin:4px 0;">
                  Art: ${this.escapeHtml(QUESTION_REPORT_CATEGORIES[r.category] || QUESTION_REPORT_CATEGORIES.other)}
                </div>
                <div style="font-size:0.88rem; white-space:pre-wrap; overflow-wrap:anywhere;">${this.escapeHtml(r.description)}</div>
                <div style="display:flex; gap:8px; margin-top:8px;">
                  <button class="btn btn-outline btn-sm" data-cat-id="${this.escapeHtml(r.catalogId)}"
                          onclick="app.openQuestionReportModal(this.dataset.catId, ${Number(r.questionNumber)})">Bearbeiten</button>
                  <button class="btn btn-outline btn-sm" data-report-id="${this.escapeHtml(r.id)}"
                          onclick="app.confirmDeleteQuestionReport(this.dataset.reportId)">Löschen</button>
                </div>
              </div>
            `).join('')}
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button class="btn btn-navy btn-sm" onclick="app.sendQuestionReports(true)" ${unsentCount === 0 ? 'disabled' : ''}>
              📤 Neue Meldungen senden${unsentCount > 0 ? ` (${unsentCount})` : ''}
            </button>
            <button class="btn btn-outline btn-sm" onclick="app.sendQuestionReports(false)">
              Alle erneut senden
            </button>
          </div>
        `}
      </div>
    `;
  }

  // Öffnet das Sende-Fenster für neue bzw. alle Meldungen
  sendQuestionReports(onlyNew) {
    const reports = this.storage.getQuestionReports().filter(r => !onlyNew || !r.sentAt);
    if (reports.length === 0) return;
    this.pendingReportIds = reports.map(r => r.id);
    this.reportIncludeNames = true;
    this.reportSendStatus = '';
    this.showQuestionReportSendModal();
  }

  // Sende-Fenster: Vorschau mit wählbarer Namensangabe, Teilen bzw. Kopieren und Bestätigung.
  // Als gesendet gilt eine Meldung erst nach „Als gesendet markieren“, nicht schon nach Teilen oder Kopieren (#178).
  showQuestionReportSendModal() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot || !Array.isArray(this.pendingReportIds)) return;
    const ids = new Set(this.pendingReportIds);
    const reports = this.storage.getQuestionReports().filter(r => ids.has(r.id));
    const text = this.storage.buildQuestionReportMessage(reports, new Date(), { includeNames: this.reportIncludeNames });
    const canShare = Boolean(navigator.share);
    const canCopy = Boolean(navigator.clipboard && navigator.clipboard.writeText);
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeQuestionReportSendModal()">
        <div class="modal-box" style="max-width:480px;">
          <h3 style="margin:0 0 6px 0;">📤 Meldungen senden</h3>
          <p style="margin:0 0 10px 0; font-size:0.86rem; color:var(--text-muted);">
            ${canShare || canCopy
              ? 'Teile oder kopiere den Text und füge ihn in WhatsApp oder eine E-Mail ein. Ist die Nachricht verschickt, tippe auf „Als gesendet markieren“.'
              : 'Markiere den Text, kopiere ihn und füge ihn in WhatsApp oder eine E-Mail ein. Ist die Nachricht verschickt, tippe auf „Als gesendet markieren“.'}
          </p>
          <label style="display:flex; align-items:center; gap:8px; font-size:0.86rem; margin-bottom:8px; cursor:pointer;">
            <input type="checkbox" id="report-include-names" ${this.reportIncludeNames ? 'checked' : ''}
                   onchange="app.reportIncludeNames = this.checked; app.showQuestionReportSendModal();" />
            Profilnamen mitsenden
          </label>
          <textarea class="form-textarea" rows="10" readonly onfocus="this.select()" aria-label="Text der Meldungen">${this.escapeHtml(text)}</textarea>
          ${this.reportSendStatus ? `
            <p role="status" style="margin:8px 0 0 0; font-size:0.84rem; font-weight:700; color:var(--accent-text);">${this.escapeHtml(this.reportSendStatus)}</p>
          ` : ''}
          ${canShare || canCopy ? `
            <div style="display:flex; gap:10px; margin-top:12px;">
              ${canShare ? '<button class="btn btn-navy" style="flex:1" onclick="app.shareQuestionReports()">📤 Teilen</button>' : ''}
              ${canCopy ? '<button class="btn btn-outline" style="flex:1" onclick="app.copyQuestionReports()">📋 Kopieren</button>' : ''}
            </div>
          ` : ''}
          <div style="display:flex; gap:10px; margin-top:10px;">
            <button class="btn btn-outline" style="flex:1" onclick="app.closeQuestionReportSendModal()">Schließen</button>
            <button class="btn btn-primary" style="flex:2" onclick="app.confirmQuestionReportsSent()">Als gesendet markieren</button>
          </div>
        </div>
      </div>
    `;
  }

  // Schließt das Sende-Fenster und zeichnet die Liste neu, damit der Status „kopiert, nicht bestätigt“ sichtbar wird
  closeQuestionReportSendModal() {
    this.pendingReportIds = null;
    this.closeModal();
    this.render();
  }

  // Liefert den Text des Sende-Fensters (mit oder ohne Profilnamen)
  getPendingQuestionReportText() {
    const ids = new Set(this.pendingReportIds || []);
    const reports = this.storage.getQuestionReports().filter(r => ids.has(r.id));
    return this.storage.buildQuestionReportMessage(reports, new Date(), { includeNames: this.reportIncludeNames });
  }

  // Teilen-Menü (Handy); ein Abbruch ändert nichts, Erfolg setzt nur den Zwischenstand „geteilt“
  async shareQuestionReports() {
    try {
      await navigator.share({ title: 'LÖSCHSTOFF ACADEMY – Fehlermeldungen', text: this.getPendingQuestionReportText() });
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      this.reportSendStatus = 'Teilen ist nicht möglich. Kopiere den Text stattdessen.';
      this.showQuestionReportSendModal();
      return;
    }
    this.storage.markQuestionReportsShared(this.pendingReportIds);
    this.reportSendStatus = 'Geteilt. Ist die Nachricht verschickt, tippe auf „Als gesendet markieren“.';
    this.showQuestionReportSendModal();
  }

  // Zwischenablage; Erfolg setzt nur den Zwischenstand „kopiert“
  async copyQuestionReports() {
    try {
      await navigator.clipboard.writeText(this.getPendingQuestionReportText());
    } catch (_) {
      this.reportSendStatus = 'Kopieren ist nicht möglich. Markiere den Text und kopiere ihn selbst.';
      this.showQuestionReportSendModal();
      return;
    }
    this.storage.markQuestionReportsShared(this.pendingReportIds);
    this.reportSendStatus = 'Text kopiert. Füge ihn in WhatsApp oder eine E-Mail ein und tippe danach auf „Als gesendet markieren“.';
    this.showQuestionReportSendModal();
  }

  // Markiert die im Sende-Fenster gezeigten Meldungen als gesendet
  confirmQuestionReportsSent() {
    if (Array.isArray(this.pendingReportIds)) {
      this.storage.markQuestionReportsSent(this.pendingReportIds);
    }
    this.pendingReportIds = null;
    this.closeModal();
    this.render();
  }

  // Zieht zufällig count Fragen; inhaltlich gleiche Fragen (gleicher Text, gleiche Antworten, gleiches Bild) nur einmal,
  // auch wenn der Fragebogen sie doppelt enthält (z. B. wie im Papierbogen).
  // Reichen die verschiedenen Fragen nicht, wird mit Dubletten aufgefüllt, damit die angekündigte Zahl stimmt (#170).
  pickUniqueQuestions(questions, count) {
    const norm = s => String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
    const seen = new Set();
    const picked = [];
    const duplicates = [];
    for (const q of this.shuffleArray(questions)) {
      if (picked.length >= count) break;
      const key = norm(q.question) + '|' + (q.answers || []).map(a => norm(a.text)).sort().join('#') + '|' + String(q.image || '');
      if (seen.has(key)) {
        duplicates.push(q);
        continue;
      }
      seen.add(key);
      picked.push(q);
    }
    while (picked.length < count && duplicates.length) picked.push(duplicates.shift());
    return this.shuffleArray(picked);
  }

  // Startet eine Prüfung mit zufälligen Fragen nach den Prüfungsbedingungen des Fragebogens
  startExam() {
    const profile = this.ensureActiveProfile();
    if (!profile) return;

    const catalog = this.getSelectedCatalog();
    if (!catalog || !catalog.questions.length) {
      alert('Dieser Fragebogen enthält noch keine Fragen.');
      return;
    }

    const desiredCount = Math.min(
      Number(catalog.examConfig?.questionCount) || 50,
      catalog.questions.length
    );
    const passPercentage = Number(catalog.examConfig?.passPercentage) || 75;
    const timeLimitMinutes = Number(catalog.examConfig?.timeLimitMinutes) || 0;

    this.storage.markCatalogOpened(catalog.id);
    const randomQuestions = this.pickUniqueQuestions(catalog.questions, desiredCount);

    const items = randomQuestions.map(q => {
      const shuffledAnswers = this.shuffleArray(
        q.answers.map((a, idx) => ({
          id: 'ans_' + idx,
          text: a.text,
          isCorrect: Boolean(a.isCorrect),
          selected: false
        }))
      );
      return {
        questionNumber: q.number,
        question: q.question,
        explanation: q.explanation || '',
        image: q.image || '',
        answers: shuffledAnswers
      };
    });

    // Sitzung anlegen; mit Zeitlimit läuft der Timer über den Endzeitpunkt
    this.stopTimer();
    const timeLimitSeconds = timeLimitMinutes > 0 ? timeLimitMinutes * 60 : 0;
    const now = Date.now();
    this.session = {
      mode: 'exam',
      profileId: profile.id,
      catalogId: catalog.id,
      catalogHash: this.storage.getCatalogQuestionsHash(catalog),
      catalogTitle: catalog.title,
      modeLabel: `Prüfung (${randomQuestions.length} Fragen, mind. ${passPercentage}%)`,
      passPercentage,
      timeLimitSeconds,
      remainingSeconds: timeLimitSeconds,
      endTimestamp: timeLimitSeconds > 0 ? now + timeLimitSeconds * 1000 : 0,
      startedAt: now,
      currentIndex: 0,
      items,
      finished: false
    };

    this.startExamTimer();
    this.persistSession();

    this.lastResult = null;
    window.scrollTo({ top: 0, behavior: this.scrollBehavior() });
    this.render();
  }

  // Aktualisiert die Restzeit aus dem Endzeitpunkt (stimmt auch nach Pausen im Hintergrund) und wertet bei 0 aus
  syncExamTimer() {
    if (!this.session || this.session.mode !== 'exam' || this.session.finished) {
      this.stopTimer();
      return;
    }
    if (this.session.endTimestamp > 0) {
      this.session.remainingSeconds = Math.max(0, Math.ceil((this.session.endTimestamp - Date.now()) / 1000));
    }
    const timerEl = document.getElementById('exam-timer-display');
    if (timerEl) {
      timerEl.textContent = '⏱ ' + this.formatSeconds(Math.max(0, this.session.remainingSeconds));
    }
    if (this.session.remainingSeconds <= 0) {
      this.stopTimer();
      alert('Die Prüfungszeit ist abgelaufen! Deine Prüfung wird jetzt ausgewertet.');
      this.finishExam(true);
    }
  }

  // Startet den Prüfungs-Timer, wenn die Prüfung ein Zeitlimit hat
  startExamTimer() {
    this.stopTimer();
    if (this.session && this.session.timeLimitSeconds > 0) {
      this.timerInterval = setInterval(() => {
        this.syncExamTimer();
      }, 1000);
    }
  }

  // Hält den Prüfungs-Timer an
  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  // ==================== UNTERBROCHENE RUNDE FORTSETZEN ====================

  // Sichert die laufende Runde unter dem Profil: Fragen, Antwort-Reihenfolge, Auswahl, Position, Endzeitpunkt.
  // Der Lernstand wird dabei nicht geschrieben.
  persistSession() {
    const s = this.session;
    if (!s || s.finished || !s.profileId) return;
    const chosenKey = s.mode === 'practice' ? 'clicked' : 'selected';
    this.storage.saveRunningSession(s.profileId, {
      mode: s.mode,
      catalogId: s.catalogId,
      catalogHash: s.catalogHash,
      catalogTitle: s.catalogTitle,
      modeLabel: s.modeLabel,
      passPercentage: s.passPercentage || 0,
      timeLimitSeconds: s.timeLimitSeconds || 0,
      endTimestamp: s.endTimestamp || 0,
      startedAt: s.startedAt,
      currentIndex: s.currentIndex,
      items: s.items.map(it => ({
        n: it.questionNumber,
        order: it.answers.map(a => Number(String(a.id).replace('ans_', ''))),
        chosen: it.answers.map((a, i) => (a[chosenKey] ? i : -1)).filter(i => i >= 0),
        wrong: it.hadWrongClick === true,
        mistake: it.mistakeRecorded === true,
        done: it.completed === true,
        recorded: it.recordedInStorage === true
      }))
    });
  }

  // Liefert die gesicherte Runde des aktiven Profils und ob sie noch zum Fragebogen passt
  getResumableSession() {
    const profile = this.storage.getActiveProfile();
    const saved = profile ? this.storage.getRunningSession(profile.id) : null;
    if (!saved) return null;
    const catalog = this.storage.getCatalogById(saved.catalogId);
    const fits = Boolean(catalog && this.getVisibleCatalogs().some(c => c.id === catalog.id) &&
      this.storage.getCatalogQuestionsHash(catalog) === saved.catalogHash);
    return { profileId: profile.id, saved, catalog, fits };
  }

  // Baut aus einer gesicherten Runde wieder eine Sitzung; null, wenn eine Frage fehlt
  restoreSessionFrom(saved, catalog, profileId) {
    const byNumber = new Map(catalog.questions.map(q => [q.number, q]));
    const items = [];
    for (const it of saved.items) {
      const q = byNumber.get(it.n);
      if (!q || !Array.isArray(it.order) || it.order.some(i => !q.answers[i])) return null;
      const chosen = new Set(it.chosen || []);
      const answers = it.order.map((idx, pos) => {
        const a = { id: 'ans_' + idx, text: q.answers[idx].text, isCorrect: Boolean(q.answers[idx].isCorrect) };
        a[saved.mode === 'practice' ? 'clicked' : 'selected'] = chosen.has(pos);
        return a;
      });
      const item = { questionNumber: q.number, question: q.question, explanation: q.explanation || '', image: q.image || '', answers };
      if (saved.mode === 'practice') {
        Object.assign(item, { hadWrongClick: it.wrong === true, mistakeRecorded: it.mistake === true, completed: it.done === true, recordedInStorage: it.recorded === true });
      }
      items.push(item);
    }
    if (items.length === 0) return null;
    const timeLimitSeconds = Number(saved.timeLimitSeconds) || 0;
    const endTimestamp = Number(saved.endTimestamp) || 0;
    return {
      mode: saved.mode === 'exam' ? 'exam' : 'practice',
      profileId,
      catalogId: catalog.id,
      catalogHash: saved.catalogHash,
      catalogTitle: catalog.title,
      modeLabel: saved.modeLabel || '',
      passPercentage: Number(saved.passPercentage) || 0,
      timeLimitSeconds,
      remainingSeconds: endTimestamp > 0 ? Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000)) : timeLimitSeconds,
      endTimestamp,
      startedAt: Number(saved.startedAt) || Date.now(),
      currentIndex: Math.min(Math.max(0, Number(saved.currentIndex) || 0), items.length - 1),
      items,
      finished: false
    };
  }

  // Setzt die unterbrochene Runde fort. Die Prüfungszeit läuft ab dem ursprünglichen Endzeitpunkt weiter;
  // ist sie inzwischen abgelaufen, wird direkt ausgewertet.
  resumeRunningSession() {
    const info = this.getResumableSession();
    if (!info) return;
    const session = info.fits ? this.restoreSessionFrom(info.saved, info.catalog, info.profileId) : null;
    if (!session) {
      this.storage.clearRunningSession(info.profileId);
      alert('Der Fragebogen wurde inzwischen geändert oder gelöscht. Die unterbrochene Runde wurde verworfen.');
      this.render();
      return;
    }
    this.selectedCatalogId = session.catalogId;
    this.currentTab = 'home';
    this.lastResult = null;
    this.session = session;
    if (session.mode === 'exam' && session.endTimestamp > 0 && session.endTimestamp <= Date.now()) {
      alert('Die Prüfungszeit ist während der Unterbrechung abgelaufen. Deine Prüfung wird jetzt ausgewertet.');
      this.finishExam(true);
      return;
    }
    if (session.mode === 'exam') this.startExamTimer();
    window.scrollTo({ top: 0, behavior: this.scrollBehavior() });
    this.render();
    this.scrollToQuestionCard();
  }

  // Verwirft die unterbrochene Runde nach Rückfrage; der Lernstand bleibt unverändert
  discardRunningSession() {
    const info = this.getResumableSession();
    if (!info) return;
    const what = info.saved.mode === 'exam' ? 'Prüfung' : 'Übung';
    if (info.fits && !confirm(`Unterbrochene ${what} wirklich verwerfen?`)) return;
    this.storage.clearRunningSession(info.profileId);
    this.render();
  }

  // Wertet beim Start eine Prüfung aus, deren Zeit während der Unterbrechung abgelaufen ist
  finishExpiredRunningExam() {
    if (this.session || this.isAppLockActive() || !this.storage.isDeviceAuthorized()) return;
    const info = this.getResumableSession();
    if (!info || !info.fits || info.saved.mode !== 'exam') return;
    const end = Number(info.saved.endTimestamp) || 0;
    if (end > 0 && end <= Date.now()) this.resumeRunningSession();
  }

  // Karte auf der Startseite: unterbrochene Runde fortsetzen oder verwerfen
  renderResumeSessionCard() {
    if (this.session) return '';
    const info = this.getResumableSession();
    if (!info) return '';
    const saved = info.saved;
    const what = saved.mode === 'exam' ? 'Prüfung' : 'Übung';
    if (!info.fits) {
      return `
        <div class="card" role="status" style="border:2px solid var(--exam-border);">
          <p style="margin:0 0 12px 0; font-weight:700;">⚠️ Deine unterbrochene ${what} passt nicht mehr zum Fragebogen, weil er geändert oder gelöscht wurde.</p>
          <button class="btn btn-outline btn-block" onclick="app.discardRunningSession()">OK, verwerfen</button>
        </div>
      `;
    }
    const total = saved.items.length;
    const answered = saved.items.filter(it => (it.chosen || []).length > 0).length;
    const end = Number(saved.endTimestamp) || 0;
    const timeText = end > 0
      ? ` · Restzeit ${this.formatSeconds(Math.max(0, Math.ceil((end - Date.now()) / 1000)))}`
      : '';
    return `
      <div class="card" role="status" style="border:2px solid var(--exam-border);">
        <h3 style="margin:0 0 4px 0; font-size:1.05rem;">⏸ Unterbrochene ${what}</h3>
        <p style="margin:0 0 12px 0; font-size:0.9rem; color:var(--text-muted);">
          ${this.escapeHtml(info.catalog.title)} · Frage ${Math.min(total, (Number(saved.currentIndex) || 0) + 1)} von ${total} · ${answered} beantwortet${timeText}
        </p>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-outline" style="flex:1; white-space:nowrap;" onclick="app.discardRunningSession()">🗑 Verwerfen</button>
          <button class="btn btn-success" style="flex:1; white-space:nowrap;" onclick="app.resumeRunningSession()">▶ Fortsetzen</button>
        </div>
      </div>
    `;
  }

  // ==================== BEDIENUNG IN ÜBUNG UND PRÜFUNG ====================

  // Antwort antippen. Übung: sofort auswerten, Frage ist fertig, wenn alle richtigen Antworten getippt sind.
  // Prüfung: Antwort nur an- oder abwählen, ausgewertet wird erst bei der Abgabe.
  handleAnswerClick(answerIndex) {
    if (!this.session || this.session.finished) return;
    const currentItem = this.session.items[this.session.currentIndex];
    if (!currentItem) return;
    const ans = currentItem.answers[answerIndex];
    if (!ans) return;

    if (this.session.mode === 'practice') {
      if (currentItem.completed || ans.clicked) return;
      ans.clicked = true;

      if (!ans.isCorrect) {
        currentItem.hadWrongClick = true;
        // Fehler sofort auf die Fehlerliste setzen (auch bei späterem Abbruch), nur einmal pro Frage.
        if (!currentItem.mistakeRecorded) {
          currentItem.mistakeRecorded = true;
          this.storage.recordQuestionResult(this.session.catalogId, currentItem.questionNumber, {
            correct: false,
            countAsPracticed: false
          });
        }
      }

      const allCorrectClicked = currentItem.answers
        .filter(a => a.isCorrect)
        .every(a => a.clicked);

      if (allCorrectClicked) {
        currentItem.completed = true;
      }
    } else {
      ans.selected = !ans.selected;
    }
    this.persistSession();
    this.renderQuizKeepingPosition(`.answer-slot[data-answer-index="${answerIndex}"]`);
  }

  // Zeichnet die laufende Runde neu, ohne dass Ansicht, Nummernleiste oder Fokus springen (#172)
  renderQuizKeepingPosition(focusSelector) {
    const scrollY = window.scrollY;
    this.render();
    window.scrollTo({ top: scrollY, behavior: 'instant' });
    this.keepCurrentPillVisible();
    const target = focusSelector && document.querySelector(focusSelector);
    if (target) target.focus({ preventScroll: true });
  }

  // Schiebt die Nummernleiste der Prüfung so, dass die aktuelle Nummer mittig sichtbar ist (ohne Animation)
  keepCurrentPillVisible() {
    const strip = document.querySelector('.exam-nav-strip');
    const pill = strip && strip.querySelector('.exam-q-pill.current');
    if (!pill) return;
    strip.scrollLeft = Math.max(0, pill.offsetLeft - strip.offsetLeft - (strip.clientWidth - pill.offsetWidth) / 2);
  }

  // Weiter zur nächsten Frage; nach der letzten Frage folgt die Auswertung
  nextQuestion() {
    if (!this.session) return;
    const item = this.session.items[this.session.currentIndex];

    if (this.session.mode === 'practice') {
      if (!item.completed) return;
      // Als geübt zählt die Frage erst bei „Weiter“ bzw. „Auswertung anzeigen“.
      if (!item.recordedInStorage) {
        item.recordedInStorage = true;
        this.storage.recordQuestionResult(this.session.catalogId, item.questionNumber, {
          correct: !item.hadWrongClick,
          countAsPracticed: true
        });
      }
    }

    if (this.session.currentIndex < this.session.items.length - 1) {
      this.session.currentIndex++;
      this.persistSession();
      this.render();
      this.scrollToQuestionCard();
    } else {
      if (this.session.mode === 'practice') {
        this.finishPractice();
      } else {
        this.finishExam(false);
      }
    }
  }

  // Zurück zur vorherigen Frage
  prevQuestion() {
    if (!this.session) return;
    if (this.session.currentIndex > 0) {
      this.session.currentIndex--;
      this.persistSession();
      this.render();
      this.scrollToQuestionCard();
    }
  }

  // Springt direkt an den Anfang der Fragen-Karte (unterhalb des festen roten Kopfes).
  // Der Fokus geht auf den Fragetext, damit Tastatur und Screenreader bei der neuen Frage weitermachen (#172).
  scrollToQuestionCard() {
    const card = document.querySelector('.question-card');
    if (!card) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    const header = document.querySelector('.app-header');
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    const targetTop = Math.max(0, window.scrollY + card.getBoundingClientRect().top - headerHeight - 12);
    window.scrollTo({ top: targetTop, behavior: 'instant' });
    this.keepCurrentPillVisible();
    card.querySelector('.question-text')?.focus({ preventScroll: true });
  }

  // Springt in der Prüfung direkt zu einer Frage
  jumpToQuestion(index) {
    if (!this.session || this.session.mode !== 'exam') return;
    if (index >= 0 && index < this.session.items.length) {
      this.session.currentIndex = index;
      this.persistSession();
      // Position halten, damit die Leiste im Blick bleibt; Fokus auf die gewählte Nummer
      this.renderQuizKeepingPosition('.exam-q-pill.current');
    }
  }

  // Beendet die Übung: richtig ist eine Frage nur ohne Fehlversuch; Ergebnis im Verlauf speichern
  finishPractice() {
    if (!this.session) return;
    this.session.finished = true;

    const catalog = this.storage.getCatalogById(this.session.catalogId);
    const passPercentage = Number(catalog?.examConfig?.passPercentage) || 75;
    // Klicks lassen sich nicht zurücknehmen: „alle richtigen ohne Fehlversuch“ = genau die richtigen angetippt
    const score = scoreQuestions(
      this.session.items.map(item => item.answers.map(a => ({ isCorrect: a.isCorrect, chosen: a.clicked }))),
      passPercentage
    );

    const evaluatedItems = this.session.items.map((item, i) => {
      const isCorrect = score.results[i];
      return {
        questionNumber: item.questionNumber,
        question: item.question,
        explanation: item.explanation,
        isCorrect,
        answers: item.answers.map(a => ({
          idx: Number(String(a.id).replace('ans_', '')),
          text: a.text,
          isCorrect: a.isCorrect,
          userSelected: a.clicked
        }))
      };
    });

    const resultObj = {
      mode: 'practice',
      catalogId: this.session.catalogId,
      catalogTitle: this.session.catalogTitle,
      modeLabel: this.session.modeLabel,
      totalQuestions: score.total,
      correctCount: score.correctCount,
      wrongCount: score.total - score.correctCount,
      percentage: score.percentage,
      passPercentage,
      passed: score.passed,
      durationSeconds: Math.round((Date.now() - this.session.startedAt) / 1000),
      items: evaluatedItems
    };

    this.storage.recordSessionHistory(resultObj);
    this.storage.clearRunningSession(this.session.profileId);
    this.lastResult = resultObj;
    this.resultFilter = 'all';
    this.session = null;
    window.scrollTo({ top: 0, behavior: this.scrollBehavior() });
    this.render();
  }

  // Gibt die Prüfung ab (nach Rückfrage, bei Zeitablauf ohne) und wertet aus.
  // Richtig ist eine Frage nur, wenn genau die richtigen Antworten gewählt sind.
  finishExam(forceSubmit = false) {
    if (!this.session || this.session.mode !== 'exam') return;

    if (!forceSubmit) {
      const unansweredCount = this.session.items.filter(
        it => !it.answers.some(a => a.selected)
      ).length;
      const confirmMsg = unansweredCount > 0
        ? `Du hast noch ${unansweredCount} Frage(n) nicht beantwortet. Möchtest du die Prüfung trotzdem jetzt abgeben und auswerten?`
        : 'Möchtest du die Prüfung jetzt verbindlich abgeben und auswerten?';
      if (!confirm(confirmMsg)) return;
    }

    this.stopTimer();
    this.session.finished = true;

    const passPercentage = this.session.passPercentage || 75;
    const score = scoreQuestions(
      this.session.items.map(item => item.answers.map(a => ({ isCorrect: a.isCorrect, chosen: a.selected }))),
      passPercentage
    );

    // Lernstand je Frage: Unbeantwortete Fragen zählen als Fehler, aber nicht als geübt.
    const questionResults = this.session.items.map((item, i) => ({
      questionNumber: item.questionNumber,
      correct: score.results[i],
      countAsPracticed: item.answers.some(a => a.selected)
    }));

    const evaluatedItems = this.session.items.map((item, i) => {
      const isCorrect = score.results[i];
      return {
        questionNumber: item.questionNumber,
        question: item.question,
        explanation: item.explanation,
        isCorrect,
        answers: item.answers.map(a => ({
          idx: Number(String(a.id).replace('ans_', '')),
          text: a.text,
          isCorrect: a.isCorrect,
          userSelected: a.selected
        }))
      };
    });

    const resultObj = {
      mode: 'exam',
      catalogId: this.session.catalogId,
      catalogTitle: this.session.catalogTitle,
      modeLabel: this.session.modeLabel,
      totalQuestions: score.total,
      correctCount: score.correctCount,
      wrongCount: score.total - score.correctCount,
      percentage: score.percentage,
      passPercentage,
      passed: score.passed,
      durationSeconds: Math.round((Date.now() - this.session.startedAt) / 1000),
      items: evaluatedItems
    };

    // Lernstand und Verlauf in einem Schreibvorgang; bei vollem Speicher wird das Ergebnis trotzdem gezeigt
    const saved = this.storage.recordExamSubmission(this.session.catalogId, questionResults, resultObj);
    this.pendingExamSave = saved ? null : { catalogId: this.session.catalogId, questionResults, resultObj };
    // Die Abgabe ist erfolgt (das Ergebnis bleibt bei Speicherproblemen in pendingExamSave), die Runde ist vorbei
    this.storage.clearRunningSession(this.session.profileId);
    this.lastResult = resultObj;
    this.resultFilter = 'all';
    this.session = null;
    window.scrollTo({ top: 0, behavior: this.scrollBehavior() });
    this.render();
  }

  // Speichert eine Prüfungsabgabe erneut, die wegen vollem Speicher nicht gespeichert wurde
  retryExamSave() {
    const pending = this.pendingExamSave;
    if (!pending) return;
    if (this.storage.recordExamSubmission(pending.catalogId, pending.questionResults, pending.resultObj)) {
      this.pendingExamSave = null;
    } else {
      if (!this.storage.profileConflict) {
        alert('Der Speicher ist noch immer voll. Bitte nicht benötigte lokale Daten oder alte Profile entfernen und dann erneut speichern.');
      }
    }
    this.render();
  }

  // Übt die falschen Fragen der gerade angezeigten Auswertung noch einmal
  retryWrongQuestionsFromResult() {
    if (!this.lastResult) return;
    const catalog = this.storage.getCatalogById(this.lastResult.catalogId);
    if (!catalog) return;

    const wrongNums = new Set(
      this.lastResult.items.filter(i => !i.isCorrect).map(i => i.questionNumber)
    );
    const wrongQuestions = catalog.questions.filter(q => wrongNums.has(q.number));
    if (wrongQuestions.length === 0) return;

    this.selectedCatalogId = catalog.id;
    this.startPractice(wrongQuestions, `Wiederholung (${wrongQuestions.length} falsche Fragen)`);
  }

  // Übt alle Fragen der Fehlerliste eines Fragebogens
  startWrongQuestionsPractice(catalogId = this.selectedCatalogId) {
    const profile = this.ensureActiveProfile();
    if (!profile) return;
    const catalog = this.storage.getCatalogById(catalogId);
    if (!catalog) return;
    const stats = this.storage.getCatalogStatsForProfile(catalog.id, profile);
    const wrongNums = new Set(stats.wrongQuestionNumbers);
    const wrongQuestions = catalog.questions.filter(q => wrongNums.has(q.number));
    if (wrongQuestions.length === 0) {
      alert('Super! Du hast aktuell keine offenen Fehlerfragen in diesem Fragebogen.');
      return;
    }
    this.selectedCatalogId = catalog.id;
    this.currentTab = 'home';
    this.startPractice(wrongQuestions, `Problemfragen (${wrongQuestions.length} Fehler)`);
  }

  // Fragt nach, ob der Lernstand eines Fragebogens zurückgesetzt werden soll (mit oder ohne Merkliste)
  confirmResetCatalogProgress(catalogId) {
    const profile = this.storage.getActiveProfile();
    const modalRoot = document.getElementById('modal-root');
    if (!profile || !modalRoot) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:420px;">
          <h3 style="margin:0 0 8px 0;">Fortschritt zurücksetzen?</h3>
          <p style="font-size:0.86rem; color:var(--text-muted); margin:0 0 14px 0;">
            Lernstand und Verlauf von <strong>${this.escapeHtml(profile.name)}</strong> für diesen Fragebogen werden gelöscht.
          </p>
          <label class="targeted-list-option" style="margin-bottom:16px;">
            <input type="checkbox" id="reset-clear-bookmarks" />
            <span class="targeted-list-text">
              <strong>⭐ Merkliste ebenfalls leeren</strong>
              <span>Ohne Haken bleiben deine gemerkten Fragen erhalten.</span>
            </span>
          </label>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
            <button class="btn btn-danger-outline" style="flex:2" data-cat-id="${this.escapeHtml(catalogId)}"
                    onclick="app.resetCatalogProgress(this.dataset.catId, document.getElementById('reset-clear-bookmarks').checked)">
              Zurücksetzen
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Setzt den Lernstand eines Fragebogens zurück
  resetCatalogProgress(catalogId, clearBookmarks) {
    this.storage.resetProfileCatalogProgress(catalogId, { keepBookmarks: !clearBookmarks });
    this.closeModal();
    this.render();
  }

  // Löscht ein Profil nach Rückfrage (das letzte Profil bleibt)
  confirmDeleteProfile(profileId) {
    const prof = this.storage.getProfiles().find(p => p.id === profileId);
    if (!prof || this.storage.getProfiles().length <= 1) return;
    if (!confirm(`Profil „${prof.name}“ wirklich löschen?`)) return;
    this.storage.deleteProfile(profileId);
    this.render();
  }

  // Löscht einen Fragebogen nach Rückfrage (Entwickler-Bereich)
  confirmDeleteCatalog(catalogId) {
    const cat = this.storage.getCatalogs().find(c => c.id === catalogId);
    if (!cat) return;
    if (!confirm(`Fragebogen „${cat.title}“ wirklich komplett löschen?`)) return;
    this.storage.deleteCatalog(catalogId);
    this.devEditingCatalogId = this.storage.getCatalogs()[0]?.id;
    this.render();
  }

  // Löscht ein Dokument nach Rückfrage über den lokalen Server, samt Offline-Fassung (die PDF kommt nach docs/archiv/)
  async confirmDeleteDocument(docId) {
    const doc = this.storage.getDocumentById(docId);
    if (!doc) return;
    const isLocalPdf = this.isLocalPdfDoc(doc);
    const question = isLocalPdf
      ? `Dokument „${doc.title}“ und PDF-Datei wirklich löschen? Die PDF wird nach docs/archiv/ verschoben.`
      : `Dokument „${doc.title}“ wirklich löschen?`;
    if (!confirm(question)) return;
    const result = await this.storage.deleteDocument(docId);
    if (!result.ok) {
      alert(`Löschen fehlgeschlagen. Läuft START_APP.bat? (Fehler: ${result.error})`);
      return;
    }
    if (isLocalPdf) {
      this.removeDocOffline(doc.url);
    }
    this.render();
  }

  // ==================== FENSTER NEUES PROFIL (OHNE DIENSTGRAD) ====================

  // Öffnet das Fenster "+ Neues Profil" mit zufällig vorgewählter Farbe,
  // mit profileId dasselbe Fenster zum Ändern von Name und Farbe (#191)
  openCreateProfileModal(profileId = null) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    const editProfile = profileId ? this.storage.getProfiles().find(p => p.id === profileId) : null;
    if (profileId && !editProfile) return;

    const AVATAR_COLORS = window.PROFILE_PICKER_COLORS;
    // Alte Profile können eine Farbe außerhalb der Auswahl haben; dann ist keine Farbe markiert, bis eine gewählt wird
    const selectedColor = editProfile
      ? editProfile.color
      : AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
    const idArg = editProfile ? `'${this.escapeHtml(editProfile.id)}'` : '';

    // Die gewählte Farbe liegt in window._pickedProfileColor für confirmCreateProfile
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box">
          <h3 style="margin:0 0 6px 0; font-size:1.2rem;">${editProfile ? '✏️ Profil bearbeiten' : '👤 Neues Profil anlegen'}</h3>
          <p style="margin:0 0 16px 0; font-size:0.86rem; color:var(--text-muted);">
            ${editProfile
              ? 'Ändere Name und Farbe. Lernstand und Verlauf bleiben erhalten.'
              : 'Lege dein persönliches Profil an, um deinen individuellen Lernfortschritt und deine Prüfungsergebnisse zu speichern.'}
          </p>
          <div class="input-group" style="margin-bottom:14px;">
            <label for="new-profile-name">Profilname</label>
            <input type="text" id="new-profile-name" class="form-input" placeholder="z. B. Max Mustermann" maxlength="60" autofocus
                   value="${editProfile ? this.escapeHtml(editProfile.name) : ''}"
                   onkeydown="if(event.key==='Enter') app.confirmCreateProfile(${idArg})" />
          </div>
          <div class="input-group" style="margin-bottom:18px;">
            ${this.renderColorRadios('new-profile-color', AVATAR_COLORS, selectedColor, 'window._pickedProfileColor = this.value;')}
          </div>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
            <button class="btn btn-primary" style="flex:2" onclick="app.confirmCreateProfile(${idArg})">${editProfile ? 'Speichern' : 'Profil erstellen'}</button>
          </div>
        </div>
      </div>
    `;
    window._pickedProfileColor = selectedColor;
    setTimeout(() => document.getElementById('new-profile-name')?.focus(), 50);
  }

  // Legt das Profil aus dem Fenster an bzw. speichert Name und Farbe eines vorhandenen Profils
  confirmCreateProfile(profileId = null) {
    const nameInput = document.getElementById('new-profile-name');
    const name = nameInput?.value.trim();
    if (!name) {
      alert('Bitte gib einen Namen für das Profil ein.');
      nameInput?.focus();
      return;
    }
    const color = window._pickedProfileColor || '#DC2626';
    if (profileId) {
      this.storage.updateProfile(profileId, { name, color });
    } else {
      this.storage.createProfile(name, color);
    }
    this.closeModal();
    this.render();
  }

  // Schließt das offene Fenster
  closeModal() {
    const modalRoot = document.getElementById('modal-root');
    if (modalRoot) modalRoot.innerHTML = '';
  }

  // ==================== BARRIEREFREIHEIT: FENSTER, FORMULARE, BEWEGUNG (#173) ====================

  // Beobachtet Fenster und Ansicht: jedes Fenster wird als Dialog ausgezeichnet und bekommt den Fokus,
  // Beschriftungen werden mit ihren Feldern verbunden. So brauchen die einzelnen Fenster keinen eigenen Code.
  setupAccessibilityObservers() {
    if (typeof MutationObserver === 'undefined') return;
    const modalRoot = document.getElementById('modal-root');
    const appRoot = document.getElementById('app-root');
    if (modalRoot) new MutationObserver(() => this.onModalChanged(modalRoot)).observe(modalRoot, { childList: true });
    if (appRoot) {
      new MutationObserver(() => {
        this.linkFormLabels(appRoot);
        this.keepActiveNavVisible();
      }).observe(appRoot, { childList: true });
    }
  }

  // Fenster geöffnet, neu gezeichnet oder geschlossen
  onModalChanged(modalRoot) {
    this.syncBackSteps();
    const box = modalRoot.querySelector('.modal-box');
    if (!box) {
      this.restoreModalFocus();
      return;
    }
    // Auslöser nur beim ersten Öffnen merken, nicht beim Neuzeichnen desselben Fensters
    const active = document.activeElement;
    if (!this.modalReturnFocus && active && active !== document.body && !modalRoot.contains(active)) {
      this.modalReturnFocus = { el: active, id: active.id, onclick: active.getAttribute('onclick'), text: active.textContent };
    }
    box.setAttribute('role', box.getAttribute('role') || 'dialog');
    box.setAttribute('aria-modal', 'true');
    if (!box.hasAttribute('aria-label') && !box.hasAttribute('aria-labelledby')) {
      const heading = box.querySelector('h1, h2, h3');
      if (heading) {
        heading.id = heading.id || 'modal-title';
        box.setAttribute('aria-labelledby', heading.id);
      }
    }
    this.linkFormLabels(box);
    if (box.contains(document.activeElement)) return;
    const previousId = this.modalFocusId && document.getElementById(this.modalFocusId);
    const target = (previousId && box.contains(previousId) && previousId) ||
      box.querySelector('[autofocus]') ||
      this.getFocusableElements(box).find(el => !el.matches('button, [role="button"]')) ||
      this.getFocusableElements(box)[0];
    if (target) {
      target.focus({ preventScroll: true });
    } else {
      box.setAttribute('tabindex', '-1');
      box.focus({ preventScroll: true });
    }
  }

  // Bringt den Fokus nach dem Schließen zum Auslöser zurück; wurde er neu gezeichnet, zu seinem Nachfolger
  restoreModalFocus() {
    const ret = this.modalReturnFocus;
    this.modalReturnFocus = null;
    this.modalFocusId = null;
    if (!ret) return;
    let el = ret.el && ret.el.isConnected ? ret.el : (ret.id ? document.getElementById(ret.id) : null);
    if (!el && ret.onclick) {
      el = [...document.querySelectorAll('[onclick]')]
        .find(c => c.getAttribute('onclick') === ret.onclick && c.textContent === ret.text) || null;
    }
    if (el && typeof el.focus === 'function') el.focus({ preventScroll: true });
  }

  // Alle per Tastatur erreichbaren, sichtbaren Elemente in einem Bereich
  getFocusableElements(container) {
    const selector = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
    return [...container.querySelectorAll(selector)].filter(el => el.offsetParent !== null || el.getClientRects().length > 0);
  }

  // Hält den Fokus bei Tab und Umschalt+Tab im offenen Fenster
  trapModalFocus(e) {
    const box = document.querySelector('#modal-root .modal-box');
    if (!box) return;
    const items = this.getFocusableElements(box);
    if (items.length === 0) {
      e.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const inside = box.contains(document.activeElement);
    if (e.shiftKey && (document.activeElement === first || !inside)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && (document.activeElement === last || !inside)) {
      e.preventDefault();
      first.focus();
    }
  }

  // Verbindet Beschriftungen in .input-group mit ihrem Feld (for/id), damit Screenreader das Feld benennen
  linkFormLabels(container) {
    if (!container || !container.querySelectorAll) return;
    container.querySelectorAll('.input-group').forEach(group => {
      const label = group.querySelector(':scope > label');
      if (!label || label.htmlFor || label.querySelector('input, select, textarea')) return;
      if (group.querySelector('[role="radiogroup"]')) return;
      const field = group.querySelector('input:not([type="radio"]):not([type="checkbox"]):not([type="hidden"]), select, textarea');
      if (!field) return;
      if (!field.id) {
        this.formFieldCounter = (this.formFieldCounter || 0) + 1;
        field.id = 'form-field-' + this.formFieldCounter;
      }
      label.htmlFor = field.id;
    });
  }

  // Scrollbare Navigation (schmale Handys mit Admin- und Entwicklerbereich): aktiven Reiter ins Bild holen (#174)
  keepActiveNavVisible() {
    const nav = document.querySelector('.bottom-nav');
    const active = nav && nav.querySelector('.nav-btn.active');
    if (!active || nav.scrollWidth <= nav.clientWidth) return;
    nav.scrollLeft = Math.max(0, active.offsetLeft - (nav.clientWidth - active.offsetWidth) / 2);
  }

  // Scrollverhalten: ohne Animation, wenn das Gerät „Bewegung reduzieren“ verlangt
  scrollBehavior() {
    const reduce = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    return reduce ? 'auto' : 'smooth';
  }

  // Farbauswahl als Radiogruppe: per Tastatur (Pfeiltasten) bedienbar und für Screenreader benannt
  renderColorRadios(name, colors, selected, onchangeJs) {
    const labelId = name + '-label';
    return `
      <label id="${labelId}">Profilfarbe wählen</label>
      <div class="color-swatches" role="radiogroup" aria-labelledby="${labelId}">
        ${colors.map(c => `
          <label class="color-swatch" style="background:${c}" title="${PROFILE_COLOR_NAMES[c] || c}">
            <input type="radio" class="visually-hidden" name="${name}" value="${c}" ${c === selected ? 'checked' : ''}
                   aria-label="${PROFILE_COLOR_NAMES[c] || c}" onchange="${onchangeJs}" />
          </label>
        `).join('')}
      </div>
    `;
  }

  // ==================== GRUNDGERÜST UND VERTEILUNG AUF DIE ANSICHTEN ====================

  // Umschalter für das Farbschema (Auto, Hell, Dunkel)
  renderThemeSelectorBar() {
    const mode = this.storage.getTheme();
    return `
      <div class="theme-segmented" role="group" aria-label="Darstellungsmodus">
        <button type="button" class="theme-seg-btn ${mode === 'light' ? 'active' : ''}"
                onclick="app.setTheme('light')">
          ☀️ Hell
        </button>
        <button type="button" class="theme-seg-btn ${mode === 'dark' ? 'active' : ''}"
                onclick="app.setTheme('dark')">
          🌙 Dunkel
        </button>
        <button type="button" class="theme-seg-btn ${mode === 'auto' ? 'active' : ''}"
                onclick="app.setTheme('auto')">
          🌓 Automatisch
        </button>
      </div>
    `;
  }

  // Zeichnet die ganze App neu. Reihenfolge: App-Sperre, Sperrbildschirm, Einrichtung eigene Feuerwehr,
  // erstes Profil, sonst Kopfzeile, aktuelle Ansicht und Navigation
  render() {
    this.applyTheme();
    const root = document.getElementById('app-root');
    if (!root) return;

    // App-Sperre liegt über allem, auch über dem Sperrbildschirm; offene Fenster werden geschlossen
    if (this.isAppLockActive()) {
      this.closeModal();
      this.vehicleTrainer?.close();
      root.innerHTML = this.renderAppLockScreen();
      return;
    }

    // Zugangskontrolle: Gerät noch nicht freigeschaltet, dann Sperrbildschirm
    if (!this.storage.isDeviceAuthorized()) {
      root.innerHTML = this.renderLockScreen();
      return;
    }

    // Admin und Entwickler überspringen die Einrichtung der eigenen Feuerwehr, der Partner-Admin nicht
    const authInfo = this.storage.getAuthInfo();
    const isPrivilegedSession = !this.partnerSession && (this.devUnlocked || this.adminUnlocked ||
      (authInfo && (authInfo.role === 'dev' || authInfo.role === 'admin')));

    if (!isPrivilegedSession && this.storage.needsCustomBrandingSetup()) {
      root.innerHTML = this.renderCustomBrandingSetupScreen();
      return;
    }

    if (this.storage.getProfiles().length === 0) {
      root.innerHTML = this.renderMandatoryProfileSetupScreen();
      return;
    }
    this.syncSelectedCatalog();

    // Grundgerüst mit Kopfzeile, Ansicht und Navigation
    const activeProfile = this.storage.getActiveProfile();
    const themeMode = this.storage.getTheme();
    const themeIcon = themeMode === 'light' ? '☀️' : (themeMode === 'dark' ? '🌙' : '🌓');
    const themeLabel = themeMode === 'light' ? 'Hell' : (themeMode === 'dark' ? 'Dunkel' : 'Auto');
    const initials = activeProfile
      ? activeProfile.name.split(/\s+/).map(p => p[0]).join('').toUpperCase().slice(0, 2)
      : '?';

    root.innerHTML = `
      <div class="app-shell">
        <header class="app-header">
          <div class="brand-wrap" onclick="app.switchTab('home')">
            <img src="assets/app-logo.jpg" alt="LÖSCHSTOFF ACADEMY Logo" class="brand-icon" draggable="false"
                 onclick="app.handleLogoSecretClick(event)" title="LÖSCHSTOFF ACADEMY – Wissen. Trainieren. Einsatzbereit." />
            <div class="brand-text">
              <div class="brand-title">LÖSCHSTOFF <span class="brand-title-sub">ACADEMY</span></div>
              <div class="brand-slogan">Wissen. Trainieren. Einsatzbereit.</div>
            </div>
          </div>
          <div class="header-actions">
            <button class="theme-pill-btn" onclick="app.cycleTheme()" title="Design umschalten (Hell / Dunkel / Automatisch)"
                    aria-label="Design: ${themeLabel}. Umschalten">
              <span aria-hidden="true">${themeIcon}</span><span class="theme-label" aria-hidden="true">${themeLabel}</span>
            </button>
            <button class="profile-pill" onclick="app.openProfileMenu()" title="Profil wechseln oder verwalten" aria-haspopup="dialog"
                    aria-label="Profil: ${activeProfile ? this.escapeHtml(activeProfile.name) : 'kein Profil'}. Wechseln oder verwalten">
              <span class="profile-avatar" style="background:${activeProfile ? activeProfile.color : '#64748B'}" aria-hidden="true">
                ${this.escapeHtml(initials)}
              </span>
              <span class="profile-name" aria-hidden="true">${activeProfile ? this.escapeHtml(activeProfile.name) : 'Profil'}</span><span class="profile-caret" aria-hidden="true">▾</span>
            </button>
          </div>
        </header>

        <main class="main-content">
          <div id="profile-conflict-box">${this.renderProfileConflictNotice()}</div>
          ${this.renderMainView()}
          <footer style="text-align:center; padding:18px 12px 8px 12px; font-size:0.76rem; color:var(--text-muted);">
            <strong>LÖSCHSTOFF ACADEMY</strong> · Wissen. Trainieren. Einsatzbereit.<br/>
            Entwickelt von <strong>Nico Galicki</strong>
          </footer>
        </main>

        ${!this.session ? this.renderBottomNav() : ''}
      </div>
    `;
    this.showCatalogUpdatePopupIfNeeded();
    this.scheduleInviteExpiryRefresh();
  }

  // Hinweis, wenn dasselbe Profil in einem anderen Fenster geändert wurde; die Änderung hier ist noch nicht gespeichert
  renderProfileConflictNotice() {
    if (!this.storage.profileConflict) return '';
    return `
      <div class="card" role="alert" style="border:2px solid var(--danger-border); background:var(--danger-bg); margin-bottom:16px;">
        <p style="margin:0 0 12px 0; font-weight:700;">
          ⚠️ Dieses Profil wurde gleichzeitig in einem anderen Fenster geändert. Die letzte Änderung hier ist nicht gespeichert.
        </p>
        <p style="margin:0 0 12px 0; font-size:0.9rem;">
          Übernimm den Stand aus dem anderen Fenster und arbeite nur in einem Fenster weiter.${this.pendingExamSave ? ' Das Prüfungsergebnis bleibt erhalten und lässt sich danach erneut speichern.' : ''}
        </p>
        <button class="btn btn-primary btn-block" onclick="app.adoptProfilesFromOtherWindow()">🔄 Stand aus dem anderen Fenster übernehmen</button>
      </div>
    `;
  }

  // Übernimmt nach einem Konflikt den gespeicherten Stand des anderen Fensters
  adoptProfilesFromOtherWindow() {
    this.storage.adoptStoredProfiles();
    this.render();
  }

  // Navigation unten; Admin und Entwickler nur, wenn freigeschaltet
  renderBottomNav() {
    const tabs = [
      { id: 'home', icon: '🎯', label: 'Üben & Prüfung' },
      // Nur eigene Feuerwehr, andere haben andere Fahrzeuge (#10)
      ...(this.storage.isCustomBrandingMode() ? [] : [{ id: 'vehicles', icon: '🚒', label: 'Fahrzeuge' }]),
      { id: 'docs', icon: '📚', label: 'Lernmaterial' },
      { id: 'stats', icon: '📊', label: 'Statistik' },
      { id: 'profiles', icon: '👥', label: 'Profile' }
    ];

    if (this.adminUnlocked) {
      tabs.push({ id: 'admin', icon: '🛡️', label: 'Admin' });
    }

    if (this.devUnlocked) {
      tabs.push({ id: 'dev', icon: '⚙️', label: 'Entwickler' });
    }

    tabs.push({ id: 'install', icon: '📲', label: 'App-Infos' });

    return `
      <nav class="bottom-nav" aria-label="Hauptnavigation">
        ${tabs.map(t => `
          <button class="nav-btn ${this.currentTab === t.id ? 'active' : ''}" ${this.currentTab === t.id ? 'aria-current="page"' : ''}
                  onclick="app.switchTab('${t.id}')">
            <span class="nav-icon" aria-hidden="true">${t.icon}</span>
            <span>${t.label}</span>
          </button>
        `).join('')}
      </nav>
    `;
  }

  // Wählt die Ansicht: laufende Sitzung, Auswertung oder der gewählte Bereich
  renderMainView() {
    if (this.session) {
      return this.renderQuizSessionView();
    }
    if (this.lastResult) {
      return this.renderEvaluationView(this.lastResult);
    }

    switch (this.currentTab) {
      case 'vehicles':
        return this.storage.isCustomBrandingMode() ? this.renderHomeView() : this.renderVehiclesView();
      case 'docs':
        return this.renderDocumentsView();
      case 'stats':
        return this.renderStatsView();
      case 'profiles':
        return this.renderProfilesView();
      case 'admin':
        return this.renderAdminView();
      case 'dev':
        return this.renderDeveloperView();
      case 'install':
        return this.renderInstallView();
      case 'home':
      default:
        return this.renderHomeView();
    }
  }

  // Bestätigt das Popup zu neuen und aktualisierten Fragebögen ("Verstanden")
  dismissCatalogUpdateNotice() {
    this.storage.getNewCatalogIds(); // „Neu“ vor dem Bestätigen sicher vermerken
    this.storage.acknowledgeCatalogUpdates();
    this.closeModal();
    this.render();
  }

  // Popup bei neuen oder geänderten Fragebögen: nur auf der Startseite und nur, wenn kein anderes Fenster offen ist
  showCatalogUpdatePopupIfNeeded() {
    if (this.currentTab !== 'home' || this.session || this.lastResult) return;
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot || modalRoot.innerHTML.trim()) return;

    const { added, changed } = this.storage.getCatalogUpdateGroups();
    if (added.length === 0 && changed.length === 0) return;

    const title = added.length > 0 && changed.length > 0
      ? '🆕 Neue und aktualisierte Fragebögen'
      : (added.length > 0
        ? (added.length === 1 ? '🆕 Neuer Fragebogen' : '🆕 Neue Fragebögen')
        : (changed.length === 1 ? '🔄 Fragebogen aktualisiert' : '🔄 Fragebögen aktualisiert'));

    // Abschnitt des Popups mit Name, Anzahl Fragen und ggf. Stand
    const renderSection = (heading, list, metaFn) => list.length === 0 ? '' : `
      <div style="font-weight:800; font-size:0.9rem; margin:12px 0 4px 0;">${heading}</div>
      <ul style="margin:0; padding-left:18px; font-size:0.86rem; color:var(--text-muted); line-height:1.5;">
        ${list.map(cat => `
          <li>
            <strong style="color:var(--text-main);">${this.escapeHtml(cat.title)}</strong>
            (${metaFn(cat)})
          </li>
        `).join('')}
      </ul>
    `;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-lock-modal="1">
        <div class="modal-box" style="max-width:460px;">
          <h3 style="margin:0 0 6px 0;">${title}</h3>
          <p style="margin:0; font-size:0.88rem; color:var(--text-main); line-height:1.45;">
            In dieser App-Version gibt es Neuigkeiten bei deinen Fragebögen. Dein Lernstand bleibt erhalten.
          </p>
          ${renderSection('🆕 Neue Fragebögen', added, cat => `${(cat.questions || []).length} Fragen`)}
          ${renderSection('🔄 Aktualisierte Fragebögen', changed, cat => `${(cat.questions || []).length} Fragen${cat.updatedAt ? ` · Stand ${this.escapeHtml(cat.updatedAt)}` : ''}`)}
          ${added.length > 0 ? `
            <p style="margin:12px 0 0 0; font-size:0.8rem; color:var(--text-muted); line-height:1.4;">
              Neue Fragebögen sind in der Liste „1. Fragebogen wählen“ mit 🆕 Neu gekennzeichnet.
            </p>
          ` : ''}
          <button type="button" class="btn btn-primary btn-block" style="margin-top:16px; font-weight:800;" onclick="app.dismissCatalogUpdateNotice()">
            ✓ Verstanden
          </button>
        </div>
      </div>
    `;
  }

  // ==================== ANSICHT 1: START (ÜBEN & PRÜFUNG) ====================

  // Startseite: Fragebogen wählen (mit Freischaltung per Code), Übungsart und Bereich, Prüfung starten
  renderHomeView() {
    const catalogs = this.getVisibleCatalogs();
    const newCatalogIds = this.storage.getNewCatalogIds();
    const activeCatalog = this.getSelectedCatalog();
    const activeProfile = this.storage.getActiveProfile();
    const stats = activeCatalog
      ? this.storage.getCatalogStatsForProfile(activeCatalog.id, activeProfile)
      : null;

    const pendingUnlockCat = this.pendingCatalogUnlock
      ? this.storage.getCatalogs().find(c => c.id === this.pendingCatalogUnlock.catalogId)
      : null;
    // Knopf „Freischaltlink einfügen“ nur, solange es auf diesem Gerät noch gesperrte Fragebögen gibt
    const hasLockedCatalogs = this.storage.getCatalogs().some(c => !this.storage.isCatalogUnlocked(c.id));

    // Kennzahlen für Fragenbereich und Fortschrittsbalken
    const maxQ = activeCatalog?.questions.length || 1;
    const minNum = activeCatalog && activeCatalog.questions.length
      ? Math.min(...activeCatalog.questions.map(q => q.number))
      : 1;
    const maxNum = activeCatalog && activeCatalog.questions.length
      ? Math.max(...activeCatalog.questions.map(q => q.number))
      : 1;
    this.ensureRangeWithin(minNum, maxNum);
    const rangeSuggestions = this.getRangeSuggestions(minNum, maxNum);
    const rangeExample = rangeSuggestions[0] || [minNum, maxNum];

    const correctPct = stats && stats.totalQuestions > 0
      ? Math.round((stats.masteredCount / stats.totalQuestions) * 100)
      : 0;
    const wrongPct = stats && stats.totalQuestions > 0
      ? Math.round((stats.wrongCount / stats.totalQuestions) * 100)
      : 0;

    // Kopf mit Feuerwehr-Name und Wappen
    const appConfig = this.storage.getAppConfig();
    const isCustomBrand = this.storage.isCustomBrandingMode();
    const hasLogo = Boolean(appConfig.logo);
    const customLogo = appConfig.logo || 'assets/app-logo.jpg';
    const fwName = appConfig.feuerwehrName || 'Freiwillige Feuerwehr';

    return `
      ${this.renderResumeSessionCard()}
      <!-- STARTSEITEN-BANNER MIT EIGENEM FEUERWEHR-LOGO / WAPPEN -->
      <div class="card" style="background:linear-gradient(135deg, #1E293B 0%, #0F172A 100%); color:#FFF; border:none; padding:18px 20px;">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap;">
          <div style="display:flex; align-items:center; gap:16px; flex:1; min-width:230px;">
            ${isCustomBrand && !hasLogo ? `
              <label title="Wappen deiner Feuerwehr – hier hinzufügen"
                     style="width:92px; min-height:76px; border-radius:14px; border:2px dashed rgba(245, 158, 11, 0.75); background:rgba(255,255,255,0.08); display:flex; flex-direction:column; align-items:center; justify-content:center; padding:6px; text-align:center; cursor:pointer; flex-shrink:0; gap:2px;">
                <span style="font-size:1.15rem; line-height:1;">🛡️</span>
                <span style="font-size:0.62rem; font-weight:800; line-height:1.15; color:#FDE68A;">Wappen deiner Feuerwehr</span>
                <span style="font-size:0.6rem; font-weight:700; color:#CBD5E1; text-decoration:underline;">hier hinzufügen</span>
                <input type="file" accept="image/*" style="display:none;" onchange="app.handleUserBrandingLogoUpload(this.files[0])" />
              </label>
            ` : `
              <img src="${this.escapeHtml(customLogo)}"
                   alt="Feuerwehr Logo"
                   onclick="app.openImageLightbox(this.src, 'Feuerwehr-Logo')"
                   style="width:68px; height:68px; border-radius:16px; object-fit:contain; background:rgba(255,255,255,0.08); padding:4px; border:2px solid rgba(255,255,255,0.2); box-shadow:0 4px 12px rgba(0,0,0,0.35); flex-shrink:0; cursor:zoom-in;" />
            `}
            <div>
              <div style="font-size:0.75rem; font-weight:800; text-transform:uppercase; letter-spacing:0.06em; color:var(--fw-gold); margin-bottom:2px;">
                🚒 ${this.escapeHtml(fwName)}
              </div>
              <h2 style="margin:0 0 4px 0; font-size:1.18rem; font-weight:900; color:#FFF;">
                Hallo, ${this.escapeHtml(activeProfile.name)}!
              </h2>
              <p style="margin:0; font-size:0.84rem; color:#CBD5E1; line-height:1.35;">
                Dein persönlicher Lernstand wird automatisch auf diesem Gerät gespeichert.
              </p>
            </div>
          </div>
          <button class="btn btn-outline btn-sm" style="border-color:rgba(255,255,255,0.25); color:#FFF; background:rgba(255,255,255,0.08);" onclick="app.switchTab('stats')">
            📊 Meine Statistik
          </button>
        </div>
      </div>

      ${this.pendingCatalogUnlock ? `
        <!-- FREISCHALT-DIALOG FÜR EINZELNEN FRAGEBOGEN -->
        <div class="card" id="catalog-unlock-card" style="border:2px solid var(--fw-gold); background:var(--bg-card);">
          <div class="card-header" style="margin-bottom:10px;">
            <div>
              <span class="badge" style="background:var(--fw-gold); color:#0F172A; font-weight:800; margin-bottom:6px;">
                🔓 Lehrgang freischalten
              </span>
              <h2 class="card-title" style="margin:0;">
                ${pendingUnlockCat ? this.escapeHtml(pendingUnlockCat.title) : 'Geschützter Fragebogen'}
              </h2>
              <p class="card-subtitle" style="margin-top:4px;">
                Gib den Freischaltcode aus der Nachricht deines Administrators ein, um diesen Fragebogen dauerhaft auf diesem Gerät freizuschalten.
              </p>
            </div>
          </div>
          <form onsubmit="event.preventDefault(); app.submitCatalogUnlockCode();">
            <div class="input-group" style="margin-bottom:12px;">
              <label>Freischaltcode eingeben</label>
              <input type="text" id="catalog-unlock-code-input" class="form-input"
                     placeholder="Freischaltcode eingeben" autocomplete="off" value="${this.escapeHtml(this.pendingCatalogUnlock.code || '')}"
                     style="font-weight:900; font-size:1.15rem; text-align:center; letter-spacing:0.18em; text-transform:uppercase;" required autofocus />
            </div>
            <div style="display:flex; gap:10px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline" style="flex:1;" onclick="app.cancelCatalogUnlock()">
                Abbrechen
              </button>
              <button type="submit" class="btn btn-primary" style="flex:2; font-weight:800;">
                🔓 Fragebogen freischalten
              </button>
            </div>
          </form>
        </div>
      ` : ''}

      <!-- FRAGEBOGEN AUSWAHL: ab 2 Bögen per Dropdown, darunter der gewählte Bogen mit Lernstand -->
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">${catalogs.length > 1 ? '1. Fragebogen wählen' : '1. Fragebogen'}</h2>
          <span class="badge badge-slate">${catalogs.length} ${catalogs.length === 1 ? 'Katalog' : 'Kataloge'}</span>
        </div>

        ${catalogs.length === 0 ? `
          <div style="text-align:center; padding:24px 16px; background:var(--bg-subtle); border-radius:var(--radius-md); border:1px dashed var(--input-border);">
            <p style="margin:0; color:var(--text-muted); font-size:0.9rem; line-height:1.5;">
              Aktuell ist auf diesem Gerät noch kein Fragebogen freigeschaltet.<br/>
              Öffne den persönlichen Freischalt-Link deines Administrators oder füge ihn über <strong>„🔓 Freischaltlink einfügen“</strong> ein, um deinen Lehrgang freizuschalten.
            </p>
          </div>
        ` : `
          ${catalogs.length > 1 ? `
            <select class="form-input" aria-label="Fragebogen wählen" style="margin-bottom:14px; font-weight:700;"
                    onchange="app.selectCatalog(this.value)">
              ${catalogs.map(cat => {
                const pct = this.storage.getCatalogStatsForProfile(cat.id, activeProfile).masteredPercent;
                // 🆕 vorne, damit es bei abgeschnittenen langen Titeln sichtbar bleibt
                const label = `${newCatalogIds.includes(cat.id) ? '🆕 ' : ''}${cat.icon || '🚒'} ${cat.title} · ${pct} %`;
                return `<option value="${this.escapeHtml(cat.id)}" ${cat.id === activeCatalog?.id ? 'selected' : ''}>${this.escapeHtml(label)}</option>`;
              }).join('')}
            </select>
          ` : ''}

          ${activeCatalog ? `
            <div style="display:flex; align-items:center; gap:14px;">
              <div class="catalog-icon">${activeCatalog.icon || '🚒'}</div>
              <div class="catalog-info">
                <div class="catalog-name">
                  ${this.escapeHtml(activeCatalog.title)}
                  ${newCatalogIds.includes(activeCatalog.id) ? `<span class="badge" style="margin-left:6px; font-size:0.7rem; background:var(--fw-gold); color:#0F172A; font-weight:800;">🆕 Neu</span>` : ''}
                </div>
                <div class="catalog-meta">
                  ${activeCatalog.questions.length} Fragen im Katalog ·
                  Prüfung: ${Math.min(activeCatalog.examConfig?.questionCount || 50, activeCatalog.questions.length)} Fragen (${activeCatalog.examConfig?.passPercentage || 75}% zum Bestehen)
                </div>
              </div>
            </div>
          ` : ''}

          ${activeCatalog && stats ? `
            <div style="margin-top:14px; padding-top:14px; border-top:1px solid var(--border-color);">
              <div style="display:flex; justify-content:space-between; font-size:0.8rem; font-weight:700; margin-bottom:6px;">
                <span style="color:var(--success-label);">✓ ${stats.masteredCount} Sicher gewusst</span>
                <span style="color:var(--danger-label);">✗ ${stats.wrongCount} Fehlerfragen</span>
                <span style="color:var(--text-muted);">○ ${stats.unseenCount} Offen</span>
              </div>
              <div class="progress-bar-track">
                <div class="progress-seg-correct" style="width:${correctPct}%"></div>
                <div class="progress-seg-wrong" style="width:${wrongPct}%"></div>
              </div>
              ${this.renderLearningOverlapNote(stats)}
            </div>
          ` : ''}
        `}

        ${hasLockedCatalogs && !this.pendingCatalogUnlock ? `
          <div style="margin-top:14px; text-align:center;">
            <button class="btn btn-outline btn-sm" onclick="app.openCatalogLinkModal()">🔓 Freischaltlink einfügen</button>
          </div>
        ` : ''}
      </div>

      ${activeCatalog ? `
        <!-- MODUS AUSWAHL: ÜBEN vs. PRÜFUNG -->
        <div class="mode-grid">
          <!-- ÜBUNGSMODUS -->
          <div class="mode-card practice-card">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span class="badge badge-green">Lernmodus</span>
                <span style="font-size:0.78rem; color:var(--text-muted); font-weight:700;">Sofort-Feedback</span>
              </div>
              <h3 style="margin:0 0 4px 0; font-size:1.15rem;">📚 Fragen üben</h3>
              <div class="catalog-label" style="margin:0 0 8px 0;">${this.escapeHtml(activeCatalog.icon || '🚒')} ${this.escapeHtml(activeCatalog.title)}</div>
              <p style="margin:0 0 14px 0; font-size:0.84rem; color:var(--text-muted); line-height:1.4;">
                Jede angetippte Antwort wird <strong>sofort grün oder rot</strong> ausgewertet. Der Weiter-Button erscheint erst, wenn alle richtigen Antworten gefunden wurden.
              </p>

              <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:12px;">
                <label class="catalog-item ${this.practiceModeType === 'all' ? 'selected' : ''}" style="padding:10px 12px;">
                  <input type="radio" name="pmode" ${this.practiceModeType === 'all' ? 'checked' : ''}
                         onchange="app.practiceModeType='all'; app.render();" />
                  <div style="font-size:0.88rem; font-weight:700;">
                    Alle Fragen üben (Frage ${minNum} bis ${maxNum})
                  </div>
                </label>

                <label class="catalog-item ${this.practiceModeType === 'range' ? 'selected' : ''}" style="padding:10px 12px;">
                  <input type="radio" name="pmode" ${this.practiceModeType === 'range' ? 'checked' : ''}
                         onchange="app.practiceModeType='range'; app.render();" />
                  <div style="font-size:0.88rem; font-weight:700;">
                    Bestimmten Bereich üben (z. B. Frage ${rangeExample[0]} bis ${rangeExample[1]})
                  </div>
                </label>

                ${this.practiceModeType === 'range' ? `
                  <div style="padding:10px 12px; background:var(--bg-subtle); border-radius:var(--radius-sm); border:1px solid var(--border-color);">
                    <div class="range-inputs">
                      <div class="input-group">
                        <label>Von Frage</label>
                        <input type="number" class="form-input" min="${minNum}" max="${maxNum}" value="${this.rangeFrom}"
                               onchange="app.rangeFrom = Math.max(${minNum}, Math.min(${maxNum}, parseInt(this.value,10)||1)); app.render();" />
                      </div>
                      <div style="font-weight:800; padding-top:18px;">bis</div>
                      <div class="input-group">
                        <label>Bis Frage</label>
                        <input type="number" class="form-input" min="${minNum}" max="${maxNum}" value="${this.rangeTo}"
                               onchange="app.rangeTo = Math.max(${minNum}, Math.min(${maxNum}, parseInt(this.value,10)||${maxNum})); app.render();" />
                      </div>
                    </div>
                    <div class="quick-ranges">
                      ${rangeSuggestions
                        .map(([from, to]) => `
                          <button class="chip-btn ${this.rangeFrom === from && this.rangeTo === to ? 'active' : ''}"
                                  onclick="app.rangeFrom=${from}; app.rangeTo=${to}; app.render();">${from} – ${to}</button>
                        `).join('')}
                    </div>
                  </div>
                ` : ''}

                <!-- Klick am Input statt am Label: Ein Label-Klick löst sonst zwei Klicks aus (doppeltes Zeichnen, #169).
                     onclick statt onchange, damit erneutes Tippen die Auswahl wieder öffnet. -->
                <label class="catalog-item ${this.practiceModeType === 'mistakes' ? 'selected' : ''}" style="padding:10px 12px;">
                  <input type="radio" name="pmode" ${this.practiceModeType === 'mistakes' ? 'checked' : ''}
                         onclick="app.practiceModeType='mistakes'; app.render(); app.openTargetedPracticeModal({ resetSelection: true });" />
                  <div style="font-size:0.88rem; font-weight:700;">
                    Gezielt Fehler & offene Fragen
                    <div style="font-size:0.76rem; font-weight:600; color:var(--text-muted);">
                      Fehler ${stats?.wrongCount || 0} · Offen ${stats?.unseenCount || 0} · 1× geübt ${stats?.practicedOnceCount || 0} · ⭐ ${stats?.bookmarkedCount || 0}
                    </div>
                  </div>
                </label>
              </div>
              <div class="practice-options">
                ${this.renderPracticeOrderOption()}
                <div class="practice-options-hint">Gilt für alle drei Übungsarten.</div>
              </div>
            </div>

            <button class="btn btn-success btn-block" onclick="app.startPractice()">
              ▶ Übung jetzt starten
            </button>
          </div>

          <!-- PRÜFUNGSMODUS -->
          <div class="mode-card exam-card">
            <div>
              <h3 style="margin:0 0 6px 0; font-size:1.3rem;">🎓 Prüfungssimulation</h3>
              <div class="catalog-label" style="margin:0 0 10px 0; font-size:0.95rem;">${this.escapeHtml(activeCatalog.icon || '🚒')} ${this.escapeHtml(activeCatalog.title)}</div>
              <p style="margin:0 0 16px 0; font-size:0.95rem; color:var(--text-muted); line-height:1.45;">
                Übe unter echten Prüfungsbedingungen wie beim schriftlichen Leistungsnachweis. Während des Tests gibt es keine Hilfe – erst bei Abgabe folgt die Endauswertung!
              </p>

              <div style="background:var(--bg-selected-red); border:1px solid var(--border-selected-red); border-radius:var(--radius-md); padding:14px 16px; margin-bottom:16px;">
                <div style="font-size:0.88rem; font-weight:800; color:var(--exam-box-title); text-transform:uppercase; margin-bottom:8px;">
                  Prüfungsbedingungen
                </div>
                <div style="display:flex; justify-content:space-between; font-size:0.98rem; padding:6px 0; border-bottom:1px dashed var(--border-selected-red);">
                  <span>Zufällige Fragen:</span>
                  <strong>${Math.min(activeCatalog.examConfig?.questionCount || 50, maxQ)} aus ${maxQ} Fragen</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:0.98rem; padding:6px 0; border-bottom:1px dashed var(--border-selected-red);">
                  <span>Bestehensgrenze:</span>
                  <strong>mind. ${activeCatalog.examConfig?.passPercentage || 75}% richtig</strong>
                </div>
                <div style="display:flex; justify-content:space-between; font-size:0.98rem; padding:6px 0;">
                  <span>Zeitlimit:</span>
                  <strong>${activeCatalog.examConfig?.timeLimitMinutes ? activeCatalog.examConfig.timeLimitMinutes + ' Minuten' : 'Kein Zeitlimit'}</strong>
                </div>
              </div>

              ${stats?.lastExam ? `
                <div style="font-size:0.92rem; color:var(--text-muted); margin-bottom:10px;">
                  Letzte Prüfung: <strong style="color:${stats.lastExam.passed ? 'var(--success-label)' : 'var(--danger-label)'}">
                    ${stats.lastExam.percentage}% (${stats.lastExam.passed ? 'Bestanden' : 'Nicht bestanden'})
                  </strong>
                </div>
              ` : ''}
            </div>

            <button class="btn btn-primary btn-block" onclick="app.startExam()">
              📝 Prüfung starten (${Math.min(activeCatalog.examConfig?.questionCount || 50, maxQ)} Fragen)
            </button>
          </div>
        </div>
      ` : ''}
    `;
  }

  // ==================== ANSICHT 2: LAUFENDE ÜBUNG ODER PRÜFUNG ====================

  // Aktuelle Frage mit Antworten. Übung: sofortige Rückmeldung je Antwort.
  // Prüfung: Fragenübersicht zum Springen, Timer und Abgabe.
  renderQuizSessionView() {
    const s = this.session;
    const item = s.items[s.currentIndex];
    const total = s.items.length;
    const isPractice = s.mode === 'practice';
    const letters = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

    const totalCorrectAnswers = item.answers.filter(a => a.isCorrect).length;
    const foundCorrectAnswers = item.answers.filter(a => a.isCorrect && a.clicked).length;
    const remainingCorrect = totalCorrectAnswers - foundCorrectAnswers;
    const progressPct = Math.round(((s.currentIndex + 1) / total) * 100);

    return `
      <div class="quiz-topbar">
        <button class="btn btn-outline btn-sm" onclick="app.switchTab('home')">
          ✕ Beenden
        </button>
        <div style="text-align:center; flex:1; min-width:0;">
          <div class="catalog-label">${this.escapeHtml(this.storage.getCatalogById(s.catalogId)?.icon || '🚒')} ${this.escapeHtml(s.catalogTitle)}</div>
          <div style="font-size:0.75rem; font-weight:800; color:var(--text-muted); text-transform:uppercase;">
            ${this.escapeHtml(s.modeLabel)}
          </div>
          <div style="font-size:0.9rem; font-weight:800;">
            Frage ${s.currentIndex + 1} von ${total}
          </div>
        </div>
        ${!isPractice && s.timeLimitSeconds > 0 ? `
          <span id="exam-timer-display" class="badge badge-red" style="font-size:0.85rem;">
            ⏱ ${this.formatSeconds(s.remainingSeconds)}
          </span>
        ` : `
          <span class="badge ${isPractice ? 'badge-green' : 'badge-red'}">
            ${isPractice ? 'Übung' : 'Prüfung'}
          </span>
        `}
      </div>

      <div class="progress-bar-track" style="height:6px; margin-bottom:12px;">
        <div style="background:${isPractice ? '#16A34A' : 'var(--fw-red)'}; width:${progressPct}%; height:100%; transition:width 0.2s ease;"></div>
      </div>

      ${!isPractice ? `
        <div class="exam-nav-strip" role="group" aria-label="Fragenübersicht">
          ${s.items.map((it, idx) => {
            const isAns = it.answers.some(a => a.selected);
            const isCurr = idx === s.currentIndex;
            return `
              <button type="button" class="exam-q-pill ${isAns ? 'answered' : ''} ${isCurr ? 'current' : ''}"
                      onclick="app.jumpToQuestion(${idx})" ${isCurr ? 'aria-current="step"' : ''}
                      aria-label="Frage ${idx + 1}${isAns ? ', beantwortet' : ''}"
                      title="Frage Nr. ${it.questionNumber}">
                ${idx + 1}
              </button>
            `;
          }).join('')}
        </div>
      ` : ''}

      <div class="question-card">
        <div class="question-meta-row">
          <span class="question-number-tag">Frage Nr. ${item.questionNumber}</span>
          ${this.renderBookmarkButton(s.catalogId, item.questionNumber)}
        </div>
        <div class="question-meta-row question-meta-sub">
          <span class="badge badge-slate">
            ${totalCorrectAnswers > 1 ? `Multiple-Choice (${totalCorrectAnswers} richtige Antworten)` : '1 richtige Antwort'}
          </span>
          ${this.renderReportButton(s.catalogId, item.questionNumber)}
        </div>

        <h2 class="question-text" tabindex="-1">${this.escapeHtml(item.question)}</h2>

        ${item.image ? `
          <div class="question-image-wrap" style="margin:12px 0 16px 0; text-align:center;">
            <img src="${this.escapeHtml(item.image)}" alt="Fragenbild"
                 onclick="app.openImageLightbox(this.src, 'Frage Nr. ${item.questionNumber}')"
                 style="max-width:100%; max-height:260px; border-radius:12px; border:2px solid var(--border-color); box-shadow:0 2px 8px rgba(0,0,0,0.12); cursor:zoom-in;" />
            <div style="font-size:0.75rem; color:var(--text-muted); margin-top:4px;">🔍 Antippen zum Vergrößern</div>
          </div>
        ` : ''}

        <div class="answers-list">
          ${item.answers.map((ans, idx) => {
            const letter = letters[idx] || String(idx + 1);

            if (isPractice) {
              let stateClass = '';
              let statusHtml = '';

              if (ans.clicked) {
                if (ans.isCorrect) {
                  stateClass = 'practice-correct locked';
                  statusHtml = '<span>✓ Richtig</span>';
                } else {
                  stateClass = 'practice-wrong locked';
                  statusHtml = '<span>✗ Falsch</span>';
                }
              } else if (item.completed) {
                stateClass = 'locked';
                statusHtml = '';
              }

              return `
                <button type="button"
                        class="answer-slot ${stateClass}" data-answer-index="${idx}" aria-pressed="${ans.clicked ? 'true' : 'false'}"
                        onclick="app.handleAnswerClick(${idx})">
                  <span class="slot-letter">${letter}</span>
                  <span class="slot-text">${this.escapeHtml(ans.text)}</span>
                  <span class="slot-status">${statusHtml}</span>
                </button>
              `;
            } else {
              const selClass = ans.selected ? 'exam-selected' : '';
              return `
                <button type="button"
                        class="answer-slot ${selClass}" data-answer-index="${idx}" aria-pressed="${ans.selected ? 'true' : 'false'}"
                        onclick="app.handleAnswerClick(${idx})">
                  <span class="slot-letter">${letter}</span>
                  <span class="slot-text">${this.escapeHtml(ans.text)}</span>
                  <span class="exam-checkbox">${ans.selected ? '✕' : ''}</span>
                </button>
              `;
            }
          }).join('')}
        </div>

        ${isPractice ? `
          ${item.completed ? `
            ${item.explanation ? `
              <div class="explanation-box">
                <strong>💡 Erklärung / Merksatz:</strong><br/>
                ${this.escapeHtml(item.explanation)}
                ${this.renderUnverifiedExplanationNote(s.catalogId)}
              </div>
            ` : ''}
            <div style="margin-top:16px;">
              <button class="btn btn-success btn-block" onclick="app.nextQuestion()">
                ${s.currentIndex < total - 1 ? 'Weiter zur nächsten Frage →' : 'Übung abschließen & Auswertung anzeigen →'}
              </button>
            </div>
          ` : `
            <div class="practice-hint-banner">
              👆 Wähle ${remainingCorrect === totalCorrectAnswers
                ? (totalCorrectAnswers > 1 ? `alle ${totalCorrectAnswers} richtigen Antworten` : 'die richtige Antwort')
                : `noch ${remainingCorrect} weitere richtige Antwort(en)`} aus, um den <strong>Weiter-Button</strong> freizuschalten.
            </div>
          `}
        ` : `
          <div style="display:flex; gap:10px; margin-top:18px;">
            <button class="btn btn-outline" style="flex:1"
                    ${s.currentIndex === 0 ? 'disabled' : ''}
                    onclick="app.prevQuestion()">
              ← Zurück
            </button>
            ${s.currentIndex < total - 1 ? `
              <button class="btn btn-navy" style="flex:2" onclick="app.nextQuestion()">
                Nächste Frage →
              </button>
            ` : `
              <button class="btn btn-primary" style="flex:2" onclick="app.finishExam(false)">
                🎓 Prüfung abgeben & auswerten
              </button>
            `}
          </div>

          <!-- Deutlich abgesetzt, damit niemand beim Blättern versehentlich abgibt (#233) -->
          <div class="exam-early-submit">
            <button class="btn btn-danger-outline btn-sm" onclick="app.finishExam(false)">
              Prüfung vorzeitig abgeben & auswerten
            </button>
          </div>
        `}
      </div>
    `;
  }

  // ==================== ANSICHT 3: AUSWERTUNG ====================

  // Hinweis unter der Lernstandsleiste, wenn Fehlerfragen zugleich offen sind (z. B. in der Prüfung nicht beantwortet).
  // Die Zählregeln bleiben; der Hinweis erklärt nur, warum die Zahlen zusammen mehr als die Fragenzahl ergeben (#171).
  renderLearningOverlapNote(stats) {
    const unseen = new Set(stats.unseenQuestionNumbers || []);
    const overlap = (stats.wrongQuestionNumbers || []).filter(n => unseen.has(n)).length;
    if (overlap === 0) return '';
    return `
      <div class="learning-overlap-note" style="margin-top:8px; font-size:0.78rem; color:var(--text-muted); line-height:1.4;">
        ℹ️ ${overlap === 1 ? '1 Frage zählt' : `${overlap} Fragen zählen`} zugleich als Fehlerfrage und als offen: In der Prüfung nicht beantwortet zählt als Fehler, aber nicht als geübt.
      </div>
    `;
  }

  // Auswertung einer Übung oder Prüfung mit Filter (alle, falsche, richtige) und Antwortvergleich
  renderEvaluationView(res) {
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    const evalCatalog = this.storage.getCatalogById(res.catalogId);
    const filteredItems = res.items.filter(item => {
      if (this.resultFilter === 'wrong') return !item.isCorrect;
      if (this.resultFilter === 'correct') return item.isCorrect;
      return true;
    });
    // Abschnittsweise zeigen; neue Auswertung oder anderer Filter beginnt wieder oben (#169)
    if (this.evalPageKey !== res || this.evalPageFilter !== this.resultFilter) {
      this.evalPageKey = res;
      this.evalPageFilter = this.resultFilter;
      this.evalVisibleCount = LIST_PAGE_SIZE;
    }
    const visibleItems = filteredItems.slice(0, this.evalVisibleCount);
    const hiddenCount = filteredItems.length - visibleItems.length;
    const imageMap = this.getCatalogImageMap(evalCatalog);

    const unsaved = this.pendingExamSave && this.pendingExamSave.resultObj === res;

    return `
      ${unsaved ? `
        <div class="card" role="alert" style="border:2px solid var(--danger-border); background:var(--danger-bg); margin-bottom:16px;">
          <p style="margin:0 0 12px 0; font-weight:700;">
            ${this.storage.profileConflict
              ? '⚠️ Das Ergebnis wurde nicht gespeichert, weil dieses Profil gleichzeitig in einem anderen Fenster geändert wurde. Lernstand und Verlauf sind unverändert.'
              : '⚠️ Das Ergebnis wurde nicht gespeichert, weil der Speicher dieses Geräts voll ist. Lernstand und Verlauf sind unverändert.'}
          </p>
          <button class="btn btn-primary btn-block" onclick="app.retryExamSave()">💾 Erneut speichern</button>
        </div>
      ` : ''}
      ${res.mode === 'exam' ? `
        <div class="result-hero ${res.passed ? 'passed' : 'failed'}">
          <div style="font-size:2.4rem;">${res.passed ? '🏆' : '⚠️'}</div>
          <h2 style="margin:6px 0 2px 0; font-size:1.5rem; font-weight:900;">
            ${res.passed ? 'BESTANDEN!' : 'NICHT BESTANDEN'}
          </h2>
          <div style="font-size:0.9rem; opacity:0.92;">
            ${this.escapeHtml(res.catalogTitle)} (${this.escapeHtml(res.modeLabel)})
          </div>
          <div class="result-percent">${res.percentage}%</div>
          <div style="font-size:0.9rem; font-weight:700;">
            ${res.correctCount} von ${res.totalQuestions} Fragen richtig
            (mind. ${res.passPercentage}% erforderlich)
          </div>
        </div>
      ` : `
        <!-- Übung ist keine Prüfung: Trefferquote und nächster Schritt statt Bestehensurteil (#171) -->
        <div class="result-hero practice">
          <div style="font-size:2.4rem;">📚</div>
          <h2 style="margin:6px 0 2px 0; font-size:1.5rem; font-weight:900;">Übung abgeschlossen</h2>
          <div style="font-size:0.9rem; opacity:0.92;">
            ${this.escapeHtml(res.catalogTitle)} (${this.escapeHtml(res.modeLabel)})
          </div>
          <div class="result-percent">${res.percentage}%</div>
          <div style="font-size:0.9rem; font-weight:700;">
            Trefferquote: ${res.correctCount} von ${res.totalQuestions} Fragen ohne Fehlversuch
          </div>
          <div style="font-size:0.86rem; margin-top:8px; opacity:0.95;">
            ${res.wrongCount > 0
              ? `Nächster Schritt: Übe die ${res.wrongCount === 1 ? 'falsche Frage' : `${res.wrongCount} falschen Fragen`} gleich noch einmal gezielt.`
              : 'Nächster Schritt: Übe offene Fragen oder teste dich mit einer Prüfung.'}
          </div>
        </div>
      `}

      <div class="stats-kpi-grid">
        <div class="kpi-box">
          <div class="kpi-val" style="color:var(--success-label);">${res.correctCount}</div>
          <div class="kpi-lbl">✓ Richtige Fragen</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val" style="color:var(--danger-label);">${res.wrongCount}</div>
          <div class="kpi-lbl">✗ Falsche Fragen</div>
        </div>
        <div class="kpi-box">
          <div class="kpi-val">${this.formatSeconds(res.durationSeconds || 0)}</div>
          <div class="kpi-lbl">⏱ Dauer</div>
        </div>
      </div>

      <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:18px;">
        <button class="btn btn-outline" style="flex:1" onclick="app.lastResult=null; app.switchTab('home');">
          ← Zurück zur Übersicht
        </button>
        ${res.wrongCount > 0 ? `
          <button class="btn btn-primary" style="flex:2" onclick="app.retryWrongQuestionsFromResult()">
            🔁 ${res.wrongCount} falsche Frage(n) jetzt gezielt üben
          </button>
        ` : ''}
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">Einzelauswertung der Fragen</h3>
        </div>

        <div class="filter-tabs">
          <button class="tab-btn ${this.resultFilter === 'all' ? 'active' : ''}"
                  onclick="app.resultFilter='all'; app.render();">
            Alle (${res.totalQuestions})
          </button>
          <button class="tab-btn ${this.resultFilter === 'wrong' ? 'active' : ''}"
                  onclick="app.resultFilter='wrong'; app.render();">
            ✗ Falsch (${res.wrongCount})
          </button>
          <button class="tab-btn ${this.resultFilter === 'correct' ? 'active' : ''}"
                  onclick="app.resultFilter='correct'; app.render();">
            ✓ Richtig (${res.correctCount})
          </button>
        </div>

        ${filteredItems.length === 0 ? `
          <p style="text-align:center; color:var(--text-muted); padding:16px 0;">
            Keine Fragen in dieser Filter-Ansicht.
          </p>
        ` : visibleItems.map(item => {
          if (item.missing) {
            return `
          <div class="review-item ${item.isCorrect ? 'review-correct' : 'review-wrong'}">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap;">
              <span style="font-weight:800; font-size:0.84rem; color:var(--text-main);">Frage Nr. ${item.questionNumber}</span>
              <span class="badge ${item.isCorrect ? 'badge-green' : 'badge-red'}">
                ${item.isCorrect ? '✓ Richtig beantwortet' : '✗ Falsch / Mit Fehler'}
              </span>
            </div>
            <p style="margin:8px 0 0 0; font-size:0.85rem; color:var(--text-muted);">
              Diese Frage gibt es im Fragebogen nicht mehr. Text und Antworten lassen sich deshalb nicht anzeigen.
            </p>
          </div>
        `;
          }
          const itemImg = item.image || imageMap.get(item.questionNumber) || '';
          return `
          <div class="review-item ${item.isCorrect ? 'review-correct' : 'review-wrong'}">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
              <span style="font-weight:800; font-size:0.84rem; color:var(--text-main);">
                Frage Nr. ${item.questionNumber}
              </span>
              <span style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end;">
                <span class="badge ${item.isCorrect ? 'badge-green' : 'badge-red'}">
                  ${item.isCorrect ? '✓ Richtig beantwortet' : '✗ Falsch / Mit Fehler'}
                </span>
                ${evalCatalog ? this.renderBookmarkButton(res.catalogId, item.questionNumber) : ''}
                ${evalCatalog ? this.renderReportButton(res.catalogId, item.questionNumber) : ''}
              </span>
            </div>
            <div style="font-weight:700; font-size:0.96rem; margin-bottom:10px;">
              ${this.escapeHtml(item.question)}
            </div>
            ${itemImg ? `
              <div style="margin:0 0 12px 0; text-align:center;">
                <img src="${this.escapeHtml(itemImg)}" alt="Fragenbild"
                     onclick="app.openImageLightbox(this.src, 'Frage Nr. ${item.questionNumber}')"
                     style="max-width:100%; max-height:200px; border-radius:10px; border:1.5px solid var(--border-color); cursor:zoom-in;" />
                <div style="font-size:0.74rem; color:var(--text-muted); margin-top:3px;">🔍 Antippen zum Vergrößern</div>
              </div>
            ` : ''}
            <div style="display:flex; flex-direction:column; gap:6px;">
              ${item.answers.map((a, idx) => {
                let bg = 'var(--bg-subtle)';
                let border = 'var(--border-color)';
                let badge = '';

                if (a.isCorrect && a.userSelected) {
                  bg = 'var(--success-bg)'; border = 'var(--success-border)';
                  badge = '<span class="badge badge-wrap badge-green">✓ Deine Wahl (Richtig)</span>';
                } else if (a.isCorrect && !a.userSelected) {
                  bg = 'rgba(234, 179, 8, 0.18)'; border = '#CA8A04';
                  badge = '<span class="badge badge-wrap" style="background:#FEF08A;color:#854D0E;">✓ Richtige Antwort (nicht gewählt)</span>';
                } else if (!a.isCorrect && a.userSelected) {
                  bg = 'var(--danger-bg)'; border = 'var(--danger-border)';
                  badge = '<span class="badge badge-wrap badge-red">✗ Deine Wahl (Falsch)</span>';
                }

                return `
                  <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:8px 10px; border-radius:8px; background:${bg}; border:1.5px solid ${border}; font-size:0.85rem;">
                    <span style="min-width:0; overflow-wrap:anywhere;"><strong>${letters[idx] || ''}:</strong> ${this.escapeHtml(a.text)}</span>
                    ${badge}
                  </div>
                `;
              }).join('')}
            </div>
            ${item.explanation ? `
              <div style="margin-top:8px; font-size:0.8rem; color:var(--success-text); background:var(--success-bg); padding:8px 10px; border-radius:6px;">
                💡 ${this.escapeHtml(item.explanation)}
                ${this.renderUnverifiedExplanationNote(res.catalogId)}
              </div>
            ` : ''}
          </div>
        `;
        }).join('')}
        ${this.renderShowMoreButton(hiddenCount, filteredItems.length, 'app.showMoreEvaluation()')}
      </div>
    `;
  }

  // Knopf „Mehr anzeigen“ unter einer abschnittsweise gezeigten Liste; die Gesamtzahl bezieht sich auf alle Treffer
  renderShowMoreButton(hiddenCount, totalCount, onclickJs) {
    if (hiddenCount <= 0) return '';
    const next = Math.min(LIST_PAGE_SIZE, hiddenCount);
    return `
      <div class="show-more" style="text-align:center; margin-top:12px;">
        <div style="font-size:0.8rem; color:var(--text-muted); margin-bottom:6px;">${totalCount - hiddenCount} von ${totalCount} angezeigt</div>
        <button class="btn btn-outline btn-sm" onclick="${onclickJs}">Mehr anzeigen (${next} weitere)</button>
      </div>
    `;
  }

  // Einzelauswertung: nächsten Abschnitt zeigen, Position bleibt
  showMoreEvaluation() {
    this.evalVisibleCount += LIST_PAGE_SIZE;
    this.render();
  }

  // Bildzuordnung Fragenummer → Bild, einmal je Fragebogen-Objekt statt einer Suche je Frage (#169)
  getCatalogImageMap(catalog) {
    if (!catalog || !Array.isArray(catalog.questions)) return new Map();
    let map = this.catalogImageMaps.get(catalog);
    if (!map || map.questionCount !== catalog.questions.length) {
      map = new Map();
      catalog.questions.forEach(q => { if (q.image && !map.has(q.number)) map.set(q.number, q.image); });
      map.questionCount = catalog.questions.length;
      this.catalogImageMaps.set(catalog, map);
    }
    return map;
  }

  // ==================== ANSICHT 4: STATISTIK & FORTSCHRITT ====================

  // Statistik des gewählten Fragebogens: Lernstand, Prüfungen und Verlauf
  renderStatsView() {
    const profile = this.storage.getActiveProfile();
    const catalogs = this.getVisibleCatalogs();
    const catalog = this.getSelectedCatalog();

    if (!profile) return '';

    if (!catalog || catalogs.length === 0) {
      return `
        <div class="card" style="text-align:center; padding:32px 18px;">
          <h3>🔒 Noch kein Fragebogen freigeschaltet</h3>
          <p style="color:var(--text-muted); font-size:0.9rem;">
            Sobald ein Fragebogen freigeschaltet ist, siehst du hier deine persönliche Lern- und Prüfungsstatistik.
          </p>
        </div>
      `;
    }

    const stats = this.storage.getCatalogStatsForProfile(catalog?.id, profile);
    const historyShown = this.historyFilter === 'all'
      ? stats.history
      : stats.history.filter(h => (h.mode === 'exam') === (this.historyFilter === 'exam'));
    const correctPct = stats.totalQuestions > 0 ? Math.round((stats.masteredCount / stats.totalQuestions) * 100) : 0;
    const wrongPct = stats.totalQuestions > 0 ? Math.round((stats.wrongCount / stats.totalQuestions) * 100) : 0;

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📊 Statistik für ${this.escapeHtml(profile.name)}</h2>
            <p class="card-subtitle">Persönlicher Lernfortschritt & Prüfungsergebnisse</p>
          </div>
          <select class="form-select" aria-label="Fragebogen für die Statistik wählen" style="width:auto; font-weight:700; font-size:0.85rem;"
                  onchange="app.selectCatalog(this.value)">
            ${catalogs.map(c => `
              <option value="${this.escapeHtml(c.id)}" ${c.id === catalog?.id ? 'selected' : ''}>
                ${this.escapeHtml(c.title)}
              </option>
            `).join('')}
          </select>
        </div>

        <div class="stats-kpi-grid">
          <div class="kpi-box">
            <div class="kpi-val" style="color:var(--success-label);">${stats.masteredPercent}%</div>
            <div class="kpi-lbl">Katalog gemeistert (${stats.masteredCount}/${stats.totalQuestions})</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-val" style="color:var(--accent-text);">${stats.examsPassed}/${stats.examsCount}</div>
            <div class="kpi-lbl">Prüfungen bestanden (${stats.passRate}%)</div>
          </div>
          <div class="kpi-box">
            <div class="kpi-val">${stats.avgExamPercent}%</div>
            <div class="kpi-lbl">Ø Prüfungs-Ergebnis</div>
          </div>
        </div>

        <div style="margin-bottom:12px;">
          <div style="display:flex; justify-content:space-between; font-size:0.82rem; font-weight:700; margin-bottom:6px;">
            <span style="color:var(--success-label);">✓ Sicher gewusst: ${stats.masteredCount}</span>
            <span style="color:var(--danger-label);">✗ Fehlerfragen: ${stats.wrongCount}</span>
            <span style="color:var(--text-muted);">○ Noch offen: ${stats.unseenCount}</span>
          </div>
          <div class="progress-bar-track" style="height:12px;">
            <div class="progress-seg-correct" style="width:${correctPct}%"></div>
            <div class="progress-seg-wrong" style="width:${wrongPct}%"></div>
          </div>
          ${this.renderLearningOverlapNote(stats)}
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding-top:10px; border-top:1px solid var(--border-color);">
          ${stats.wrongCount > 0 ? `
            <button class="btn btn-primary btn-sm" data-cat-id="${this.escapeHtml(catalog.id)}" onclick="app.startWrongQuestionsPractice(this.dataset.catId)">
              🎯 ${stats.wrongCount} Problemfrage(n) jetzt üben
            </button>
          ` : `<span style="font-size:0.82rem; color:var(--success-label); font-weight:700;">Keine offenen Fehlerfragen!</span>`}

          <button class="btn btn-danger-outline btn-sm"
                  data-cat-id="${this.escapeHtml(catalog.id)}"
                  onclick="app.confirmResetCatalogProgress(this.dataset.catId)">
            Fortschritt zurücksetzen
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3 class="card-title">🕓 Letzte Prüfungen & Übungen</h3>
        </div>
        ${!stats.history || stats.history.length === 0 ? `
          <p style="color:var(--text-muted); font-size:0.88rem; text-align:center; padding:14px 0;">
            Noch keine abgeschlossenen Durchgänge für diesen Fragebogen vorhanden.
          </p>
        ` : `
          <div class="filter-tabs filter-tabs-compact">
            <button class="tab-btn ${this.historyFilter === 'all' ? 'active' : ''}" onclick="app.setHistoryFilter('all')">
              Alle (${stats.history.length})
            </button>
            <button class="tab-btn ${this.historyFilter === 'exam' ? 'active' : ''}" onclick="app.setHistoryFilter('exam')">
              Prüfungen (${stats.history.filter(h => h.mode === 'exam').length})
            </button>
            <button class="tab-btn ${this.historyFilter === 'practice' ? 'active' : ''}" onclick="app.setHistoryFilter('practice')">
              Übungen (${stats.history.filter(h => h.mode !== 'exam').length})
            </button>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${historyShown.length === 0 ? `
              <p style="color:var(--text-muted); font-size:0.88rem; text-align:center; padding:8px 0; margin:0;">
                Keine Einträge in dieser Ansicht.
              </p>
            ` : ''}
            ${historyShown.slice(0, this.historyLimit).map((h) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; padding:12px; border-radius:var(--radius-md); border:1px solid var(--border-color); background:var(--bg-subtle);">
                <div>
                  <div style="display:flex; align-items:center; gap:6px; margin-bottom:3px;">
                    <span class="badge ${h.mode === 'exam' ? 'badge-red' : 'badge-green'}">
                      ${h.mode === 'exam' ? '🎓 Prüfung' : '📚 Übung'}
                    </span>
                    <strong style="font-size:0.9rem;">${h.percentage}% (${h.correctCount}/${h.totalQuestions} richtig)</strong>
                  </div>
                  <div style="font-size:0.78rem; color:var(--text-muted);">
                    ${this.escapeHtml(h.modeLabel || '')} · ${this.formatDate(h.timestamp)}
                  </div>
                </div>
                <div style="display:flex; align-items:center; gap:8px;">
                  ${h.mode === 'exam' ? `
                    <span class="badge ${h.passed ? 'badge-green' : 'badge-red'}">
                      ${h.passed ? 'Bestanden' : 'Nicht best.'}
                    </span>
                  ` : ''}
                  ${this.storage.historyEntryHasDetails(h) ? `
                    <button class="btn btn-outline btn-sm"
                            data-session-id="${this.escapeHtml(h.id)}"
                            onclick="app.viewHistorySession(this.dataset.sessionId)">
                      Details
                    </button>
                  ` : ''}
                </div>
              </div>
            `).join('')}
            ${historyShown.length > this.historyLimit ? `
              <button class="btn btn-outline btn-block" onclick="app.showMoreHistory()">
                Weitere anzeigen (${historyShown.length - this.historyLimit} älter)
              </button>
            ` : ''}
          </div>
        `}
      </div>
    `;
  }

  // Wählt, welche Verlaufseinträge die Statistik zeigt (alle, Prüfungen, Übungen)
  setHistoryFilter(filter) {
    this.historyFilter = filter;
    this.historyLimit = 20;
    this.render();
  }

  // Zeigt im Verlauf der Statistik 20 weitere ältere Einträge
  showMoreHistory() {
    this.historyLimit += 20;
    this.render();
  }

  // Öffnet eine frühere Übung oder Prüfung aus dem Verlauf in der Auswertung
  viewHistorySession(sessionId) {
    const profile = this.storage.getActiveProfile();
    if (!profile || !Array.isArray(profile.history)) return;
    const found = profile.history.find(h => h.id === sessionId);
    if (found) {
      this.lastResult = this.storage.expandHistoryEntry(found);
      this.resultFilter = 'all';
      window.scrollTo({ top: 0, behavior: this.scrollBehavior() });
      this.render();
    }
  }

  // ==================== ANSICHT 5: PROFILE VERWALTEN (OHNE DIENSTGRAD) ====================

  // Profile verwalten: wechseln, anlegen, bearbeiten, löschen, sichern und Sicherung einspielen; eigenes Branding ändern
  renderProfilesView() {
    const profiles = this.storage.getProfiles();
    const active = this.storage.getActiveProfile();
    const activeVisibleCat = this.getSelectedCatalog();
    const isCustomBrand = this.storage.isCustomBrandingMode();
    const appConfig = this.storage.getAppConfig();

    return `
      <div class="card">
        <div class="card-header" style="margin-bottom:4px;">
          <div>
            <h2 class="card-title">🎨 Darstellung & Design-Modus</h2>
            <p class="card-subtitle">Wähle zwischen hellem Design, dunklem Nachtmodus oder automatischer Anpassung</p>
          </div>
          ${this.renderThemeSelectorBar()}
        </div>
      </div>

      ${isCustomBrand ? `
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">🚒 Deine Feuerwehr (Name & Wappen)</h2>
              <p class="card-subtitle">Diese Angaben bleiben lokal auf deinem Gerät gespeichert und werden bei App-Updates nicht überschrieben.</p>
            </div>
          </div>

          <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap; margin-bottom:16px; padding-bottom:14px; border-bottom:1px solid var(--border-color);">
            ${appConfig.logo ? `
              <img src="${this.escapeHtml(appConfig.logo)}"
                   alt="Feuerwehr-Wappen"
                   style="width:68px; height:68px; border-radius:14px; object-fit:contain; background:var(--bg-subtle); padding:4px; border:2px solid var(--border-color);" />
            ` : `
              <label title="Wappen deiner Feuerwehr – hier hinzufügen"
                     style="width:92px; min-height:72px; border-radius:14px; border:2px dashed var(--input-border); background:var(--bg-subtle); display:flex; flex-direction:column; align-items:center; justify-content:center; padding:6px; text-align:center; cursor:pointer; flex-shrink:0; gap:2px;">
                <span style="font-size:1.1rem;">🛡️</span>
                <span style="font-size:0.62rem; font-weight:800; line-height:1.15; color:var(--text-main);">Wappen deiner Feuerwehr</span>
                <span style="font-size:0.58rem; color:var(--text-muted);">hier hinzufügen</span>
                <input type="file" accept="image/*" style="display:none;" onchange="app.handleUserBrandingLogoUpload(this.files[0])" />
              </label>
            `}
            <div style="flex:1; min-width:200px;">
              <label style="font-size:0.8rem; font-weight:700; color:var(--text-muted); display:block; margin-bottom:4px;">
                Wappen deiner Feuerwehr hochladen (.png, .svg, .jpg)
              </label>
              <input type="file" accept="image/*" class="form-input" style="padding:6px;"
                     onchange="app.handleUserBrandingLogoUpload(this.files[0])" />
            </div>
            ${appConfig.logo ? `
              <button class="btn btn-danger-outline btn-sm" onclick="app.removeUserBrandingLogo()">
                Wappen entfernen
              </button>
            ` : ''}
          </div>

          <div style="display:flex; align-items:flex-end; gap:10px; flex-wrap:wrap;">
            <div class="input-group" style="flex:1; min-width:200px;">
              <label>Name deiner Feuerwehr</label>
              <input type="text" id="user-branding-fw-name" class="form-input"
                     placeholder="z. B. Freiwillige Feuerwehr Musterstadt"
                     value="${this.escapeHtml(appConfig.feuerwehrName || '')}" />
            </div>
            <button class="btn btn-navy btn-sm" onclick="app.saveUserBrandingName()">
              Speichern
            </button>
          </div>
        </div>
      ` : ''}

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">👥 Benutzer-Profile</h2>
            <p class="card-subtitle">Jedes Profil speichert seinen eigenen Lernfortschritt und eigene Prüfungsergebnisse</p>
          </div>
          <button class="btn btn-primary btn-sm" onclick="app.openCreateProfileModal()">
            + Neues Profil
          </button>
        </div>

          <div style="display:flex; flex-direction:column; gap:10px;">
            ${profiles.map(p => {
              const isAct = active && active.id === p.id;
              const initials = p.name.split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2);
              const pStats = activeVisibleCat ? this.storage.getCatalogStatsForProfile(activeVisibleCat.id, p) : null;
              const examsCount = pStats ? pStats.examsCount : (Array.isArray(p.history) ? p.history.filter(h => h.mode === 'exam').length : 0);
              return `
                <div class="catalog-item ${isAct ? 'selected' : ''}"
                     data-profile-id="${this.escapeHtml(p.id)}"
                     onclick="app.storage.setActiveProfile(this.dataset.profileId); app.render();">
                  <div class="profile-avatar" style="width:44px; height:44px; font-size:1rem; background:${p.color}; border-color:#E2E8F0;">
                    ${this.escapeHtml(initials)}
                  </div>
                  <div class="catalog-info">
                    <div class="catalog-name">
                      ${this.escapeHtml(p.name)}
                      ${isAct ? '<span class="badge badge-green" style="margin-left:6px;">Aktiv</span>' : ''}
                    </div>
                    <div class="catalog-meta">
                      Lernstand: ${pStats ? `${pStats.masteredPercent}% (${pStats.masteredCount}/${pStats.totalQuestions})` : 'Kein Katalog sichtbar'} · Prüfungen: ${examsCount}
                    </div>
                  </div>
                  <button class="btn btn-outline btn-sm"
                          title="Profil bearbeiten"
                          aria-label="Profil ${this.escapeHtml(p.name)} bearbeiten"
                          data-profile-id="${this.escapeHtml(p.id)}"
                          onclick="event.stopPropagation(); app.openCreateProfileModal(this.dataset.profileId)">
                    ✏️
                  </button>
                  ${profiles.length > 1 ? `
                    <button class="btn btn-outline btn-sm"
                            title="Profil löschen"
                            aria-label="Profil löschen"
                            data-profile-id="${this.escapeHtml(p.id)}"
                            onclick="event.stopPropagation(); app.confirmDeleteProfile(this.dataset.profileId)">
                      ${TRASH_ICON_SVG}
                    </button>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>

        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:16px; padding-top:14px; border-top:1px solid var(--border-color);">
          <button class="btn btn-outline btn-sm" onclick="app.saveProfileBackup()">💾 Profil sichern</button>
          <label class="btn btn-outline btn-sm" style="cursor:pointer;">
            📂 Profil wiederherstellen
            <input type="file" accept=".json,application/json" style="display:none;"
                   onchange="app.handleProfileBackupFile(this.files[0], 'profiles'); this.value='';" />
          </label>
        </div>
      </div>
    `;
  }

  // ==================== ANSICHT 6: ADMIN-BEREICH (NUR EINLADUNGSLINKS & ADMIN-PIN) ====================

  // Admin-Bereich: Einladungslinks, Freischaltlinks für gesperrte Fragebögen, Admin-PIN, Sperren
  renderAdminView() {
    if (!this.adminUnlocked && !this.devUnlocked) {
      return this.renderHomeView();
    }

    const lockedCatalogs = this.storage.getCatalogs().filter(c => c.requiresUnlock !== false);
    const inviteModes = this.getVisibleInviteModes();
    const inviteIntro = inviteModes.length > 1
      ? 'Es gibt je einen Link für die eigene Feuerwehr und einen neutralen Link für andere Feuerwehren.'
      : 'Hier erstellst du den Einladungslink für deine Feuerwehr.';

    return `
      <!-- TOP BAR ADMIN -->
      <div class="card" style="background:linear-gradient(135deg, #1E293B 0%, #0F172A 100%); color:#FFF; border:none;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <span class="badge" style="background:var(--fw-gold); color:#0F172A; margin-bottom:4px; font-weight:800;">🛡️ Admin-Bereich</span>
            <h2 style="margin:0; font-size:1.15rem;">Zugangslinks & PIN-Verwaltung</h2>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-sm" style="background:#EF4444; color:#FFFFFF; border:none; font-weight:700; padding:6px 14px; border-radius:6px; cursor:pointer; box-shadow:0 2px 6px rgba(239,68,68,0.3); white-space:nowrap; flex-shrink:0;"
                    onclick="app.lockAdminArea();" title="Admin-Bereich sperren">
              🔒 Sperren
            </button>
          </div>
        </div>
      </div>

      <!-- 1. EINLADUNGSLINKS FÜR APP-ZUGANG -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🎟 Einladungslinks für App-Zugang</h3>
            <p class="card-subtitle">
              ${inviteIntro} Kopiere den Link zusammen mit der PIN und sende ihn weiter. Beim ersten Öffnen tippt der Nutzer die PIN ein und hat vollen Zugriff auf die gesamte App (auch 100 % offline). Der Link bleibt fest. Die PIN gilt 4 Stunden, danach erstellst du hier eine neue. Löschen macht den Link unbrauchbar.
            </p>
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:12px;">
          ${inviteModes.map(mode => this.renderInviteRow(mode)).join('')}
        </div>
      </div>

      <!-- 2. LEHRGANGS-FREISCHALTLINKS (EINZELNE FRAGEBÖGEN) -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🎓 Lehrgangs-Freischaltlinks (einzelne Fragebögen)</h3>
            <p class="card-subtitle">
              Für jeden gesperrten Fragebogen gibt es einen Freischaltlink mit Code. Der Code gilt zusammen mit dem Link direkt für diesen Lehrgang (100 % offline). Der Link bleibt fest. Der Code gilt 4 Stunden, danach erstellst du hier einen neuen. Löschen macht den Link unbrauchbar.
            </p>
          </div>
        </div>

        ${lockedCatalogs.length === 0 ? `
          <div style="padding:16px; background:var(--bg-subtle); border-radius:var(--radius-md); border:1px dashed var(--input-border); font-size:0.86rem; color:var(--text-muted);">
            Aktuell sind alle hinterlegten Fragebögen als offen markiert. Sobald ein Fragebogen gesperrt ist (Standard für neue Kataloge), kannst du hier Freischaltlinks erstellen.
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${lockedCatalogs.map(cat => this.renderCatalogInviteRow(cat)).join('')}
          </div>
        `}
      </div>

      <!-- 3. GEMELDETE FEHLER IN FRAGEN -->
      ${this.renderQuestionReportsCard()}

      <!-- 4. EIGENE PIN ÄNDERN: heißt auch in einer Partner-Sitzung „Admin-PIN“; gespeichert wird je Sitzung
           die Admin- bzw. Partner-PIN. „Partner-PIN“ steht nur im Entwickler-Bereich (Karte 5). -->
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🔑 Admin-PIN ändern</h3>
            <p class="card-subtitle">PIN zum Entsperren dieses Admin-Bereichs</p>
          </div>
        </div>
        <div style="margin-bottom:14px;">
          <button class="btn btn-navy btn-sm" onclick="app.openPinChangeModal('${this.partnerSession ? 'local-partner' : 'local-admin'}')">
            PIN ändern
          </button>
        </div>
        <div style="padding-top:12px; border-top:1px solid var(--border-color); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <span style="font-size:0.8rem; color:var(--text-muted);">Admin-PIN vergessen oder zurücksetzen?</span>
          <button class="btn btn-outline btn-sm" onclick="app.resetOwnPinPrompt()">
            PIN auf Standard zurücksetzen
          </button>
        </div>
      </div>

      <!-- 5. ANLEITUNG FÜR DEN ADMIN-BEREICH (js/app-help.js) -->
      ${this.renderAdminHelpCard()}
    `;
  }

  // ==================== ANSICHT 7: ENTWICKLER-BEREICH (ROOT / CODE / EXPORT) ====================

  // Entwickler-Bereich: Export-Toolbar, Branding, Fragebogen-Editor mit Import, Dokumente, Entwickler-PIN
  // Entwickler-Reiter: dauerhafter Hinweis, solange die Fragebögen nicht über server.js gespeichert wurden
  // oder der Browserspeicher voll ist
  renderCatalogSaveStatus() {
    const notes = [];
    if (this.storage.catalogSaveError) {
      notes.push(`<strong>⚠️ Fragebögen nur im Browser gespeichert, nicht in den Projektdateien. Läuft START_APP.bat?</strong> (Fehler: ${this.escapeHtml(this.storage.catalogSaveError)}) Die nächste Änderung versucht es erneut.`);
    }
    if (this.storage.catalogBrowserStorageFull) {
      notes.push('<strong>Browserspeicher voll.</strong> Die Fragebögen werden nur noch über server.js in data/ gespeichert.');
    }
    if (!notes.length) return '';
    return `
      <div role="alert" style="margin-bottom:14px; padding:10px 12px; border-radius:8px; border:1.5px solid var(--danger-label); font-size:0.86rem; line-height:1.5; color:var(--text-main);">
        ${notes.join('<br/>')}
      </div>
    `;
  }

  renderDeveloperView() {
    if (!this.devUnlocked) {
      return this.renderHomeView();
    }

    const catalogs = this.storage.getCatalogs();
    const editCat = this.storage.getCatalogById(this.devEditingCatalogId) || catalogs[0];
    if (editCat && this.devEditingCatalogId !== editCat.id) {
      this.devEditingCatalogId = editCat.id;
    }

    // Gestaltung der Export-Buttons: .js dunkel (empfohlen), .json hell (Sicherung)
    const btnStyleJs = 'background:#1E293B; color:#FFFFFF; border:1px solid #334155; font-weight:700; font-size:0.8rem; padding:6px 10px; border-radius:6px; cursor:pointer; box-shadow:0 1px 3px rgba(0,0,0,0.15);';
    const btnStyleJson = 'background:#FFFFFF; color:#0F172A; border:1px solid #CBD5E1; font-weight:700; font-size:0.8rem; padding:6px 10px; border-radius:6px; cursor:pointer; box-shadow:0 1px 3px rgba(0,0,0,0.08);';

    return `
      <div id="dev-catalog-save-status">${this.renderCatalogSaveStatus()}</div>
      <!-- TOP BAR ENTWICKLER -->
      <div class="card" style="background:var(--bg-card); color:var(--text-main); border:1.5px solid var(--border-color); padding:16px; box-shadow:var(--shadow-md);">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px; margin-bottom:14px;">
          <div>
            <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
              <span class="badge" style="background:var(--fw-gold); color:#0F172A; font-weight:800;">⚙️ Entwickler-Modus aktiv</span>
            </div>
            <h2 style="margin:0; font-size:1.18rem; color:var(--text-main);">Fragebögen, Dokumente & App-Einstellungen</h2>
          </div>
          <button class="btn btn-sm" style="background:#EF4444; color:#FFFFFF; border:none; font-weight:700; display:flex; align-items:center; gap:6px; cursor:pointer; padding:6px 14px; border-radius:6px; box-shadow:0 2px 6px rgba(239,68,68,0.3); white-space:nowrap; flex-shrink:0;"
                  onclick="app.lockAdminArea();" title="Entwickler- und Admin-Modus jetzt wieder sperren">
            🔒 Sperren
          </button>
        </div>

        <div style="background:var(--bg-subtle); border:1px solid var(--border-color); border-radius:8px; padding:12px 14px;">
          <div style="font-size:0.75rem; color:var(--text-muted); font-weight:800; margin-bottom:8px; text-transform:uppercase; letter-spacing:0.5px;">
            Exporte (Backup oder Arbeit ohne Server):
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <button style="${btnStyleJs}" onclick="app.downloadDefaultCatalogsJs()" title="Empfohlen: In data/defaultCatalogs.js speichern">💾 Fragen (.js)</button>
            <button style="${btnStyleJson}" onclick="app.downloadCatalogsJson()" title="Backup: In data/frageboegen.json speichern">💾 Fragen (.json)</button>
            <button class="btn btn-sm" style="background:#0284C7; color:#FFFFFF; font-weight:800; border:none; padding:6px 12px; border-radius:6px; cursor:pointer;" onclick="app.openExportInfoModal()" title="Erklärung: Wofür sind die Exporte?">ℹ️ Info</button>
          </div>
        </div>
      </div>

      <!-- 1. STARTSEITEN-BANNER (LOGO & NAME) -->
      ${(() => {
        const devCfg = this.storage.getDevAppConfig();
        const isCustomTest = this.storage.isCustomBrandingMode();
        const canEdit = this.storage.isLocalDevServerHost();
        return `
      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">🚒 1. Feuerwehr-Wappen & Name auf Startseite</h3>
            <p class="card-subtitle">Personalisiere das Startseiten-Banner für die Feuerwehr</p>
          </div>
        </div>

        ${isCustomTest ? `
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; background:rgba(2,132,199,0.1); border:1px solid #0284C7; border-radius:8px; padding:10px 12px; margin-bottom:14px; font-size:0.82rem;">
            <span>🌐 Auf diesem Gerät ist aktuell der <strong>neutrale Modus (andere Feuerwehr)</strong> aktiv.</span>
            <button class="btn btn-outline btn-sm" onclick="app.storage.clearUserBranding(); app.render();">
              Test-Modus beenden (zurück zum Standard)
            </button>
          </div>
        ` : ''}

        ${canEdit ? '' : `
          <div style="padding:10px 12px; margin-bottom:14px; border-radius:8px; border:1px solid var(--border-color); background:var(--bg-subtle); font-size:0.84rem; color:var(--text-muted);">
            ℹ️ Wappen und Name lassen sich nur am PC über START_APP.bat ändern.
          </div>
        `}

        <div style="display:flex; align-items:center; gap:16px; flex-wrap:wrap; margin-bottom:16px; padding-bottom:14px; border-bottom:1px solid var(--border-color);">
          <img id="dev-logo-preview" src="${this.escapeHtml(this.devPendingLogo || devCfg.logo || 'assets/app-logo.jpg')}"
               alt="Vorschau Startseiten-Logo"
               style="width:68px; height:68px; border-radius:14px; object-fit:contain; background:var(--bg-subtle); padding:4px; border:2px solid var(--border-color); box-shadow:0 2px 6px rgba(0,0,0,0.15);" />
          ${canEdit ? `
            <div style="flex:1; min-width:200px;">
              <label style="font-size:0.8rem; font-weight:700; color:var(--text-muted); display:block; margin-bottom:4px;">
                Eigenes Feuerwehr-Logo / Wappen hochladen (.png, .svg, .jpg)
              </label>
              <div style="display:flex; gap:10px; flex-wrap:wrap; align-items:center;">
                <input type="file" id="admin-logo-input" accept="image/*" class="form-input" style="flex:1 1 200px; min-width:0; padding:6px;"
                       onchange="app.handleLogoUpload(this.files[0])" />
                <button id="dev-logo-save" class="btn btn-navy btn-sm" onclick="app.saveDevLogo()" ${this.devPendingLogo ? '' : 'disabled'}>
                  Wappen speichern
                </button>
              </div>
            </div>
          ` : `
            <div style="flex:1; min-width:200px; font-weight:800; color:var(--text-main);">
              ${this.escapeHtml(devCfg.feuerwehrName || 'Freiwillige Feuerwehr')}
            </div>
          `}
        </div>

        ${canEdit ? `
          <div style="display:flex; align-items:flex-end; gap:10px; flex-wrap:wrap;">
            <div class="input-group" style="flex:1; min-width:200px;">
              <label>Name der Feuerwehr im Startseiten-Banner</label>
              <input type="text" id="admin-fw-name" class="form-input" placeholder="z. B. Freiwillige Feuerwehr Musterstadt"
                     value="${this.escapeHtml(devCfg.feuerwehrName || 'Freiwillige Feuerwehr')}" />
            </div>
            <button class="btn btn-navy btn-sm" onclick="app.saveFeuerwehrName()">
              Name speichern
            </button>
          </div>
        ` : ''}
      </div>
        `;
      })()}

      <!-- 2. FRAGEBOGEN AUSWAHL & IMPORT -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">2. Fragenkatalog auswählen oder neu hinzufügen</h3>
        </div>

        <select class="form-select" style="width:100%; font-weight:700; margin-bottom:${editCat && editCat.requiresUnlock !== false ? '6px' : '14px'};"
                onchange="app.devEditingCatalogId=this.value; app.devVisibleCount=LIST_PAGE_SIZE; app.render();">
          ${catalogs.map(c => `
            <option value="${this.escapeHtml(c.id)}" ${c.id === editCat?.id ? 'selected' : ''}>
              ${c.requiresUnlock !== false ? '🔒 ' : ''}${c.icon || '🚒'} ${this.escapeHtml(c.title)} (${c.questions.length} Fragen)
            </option>
          `).join('')}
        </select>

        ${editCat && editCat.requiresUnlock !== false ? `
          <p style="margin:0 0 14px 0; font-size:0.8rem; color:var(--text-muted);">
            🔒 <strong>Nur mit Freischaltlink sichtbar:</strong> Teilnehmer sehen diesen Fragebogen erst, wenn sie ihn über einen Lehrgangs-Link aus dem Admin-Bereich freigeschaltet haben. Ändern unter „3. Prüfungsbedingungen“.
          </p>
        ` : ''}

        <div style="background:var(--bg-subtle); border:1.5px dashed var(--input-border); border-radius:var(--radius-md); padding:14px;">
          <div style="font-weight:800; font-size:0.9rem; margin-bottom:4px;">
            📥 Fragen aus Datei importieren (Excel .xlsx, CSV oder JSON)
          </div>
          <p style="margin:0 0 10px 0; font-size:0.8rem; color:var(--text-muted);">
            Lade eine Excel-Tabelle (<code>.xlsx</code>), CSV oder JSON hoch.
            ${editCat ? `Ziel-Fragebogen für CSV/Excel: <strong>${this.escapeHtml(editCat.title)}</strong>.` : ''}
          </p>
          <div style="display:flex; gap:14px; flex-wrap:wrap; margin-bottom:10px; font-size:0.84rem; font-weight:700;">
            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
              <input type="radio" name="dev-import-mode" value="replace"
                     ${this.devImportMode !== 'append' ? 'checked' : ''}
                     onchange="app.devImportMode=this.value;" />
              <span>Fragen ersetzen (Standard)</span>
            </label>
            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;">
              <input type="radio" name="dev-import-mode" value="append"
                     ${this.devImportMode === 'append' ? 'checked' : ''}
                     onchange="app.devImportMode=this.value;" />
              <span>Zusätzliche Fragen anhängen (fortlaufend nummeriert)</span>
            </label>
          </div>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <input type="file" id="dev-file-import" accept=".xlsx,.csv,.json" class="form-input" style="flex:1 1 220px; min-width:0; padding:7px;" />
            <button class="btn btn-navy btn-sm" onclick="app.handleDeveloperFileUpload()">
              Datei importieren
            </button>
            <button class="btn btn-outline btn-sm" onclick="app.downloadCsvTemplate()">
              📄 CSV-Vorlage
            </button>
          </div>
        </div>

        <div style="margin-top:14px;">
          <button class="btn btn-primary btn-sm" onclick="app.openNewCatalogModal()">
            + Neuer Fragebogen
          </button>
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:16px; padding-top:14px; border-top:1px solid var(--border-color);">
          ${editCat && catalogs.length > 1 ? `
            <button class="btn btn-danger-outline btn-sm"
                    data-cat-id="${this.escapeHtml(editCat.id)}"
                    onclick="app.confirmDeleteCatalog(this.dataset.catId)">
              🗑 Katalog löschen
            </button>
          ` : ''}
          <button class="btn btn-outline btn-sm"
                  onclick="if(confirm('Alle lokalen Änderungen verwerfen und auf die Standard-Fragebögen aus dem Code zurücksetzen?')) { app.storage.resetCatalogsToDefault(); app.render(); }">
            🔄 Auf Standard-Fragebögen zurücksetzen
          </button>
        </div>
      </div>

      ${editCat ? `
        <!-- PRÜFUNGSBEDINGUNGEN -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">3. Prüfungsbedingungen für „${this.escapeHtml(editCat.title)}“</h3>
              <p class="card-subtitle">Gilt sofort für die Prüfungssimulation</p>
            </div>
          </div>

          <div style="display:grid; gap:12px; margin-bottom:14px;">
            <div class="input-group">
              <label>Titel des Fragebogens</label>
              <input type="text" id="dev-cat-title" class="form-input" value="${this.escapeHtml(editCat.title)}" />
            </div>
            <div class="input-group">
              <label>Untertitel / Beschreibung</label>
              <input type="text" id="dev-cat-subtitle" class="form-input" value="${this.escapeHtml(editCat.subtitle || '')}" />
            </div>
          </div>

          <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:12px; background:var(--bg-selected-red); padding:14px; border-radius:var(--radius-md); border:1px solid var(--border-selected-red); margin-bottom:14px;">
            <div class="input-group">
              <label style="color:var(--exam-box-title);">Anzahl Prüfungsfragen (Zufall)</label>
              <input type="number" id="dev-exam-count" class="form-input" min="1" max="500"
                     value="${editCat.examConfig?.questionCount || 50}" />
              <span style="font-size:0.74rem; color:var(--text-muted);">z. B. 50 zufällige Fragen (aktuell ${editCat.questions.length})</span>
            </div>

            <div class="input-group">
              <label style="color:var(--exam-box-title);">Bestehensgrenze (%)</label>
              <input type="number" id="dev-exam-pass" class="form-input" min="1" max="100"
                     value="${editCat.examConfig?.passPercentage || 75}" />
              <span style="font-size:0.74rem; color:var(--text-muted);">z. B. 75 % richtige Antworten</span>
            </div>

            <div class="input-group">
              <label style="color:var(--exam-box-title);">Zeitlimit in Minuten (0 = ohne)</label>
              <input type="number" id="dev-exam-time" class="form-input" min="0" max="300"
                     value="${editCat.examConfig?.timeLimitMinutes ?? 45}" />
              <span style="font-size:0.74rem; color:var(--text-muted);">0 für unbegrenzte Zeit</span>
            </div>
          </div>

          <label style="display:flex; align-items:flex-start; gap:10px; padding:12px 14px; border-radius:var(--radius-md); border:1.5px solid var(--border-color); background:var(--bg-subtle); margin-bottom:14px; cursor:pointer;">
            <input type="checkbox" id="dev-cat-always-open" ${editCat.requiresUnlock === false ? 'checked' : ''}
                   style="width:20px; height:20px; margin-top:2px; accent-color:var(--fw-red); cursor:pointer;" />
            <div>
              <div style="font-weight:800; font-size:0.9rem; color:var(--text-main);">
                🔓 Immer offen für alle Teilnehmer (kein Freischaltlink nötig)
              </div>
              <div style="font-size:0.78rem; color:var(--text-muted); margin-top:2px;">
                Standardmäßig ist jeder Fragebogen für Teilnehmer gesperrt (im Entwickler-Modus immer sichtbar). Haken nur setzen, wenn dieser Fragebogen frei zugänglich sein soll.
              </div>
            </div>
          </label>

          <button class="btn btn-primary btn-block" onclick="app.saveCatalogConfig()">
            ✓ Prüfungsbedingungen & Titel speichern
          </button>
        </div>

        <!-- FRAGEN-EDITOR -->
        <div class="card">
          <div class="card-header">
            <div>
              <h3 class="card-title">4. Fragenkatalog bearbeiten (${editCat.questions.length} Fragen)</h3>
              <p class="card-subtitle">Klicke auf ✏️ zum Bearbeiten oder füge neue Fragen hinzu</p>
            </div>
            <button class="btn btn-success btn-sm" onclick="app.openQuestionModal(-1)">
              + Neue Frage hinzufügen
            </button>
          </div>

          <div style="margin-bottom:12px;">
            <input type="text" id="dev-question-search" class="form-input" placeholder="🔍 Frage oder Fragenummer suchen..."
                   value="${this.escapeHtml(this.devSearchQuery)}"
                   oninput="app.scheduleDevSearch(this.value)" />
          </div>

          <div id="dev-question-list" style="max-height:480px; overflow-y:auto; border:1px solid var(--border-color); border-radius:var(--radius-md);">
            ${this.renderDevQuestionListHtml(editCat)}
          </div>
        </div>
      ` : ''}

      <!-- 5. ZUGANGS-PINS FÜR ALLE GERÄTE -->
      <div class="card">
        <h3 class="card-title" style="margin-bottom:6px;">5. Zugangs-PINs (für alle Geräte)</h3>
        <p class="card-subtitle" style="margin-bottom:14px;">
          Ändert die PIN im Code (js/storage.js) und trägt sie in PRIVAT_ADMIN.md ein. Sie gilt auf allen Geräten, sobald die Änderung committet und gemergt ist.
        </p>
        ${this.storage.isLocalDevServerHost() ? '' : `
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:14px;">
            Nur am Entwicklungsrechner über START_APP.bat möglich.
          </p>
        `}
        ${this.renderCentralPinField('dev', 'Entwickler-PIN ändern')}
        ${this.renderCentralPinField('admin', 'Admin-PIN ändern')}
        ${this.renderCentralPinField('partner', 'Partner-PIN ändern')}
      </div>

      <!-- 6. APP-SPERRE -->
      ${this.renderAppLockCard()}

      <!-- ANLEITUNG FÜR DEN ENTWICKLERBEREICH (js/app-help.js) -->
      ${this.renderDevHelpCard()}
    `;
  }

  // Baut den Knopf, der das Fenster zum Ändern einer zentralen PIN öffnet (gesperrt außerhalb des lokalen Servers)
  renderCentralPinField(role, label) {
    const disabled = this.storage.isLocalDevServerHost() ? '' : 'disabled';
    return `
      <div style="margin-bottom:14px;">
        <button class="btn btn-navy btn-sm" onclick="app.openPinChangeModal('central-${role}')" ${disabled}>
          ${label}
        </button>
      </div>
    `;
  }

  // ==================== APP-SPERRE ====================

  // Prüft, ob dieses Gerät gerade gesperrt ist. Neutral heißt: neutraler Link oder neutraler Modus (auch Partner-PIN).
  isAppLockActive() {
    if (this.appLockDismissed) return false;
    const isNeutralDevice = this.urlBrandingMode === 'custom' || this.storage.isCustomBrandingMode();
    return this.storage.isAppLockedFor(this.appLockValue, isNeutralDevice);
  }

  // Zeichnet das Hinweisfenster der App-Sperre. Ohne 5-Klick-Zugang; schließen nur am Entwicklungsrechner,
  // damit der Entwickler-Bereich zum Entsperren erreichbar bleibt.
  renderAppLockScreen() {
    return `
      <div class="app-lock-screen">
        <div class="card app-lock-box" role="alertdialog" aria-labelledby="app-lock-text">
          <img src="assets/app-logo.jpg" alt="LÖSCHSTOFF ACADEMY Logo" class="app-lock-logo" />
          <h1 class="app-lock-title">LÖSCHSTOFF <span>ACADEMY</span></h1>
          <div class="app-lock-claim">Wissen. Trainieren. Einsatzbereit.</div>
          <p id="app-lock-text" class="app-lock-text">Diese App ist zurzeit gesperrt.</p>
          ${this.storage.isLocalDevServerHost() ? `
            <button type="button" class="btn btn-outline btn-block" onclick="app.dismissAppLock()">
              Schließen (nur am Entwicklungsrechner)
            </button>
          ` : ''}
        </div>
      </div>
    `;
  }

  // Entwicklungsrechner: blendet das Hinweisfenster bis zum Neuladen aus
  dismissAppLock() {
    if (!this.storage.isLocalDevServerHost()) return;
    this.appLockDismissed = true;
    this.render();
  }

  // Liefert den Anzeigetext zu einem Wert der App-Sperre
  getAppLockLabel(value) {
    return {
      keine: 'Nicht gesperrt',
      standard: 'Gesperrt: Standard',
      neutral: 'Gesperrt: Neutral',
      beide: 'Gesperrt: Standard und Neutral'
    }[value] || 'Nicht gesperrt';
  }

  // Entwickler-Bereich, Karte 6: Zustand der App-Sperre mit „Sperren …“ und „Entsperren“ (nur über START_APP.bat)
  renderAppLockCard() {
    const isLocal = this.storage.isLocalDevServerHost();
    const disabled = isLocal ? '' : 'disabled';
    const isLocked = this.appLockCardValue !== 'keine';
    return `
      <div class="card">
        <h3 class="card-title" style="margin-bottom:6px;">6. 🔒 App-Sperre</h3>
        <p class="card-subtitle" style="margin-bottom:14px;">
          Sperrt die veröffentlichte App für Geräte mit Standard-Link, mit neutralem Link oder für beide. Gespeichert wird in data/sperre.json; die Sperre wirkt, sobald die Änderung in main gemergt ist.
        </p>
        <p style="font-size:0.9rem; margin:0 0 14px 0;">
          Aktueller Zustand: <strong>${this.getAppLockLabel(this.appLockCardValue)}</strong>
        </p>
        ${isLocal ? '' : `
          <p style="font-size:0.85rem; color:var(--text-muted); margin-bottom:14px;">
            Nur am Entwicklungsrechner über START_APP.bat möglich.
          </p>
        `}
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-navy btn-sm" onclick="app.openAppLockModal()" ${disabled}>Sperren …</button>
          ${isLocked ? `
            <button class="btn btn-danger-outline btn-sm" onclick="app.confirmAppUnlock()" ${disabled}>Entsperren</button>
          ` : ''}
        </div>
      </div>
    `;
  }

  // Öffnet das Fenster „Sperren …“ mit der Auswahl Standard, Neutral oder Beide
  openAppLockModal() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot || !this.storage.isLocalDevServerHost()) return;
    const current = this.appLockCardValue === 'keine' ? 'standard' : this.appLockCardValue;
    const option = (value, title, text) => `
      <label class="targeted-list-option">
        <input type="radio" name="app-lock-choice" value="${value}" ${value === current ? 'checked' : ''} />
        <span class="targeted-list-text">
          <strong>${title}</strong>
          <span>${text}</span>
        </span>
      </label>
    `;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:420px;">
          <h3 style="margin:0 0 8px 0;">🔒 App sperren</h3>
          <p style="font-size:0.86rem; color:var(--text-muted); margin:0 0 14px 0;">
            Welche Geräte sollen gesperrt werden?
          </p>
          <div class="targeted-list-options" style="margin-bottom:16px;">
            ${option('standard', 'Standard', 'Geräte mit Standard-Link')}
            ${option('neutral', 'Neutral', 'Geräte mit neutralem Link oder im neutralen Modus')}
            ${option('beide', 'Beide', 'Alle Geräte')}
          </div>
          <p id="app-lock-error" role="alert" style="display:none; margin:0 0 12px 0; font-size:0.86rem; font-weight:600; color:var(--danger-label);"></p>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
            <button class="btn btn-primary" style="flex:2"
                    onclick="app.saveAppLockChoice(document.querySelector('input[name=app-lock-choice]:checked').value)">
              Sperren
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Hebt die App-Sperre nach Rückfrage auf
  async confirmAppUnlock() {
    if (!confirm('App-Sperre wirklich aufheben?')) return;
    await this.saveAppLockChoice('keine');
  }

  // Speichert die App-Sperre über den lokalen Server. Auf diesem Rechner wirkt sie erst nach dem Neuladen.
  async saveAppLockChoice(value) {
    const result = await this.storage.saveAppLock(value);
    if (!result.ok) {
      const errorBox = document.getElementById('app-lock-error');
      if (errorBox) {
        errorBox.textContent = result.error;
        errorBox.style.display = 'block';
      } else {
        alert(`Speichern fehlgeschlagen: ${result.error}`);
      }
      return;
    }
    this.appLockCardValue = value;
    this.closeModal();
    alert(value === 'keine'
      ? 'Gespeichert. Die Sperre ist aufgehoben, sobald die Änderung in main gemergt ist.'
      : 'Gespeichert. Die Sperre wirkt, sobald die Änderung in main gemergt ist.');
    this.render();
  }

  // ==================== EINLADUNGSLINKS (ADMIN) ====================

  // Liefert die Link-Arten, die der Admin-Bereich je Rolle anzeigt: Entwickler beide, Partner-Admin nur den
  // neutralen, eigener Admin nur den Standard-Link (auch auf einem neutralen Gerät)
  getVisibleInviteModes() {
    if (this.devUnlocked) return ['standard', 'custom'];
    return this.partnerSession ? ['custom'] : ['standard'];
  }

  // Liefert Beschriftung und Beschreibung einer Link-Zeile: Nur der Entwickler sieht beide Arten und
  // damit die Begriffe „neutral“ und „andere Feuerwehr“; Admin und Partner-Admin sehen denselben Text
  getInviteTexts(mode) {
    if (this.devUnlocked) {
      return mode === 'custom'
        ? {
            label: '🌐 Neutraler Link (andere Feuerwehr)',
            description: 'Startet neutral: Der Empfänger legt eigenen Feuerwehrnamen (Pflicht) und optionales Wappen selbst fest.'
          }
        : {
            label: '🚒 Standard-Link (eigene Feuerwehr)',
            description: 'Startet mit dem Standard-Branding inkl. automatischer Updates.'
          };
    }
    return {
      label: '🔗 App-Einladungslink',
      description: 'Einladungslink für deine Feuerwehr.'
    };
  }

  // Formatiert eine Ablaufzeit als „HH:MM“
  formatInviteExpiry(timeMs) {
    return new Date(timeMs).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });
  }

  // Zeigt PIN bzw. Code mit „gültig bis“, nach Ablauf den Hinweis darauf
  renderInviteSecret(label, secret) {
    if (!secret) {
      return `
        <div style="font-size:0.84rem; color:var(--text-muted); margin-bottom:4px;">${label} abgelaufen. Der Link bleibt gleich.</div>
      `;
    }
    return `
      <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px; flex-wrap:wrap;">
        <span style="font-size:0.8rem; font-weight:800; color:var(--text-muted); text-transform:uppercase;">${label}:</span>
        <span class="badge badge-green" style="font-size:1.1rem; font-weight:900; letter-spacing:0.12em; padding:4px 12px;">
          ${this.escapeHtml(secret.value)}
        </span>
        <span style="font-size:0.8rem; font-weight:700; color:var(--text-muted);">gültig bis ${this.formatInviteExpiry(secret.expiresAt)} Uhr</span>
      </div>
    `;
  }

  // Baut die Link-Zeilen im Admin-Bereich spätestens beim Ablauf der nächsten PIN bzw. des nächsten Codes neu auf,
  // damit eine abgelaufene PIN nicht stehen bleibt. Nur die Zeilen, damit Eingaben im Admin-Bereich erhalten bleiben.
  scheduleInviteExpiryRefresh() {
    clearTimeout(this.inviteExpiryTimer);
    this.inviteExpiryTimer = null;
    if (typeof document === 'undefined' || !document.querySelector('[data-invite-row], [data-catalog-invite-row]')) return;
    const now = Date.now();
    const expiries = [...this.storage.getInvites(), ...this.storage.getCatalogInvites()]
      .map(inv => this.storage.getCurrentInviteSecret(inv, now))
      .filter(Boolean)
      .map(secret => secret.expiresAt);
    if (expiries.length === 0) return;
    const delay = Math.min(...expiries) - now + 500;
    this.inviteExpiryTimer = setTimeout(() => this.refreshInviteRows(), delay);
  }

  // Ersetzt die sichtbaren Link-Zeilen durch den aktuellen Stand und plant die nächste Aktualisierung
  refreshInviteRows() {
    document.querySelectorAll('[data-invite-row]').forEach(el => {
      el.outerHTML = this.renderInviteRow(el.dataset.inviteRow);
    });
    const catalogs = this.storage.getCatalogs();
    document.querySelectorAll('[data-catalog-invite-row]').forEach(el => {
      const cat = catalogs.find(c => c.id === el.dataset.catalogInviteRow);
      if (cat) el.outerHTML = this.renderCatalogInviteRow(cat);
    });
    this.scheduleInviteExpiryRefresh();
  }

  // Zeile für einen Einladungslink (Standard oder neutral) mit Kopieren, Erstellen, neuer PIN und Entfernen
  renderInviteRow(brandingMode) {
    const mode = brandingMode === 'custom' ? 'custom' : 'standard';
    const inv = this.storage.getInviteByMode(mode);
    const secret = this.storage.getCurrentInviteSecret(inv);
    const { label, description } = this.getInviteTexts(mode);
    // Beim Entwickler trennt ein farbiger Rand die beiden Link-Arten optisch
    const accent = this.devUnlocked ? `border-left:6px solid ${mode === 'custom' ? '#0284C7' : '#DC2626'};` : '';

    return `
      <div data-invite-row="${mode}" style="display:flex; align-items:center; justify-content:space-between; gap:14px; padding:14px 16px; border-radius:var(--radius-md); border:1.5px solid var(--border-color); ${accent} background:var(--bg-subtle); flex-wrap:wrap;">
        <div style="flex:1; min-width:200px;">
          <div style="font-weight:800; font-size:0.92rem; margin-bottom:2px;">${label}</div>
          <div style="font-size:0.78rem; color:var(--text-muted); margin-bottom:6px;">${description}</div>
          ${inv ? `
            ${this.renderInviteSecret('Zugangs-PIN', secret)}
            <div style="font-size:0.78rem; color:var(--text-muted);">
              Link erstellt am ${this.formatDate(inv.createdAt)}
            </div>
          ` : `
            <div style="font-size:0.84rem; color:var(--text-muted);">Noch kein Link erstellt.</div>
          `}
        </div>

        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          ${inv ? `
            ${secret ? `
              <button class="btn btn-primary btn-sm" onclick="app.copyInvite('${mode}', true)">
                📋 Link + PIN kopieren
              </button>
              ${navigator.share ? `
                <button class="btn btn-navy btn-sm" onclick="app.shareInvite('${mode}')">
                  📤 Teilen
                </button>
              ` : ''}
            ` : `
              <button class="btn btn-primary btn-sm" onclick="app.renewInvitePin('${mode}')">
                Neue PIN erstellen
              </button>
            `}
            <button class="btn btn-outline btn-sm" onclick="app.copyInvite('${mode}', false)">
              🔗 Nur Link kopieren
            </button>
            <button class="btn btn-outline btn-sm" title="Einladungslink löschen" aria-label="Einladungslink löschen" onclick="app.deleteInvite('${mode}')">
              ${TRASH_ICON_SVG}
            </button>
          ` : `
            <button class="btn btn-primary btn-sm" onclick="app.createInviteLink('${mode}')">
              Link erstellen
            </button>
          `}
        </div>
      </div>
    `;
  }

  // Erstellt den Einladungslink dieser Art und kopiert Link und PIN
  createInviteLink(brandingMode) {
    this.storage.createInvite(brandingMode);
    this.render();
    this.copyInvite(brandingMode, true);
  }

  // Erstellt für den vorhandenen Einladungslink eine neue PIN und kopiert Link und PIN
  renewInvitePin(brandingMode) {
    if (!this.storage.renewInvitePin(brandingMode)) return;
    this.render();
    this.copyInvite(brandingMode, true);
  }

  // Kopiert den vorhandenen Einladungslink, wahlweise mit der aktuellen PIN
  copyInvite(brandingMode, includePin = true) {
    const inv = this.storage.getInviteByMode(brandingMode);
    if (!inv) return;
    const mode = inv.brandingMode === 'custom' ? 'custom' : 'standard';
    const secret = this.storage.getCurrentInviteSecret(inv);
    if (includePin && secret) {
      this.copyInviteWithPin(inv.key, secret, mode);
    } else {
      this.copyInviteOnlyLink(inv.key, mode);
    }
  }

  // Liefert die Adresse der App für Links (lokal immer die GitHub-Pages-Adresse)
  getBaseAppUrl() {
    // Wenn lokal von der Festplatte getestet wird (file:/// oder localhost),
    // erzeugen wir direkt die echte GitHub-Pages-URL für die Kameraden:
    if (window.location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)) {
      return 'https://gn-data.github.io/loeschstoff-academy-app/';
    }
    return window.location.href.split('?')[0].split('#')[0];
  }

  // Baut den Einladungslink aus Token und Art
  buildInviteUrl(token, brandingMode = 'standard') {
    const baseUrl = this.getBaseAppUrl();
    const brandSuffix = brandingMode === 'custom' ? '&brand=custom' : '';
    return `${baseUrl}?token=${encodeURIComponent(token)}${brandSuffix}`;
  }

  // Baut den Einladungstext aus Link und PIN mit Ablaufzeit (zum Kopieren und Teilen)
  buildInviteMessage(token, secret, brandingMode = 'standard') {
    const url = this.buildInviteUrl(token, brandingMode);
    const pin = `${secret.value} (gültig bis ${this.formatInviteExpiry(secret.expiresAt)} Uhr)`;
    const modeNote = brandingMode === 'custom'
      ? '\n(Neutraler Link – du kannst beim ersten Start deine eigene Feuerwehr einrichten.)'
      : '';
    return { url, pin, text: `Hier ist dein Zugangslink zur LÖSCHSTOFF ACADEMY:\n${url}\n\nDeine Zugangs-PIN: ${pin}${modeNote}` };
  }

  // Öffnet das Teilen-Menü des Handys mit Link und PIN (#192); ein Abbruch zeigt nichts, ein Fehler fällt aufs Kopieren zurück
  async shareInvite(brandingMode) {
    const inv = this.storage.getInviteByMode(brandingMode);
    const secret = inv ? this.storage.getCurrentInviteSecret(inv) : null;
    if (!secret) return;
    const mode = inv.brandingMode === 'custom' ? 'custom' : 'standard';
    const { text } = this.buildInviteMessage(inv.key, secret, mode);
    try {
      await navigator.share({ title: 'LÖSCHSTOFF ACADEMY – Einladung', text });
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      this.copyInviteWithPin(inv.key, secret, mode);
    }
  }

  // Kopiert Link und PIN mit Ablaufzeit als fertigen Text; ohne Zwischenablage zum Abschreiben anzeigen
  copyInviteWithPin(token, secret, brandingMode = 'standard') {
    const { url, pin, text: fullText } = this.buildInviteMessage(token, secret, brandingMode);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullText).then(() => {
        alert(`📋 Link & PIN in die Zwischenablage kopiert!\n\nLink: ${url}\nZugangs-PIN: ${pin}\n\nKannst du jetzt direkt per WhatsApp, Signal oder E-Mail an den Kameraden senden.`);
      }).catch(() => {
        prompt('Hier ist dein Text zum Kopieren:', fullText);
      });
    } else {
      prompt('Hier ist dein Text zum Kopieren:', fullText);
    }
  }

  // Kopiert nur den Link (PIN wird getrennt weitergegeben)
  copyInviteOnlyLink(token, brandingMode = 'standard') {
    const url = this.buildInviteUrl(token, brandingMode);

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        alert(`🔗 Link in die Zwischenablage kopiert!\n\n${url}`);
      }).catch(() => {
        prompt('Hier ist dein Link zum Kopieren:', url);
      });
    } else {
      prompt('Hier ist dein Link zum Kopieren:', url);
    }
  }

  // Löscht den Einladungslink nach Rückfrage samt Schlüssel; für den alten Link gibt es danach keine neuen PINs mehr
  deleteInvite(brandingMode) {
    if (!confirm('Link löschen? Für den alten Link lassen sich danach keine neuen PINs mehr erstellen. Eine bereits verschickte PIN gilt noch bis zu ihrem Ablauf. Danach kannst du einen neuen Link erstellen.')) return;
    this.storage.deleteInvite(brandingMode);
    this.render();
  }

  // ==================== LEHRGANGS-FREISCHALTLINKS & TEILNEHMER-UNLOCK ====================

  // Teilnehmer: Fenster zum Einfügen eines Freischaltlinks (für die installierte App, die Links nicht selbst öffnet)
  openCatalogLinkModal() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:440px;">
          <h3 style="margin:0 0 6px 0;">🔓 Freischaltlink einfügen</h3>
          <p style="font-size:0.84rem; color:var(--text-muted); margin:0 0 14px 0;">
            Füge den Freischaltlink oder die ganze Nachricht deines Admins ein. Der Code wird dann erkannt.
          </p>
          <form onsubmit="event.preventDefault(); app.submitCatalogLink();">
            <div class="input-group" style="margin-bottom:14px;">
              <label for="catalog-link-input">Freischaltlink einfügen</label>
              <textarea id="catalog-link-input" class="form-input" rows="4" placeholder="Freischaltlink einfügen"
                        autocomplete="off" autocapitalize="off" spellcheck="false"
                        style="font-size:0.85rem; resize:vertical; word-break:break-all;" required></textarea>
            </div>
            <div style="display:flex; gap:10px;">
              <button type="button" class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
              <button type="submit" class="btn btn-primary" style="flex:2">Weiter</button>
            </div>
          </form>
        </div>
      </div>
    `;
    setTimeout(() => document.getElementById('catalog-link-input')?.focus(), 0);
  }

  // Teilnehmer: wertet den eingefügten Freischaltlink aus und öffnet den Dialog „Lehrgang freischalten“ (Code vorausgefüllt)
  submitCatalogLink() {
    const parsed = this.parseInviteText(document.getElementById('catalog-link-input')?.value);
    if (!parsed.catalogId) {
      alert(parsed.inviteToken
        ? 'Das ist der Einladungslink für die App. Für einen Lehrgang brauchst du den Freischaltlink aus der Nachricht deines Admins.'
        : 'Kein gültiger Freischaltlink erkannt. Füge den Link aus der Nachricht deines Admins ein.');
      return;
    }
    this.closeModal();
    if (this.storage.isCatalogUnlocked(parsed.catalogId)) {
      this.rememberCatalog(parsed.catalogId);
      alert('Dieser Fragebogen ist auf diesem Gerät bereits freigeschaltet.');
      this.render();
      return;
    }
    this.pendingCatalogUnlock = { catalogId: parsed.catalogId, token: parsed.catalogToken, code: parsed.code };
    this.render();
    // Der Dialog steht oberhalb der Fragebogen-Karte; dorthin scrollen und das Code-Feld aktivieren
    setTimeout(() => {
      document.getElementById('catalog-unlock-card')?.scrollIntoView({ behavior: this.scrollBehavior(), block: 'center' });
      document.getElementById('catalog-unlock-code-input')?.focus();
    }, 0);
  }

  // Teilnehmer: schaltet den Fragebogen aus dem Freischaltlink mit dem eingegebenen Code frei
  submitCatalogUnlockCode() {
    if (!this.pendingCatalogUnlock) return;
    const code = document.getElementById('catalog-unlock-code-input')?.value.trim();
    const res = this.storage.unlockCatalogWithCode(
      this.pendingCatalogUnlock.catalogId,
      code,
      this.pendingCatalogUnlock.token
    );
    if (res.success) {
      this.rememberCatalog(res.catalog.id);
      this.pendingCatalogUnlock = null;
      try {
        // Freischalt-Parameter aus der Adresszeile entfernen
        const u = new URL(window.location.href);
        u.searchParams.delete('unlock');
        u.searchParams.delete('ctoken');
        this.replaceAddress(u.toString());
      } catch (_) {}
      alert(`🔓 Fragebogen „${res.catalog.title}“ erfolgreich freigeschaltet! Ab sofort steht er dir auf diesem Gerät auch offline zur Verfügung.`);
      this.render();
    } else {
      alert(res.error || 'Falscher Freischaltcode!');
    }
  }

  // Teilnehmer: bricht die Freischaltung ab und entfernt die Parameter aus der Adresszeile
  cancelCatalogUnlock() {
    this.pendingCatalogUnlock = null;
    try {
      const u = new URL(window.location.href);
      u.searchParams.delete('unlock');
      u.searchParams.delete('ctoken');
      this.replaceAddress(u.toString());
    } catch (_) {}
    this.render();
  }

  // Admin: Zeile für den Freischaltlink eines gesperrten Fragebogens
  renderCatalogInviteRow(catalog) {
    const inv = this.storage.getCatalogInviteFor(catalog.id);
    const secret = this.storage.getCurrentInviteSecret(inv);
    const catId = this.escapeHtml(catalog.id);

    return `
      <div data-catalog-invite-row="${catId}" style="display:flex; align-items:center; justify-content:space-between; gap:14px; padding:14px 16px; border-radius:var(--radius-md); border:1.5px solid var(--border-color); background:var(--bg-subtle); flex-wrap:wrap;">
        <div style="flex:1; min-width:200px;">
          <div style="font-weight:800; font-size:0.92rem; margin-bottom:4px;">
            ${this.escapeHtml(catalog.title)}
          </div>
          ${inv ? `
            ${this.renderInviteSecret('Freischaltcode', secret)}
            <div style="font-size:0.78rem; color:var(--text-muted);">
              Link erstellt am ${this.formatDate(inv.createdAt)}
            </div>
          ` : `
            <div style="font-size:0.84rem; color:var(--text-muted);">Noch kein Link erstellt.</div>
          `}
        </div>

        <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
          ${inv ? `
            ${secret ? `
              <button class="btn btn-primary btn-sm" data-cat-id="${catId}" onclick="app.copyCatalogInvite(this.dataset.catId, true)">
                📋 Link + Code kopieren
              </button>
            ` : `
              <button class="btn btn-primary btn-sm" data-cat-id="${catId}" onclick="app.renewCatalogCode(this.dataset.catId)">
                Neuen Code erstellen
              </button>
            `}
            <button class="btn btn-outline btn-sm" data-cat-id="${catId}" onclick="app.copyCatalogInvite(this.dataset.catId, false)">
              🔗 Nur Link kopieren
            </button>
            <button class="btn btn-outline btn-sm" title="Freischaltlink löschen" aria-label="Freischaltlink löschen" data-cat-id="${catId}" onclick="app.deleteCatalogInvite(this.dataset.catId)">
              ${TRASH_ICON_SVG}
            </button>
          ` : `
            <button class="btn btn-primary btn-sm" data-cat-id="${catId}" onclick="app.createCatalogInviteLink(this.dataset.catId)">
              Link erstellen
            </button>
          `}
        </div>
      </div>
    `;
  }

  // Erstellt den Freischaltlink eines Fragebogens und kopiert Link und Code
  createCatalogInviteLink(catalogId) {
    if (!this.storage.createCatalogInvite(catalogId)) {
      alert('Der ausgewählte Fragebogen wurde nicht gefunden.');
      return;
    }
    this.render();
    this.copyCatalogInvite(catalogId, true);
  }

  // Erstellt für den vorhandenen Freischaltlink einen neuen Code und kopiert Link und Code
  renewCatalogCode(catalogId) {
    if (!this.storage.renewCatalogCode(catalogId)) return;
    this.render();
    this.copyCatalogInvite(catalogId, true);
  }

  // Kopiert den vorhandenen Freischaltlink, wahlweise mit dem aktuellen Code
  copyCatalogInvite(catalogId, includeCode = true) {
    const inv = this.storage.getCatalogInviteFor(catalogId);
    if (!inv) return;
    const cat = this.storage.getCatalogs().find(c => c.id === inv.catalogId);
    const title = cat?.title || inv.catalogTitle || inv.catalogId;
    const secret = this.storage.getCurrentInviteSecret(inv);
    if (includeCode && secret) {
      this.copyCatalogInviteWithCode(inv.catalogId, inv.key, secret, title);
    } else {
      this.copyCatalogInviteOnlyLink(inv.catalogId, inv.key);
    }
  }

  // Kopiert Freischaltlink und Code mit Ablaufzeit als fertigen Text; ohne Zwischenablage zum Abschreiben anzeigen
  copyCatalogInviteWithCode(catalogId, token, secret, catalogTitle = '') {
    const code = `${secret.value} (gültig bis ${this.formatInviteExpiry(secret.expiresAt)} Uhr)`;
    const baseUrl = this.getBaseAppUrl();
    const url = `${baseUrl}?unlock=${encodeURIComponent(catalogId)}&ctoken=${encodeURIComponent(token)}`;
    const titleLine = catalogTitle ? ` für „${catalogTitle}“` : '';
    const fullText = `Hier ist dein Freischaltlink${titleLine} in der LÖSCHSTOFF ACADEMY:\n${url}\n\nDein Freischaltcode: ${code}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fullText).then(() => {
        alert(`📋 Lehrgangs-Link & Code kopiert!\n\nLink: ${url}\nFreischaltcode: ${code}\n\nKannst du jetzt direkt per WhatsApp, Signal oder E-Mail senden.`);
      }).catch(() => {
        prompt('Hier ist dein Text zum Kopieren:', fullText);
      });
    } else {
      prompt('Hier ist dein Text zum Kopieren:', fullText);
    }
  }

  // Kopiert nur den Freischaltlink (Code wird getrennt weitergegeben)
  copyCatalogInviteOnlyLink(catalogId, token) {
    const baseUrl = this.getBaseAppUrl();
    const url = `${baseUrl}?unlock=${encodeURIComponent(catalogId)}&ctoken=${encodeURIComponent(token)}`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(() => {
        alert(`🔗 Lehrgangs-Link kopiert!\n\n${url}`);
      }).catch(() => {
        prompt('Hier ist dein Link zum Kopieren:', url);
      });
    } else {
      prompt('Hier ist dein Link zum Kopieren:', url);
    }
  }

  // Löscht den Freischaltlink nach Rückfrage samt Schlüssel; freigeschaltete Geräte behalten den Fragebogen
  deleteCatalogInvite(catalogId) {
    if (!confirm('Link löschen? Für den alten Link lassen sich danach keine neuen Codes mehr erstellen. Ein bereits verschickter Code gilt noch bis zu seinem Ablauf. Bereits freigeschaltete Geräte behalten den Fragebogen.')) return;
    this.storage.deleteCatalogInvite(catalogId);
    this.render();
  }

  // "Sperren": blendet Admin- und Entwicklerbereich wieder aus
  lockAdminArea() {
    this.adminUnlocked = false;
    this.devUnlocked = false;
    this.partnerSession = false;
    this.closeModal();
    if (this.currentTab === 'admin' || this.currentTab === 'dev') {
      this.switchTab('home');
    } else {
      this.render();
    }
  }

  // Setzt die eigene PIN des Admin-Bereichs nach Rückfrage auf den Standard zurück (in einer Partner-Sitzung
  // die Partner-PIN). Der Text sagt in beiden Fällen „Admin-PIN“, wie die Karte im Admin-Bereich.
  resetOwnPinPrompt() {
    const confirmed = confirm(
      'Soll die Admin-PIN wirklich auf die Standard-PIN zurückgesetzt werden?\n\n' +
      'Falls du die Standard-PIN nicht kennst, wende dich bitte an den Entwickler.'
    );
    if (!confirmed) return;
    if (this.partnerSession) {
      this.storage.resetPartnerPin();
    } else {
      this.storage.resetAdminPin();
    }
    alert('Die Admin-PIN wurde auf die Standard-PIN zurückgesetzt.');
    this.render();
  }

  // Öffnet das Fenster zum Ändern einer PIN: 'local-admin' bzw. 'local-partner' (eigene PIN dieses Geräts,
  // beide als „Admin-PIN“ beschriftet), 'central-dev', 'central-admin' oder 'central-partner' (Karte 5)
  openPinChangeModal(target) {
    const centralHint = 'Gilt auf allen Geräten, sobald die Änderung committet und gemergt ist.';
    const localConfig = { title: 'Admin-PIN ändern', hint: 'Gilt nur auf diesem Gerät. Auf anderen Geräten gilt weiter die bisherige Admin-PIN.' };
    const configs = {
      'local-admin': localConfig,
      'local-partner': localConfig,
      'central-dev': { title: 'Entwickler-PIN ändern', hint: centralHint },
      'central-admin': { title: 'Admin-PIN ändern', hint: centralHint },
      'central-partner': { title: 'Partner-PIN ändern', hint: centralHint }
    };
    const config = configs[target];
    const modalRoot = document.getElementById('modal-root');
    if (!config || !modalRoot) return;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:420px;">
          <h3 style="margin:0 0 6px 0; font-size:1.2rem;">${config.title}</h3>
          <p style="margin:0 0 16px 0; font-size:0.86rem; color:var(--text-muted);">${config.hint}</p>
          <form onsubmit="event.preventDefault(); app.submitPinChange('${target}');">
            <div class="input-group" style="margin-bottom:12px;">
              <label for="pin-change-new">Neue PIN</label>
              <input type="password" id="pin-change-new" class="form-input" placeholder="PIN eingeben" autocomplete="off" maxlength="${PIN_MAX_LENGTH}" />
            </div>
            <div class="input-group" style="margin-bottom:12px;">
              <label for="pin-change-confirm">PIN bestätigen</label>
              <input type="password" id="pin-change-confirm" class="form-input" placeholder="PIN wiederholen" autocomplete="off" maxlength="${PIN_MAX_LENGTH}" />
            </div>
            <p id="pin-change-error" role="alert" style="display:none; margin:0 0 12px 0; font-size:0.86rem; font-weight:600; color:var(--danger-label);"></p>
            <div style="display:flex; gap:10px;">
              <button type="button" class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
              <button type="submit" id="pin-change-save" class="btn btn-primary" style="flex:2">Speichern</button>
            </div>
          </form>
        </div>
      </div>
    `;
    setTimeout(() => document.getElementById('pin-change-new')?.focus(), 0);
  }

  // Zeigt einen Fehler im PIN-Fenster an und setzt den Fokus auf das betroffene Feld
  showPinChangeError(message, field) {
    const errorEl = document.getElementById('pin-change-error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    }
    field?.focus();
  }

  // Prüft die Eingaben im PIN-Fenster und speichert die neue PIN
  async submitPinChange(target) {
    const newInput = document.getElementById('pin-change-new');
    const confirmInput = document.getElementById('pin-change-confirm');
    const saveBtn = document.getElementById('pin-change-save');
    if (!newInput || !confirmInput || saveBtn?.disabled) return;
    const newPin = newInput.value.trim();
    const confirmPin = confirmInput.value.trim();

    // Eingaben prüfen
    if (!newPin) return this.showPinChangeError('Bitte gib eine neue PIN ein.', newInput);
    if (!confirmPin) return this.showPinChangeError('Bitte bestätige die neue PIN.', confirmInput);
    if (newPin.length < 4) return this.showPinChangeError('Die PIN muss mindestens 4 Zeichen haben.', newInput);
    if (newPin !== confirmPin) return this.showPinChangeError('Die beiden PINs stimmen nicht überein.', confirmInput);

    if (target === 'local-admin' || target === 'local-partner') {
      this.saveNewLocalPin(target === 'local-partner' ? 'partner' : 'admin', newPin);
      return;
    }

    // Zentrale PIN über den lokalen Server; „Speichern“ bleibt gesperrt, bis er antwortet
    if (saveBtn) saveBtn.disabled = true;
    const error = await this.saveCentralPin(target.replace('central-', ''), newPin);
    if (error) {
      if (saveBtn) saveBtn.disabled = false;
      this.showPinChangeError(error, newInput);
    }
  }

  // Speichert die eigene Admin- bzw. Partner-PIN dieses Geräts (bereits im PIN-Fenster geprüft)
  saveNewLocalPin(role, newPin) {
    if (role === 'partner') {
      this.storage.setPartnerPin(newPin);
    } else {
      this.storage.setAdminPin(newPin);
    }
    this.closeModal();
    alert('Admin-PIN erfolgreich geändert!');
    this.render();
  }

  // Entwickler: speichert eine neue zentrale PIN ('dev', 'admin' oder 'partner') über den lokalen Server.
  // Liefert bei einem Fehler die Meldung für das PIN-Fenster, sonst null.
  async saveCentralPin(role, newPin) {
    const result = await this.storage.saveCentralPin(role, newPin);
    if (!result.ok) return result.error;

    this.closeModal();
    const label = { dev: 'Entwickler-PIN', admin: 'Admin-PIN', partner: 'Partner-PIN' }[role];
    alert(
      `${label} gespeichert. Sie steht in PRIVAT_ADMIN.md.\n\n` +
      'Auf allen Geräten gilt sie, sobald die Änderung committet und gemergt ist. Auf diesem Rechner gilt sie nach dem Neuladen.'
    );
    this.render();
    return null;
  }

  // Entwickler: zeigt ein ausgewähltes Wappen nur als Vorschau; übernommen wird es erst mit „Wappen speichern“
  handleLogoUpload(file) {
    if (!file) return;
    this.compressLogoImageFile(file, (dataUrl) => {
      this.devPendingLogo = dataUrl;
      // Nur Vorschau und Knopf anpassen, damit ein schon geänderter Name im Eingabefeld stehen bleibt
      const preview = document.getElementById('dev-logo-preview');
      if (preview) preview.src = dataUrl;
      const saveBtn = document.getElementById('dev-logo-save');
      if (saveBtn) saveBtn.disabled = false;
    });
  }

  // Entwickler: schreibt das ausgewählte Wappen über den lokalen Server in data/
  async saveDevLogo() {
    if (!this.devPendingLogo) return;
    const result = await this.storage.saveDevAppConfig({ logo: this.devPendingLogo });
    if (!result.ok) {
      alert(`Speichern fehlgeschlagen. Läuft START_APP.bat? (Fehler: ${result.error})`);
      return;
    }
    this.devPendingLogo = null;
    alert('Das Feuerwehr-Wappen wurde gespeichert.');
    this.render();
  }

  // Entwickler: schreibt den Feuerwehr-Namen über den lokalen Server in data/
  async saveFeuerwehrName() {
    const input = document.getElementById('admin-fw-name');
    const name = input?.value.trim() || 'Freiwillige Feuerwehr';
    const result = await this.storage.saveDevAppConfig({ feuerwehrName: name });
    if (!result.ok) {
      alert(`Speichern fehlgeschlagen. Läuft START_APP.bat? (Fehler: ${result.error})`);
      return;
    }
    alert(`Feuerwehr-Name auf der Startseite wurde auf „${name}“ geändert!`);
    this.render();
  }

  // Eigenes Branding: setzt das Wappen der eigenen Feuerwehr
  handleUserBrandingLogoUpload(file) {
    if (!file || !this.storage.isCustomBrandingMode()) return;
    this.compressLogoImageFile(file, (dataUrl) => {
      try {
        this.storage.setUserBranding({ logo: dataUrl });
      } catch (_) {
        return;
      }
      this.render();
    });
  }

  // Eigenes Branding: entfernt das Wappen nach Rückfrage
  removeUserBrandingLogo() {
    if (!this.storage.isCustomBrandingMode()) return;
    if (!confirm('Eigenes Feuerwehr-Wappen wieder entfernen?')) return;
    this.storage.clearUserBrandingLogo();
    this.render();
  }

  // Eigenes Branding: speichert den Namen der eigenen Feuerwehr
  saveUserBrandingName() {
    if (!this.storage.isCustomBrandingMode()) return;
    const input = document.getElementById('user-branding-fw-name');
    const name = input?.value.trim();
    if (!name) {
      alert('Bitte gib den Namen deiner Feuerwehr ein.');
      input?.focus();
      return;
    }
    try {
      this.storage.setUserBranding({ feuerwehrName: name, setupComplete: true });
    } catch (_) {
      return;
    }
    alert(`Feuerwehr-Name wurde auf „${name}“ gespeichert!`);
    this.render();
  }

  // Entwickler: speichert Titel, Sichtbarkeit und Prüfungsbedingungen des bearbeiteten Fragebogens
  saveCatalogConfig() {
    const cat = this.storage.getCatalogById(this.devEditingCatalogId);
    if (!cat) return;

    const title = document.getElementById('dev-cat-title')?.value.trim() || cat.title;
    const subtitle = document.getElementById('dev-cat-subtitle')?.value.trim() || '';
    const qCount = Math.max(1, parseInt(document.getElementById('dev-exam-count')?.value, 10) || 50);
    const passPct = Math.min(100, Math.max(1, parseInt(document.getElementById('dev-exam-pass')?.value, 10) || 75));
    const timeLimit = Math.max(0, parseInt(document.getElementById('dev-exam-time')?.value, 10) || 0);
    const alwaysOpen = Boolean(document.getElementById('dev-cat-always-open')?.checked);

    cat.title = title;
    cat.subtitle = subtitle;
    cat.updatedAt = new Date().toISOString().slice(0, 10);
    cat.requiresUnlock = !alwaysOpen;
    cat.examConfig = {
      questionCount: qCount,
      passPercentage: passPct,
      timeLimitMinutes: timeLimit
    };

    this.storage.upsertCatalog(cat);
    const lockLabel = alwaysOpen ? 'Immer offen für alle Teilnehmer' : 'Gesperrt (Standard – Freischaltung per Admin-Link)';
    alert(`Einstellungen für „${cat.title}“ gespeichert!\n• Sichtbarkeit: ${lockLabel}\n• Prüfungsfragen: ${qCount}\n• Bestehensgrenze: ${passPct}%\n• Zeitlimit: ${timeLimit > 0 ? timeLimit + ' Min.' : 'Kein Zeitlimit'}`);
    this.render();
  }

  // Entwickler: öffnet das Fenster für einen neuen Fragebogen
  openNewCatalogModal() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box">
          <h3 style="margin:0 0 12px 0;">➕ Neuen Fragebogen anlegen</h3>
          <div class="input-group" style="margin-bottom:10px;">
            <label>Name des Fragebogens / Lehrgangs</label>
            <input type="text" id="new-cat-title" class="form-input" placeholder="z. B. Maschinist / Truppführer" />
          </div>
          <div class="input-group" style="margin-bottom:10px;">
            <label>Untertitel / Beschreibung</label>
            <input type="text" id="new-cat-sub" class="form-input" placeholder="z. B. Übungsfragen für den Lehrgang" />
          </div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
            <div class="input-group">
              <label>Anzahl Prüfungsfragen</label>
              <input type="number" id="new-cat-qcount" class="form-input" min="1" max="500" value="50" />
            </div>
            <div class="input-group">
              <label>Bestehensgrenze (%)</label>
              <input type="number" id="new-cat-pass" class="form-input" min="1" max="100" value="75" />
            </div>
          </div>
          <label style="display:flex; align-items:flex-start; gap:10px; padding:10px 12px; border-radius:var(--radius-md); border:1px solid var(--border-color); background:var(--bg-subtle); margin-bottom:16px; cursor:pointer;">
            <input type="checkbox" id="new-cat-always-open"
                   style="width:18px; height:18px; margin-top:2px; accent-color:var(--fw-red); cursor:pointer;" />
            <span style="font-size:0.84rem; font-weight:700;">
              🔓 Immer offen für alle Teilnehmer (Standard: gesperrt)
            </span>
          </label>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
            <button class="btn btn-primary" style="flex:2" onclick="app.confirmCreateCatalog()">Anlegen</button>
          </div>
        </div>
      </div>
    `;
  }

  // Entwickler: legt den neuen Fragebogen an (ohne Fragen, Zeitlimit 45 Minuten)
  confirmCreateCatalog() {
    const title = document.getElementById('new-cat-title')?.value.trim();
    if (!title) {
      alert('Bitte gib einen Namen für den Fragebogen ein.');
      return;
    }
    const subtitle = document.getElementById('new-cat-sub')?.value.trim() || '';
    const qCount = Math.max(1, parseInt(document.getElementById('new-cat-qcount')?.value, 10) || 50);
    const passPct = Math.min(100, Math.max(1, parseInt(document.getElementById('new-cat-pass')?.value, 10) || 75));
    const alwaysOpen = Boolean(document.getElementById('new-cat-always-open')?.checked);

    const newCat = {
      id: 'cat_' + Date.now(),
      title,
      subtitle,
      category: 'Feuerwehr',
      icon: '🚒',
      updatedAt: new Date().toISOString().slice(0, 10),
      requiresUnlock: !alwaysOpen,
      examConfig: {
        questionCount: qCount,
        passPercentage: passPct,
        timeLimitMinutes: 45
      },
      questions: []
    };

    this.storage.upsertCatalog(newCat);
    this.devEditingCatalogId = newCat.id;
    this.selectedCatalogId = newCat.id;
    this.closeModal();
    this.render();
  }

  // Entwickler: öffnet den Fragen-Editor für eine vorhandene oder neue Frage.
  // Bearbeitet wird eine Kopie in window._editingQuestionData; gespeichert wird erst mit saveQuestionFromModal.
  openQuestionModal(questionIdx) {
    const cat = this.storage.getCatalogById(this.devEditingCatalogId);
    if (!cat) return;

    const isNew = questionIdx < 0 || questionIdx >= cat.questions.length;
    const nextNum = cat.questions.length > 0
      ? Math.max(...cat.questions.map(q => q.number)) + 1
      : 1;

    const qData = isNew
      ? {
          number: nextNum,
          question: '',
          explanation: '',
          image: '',
          answers: [
            { text: '', isCorrect: true },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false },
            { text: '', isCorrect: false }
          ]
        }
      : JSON.parse(JSON.stringify(cat.questions[questionIdx]));

    window._editingQuestionData = qData;
    window._editingQuestionIdx = isNew ? -1 : questionIdx;

    this.renderQuestionModalContent();
  }

  // Zeichnet den Fragen-Editor (Fragetext, bis zu 6 Antworten, Erklärung, Bild)
  renderQuestionModalContent() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot || !window._editingQuestionData) return;
    const qData = window._editingQuestionData;
    const isNew = window._editingQuestionIdx === -1;
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:600px;">
          <h3 style="margin:0 0 12px 0;">${isNew ? '➕ Neue Frage hinzufügen' : `✏️ Frage Nr. ${qData.number} bearbeiten`}</h3>

          <div style="display:grid; grid-template-columns:110px 1fr; gap:10px; margin-bottom:12px;">
            <div class="input-group">
              <label>Frage-Nr.</label>
              <input type="number" id="qmodal-num" class="form-input" value="${qData.number}" min="1" step="1"
                     aria-describedby="qmodal-num-hint"
                     oninput="window._editingQuestionData.number = Number(this.value); app.checkQuestionNumberInput()" />
              <div id="qmodal-num-hint" role="alert" style="display:none; margin-top:4px; font-size:0.78rem; font-weight:700; color:var(--danger-label);"></div>
            </div>
            <div class="input-group" style="grid-column:1 / -1;">
              <label>Fragetext</label>
              <textarea id="qmodal-text" class="form-textarea" rows="3"
                        placeholder="Wie lautet die Prüfungsfrage?"
                        oninput="window._editingQuestionData.question = this.value">${this.escapeHtml(qData.question)}</textarea>
            </div>
          </div>

          <div class="input-group" style="margin-bottom:12px;">
            <label>Antwortmöglichkeiten (Haken setzen bei allen richtigen Antworten!)</label>
            <div style="display:flex; flex-direction:column; gap:8px;">
              ${qData.answers.map((a, idx) => `
                <div style="display:flex; align-items:center; gap:8px;">
                  <input type="checkbox" ${a.isCorrect ? 'checked' : ''}
                         style="width:20px; height:20px; accent-color:#16A34A; cursor:pointer;"
                         title="Als richtige Antwort markieren"
                         onchange="window._editingQuestionData.answers[${idx}].isCorrect = this.checked" />
                  <span style="font-weight:800; width:22px;">${letters[idx] || (idx + 1)}:</span>
                  <input type="text" class="form-input" style="flex:1; padding:8px 10px;"
                         placeholder="Antwort ${letters[idx] || (idx + 1)}"
                         value="${this.escapeHtml(a.text)}"
                         oninput="window._editingQuestionData.answers[${idx}].text = this.value" />
                  ${qData.answers.length > 2 ? `
                    <button class="btn btn-danger-outline btn-sm"
                            onclick="window._editingQuestionData.answers.splice(${idx},1); app.renderQuestionModalContent();">
                      ✕
                    </button>
                  ` : ''}
                </div>
              `).join('')}
            </div>
            ${qData.answers.length < 6 ? `
              <button class="btn btn-outline btn-sm" style="margin-top:8px; align-self:flex-start;"
                      onclick="window._editingQuestionData.answers.push({text:'', isCorrect:false}); app.renderQuestionModalContent();">
                + Weitere Antwortmöglichkeit
              </button>
            ` : ''}
          </div>

          <div class="input-group" style="margin-bottom:12px;">
            <label>Erklärung / Hinweis beim Üben (optional)</label>
            <textarea class="form-textarea" rows="3"
                      placeholder="Kurze Erklärung zur richtigen Lösung"
                      oninput="window._editingQuestionData.explanation = this.value">${this.escapeHtml(qData.explanation || '')}</textarea>
          </div>

          <div class="input-group" style="margin-bottom:16px; background:var(--bg-subtle); border:1px solid var(--border-color); padding:10px 12px; border-radius:8px;">
            <label>🖼 Bild zur Frage hinterlegen (optional für Symbole, Skizzen, Tafeln)</label>
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap; margin-top:4px;">
              <input type="file" id="qmodal-image-file" accept="image/*" class="form-input" style="flex:1; padding:6px;"
                     onchange="app.handleQuestionImageFile(this.files[0])" />
              ${qData.image ? `
                <button type="button" class="btn btn-danger-outline btn-sm"
                        onclick="window._editingQuestionData.image=''; app.renderQuestionModalContent();">
                  Bild entfernen
                </button>
              ` : ''}
            </div>
            ${qData.image ? `
              <div style="margin-top:8px; text-align:center;">
                <img src="${this.escapeHtml(qData.image)}" alt="Vorschau" style="max-height:120px; max-width:100%; border-radius:6px; border:1px solid var(--border-color);" />
              </div>
            ` : ''}
          </div>

          <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
            <button class="btn btn-success" style="flex:2" onclick="app.saveQuestionFromModal()">Frage speichern</button>
          </div>
        </div>
      </div>
    `;
  }

  // Editor: markiert eine schon vergebene Fragenummer direkt beim Tippen
  checkQuestionNumberInput() {
    const cat = this.storage.getCatalogById(this.devEditingCatalogId);
    const n = window._editingQuestionData && window._editingQuestionData.number;
    const clash = cat && cat.questions.some((q, i) => q.number === n && i !== window._editingQuestionIdx);
    this.showQuestionNumberHint(clash ? n : null);
  }

  // Editor: zeigt oder entfernt den Hinweis „Nummer schon vergeben“ am Nummernfeld
  showQuestionNumberHint(duplicateNumber) {
    const hint = document.getElementById('qmodal-num-hint');
    const input = document.getElementById('qmodal-num');
    if (!hint || !input) return;
    const show = duplicateNumber !== null && duplicateNumber !== undefined;
    hint.textContent = show ? `⚠️ Nr. ${duplicateNumber} ist schon vergeben.` : '';
    hint.style.display = show ? 'block' : 'none';
    input.style.borderColor = show ? 'var(--danger-label)' : '';
    input.setAttribute('aria-invalid', show ? 'true' : 'false');
  }

  // Prüft die Frage aus dem Editor (gemeinsamer Prüfer, doppelte Nummer) und speichert sie sortiert
  saveQuestionFromModal() {
    const cat = this.storage.getCatalogById(this.devEditingCatalogId);
    const qData = window._editingQuestionData;
    if (!cat || !qData) return;

    const cleanQuestion = String(qData.question || '').trim();
    const validAnswers = qData.answers
      .map(a => ({ text: String(a.text || '').trim(), isCorrect: Boolean(a.isCorrect) }))
      .filter(a => a.text.length > 0);

    if (!cleanQuestion) {
      alert('Bitte gib einen Fragetext ein.');
      return;
    }
    if (validAnswers.length < 2) {
      alert('Bitte gib mindestens 2 Antwortmöglichkeiten ein.');
      return;
    }
    if (!validAnswers.some(a => a.isCorrect)) {
      alert('Bitte markiere mindestens eine Antwort per Haken als richtig!');
      return;
    }

    const finalQ = {
      number: Number(qData.number),
      question: cleanQuestion,
      explanation: String(qData.explanation || '').trim(),
      image: qData.image || '',
      answers: validAnswers
    };

    // Gemeinsamer Prüfer (Nummer, 2–6 Antworten …) und doppelte Nummer, bevor etwas gespeichert wird
    const questionErrors = window.CatalogValidator.validateQuestion(finalQ, `Frage ${qData.number || '?'}`);
    const clash = cat.questions.find((q, i) => q.number === finalQ.number && i !== window._editingQuestionIdx);
    if (clash) questionErrors.push(`Die Nummer ${finalQ.number} ist schon an die Frage „${clash.question}“ vergeben.`);
    if (questionErrors.length) {
      this.showQuestionNumberHint(clash ? finalQ.number : null);
      alert(`Die Frage wurde nicht gespeichert:\n${window.CatalogValidator.formatErrors(questionErrors)}`);
      return;
    }

    if (window._editingQuestionIdx >= 0) {
      cat.questions[window._editingQuestionIdx] = finalQ;
    } else {
      cat.questions.push(finalQ);
    }
    cat.questions.sort((a, b) => a.number - b.number);
    this.storage.upsertCatalog(cat);
    this.closeModal();
    this.render();
  }

  // Zeigt ein Bild groß (Lightbox)
  openImageLightbox(src, title = 'Fragenbild') {
    if (!src) return;
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()" style="background:rgba(15,23,42,0.86); z-index:2000;">
        <div style="position:relative; max-width:94vw; max-height:90vh; display:flex; flex-direction:column; align-items:center; gap:10px;">
          <div style="width:100%; display:flex; justify-content:space-between; align-items:center; gap:12px; color:#FFFFFF;">
            <span style="font-weight:700; font-size:0.92rem;">${this.escapeHtml(title)}</span>
            <button type="button" class="btn btn-sm" onclick="app.closeModal()"
                    style="background:rgba(255,255,255,0.16); color:#FFFFFF; border:1px solid rgba(255,255,255,0.35);">
              ✕ Schließen
            </button>
          </div>
          <img src="${this.escapeHtml(src)}" alt="${this.escapeHtml(title)}"
               style="max-width:94vw; max-height:80vh; object-fit:contain; border-radius:10px; background:#FFFFFF; box-shadow:0 10px 30px rgba(0,0,0,0.45);" />
        </div>
      </div>
    `;
  }

  // Entwickler: verkleinert ein Fragenbild auf höchstens 1000 px und übernimmt die kleinere Fassung
  handleQuestionImageFile(file) {
    if (!file || !window._editingQuestionData) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const originalDataUrl = e.target.result;
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1000;
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.max(1, Math.round(width * ratio));
            height = Math.max(1, Math.round(height * ratio));
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);

          const isPng = file.type === 'image/png';
          const compressed = isPng
            ? canvas.toDataURL('image/png')
            : canvas.toDataURL('image/jpeg', 0.82);

          window._editingQuestionData.image =
            compressed.length < originalDataUrl.length ? compressed : originalDataUrl;
        } catch (err) {
          window._editingQuestionData.image = originalDataUrl;
        }
        this.renderQuestionModalContent();
      };
      img.onerror = () => {
        window._editingQuestionData.image = originalDataUrl;
        this.renderQuestionModalContent();
      };
      img.src = originalDataUrl;
    };
    reader.readAsDataURL(file);
  }

  // Entwickler: löscht eine Frage nach Rückfrage
  deleteQuestionFromCatalog(idx) {
    const cat = this.storage.getCatalogById(this.devEditingCatalogId);
    if (!cat || !cat.questions[idx]) return;
    if (!confirm(`Frage Nr. ${cat.questions[idx].number} wirklich löschen?`)) return;
    cat.questions.splice(idx, 1);
    this.storage.upsertCatalog(cat);
    this.render();
  }

  // Entwickler: Fragenliste des bearbeiteten Fragebogens, gefiltert nach Suche (Nummer oder Text)
  renderDevQuestionListHtml(editCat) {
    if (!editCat || !Array.isArray(editCat.questions)) {
      return `
        <div style="padding:20px; text-align:center; color:var(--text-muted);">
          Keine Fragen gefunden.
        </div>
      `;
    }

    const search = this.devSearchQuery.trim().toLowerCase();
    const filteredQuestions = editCat.questions.filter(q => {
      if (!search) return true;
      return String(q.number).includes(search) || q.question.toLowerCase().includes(search);
    });

    if (filteredQuestions.length === 0) {
      return `
        <div style="padding:20px; text-align:center; color:var(--text-muted);">
          Keine Fragen gefunden.
        </div>
      `;
    }

    // Abschnittsweise zeigen; Suche und Anzahl beziehen sich auf alle Fragen (#169)
    const visibleQuestions = filteredQuestions.slice(0, this.devVisibleCount);
    return visibleQuestions.map(q => {
      const realIdx = editCat.questions.indexOf(q);
      const correctCount = q.answers.filter(a => a.isCorrect).length;
      return `
        <div class="dev-question-row">
          <div style="flex:1;">
            <div style="font-size:0.78rem; font-weight:800; color:var(--accent-text);">
              Frage Nr. ${q.number} · ${q.answers.length} Antworten (${correctCount} richtig)
            </div>
            <div style="font-size:0.9rem; font-weight:700; margin-top:2px;">
              ${this.escapeHtml(q.question)}
            </div>
          </div>
          <div style="display:flex; gap:6px; flex-shrink:0;">
            <button class="btn btn-outline btn-sm" onclick="app.openQuestionModal(${realIdx})">
              ✏️
            </button>
            <button class="btn btn-outline btn-sm" title="Frage löschen" aria-label="Frage löschen" onclick="app.deleteQuestionFromCatalog(${realIdx})">
              ${TRASH_ICON_SVG}
            </button>
          </div>
        </div>
      `;
    }).join('') + this.renderShowMoreButton(filteredQuestions.length - visibleQuestions.length, filteredQuestions.length, 'app.showMoreDevQuestions()');
  }

  // Entwickler: Suche mit kurzer Verzögerung, damit schnelles Tippen nicht jedes Mal die Liste neu zeichnet
  scheduleDevSearch(query) {
    clearTimeout(this.devSearchTimer);
    this.devSearchTimer = setTimeout(() => this.updateDevSearch(query), DEV_SEARCH_DELAY_MS);
  }

  // Entwickler: nächsten Abschnitt der Fragenliste zeigen
  showMoreDevQuestions() {
    this.devVisibleCount += LIST_PAGE_SIZE;
    this.refreshDevQuestionList();
  }

  // Entwickler: aktualisiert nur die Fragenliste bei der Suche (Eingabefeld behält den Fokus)
  updateDevSearch(query) {
    this.devSearchQuery = String(query ?? '');
    this.devVisibleCount = LIST_PAGE_SIZE;
    this.refreshDevQuestionList();
  }

  // Entwickler: zeichnet nur die Fragenliste neu
  refreshDevQuestionList() {
    const listEl = document.getElementById('dev-question-list');
    if (!listEl) return;
    const catalogs = this.storage.getCatalogs();
    const editCat = catalogs.find(c => c.id === this.devEditingCatalogId) || catalogs[0];
    listEl.innerHTML = this.renderDevQuestionListHtml(editCat);
  }

  // Entwickler: Datei-Import. JSON ergänzt ganze Fragebögen; CSV und Excel ersetzen die Fragen
  // des gewählten Fragebogens oder hängen sie an.
  async handleDeveloperFileUpload() {
    const fileInput = document.getElementById('dev-file-import');
    const file = fileInput?.files?.[0];
    if (!file) {
      alert('Bitte wähle zuerst eine Datei (.xlsx, .csv oder .json) aus.');
      return;
    }

    const fileName = file.name.toLowerCase();
    const targetCat = this.storage.getCatalogs().find(c => c.id === this.devEditingCatalogId);
    const importMode = document.querySelector('input[name="dev-import-mode"]:checked')?.value || this.devImportMode || 'replace';

    // Erst alle Zeilen bzw. Fragebögen prüfen, dann Vorschau; erst nach Bestätigung wird etwas geändert
    try {
      if (fileName.endsWith('.json')) {
        const prepared = this.storage.prepareCatalogImport(await file.text());
        const lines = prepared.map((cat) => {
          const existing = this.storage.getCatalogById(cat.id);
          return existing
            ? `• „${cat.title}“: ${cat.questions.length} Fragen (ersetzt den vorhandenen Fragebogen mit ${existing.questions.length} Fragen)`
            : `• „${cat.title}“: ${cat.questions.length} Fragen (neu)`;
        });
        if (!confirm(`${prepared.length} Fragebogen/Fragebögen aus „${file.name}“ übernehmen?\n${lines.join('\n')}`)) return;
        this.storage.applyCatalogImport(prepared, true);
        this.devEditingCatalogId = prepared[0].id;
        this.selectedCatalogId = prepared[0].id;
        alert(`JSON-Import erfolgreich! ${prepared.length} Fragebogen/Katalog(e) geladen.`);
      } else if (fileName.endsWith('.csv') || fileName.endsWith('.xlsx')) {
        if (!targetCat) {
          alert('Bitte wähle zuerst einen Ziel-Fragebogen aus.');
          return;
        }
        const questions = fileName.endsWith('.csv')
          ? this.storage.parseCsvToQuestions(await file.text())
          : await this.storage.parseXlsxFileToQuestions(await file.arrayBuffer());
        if (!questions.length) {
          throw new Error(fileName.endsWith('.csv')
            ? 'Keine gültigen Fragen in der CSV-Datei erkannt.'
            : 'Keine Fragen in der Excel-Datei erkannt.');
        }
        const plan = this.storage.prepareQuestionImport(targetCat, questions, importMode);
        if (plan.errors.length) {
          throw new Error(`Die Datei enthält Fehler. Es wurde nichts übernommen.\n${window.CatalogValidator.formatErrors(plan.errors)}`);
        }
        const mergeInfo = plan.info;
        const preview = mergeInfo.mode === 'append'
          ? `${mergeInfo.addedCount} Frage(n) aus „${file.name}“ an „${targetCat.title}“ anhängen (Nr. ${mergeInfo.startNumber}–${mergeInfo.endNumber})?`
          : `${mergeInfo.addedCount} Frage(n) aus „${file.name}“ in „${targetCat.title}“ übernehmen? Die bisherigen ${plan.previousCount} Fragen werden ersetzt.`;
        if (!confirm(preview)) return;
        this.storage.upsertCatalog(plan.catalog);
        const sourceLabel = fileName.endsWith('.xlsx') ? ' aus Excel-Datei' : '';
        if (mergeInfo.mode === 'append') {
          alert(`${mergeInfo.addedCount} zusätzliche Frage(n)${sourceLabel} an „${targetCat.title}“ angehängt (Nr. ${mergeInfo.startNumber}–${mergeInfo.endNumber}, gesamt ${mergeInfo.totalCount} Fragen)!`);
        } else {
          alert(`${mergeInfo.addedCount} Frage(n)${sourceLabel} erfolgreich in „${targetCat.title}“ importiert (bestehende Fragen ersetzt)!`);
        }
      } else {
        alert('Bitte wähle eine .xlsx, .csv oder .json Datei.');
      }
      this.render();
    } catch (err) {
      alert('Fehler beim Datei-Import: ' + (err.message || err));
    }
  }

  // Entwickler: lädt alle Fragebögen als frageboegen.json herunter
  downloadCatalogsJson() {
    const jsonStr = this.storage.exportCatalogsAsJson();
    this.downloadTextFile(jsonStr, 'frageboegen.json', 'application/json;charset=utf-8');
  }

  // Entwickler: lädt eine CSV-Vorlage mit Beispielfragen herunter
  downloadCsvTemplate() {
    const sample = [
      'Nummer;Frage;AntwortA;AntwortB;AntwortC;AntwortD;Richtig;Erklärung;Bild',
      '1;Welche Notrufnummer gilt europaweit für die Feuerwehr?;112;110;116117;19222;A;Der Euronotruf 112 gilt in der gesamten EU.;',
      '2;Was gehört zur Mindest-PSA?;Feuerwehrschutzanzug;Feuerwehrhelm;Badelatschen;Sonnenbrille;A,B;Mehrere richtige Antworten werden mit Komma getrennt (z.B. A,B).;'
    ].join('\r\n');
    this.downloadTextFile(sample, 'vorlage_feuerwehr_fragen.csv', 'text/csv;charset=utf-8');
  }

  // ==================== ANSICHT: DOKUMENTE & LERNMATERIAL (PDF) ====================

  // Prüft, ob PDFs offline gespeichert werden können (Cache des Browsers nur über https oder localhost)
  isOfflineCacheSupported() {
    return (
      typeof window !== 'undefined' &&
      'caches' in window &&
      (location.protocol === 'https:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname))
    );
  }

  // Prüft, ob ein Dokument ein lokales PDF ist (kein data:, kein Web-Link)
  isLocalPdfDoc(doc) {
    const url = String(doc?.url || '').trim();
    return Boolean(url && !/^data:/i.test(url) && !/^https?:\/\//i.test(url) && /\.pdf($|\?)/i.test(url));
  }

  // Macht aus einem relativen Dokumentpfad eine volle Adresse (Schlüssel im PDF-Cache)
  resolveDocAbsoluteUrl(docUrl) {
    return new URL(docUrl, window.location.href).href;
  }

  // Liest, welche PDFs offline gespeichert sind, und zeichnet die Dokumente danach neu
  async refreshOfflineDocCacheStatus() {
    if (!this.isOfflineCacheSupported()) {
      this.offlineCacheLoaded = true;
      return;
    }
    try {
      const cache = await caches.open(this.offlinePdfCacheName);
      const keys = await cache.keys();
      this.offlineDocUrls = new Set(keys.map((req) => req.url));
      // Größe aus dem selbst gesetzten Content-Length, damit verwaiste Einträge mit Größe angezeigt werden
      this.offlineDocSizes = new Map();
      for (const req of keys) {
        const cached = await cache.match(req);
        const size = Number(cached && cached.headers.get('Content-Length'));
        if (size > 0) this.offlineDocSizes.set(req.url, size);
      }
    } catch (e) {
      this.offlineDocUrls = new Set();
      this.offlineDocSizes = new Map();
    } finally {
      this.offlineCacheLoaded = true;
      if (this.currentTab === 'docs') {
        this.render();
      }
    }
  }

  // Prüft eine Server-Antwort auf eine vollständige PDF (Status 200, Inhalt beginnt mit "%PDF-")
  async readValidPdfBuffer(response) {
    if (!response || response.status !== 200) return null;
    const buffer = await response.arrayBuffer();
    const head = new Uint8Array(buffer, 0, Math.min(5, buffer.byteLength));
    return String.fromCharCode(...head) === '%PDF-' ? buffer : null;
  }

  // Baut den Cache-Eintrag für ein PDF; ETag und Last-Modified bleiben für spätere Update-Prüfungen erhalten
  buildPdfCacheResponse(buffer, sourceResponse) {
    const headers = new Headers({
      'Content-Type': 'application/pdf',
      'Content-Length': String(buffer.byteLength)
    });
    ['ETag', 'Last-Modified'].forEach((name) => {
      const value = sourceResponse.headers.get(name);
      if (value) headers.set(name, value);
    });
    return new Response(buffer, { status: 200, headers });
  }

  // Vergleicht zwei Dateiinhalte Byte für Byte
  isSameBuffer(a, b) {
    if (a.byteLength !== b.byteLength) return false;
    const viewA = new Uint8Array(a);
    const viewB = new Uint8Array(b);
    for (let i = 0; i < viewA.length; i++) {
      if (viewA[i] !== viewB[i]) return false;
    }
    return true;
  }

  // "Offline speichern": lädt ein PDF und legt es im PDF-Cache ab
  async saveDocOffline(docUrl) {
    if (!this.isOfflineCacheSupported() || !docUrl) return;
    const absUrl = this.resolveDocAbsoluteUrl(docUrl);
    if (this.offlineBusyUrls.has(absUrl)) return;

    this.offlineBusyUrls.add(absUrl);
    this.render();

    try {
      const response = await fetch(absUrl, { cache: 'no-store' });
      const buffer = await this.readValidPdfBuffer(response);
      if (!buffer) {
        throw new Error(`Keine gültige PDF (HTTP ${response.status})`);
      }
      const cache = await caches.open(this.offlinePdfCacheName);
      await cache.put(absUrl, this.buildPdfCacheResponse(buffer, response));
      this.offlineDocUrls.add(absUrl);
      this.offlineDocSizes.set(absUrl, buffer.byteLength);
      this.offlineDocCheckedAt.set(absUrl, Date.now());
    } catch (err) {
      alert('Das Dokument konnte nicht offline gespeichert werden. Bitte Internetverbindung prüfen.');
    } finally {
      this.offlineBusyUrls.delete(absUrl);
      this.render();
    }
  }

  // Ersetzt eine offline gespeicherte PDF, wenn der Server eine neuere Fassung hat.
  // Bei Fehlern, 304 (unverändert) oder 404 bleibt die alte Fassung erhalten.
  // Je Datei höchstens einmal in OFFLINE_DOC_REFRESH_INTERVAL_MS, damit Reiterwechsel nicht ständig laden (#177).
  async refreshOfflineDoc(cache, absUrl) {
    const lastCheck = this.offlineDocCheckedAt.get(absUrl) || 0;
    if (Date.now() - lastCheck < OFFLINE_DOC_REFRESH_INTERVAL_MS) return;
    this.offlineDocCheckedAt.set(absUrl, Date.now());
    try {
      const cached = await cache.match(absUrl);
      if (!cached) return;
      const etag = cached.headers.get('ETag');
      const lastModified = cached.headers.get('Last-Modified');
      const headers = {};
      if (etag) headers['If-None-Match'] = etag;
      else if (lastModified) headers['If-Modified-Since'] = lastModified;

      // Ohne ETag und Last-Modified kann der Server nicht vergleichen: dann den Inhalt selbst vergleichen
      const response = await fetch(absUrl, { cache: 'no-store', headers });
      const buffer = await this.readValidPdfBuffer(response);
      if (!buffer) return;
      if (!etag && !lastModified && this.isSameBuffer(buffer, await cached.arrayBuffer())) return;
      await cache.put(absUrl, this.buildPdfCacheResponse(buffer, response));
    } catch (e) {
      // Schlechtes Netz o. Ä.: alte Offline-Fassung behalten
    }
  }

  // Prüft die offline gespeicherten PDFs der aktuellen Dokumentliste nacheinander auf neuere Fassungen.
  // Verwaiste Einträge (nicht mehr in der Liste) werden weder geladen noch gelöscht.
  async refreshOfflineDocs() {
    if (!this.isOfflineCacheSupported() || navigator.onLine === false) return;
    try {
      const cache = await caches.open(this.offlinePdfCacheName);
      const keys = await cache.keys();
      const current = this.getCurrentOfflineDocUrls();
      for (const req of keys) {
        if (current.has(req.url)) await this.refreshOfflineDoc(cache, req.url);
      }
    } catch (e) {
      // Cache nicht verfügbar: nichts zu aktualisieren
    }
  }

  // Klick auf „Dokument öffnen“ bei lokalen PDFs: mit Netz normaler Link (plus
  // Aktualisierung der Offline-Fassung), ohne Netz direkt aus dem PDF-Cache öffnen.
  handleDocLinkClick(event, docUrl) {
    const absUrl = this.resolveDocAbsoluteUrl(docUrl);
    if (!this.offlineDocUrls.has(absUrl)) {
      if (navigator.onLine !== false) return true;
      event.preventDefault();
      this.showDocNotOfflineModal();
      return false;
    }
    if (navigator.onLine !== false) {
      caches.open(this.offlinePdfCacheName)
        .then((cache) => this.refreshOfflineDoc(cache, absUrl))
        .catch(() => {});
      return true;
    }
    event.preventDefault();
    this.openCachedDoc(absUrl);
    return false;
  }

  // Öffnet ein offline gespeichertes PDF über eine temporäre Blob-Adresse in einem neuen Tab
  async openCachedDoc(absUrl) {
    try {
      const cache = await caches.open(this.offlinePdfCacheName);
      const cached = await cache.match(absUrl);
      if (!cached) throw new Error('Nicht im Cache');
      const blob = new Blob([await cached.arrayBuffer()], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.target = '_blank';
      link.rel = 'noopener';
      document.body.appendChild(link);
      link.click();
      link.remove();
      // Nicht nach fester Zeit freigeben: Der geöffnete Tab liest das PDF evtl. später nach (#177)
      this.revokePdfBlobUrl();
      this.pdfBlobUrl = blobUrl;
    } catch (e) {
      this.showDocNotOfflineModal();
    }
  }

  // Gibt die Blob-Adresse des zuletzt offline geöffneten PDFs frei (beim nächsten Öffnen oder beim Verlassen der Seite)
  revokePdfBlobUrl() {
    if (this.pdfBlobUrl) URL.revokeObjectURL(this.pdfBlobUrl);
    this.pdfBlobUrl = null;
  }

  // Volle Adressen der lokalen PDFs, die aktuell in der Dokumentliste stehen
  getCurrentOfflineDocUrls() {
    return new Set(this.storage.getDocuments()
      .filter(doc => this.isLocalPdfDoc(doc))
      .map(doc => this.resolveDocAbsoluteUrl(doc.url)));
  }

  // Offline gespeicherte PDFs, die nicht mehr in der Dokumentliste stehen (z. B. umbenannt oder entfernt)
  getOrphanedOfflineDocs() {
    const current = this.getCurrentOfflineDocUrls();
    return [...this.offlineDocUrls]
      .filter(url => !current.has(url))
      .map(url => {
        let name = url.split(/[?#]/)[0].split('/').pop() || url;
        try { name = decodeURIComponent(name); } catch (_) {}
        return { url, name, size: this.offlineDocSizes.get(url) || 0 };
      });
  }

  // Dateigröße lesbar in KB bzw. MB
  formatByteSize(bytes) {
    if (!bytes) return '';
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  }

  // Liste der verwaisten Offline-PDFs mit Größe und Löschknopf; gelöscht wird nur per Knopf
  renderOrphanedOfflineDocs() {
    const orphans = this.getOrphanedOfflineDocs();
    if (orphans.length === 0) return '';
    return `
      <div class="orphaned-offline-docs" style="margin-top:18px; padding:14px; border-radius:var(--radius-md); border:1.5px dashed var(--border-color); background:var(--bg-subtle);">
        <h3 style="margin:0 0 4px 0; font-size:0.98rem; color:var(--text-main);">🗂 Offline gespeichert, aber nicht mehr in der Liste</h3>
        <p style="margin:0 0 10px 0; font-size:0.82rem; color:var(--text-muted); line-height:1.4;">
          Diese Dateien wurden umbenannt oder entfernt. Sie belegen weiter Speicher. Du kannst sie hier löschen.
        </p>
        <div style="display:flex; flex-direction:column; gap:8px;">
          ${orphans.map(o => `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
              <div style="min-width:0; overflow-wrap:anywhere; font-size:0.86rem; color:var(--text-main);">
                📄 ${this.escapeHtml(o.name)}${o.size ? ` <span style="color:var(--text-muted);">(${this.formatByteSize(o.size)})</span>` : ''}
              </div>
              <button class="btn btn-outline btn-sm" data-doc-url="${this.escapeHtml(o.url)}" onclick="app.removeDocOffline(this.dataset.docUrl)">🗑 Entfernen</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // Hinweis, dass ein PDF ohne Netz nicht verfügbar ist, weil es nicht offline gespeichert wurde
  showDocNotOfflineModal() {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;
    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:420px;">
          <h3 style="margin:0 0 8px 0;">📴 Dokument nicht offline verfügbar</h3>
          <p style="font-size:0.9rem; color:var(--text-main); margin:0 0 10px 0; line-height:1.45;">
            Du bist gerade nicht mit dem Internet verbunden, und dieses Dokument ist noch nicht auf deinem Gerät gespeichert.
          </p>
          <p style="font-size:0.86rem; color:var(--text-muted); margin:0 0 16px 0; line-height:1.45;">
            <strong>Tipp:</strong> Tippe bei bestehender Verbindung auf „📥 Offline speichern“, dann kannst du es künftig auch ohne Netz öffnen.
          </p>
          <button class="btn btn-primary" style="width:100%;" onclick="app.closeModal()">OK</button>
        </div>
      </div>
    `;
  }

  // Entfernt die Offline-Fassung eines PDFs
  async removeDocOffline(docUrl) {
    if (!this.isOfflineCacheSupported() || !docUrl) return;
    const absUrl = this.resolveDocAbsoluteUrl(docUrl);
    try {
      const cache = await caches.open(this.offlinePdfCacheName);
      await cache.delete(absUrl);
      this.offlineDocUrls.delete(absUrl);
      this.offlineDocSizes.delete(absUrl);
    } catch (e) {
      // Ignorieren, falls Cache-Zugriff fehlschlägt
    }
    this.render();
  }

  // Lernmaterial: Liste der Dokumente mit Offline-Status; im Entwickler-Bereich am PC (localhost) mit Bearbeiten
  renderDocumentsView() {
    const docs = this.storage.getDocuments();
    const canEditDocs = this.devUnlocked && this.storage.isLocalDevServerHost();
    const cacheSupported = this.isOfflineCacheSupported();
    if (cacheSupported && !this.offlineCacheLoaded) {
      this.refreshOfflineDocCacheStatus();
    }

    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📚 Feuerwehr Dokumente & Lernmaterial</h2>
            <p class="card-subtitle">Dienstvorschriften (FwDV), Gesetze, Lehrgangsunterlagen & Merkblätter</p>
          </div>
          ${canEditDocs ? `
            <button class="btn btn-primary btn-sm" onclick="app.openDocumentModal(null)">
              + Dokument hinzufügen
            </button>
          ` : ''}
        </div>

        ${this.devUnlocked && !canEditDocs ? `
          <div style="padding:10px 12px; margin-bottom:14px; border-radius:var(--radius-md); border:1px solid var(--border-color); background:var(--bg-subtle); font-size:0.84rem; color:var(--text-muted);">
            ℹ️ Dokumente lassen sich nur am PC über START_APP.bat ändern.
          </div>
        ` : ''}

        <div style="padding:10px 12px; margin-bottom:14px; border-radius:var(--radius-md); border:1px solid var(--border-color); background:var(--bg-subtle); font-size:0.84rem; color:var(--text-muted); line-height:1.45;">
          ${cacheSupported
            ? 'ℹ️ <strong>Offline-Nutzung:</strong> Wähle bei jedem lokalen PDF einzeln über <em>„Offline speichern“</em> aus, welche Unterlagen unterwegs ohne Netz verfügbar sein sollen. Normales Öffnen speichert die Datei nicht automatisch.'
            : 'ℹ️ <strong>Hinweis:</strong> Die gezielte Offline-Speicherung steht im Browser über <code>https://</code> oder <code>localhost</code> bereit (im lokalen <code>file:///</code>-Modus werden Dateien direkt aus dem Ordner <code>docs/</code> geladen).'}
        </div>

        ${docs.length === 0 ? `
          <div style="text-align:center; padding:30px 16px; color:var(--text-muted);">
            Noch keine Dokumente hinterlegt.
          </div>
        ` : `
          <div style="display:flex; flex-direction:column; gap:12px;">
            ${docs.map(doc => {
              const isLocalPdf = this.isLocalPdfDoc(doc);
              const absUrl = cacheSupported && isLocalPdf ? this.resolveDocAbsoluteUrl(doc.url) : '';
              const isOffline = Boolean(absUrl && this.offlineDocUrls.has(absUrl));
              const isBusy = Boolean(absUrl && this.offlineBusyUrls.has(absUrl));

              return `
              <div style="display:flex; align-items:flex-start; justify-content:space-between; gap:14px; padding:14px; border-radius:var(--radius-md); border:1.5px solid var(--border-color); background:var(--bg-subtle); box-shadow:var(--shadow-sm);">
                <div style="font-size:2.2rem; line-height:1; padding-top:2px;">📄</div>
                <div style="flex:1; min-width:0;">
                  <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                    <span class="badge badge-slate" style="font-size:0.72rem;">${this.escapeHtml(doc.category || 'Dokument')}</span>
                    ${doc.size ? `<span style="font-size:0.74rem; color:var(--text-muted);">${this.escapeHtml(doc.size)}</span>` : ''}
                    ${cacheSupported && isLocalPdf ? (isOffline
                      ? `<span class="badge badge-green" style="font-size:0.72rem;">✅ Offline verfügbar</span>`
                      : `<span class="badge badge-slate" style="font-size:0.72rem;">☁️ Nur online</span>`) : ''}
                  </div>
                  <div style="font-weight:800; font-size:1rem; color:var(--text-main); margin-bottom:4px;">
                    ${this.escapeHtml(doc.title)}
                  </div>
                  ${doc.description ? `
                    <div style="font-size:0.84rem; color:var(--text-muted); line-height:1.4; margin-bottom:8px;">
                      ${this.escapeHtml(doc.description)}
                    </div>
                  ` : ''}
                  <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                    <a href="${this.escapeHtml(this.isSafeDocumentUrl(doc.url) ? doc.url : '#')}" target="_blank" rel="noopener noreferrer"
                       ${cacheSupported && isLocalPdf ? `data-doc-url="${this.escapeHtml(doc.url)}" onclick="return app.handleDocLinkClick(event, this.dataset.docUrl)"` : ''}
                       class="btn btn-navy btn-sm" style="text-decoration:none;">
                      📖 Dokument öffnen / ansehen
                    </a>
                    ${cacheSupported && isLocalPdf ? (isBusy
                      ? `<button class="btn btn-outline btn-sm" disabled>⏳ Wird gespeichert…</button>`
                      : (isOffline
                        ? `<button class="btn btn-outline btn-sm" data-doc-url="${this.escapeHtml(doc.url)}" onclick="app.removeDocOffline(this.dataset.docUrl)">🗑 Offline entfernen</button>`
                        : `<button class="btn btn-outline btn-sm" data-doc-url="${this.escapeHtml(doc.url)}" onclick="app.saveDocOffline(this.dataset.docUrl)">📥 Offline speichern</button>`)) : ''}
                    ${canEditDocs ? `
                      <button class="btn btn-outline btn-sm" data-doc-id="${this.escapeHtml(doc.id)}" onclick="app.openDocumentModal(this.dataset.docId)">
                        ✏️ Ändern / Datei austauschen
                      </button>
                      <button class="btn btn-danger-outline btn-sm" data-doc-id="${this.escapeHtml(doc.id)}" onclick="app.confirmDeleteDocument(this.dataset.docId)">
                        🗑 Löschen
                      </button>
                    ` : ''}
                  </div>
                </div>
              </div>
            `;
            }).join('')}
          </div>
        `}
        ${cacheSupported ? this.renderOrphanedOfflineDocs() : ''}
      </div>
    `;
  }

  // Entwickler: öffnet das Fenster zum Anlegen oder Bearbeiten eines Dokuments
  // (Zwischenstand in window._newDocData, bearbeitete ID in window._editingDocId)
  openDocumentModal(docId = null) {
    const modalRoot = document.getElementById('modal-root');
    if (!modalRoot) return;

    const existingDoc = docId ? this.storage.getDocumentById(docId) : null;
    const isEdit = Boolean(existingDoc);

    window._editingDocId = isEdit ? existingDoc.id : null;
    window._newDocData = {
      title: existingDoc?.title || '',
      category: existingDoc?.category || 'Dienstvorschrift',
      description: existingDoc?.description || '',
      url: existingDoc?.url || '',
      size: existingDoc?.size || ''
    };

    const categories = [
      { val: 'Dienstvorschrift', label: 'Dienstvorschrift (FwDV)' },
      { val: 'Lehrgangsunterlage', label: 'Lehrgangsunterlage / MTA' },
      { val: 'Gesetzestext', label: 'Gesetzestext / Verordnung' },
      { val: 'Merkblatt', label: 'Merkblatt / Leitfaden' },
      { val: 'Sonstiges', label: 'Sonstiges' }
    ];

    modalRoot.innerHTML = `
      <div class="modal-backdrop" onclick="if(event.target===this) app.closeModal()">
        <div class="modal-box" style="max-width:540px;">
          <h3 style="margin:0 0 12px 0;">
            ${isEdit ? '✏️ Dokument bearbeiten / Datei austauschen' : '📄 Neues Dokument / PDF bereitstellen'}
          </h3>
          <div class="input-group" style="margin-bottom:10px;">
            <label>Titel des Dokuments</label>
            <input type="text" id="doc-title-in" class="form-input"
                   value="${this.escapeHtml(window._newDocData.title)}"
                   placeholder="z. B. FwDV 1 – Grundtätigkeiten" />
          </div>
          <div class="input-group" style="margin-bottom:10px;">
            <label>Kategorie</label>
            <select id="doc-cat-in" class="form-select">
              ${categories.map(c => `
                <option value="${this.escapeHtml(c.val)}" ${window._newDocData.category === c.val ? 'selected' : ''}>
                  ${this.escapeHtml(c.label)}
                </option>
              `).join('')}
            </select>
          </div>
          <div class="input-group" style="margin-bottom:12px;">
            <label>Kurzbeschreibung (optional)</label>
            <input type="text" id="doc-desc-in" class="form-input"
                   value="${this.escapeHtml(window._newDocData.description)}"
                   placeholder="Worum geht es in dem Dokument?" />
          </div>

          ${isEdit ? `
            <div style="margin-bottom:12px; padding:8px 12px; border-radius:8px; background:var(--exam-bg); border:1px solid var(--exam-border); font-size:0.82rem; color:var(--exam-text);">
              <strong>Aktuell hinterlegt:</strong> ${this.escapeHtml(existingDoc.url)}
            </div>
          ` : ''}

          <div class="input-group" style="margin-bottom:12px; background:var(--bg-subtle); padding:10px; border-radius:8px; border:1px solid var(--input-border);">
            <label>${isEdit ? 'Option A: Neue PDF-Datei hochladen (tauscht Datei aus, die alte kommt nach docs/archiv/)' : 'Option A: Lokale PDF-Datei hochladen (wird in docs/ abgelegt)'}</label>
            <input type="file" id="doc-file-in" accept=".pdf,application/pdf" class="form-input" style="padding:6px;"
                   onchange="app.handleDocFileUpload(this.files[0])" />
          </div>

          <div class="input-group" style="margin-bottom:16px;">
            <label>${isEdit ? 'Option B: Link / URL ändern' : 'Option B: Link / URL zum Dokument'}</label>
            <input type="text" id="doc-url-in" class="form-input"
                   value="${this.escapeHtml(existingDoc?.url || '')}"
                   placeholder="https://... oder docs/datei.pdf"
                   oninput="app.handleDocUrlInput()" />
          </div>

          <div style="display:flex; gap:10px;">
            <button class="btn btn-outline" style="flex:1" onclick="app.closeModal()">Abbrechen</button>
            <button class="btn btn-primary" style="flex:2" onclick="app.confirmSaveDocument()">
              ${isEdit ? '✓ Änderungen speichern' : 'Dokument speichern'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // Entwickler: merkt sich eine ausgewählte PDF (Base64) für das Speichern und zeigt Name und Größe im Linkfeld
  handleDocFileUpload(file) {
    if (!file) return;
    const titleInput = document.getElementById('doc-title-in');
    if (titleInput && !titleInput.value.trim()) {
      titleInput.value = file.name.replace(/\.[^/.]+$/, "");
    }
    const sizeKb = Math.round(file.size / 1024);
    const sizeStr = sizeKb > 1024 ? (sizeKb / 1024).toFixed(1) + ' MB' : sizeKb + ' KB';

    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = String(e.target.result || '');
      window._newDocData.upload = { fileName: file.name, data: dataUrl.slice(dataUrl.indexOf(',') + 1) };
      window._newDocData.size = sizeStr;
      const urlInput = document.getElementById('doc-url-in');
      if (urlInput) urlInput.value = `[Neue PDF-Datei ausgewählt: ${file.name} (${sizeStr})]`;
    };
    reader.readAsDataURL(file);
  }

  // Entwickler: Wer nach dem Wählen einer PDF den Link eintippt, wechselt zu Option B; die gewählte Datei wird verworfen
  handleDocUrlInput() {
    if (!window._newDocData || !window._newDocData.upload) return;
    window._newDocData.upload = null;
    window._newDocData.size = '';
    const fileInput = document.getElementById('doc-file-in');
    if (fileInput) fileInput.value = '';
    const urlInput = document.getElementById('doc-url-in');
    // Nur den Hinweis auf die gewählte Datei entfernen, bereits Getipptes bleibt
    if (urlInput) urlInput.value = urlInput.value.replace(/^\[Neue PDF-Datei[^\]]*\]/, '').trim();
  }

  // Entwickler: prüft Titel und Adresse und speichert das Dokument (neu oder bearbeitet) über den lokalen Server
  async confirmSaveDocument() {
    const title = document.getElementById('doc-title-in')?.value.trim();
    const category = document.getElementById('doc-cat-in')?.value || 'Dokument';
    const description = document.getElementById('doc-desc-in')?.value.trim() || '';
    const manualUrlInput = document.getElementById('doc-url-in')?.value.trim() || '';
    const upload = window._newDocData?.upload || null;

    // Adresse bestimmen: hochgeladene Datei (Pfad vergibt der Server), sonst eingetippter Link, sonst bisherige Adresse
    let finalUrl = window._newDocData?.url || '';
    if (!upload && manualUrlInput && !manualUrlInput.startsWith('[Neue PDF-Datei')) {
      finalUrl = manualUrlInput;
    }

    if (!title) {
      alert('Bitte gib einen Titel für das Dokument ein.');
      return;
    }
    if (!upload && !finalUrl) {
      alert('Bitte lade eine PDF-Datei hoch oder gib einen Link ein.');
      return;
    }
    if (!upload && !this.isSafeDocumentUrl(finalUrl)) {
      alert('Ungültiges Link-Format! Erlaubt sind lokale Dateipfade (z. B. docs/datei.pdf), https://-Links oder hochgeladene PDF-Dateien.');
      return;
    }

    // Speichern; bei Fehler bleibt das Fenster mit allen Eingaben offen
    const result = await this.storage.saveDocument({
      id: window._editingDocId || undefined,
      title,
      category,
      description,
      url: upload ? '' : finalUrl,
      size: window._newDocData?.size || ''
    }, upload);
    if (!result.ok) {
      alert(`Speichern fehlgeschlagen. Läuft START_APP.bat? (Fehler: ${result.error})`);
      return;
    }

    this.closeModal();
    this.render();
  }

  // ==================== ANSICHT 8: INSTALLATION (OHNE APP STORE) ====================

  // App-Infos: Anleitung zur Installation auf Android und iPhone ohne App Store
  renderInstallView() {
    return `
      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">📲 App direkt auf Android & iOS installieren (ohne Store)</h2>
            <p class="card-subtitle">So installieren deine Feuerwehr-Kameraden die App direkt auf ihrem Smartphone</p>
          </div>
        </div>

        <button class="btn btn-outline btn-block" style="margin-bottom:16px;" onclick="app.openIntro()">
          ▶️ Einführung ansehen
        </button>

        <div style="background:var(--bg-subtle); border:1px solid var(--border-color); border-left:4px solid var(--accent-text); border-radius:12px; padding:14px; margin-bottom:16px; font-size:0.88rem; line-height:1.5; color:var(--text-main);">
          <div style="font-weight:800; margin-bottom:6px;">📲 Tipp: App installieren</div>
          ${this.renderInstallHintText()}
        </div>

        ${this.deferredInstallPrompt ? `
          <div style="margin-bottom:16px;">
            <button class="btn btn-primary btn-block" onclick="app.triggerNativeInstall()">
              📲 App jetzt direkt auf diesem Gerät installieren
            </button>
          </div>
        ` : ''}

        <div class="mode-grid">
          <div class="mode-card" style="border-top:4px solid #0F172A;">
            <div>
              <h3 style="margin:0 0 8px 0;">🍎 iPhone & iPad (iOS)</h3>
              <ol style="margin:0; padding-left:18px; font-size:0.88rem; line-height:1.6;">
                <li>Öffne den Einladungslink in <strong>Safari</strong> auf dem iPhone.</li>
                <li>Tippe unten in der Leiste auf das <strong>Teilen-Symbol 📤</strong> (Quadrat mit Pfeil nach oben).</li>
                <li>Wähle im Menü den Punkt <strong>„Zum Home-Bildschirm“</strong> aus.</li>
                <li>Tippe oben rechts auf <strong>„Hinzufügen“</strong>.</li>
              </ol>
              <p style="margin:10px 0 0 0; font-size:0.8rem; color:var(--text-muted);">
                ✓ Die App erscheint mit dem Löschstoff-Icon auf dem Homescreen, läuft im Vollbildmodus und funktioniert 100% offline!
              </p>
              <p style="margin:8px 0 0 0; font-size:0.8rem; font-weight:700; color:var(--text-main);">
                ${this.renderIosStorageWarning()}
              </p>
              <p style="margin:8px 0 0 0; font-size:0.8rem; color:var(--text-main);">
                ${this.renderIosInstallNote()}
              </p>
            </div>
          </div>

          <div class="mode-card" style="border-top:4px solid #16A34A;">
            <div>
              <h3 style="margin:0 0 8px 0;">🤖 Android (Chrome / Samsung)</h3>
              <ol style="margin:0; padding-left:18px; font-size:0.88rem; line-height:1.6;">
                <li>Öffne den Einladungslink in <strong>Google Chrome</strong> auf dem Smartphone.</li>
                <li>Tippe auf das Banner <strong>„App installieren“</strong> oder oben rechts auf das <strong>Drei-Punkte-Menü (⋮)</strong>.</li>
                <li>Wähle <strong>„App installieren“</strong> bzw. <strong>„Zum Startbildschirm hinzufügen“</strong>.</li>
              </ol>
              <p style="margin:10px 0 0 0; font-size:0.8rem; color:var(--text-muted);">
                ✓ Kein Play-Store-Download nötig, sofort einsatzbereit und vollständig offline-fähig!
              </p>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">💾 Profil sichern & wiederherstellen</h3>
          </div>
        </div>
        <div style="font-size:0.88rem; line-height:1.6; color:var(--text-main);">
          <p style="margin:0 0 10px 0;">
            Dein Profil mit Lernstand, Merkliste, Verlauf und freigeschalteten Lehrgängen kannst du jederzeit als Datei sichern. So machst du später auf demselben oder einem neuen Gerät genau dort weiter, wo du beim Sichern warst.
          </p>
          <ol style="margin:0 0 10px 0; padding-left:18px;">
            <li><strong>Sichern:</strong> Reiter „Profile“ → „💾 Profil sichern“. Auf dem iPhone „In Dateien sichern“ wählen, auf Android landet die Datei im Download-Ordner.</li>
            <li><strong>Neues Gerät:</strong> Einladungslink öffnen, PIN eingeben → „Sicherungsdatei importieren“ → Datei auswählen. Feuerwehrname und Wappen einer anderen Feuerwehr werden dabei mit übernommen.</li>
            <li><strong>Gerät mit vorhandenen Profilen:</strong> Reiter „Profile“ → „📂 Profil wiederherstellen“. Der Stand wird als zusätzliches Profil angelegt.</li>
          </ol>
          <p style="margin:0; font-size:0.8rem; color:var(--text-muted);">
            Die Sicherung enthält immer den Stand vom Zeitpunkt des Sicherns. Für den Zugang brauchst du auf einem neuen Gerät weiterhin deinen Einladungslink und eine gültige PIN von deinem Admin.
          </p>
        </div>
      </div>

      ${this.renderParticipantHelpCard()}

      <div class="card">
        <div class="card-header">
          <div>
            <h3 class="card-title">👨‍💻 Über LÖSCHSTOFF ACADEMY</h3>
            <p class="card-subtitle">WISSEN. TRAINIEREN. EINSATZBEREIT.</p>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:14px; flex-wrap:wrap;">
          <img src="assets/app-logo.jpg" alt="LÖSCHSTOFF ACADEMY" style="width:60px; height:60px; border-radius:14px; object-fit:cover; border:2px solid var(--border-color);" />
          <div style="flex:1; min-width:200px; font-size:0.88rem; line-height:1.55; color:var(--text-main);">
            <div><strong>Entwickelt von:</strong> Nico Galicki</div>
            <div><strong>App-Version:</strong> 2.0 (Progressive Web App – 100% Offline-fähig)</div>
          </div>
        </div>
      </div>
    `;
  }

  // Öffnet den zurückgehaltenen Installationsdialog des Browsers (Android / Chrome)
  async triggerNativeInstall() {
    if (!this.deferredInstallPrompt) return;
    this.deferredInstallPrompt.prompt();
    await this.deferredInstallPrompt.userChoice;
    this.deferredInstallPrompt = null;
    this.render();
  }
}

// Global bereitstellen (js/app-exports.js erweitert die Klasse) und nach dem Laden der Seite starten
window.FeuerwehrApp = FeuerwehrApp;
window.addEventListener('DOMContentLoaded', () => {
  window.app = new FeuerwehrApp();
});
