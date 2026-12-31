// Startdatei eines Testlinks (von scripts/testlink-bauen.js als js/testlink-start.js eingebaut).
// Fragt vor dem Start und danach laufend online nach, ob der Link noch gilt. Ohne gültige Antwort startet
// die App nicht bzw. wird gesperrt. TESTLINK (Ordner, Skripte, Speicher-Präfix) setzt der Bau davor.

(function () {
  // Diese Adresse lässt der Service Worker der normalen App immer ungespeichert durch (isAppLockRequest in sw.js)
  const STATUS_URL = './data/sperre.json';
  const CHECK_MS = 60 * 1000;
  const RETRY_MS = 5 * 1000;
  const TIMEOUT_MS = 8 * 1000;
  let started = false;
  let ended = false;
  let checking = false;
  let timer = null;

  // Fragt den Zustand ab: 'an', 'aus' (abgeschaltet) oder 'offline' (keine brauchbare Antwort)
  async function readStatus() {
    const controller = new AbortController();
    const abort = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(STATUS_URL + '?t=' + Date.now(), { cache: 'no-store', signal: controller.signal });
      if (response.status === 404 || response.status === 410) return 'aus';
      if (!response.ok) return 'offline';
      const data = await response.json();
      return data && data.testlink === TESTLINK.ordner ? 'an' : 'aus';
    } catch (_) {
      return 'offline';
    } finally {
      clearTimeout(abort);
    }
  }

  // Legt die Sperre über die App bzw. nimmt sie weg (text leer)
  function showLock(title, text) {
    let lock = document.getElementById('testlink-sperre');
    ['app-root', 'modal-root'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.inert = Boolean(text);
    });
    if (!text) {
      if (lock) lock.remove();
      return;
    }
    if (!lock) {
      lock = document.createElement('div');
      lock.id = 'testlink-sperre';
      lock.setAttribute('role', 'alert');
      lock.style.cssText = 'position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;' +
        'justify-content:center;gap:10px;padding:24px;text-align:center;background:#12161A;color:#fff;font-family:system-ui,sans-serif;';
      lock.innerHTML = '<strong style="font-size:1.2rem;"></strong><span style="max-width:340px;line-height:1.5;"></span>';
      document.body.appendChild(lock);
    }
    lock.children[0].textContent = title;
    lock.children[1].textContent = text;
  }

  // Beendet den Testlink endgültig: App aus der Seite nehmen und den eigenen Service Worker abmelden
  function endForGood() {
    ended = true;
    clearTimeout(timer);
    showLock('Testlink abgeschaltet', 'Dieser Testlink ist nicht mehr gültig. Danke fürs Testen!');
    ['app-root', 'modal-root'].forEach((id) => document.getElementById(id)?.remove());
    navigator.serviceWorker?.getRegistration('./')
      .then((reg) => reg && reg.scope === new URL('./', location.href).href && reg.unregister())
      .catch(() => {});
  }

  // Prüft den Link und sperrt, entsperrt oder startet die App; plant danach die nächste Prüfung
  async function check() {
    if (ended || checking) return;
    checking = true;
    clearTimeout(timer);
    let status = await readStatus();
    // Kurze Aussetzer im Mobilfunk nicht sofort als Sperre zeigen
    if (status === 'offline') {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      status = await readStatus();
    }
    checking = false;
    if (status === 'aus') {
      endForGood();
      return;
    }
    if (status === 'offline') {
      showLock('Keine Verbindung', 'Diese Testversion läuft nur mit Internet. Sobald du wieder online bist, geht es von selbst weiter.');
    } else {
      showLock('', '');
      if (!started) {
        started = true;
        startApp().catch(() => {
          showLock('Laden fehlgeschlagen', 'Bitte lade die Seite neu.');
          clearTimeout(timer);
        });
      }
    }
    timer = setTimeout(check, status === 'an' ? CHECK_MS : RETRY_MS);
  }

  // Ist die normale App installiert, würde ihr Service Worker auch diesen Ordner offline speichern.
  // Ein eigener Service Worker ohne Speicher übernimmt den Ordner, bevor die App-Dateien geladen werden.
  async function takeOverFromInstalledApp() {
    const sw = navigator.serviceWorker;
    const own = new URL('./sw.js', location.href).href;
    if (!sw || !sw.controller || sw.controller.scriptURL === own) return;
    const taken = new Promise((resolve) => sw.addEventListener('controllerchange', resolve, { once: true }));
    await sw.register('./sw.js');
    await Promise.race([taken, new Promise((resolve) => setTimeout(resolve, 5000))]);
  }

  // Lädt ein Skript der App; die Reihenfolge wahrt der Aufrufer
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = false;
      script.onload = resolve;
      script.onerror = () => reject(new Error(src));
      document.body.appendChild(script);
    });
  }

  // Ersetzt in der App alles, was Installation oder Offline-Speichern anbietet
  function removeOfflineFeatures() {
    const proto = window.FeuerwehrApp.prototype;
    proto.isOfflineCacheSupported = () => false;
    proto.requestPersistentStorage = async () => {};
    proto.renderInstallView = () => `
      <div class="card">
        <h2 class="card-title">🧪 Testversion</h2>
        <p style="line-height:1.55;">Diese Testversion läuft nur mit Internet und lässt sich nicht installieren. Sie wird nach dem Test abgeschaltet, dein Lernstand hier gilt nur für den Test. Bitte gib den Link nicht weiter.</p>
        <button class="btn btn-outline btn-block" onclick="app.openIntro()">▶️ Einführung ansehen</button>
      </div>`;
    const introPages = proto.getIntroPages;
    proto.getIntroPages = function () {
      return introPages.call(this)
        .filter((page) => !['App installieren', 'Profil sichern'].includes(page.title))
        .map((page) => ({ ...page, html: page.html.replace(' Einzelne Dokumente kannst du offline speichern.', '') }));
    };
    const renderDocuments = proto.renderDocumentsView;
    proto.renderDocumentsView = function () {
      return renderDocuments.call(this)
        .replace(/ℹ️ <strong>Hinweis:<\/strong> Die gezielte Offline-Speicherung[^]*?(?=<\/div>)/, 'ℹ️ In der Testversion lassen sich Dokumente nur online öffnen.');
    };
  }

  // Gibt das feste Profil „Tester“ vor und blendet die Profilverwaltung aus; ein schon angelegtes Profil bleibt
  function useFixedProfile() {
    const storage = window.appStorage;
    if (storage.getProfiles().length === 0) storage.createProfile('Tester');
    window.FeuerwehrApp.prototype.openProfileMenu = () => {};
    const style = document.createElement('style');
    style.textContent = `.nav-btn[onclick*="'profiles'"], .profile-caret { display: none !important; } .profile-pill { pointer-events: none; }`;
    document.head.appendChild(style);
  }

  // Startet die App ohne PIN: gibt das Gerät nur im eigenen Speicher des Testlinks frei
  async function startApp() {
    await takeOverFromInstalledApp().catch(() => {});
    const authKey = TESTLINK.speicher + 'auth_v1';
    if (!localStorage.getItem(authKey)) {
      localStorage.setItem(authKey, JSON.stringify({ role: 'user', brandingMode: 'standard', authorizedAt: new Date().toISOString() }));
    }
    localStorage.setItem(TESTLINK.speicher + 'install_hint_seen_v1', '1');
    await Promise.all(TESTLINK.skripte.map(loadScript));
    removeOfflineFeatures();
    useFixedProfile();
    // Die App wartet auf dieses Ereignis; das echte ist beim Nachladen schon vorbei
    window.dispatchEvent(new Event('DOMContentLoaded'));
  }

  window.addEventListener('online', check);
  window.addEventListener('offline', check);
  window.addEventListener('pageshow', (event) => { if (event.persisted) check(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  check();
})();
