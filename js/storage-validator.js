// Gemeinsamer Prüfer für Fragebögen: dieselben Regeln für Editor, JSON-, CSV- und Excel-Import,
// server.js (/api/save-catalogs) und npm test. Läuft im Browser (window.CatalogValidator) und in Node (require).
(function (root) {
  const MIN_ANSWERS = 2;
  const MAX_ANSWERS = 6;
  // Katalog-IDs stehen in Links (?unlock=…), deshalb nur Buchstaben, Ziffern, - und _
  const CATALOG_ID_PATTERN = /^[A-Za-z0-9_-]{1,80}$/;

  const isText = (v) => typeof v === 'string' && v.trim().length > 0;
  const isPositiveInt = (v) => Number.isSafeInteger(v) && v > 0;

  // Prüft eine Frage; label beschreibt sie in den Meldungen (z. B. „Frage 12“)
  function validateQuestion(q, label = 'Frage') {
    const errors = [];
    if (!q || typeof q !== 'object') return [`${label}: keine gültige Frage.`];
    if (!isPositiveInt(q.number)) errors.push(`${label}: Die Nummer muss eine positive ganze Zahl sein.`);
    if (!isText(q.question)) errors.push(`${label}: Der Fragetext fehlt.`);
    if (!Array.isArray(q.answers)) {
      errors.push(`${label}: Die Antworten fehlen.`);
      return errors;
    }
    if (q.answers.length < MIN_ANSWERS || q.answers.length > MAX_ANSWERS) {
      errors.push(`${label}: ${MIN_ANSWERS} bis ${MAX_ANSWERS} Antworten nötig (gefunden: ${q.answers.length}).`);
    }
    q.answers.forEach((a, i) => {
      const letter = String.fromCharCode(65 + i);
      if (!a || !isText(a.text)) errors.push(`${label}: Antwort ${letter} ist leer.`);
      if (!a || typeof a.isCorrect !== 'boolean') errors.push(`${label}: Bei Antwort ${letter} fehlt die Angabe richtig/falsch.`);
    });
    if (!q.answers.some((a) => a && a.isCorrect === true)) errors.push(`${label}: Keine Antwort ist als richtig markiert.`);
    if (q.explanation !== undefined && typeof q.explanation !== 'string') errors.push(`${label}: Die Erklärung muss Text sein.`);
    if (q.image !== undefined && typeof q.image !== 'string') errors.push(`${label}: Das Bild muss eine Adresse sein.`);
    return errors;
  }

  // Liefert die Nummern, die in der Fragenliste mehr als einmal vorkommen
  function findDuplicateNumbers(questions) {
    const seen = new Set();
    const dupes = new Set();
    for (const q of questions || []) {
      const n = q && q.number;
      if (seen.has(n)) dupes.add(n);
      seen.add(n);
    }
    return [...dupes];
  }

  // Prüft einen Fragebogen mit allen Fragen; Meldungen beginnen mit dem Titel bzw. der ID
  function validateCatalog(cat) {
    if (!cat || typeof cat !== 'object') return ['Kein gültiger Fragebogen.'];
    const name = `„${isText(cat.title) ? cat.title.trim() : (cat.id || '?')}“`;
    const errors = [];
    if (typeof cat.id !== 'string' || !CATALOG_ID_PATTERN.test(cat.id)) {
      errors.push(`${name}: Ungültige ID (nur Buchstaben, Ziffern, - und _).`);
    }
    if (!isText(cat.title)) errors.push(`${name}: Der Titel fehlt.`);
    if (cat.requiresUnlock !== undefined && typeof cat.requiresUnlock !== 'boolean') {
      errors.push(`${name}: „requiresUnlock“ muss true oder false sein.`);
    }
    const exam = cat.examConfig;
    if (!exam || typeof exam !== 'object') {
      errors.push(`${name}: Die Prüfungsbedingungen fehlen.`);
    } else {
      if (!isPositiveInt(exam.questionCount)) errors.push(`${name}: Die Anzahl der Prüfungsfragen muss eine positive ganze Zahl sein.`);
      if (!Number.isSafeInteger(exam.passPercentage) || exam.passPercentage < 1 || exam.passPercentage > 100) {
        errors.push(`${name}: Die Bestehensgrenze muss eine ganze Zahl von 1 bis 100 sein.`);
      }
      if (!Number.isSafeInteger(exam.timeLimitMinutes) || exam.timeLimitMinutes < 0) {
        errors.push(`${name}: Das Zeitlimit muss eine ganze Zahl ab 0 sein.`);
      }
    }
    if (!Array.isArray(cat.questions)) {
      errors.push(`${name}: Die Fragenliste fehlt.`);
      return errors;
    }
    cat.questions.forEach((q, i) => {
      const label = `${name}, Frage ${q && isPositiveInt(q.number) ? q.number : `an Position ${i + 1}`}`;
      errors.push(...validateQuestion(q, label));
    });
    for (const n of findDuplicateNumbers(cat.questions)) errors.push(`${name}: Die Nummer ${n} ist doppelt vergeben.`);
    return errors;
  }

  // Prüft eine Liste von Fragebögen (z. B. alle Fragebögen oder eine Importdatei) samt eindeutiger IDs
  function validateCatalogs(list) {
    if (!Array.isArray(list)) return ['Die Fragebögen müssen eine Liste sein.'];
    const errors = [];
    const ids = new Set();
    for (const cat of list) {
      errors.push(...validateCatalog(cat));
      if (cat && ids.has(cat.id)) errors.push(`Die ID „${cat.id}“ ist doppelt vergeben.`);
      if (cat) ids.add(cat.id);
    }
    return errors;
  }

  // Fasst Meldungen für ein Fenster zusammen (höchstens max Zeilen, Rest als Anzahl)
  function formatErrors(errors, max = 12) {
    const shown = errors.slice(0, max).map((e) => `• ${e}`);
    if (errors.length > max) shown.push(`… und ${errors.length - max} weitere`);
    return shown.join('\n');
  }

  const api = { MIN_ANSWERS, MAX_ANSWERS, CATALOG_ID_PATTERN, validateQuestion, validateCatalog, validateCatalogs, findDuplicateNumbers, formatErrors };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.CatalogValidator = api;
})(typeof window !== 'undefined' ? window : null);
