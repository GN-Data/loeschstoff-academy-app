/**
 * Erweiterung von FeuerwehrApp: Fahrzeugkunde (Issue #10)
 * - Reiter „🚒 Fahrzeuge“ mit der Auswahl
 * - Ganzes Fahrzeug mit seinen Bereichen (data/fahrzeug-*.js), von dort zu den Rollcontainern
 * - Erkunden, Üben und Prüfung in einem Vollbild über der App
 * - Die 3D-Bühne steht in js/vehicle-3d.js, die Beladung in data/vehicle-*.js, die Geräte in js/vehicle-models-*.js
 * Ergebnisse werden im Prototyp nicht gespeichert.
 */

const VEHICLE_PASS_PERCENT = 100; // so viel Prozent braucht eine bestandene Prüfung
const VEHICLE_UNKNOWN_NAME = 'Gerät unbekannt'; // Gerät ohne Namen; erscheint in der Beladung, wird aber nicht abgefragt
const VEHICLE_COLORS = { chosen: '#2563EB', wrong: '#DC2626' };
const VEHICLE_DIRECTIONS = [['mixed', 'Gemischt'], ['where', 'Wo liegt …?'], ['what', 'Was ist in Fach\u00A0…?']];
const VEHICLE_MODES = [['view', '🔍 Erkunden'], ['practice', '🎯 Üben'], ['exam', '🎓 Prüfung']];
const VEHICLE_PANEL_MIN = 110; // Höhe in Pixeln, die der Bereich unter dem Modell mindestens behält
const VEHICLE_STAGE_MIN = 160;

// Strichzeichnungen der Werkzeuge über dem Modell, passend zum Zeichenstil
const VEHICLE_ICONS = {
  ghost: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  // Fach in der Mitte, Pfeile nach allen Seiten hinaus bzw. hinein
  out: '<rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9.5 4.5L12 2l2.5 2.5M9.5 19.5L12 22l2.5-2.5M4.5 9.5L2 12l2.5 2.5M19.5 9.5L22 12l-2.5 2.5"/>',
  in: '<rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9.5 2.5L12 5l2.5-2.5M9.5 21.5L12 19l2.5 2.5M2.5 9.5L5 12l-2.5 2.5M21.5 9.5L19 12l2.5 2.5"/>',
  reset: '<path d="M5 4v5h5M5.5 9a7.5 7.5 0 1 1-1 5"/>'
};

// Fragen, Auswertung und Fachlisten; ohne Oberfläche, damit npm test sie prüfen kann
const VehicleQuiz = {
  // Mischt eine Liste, ohne das Original zu ändern
  shuffle(list, random = Math.random) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  },

  // Alle verschiedenen Gerätenamen eines oder mehrerer Bereiche mit den Fächern, in denen sie liegen; ohne unbekannte Geräte
  itemPlaces(units) {
    const places = new Map();
    units.flatMap((unit) => unit.compartments).forEach((comp) => comp.items.filter((item) => item.name !== VEHICLE_UNKNOWN_NAME).forEach((item) => {
      places.set(item.name, [...new Set([...(places.get(item.name) || []), comp.id])]);
    }));
    return places;
  },

  // Längen einer Runde bei total Geräten; „Kurz“ nur, wenn es weniger als die Hälfte ist
  lengths(total) {
    const list = [['Alle', total], ['Hälfte', Math.ceil(total / 2)]];
    if (total > 8) list.push(['Kurz', 4]);
    return list;
  },

  // Eine Frage je Gerät, jedes höchstens einmal: „Wo liegt …?“ oder „Was ist in Fach …?“, gemischt je zur Hälfte.
  // Bei „Was ist in Fach …?“ liegt genau eine der Antworten im gefragten Fach.
  build(units, { direction = 'mixed', count = Infinity } = {}, random = Math.random) {
    const places = this.itemPlaces(units);
    const questions = this.shuffle([...places], random).slice(0, count).map(([name, compartments], index) => {
      if (direction === 'where' || (direction === 'mixed' && index % 2 === 0)) return { type: 'where', name, correct: compartments };
      const compartment = this.shuffle(compartments, random)[0];
      const others = this.shuffle([...places].filter(([, ids]) => !ids.includes(compartment)).map(([other]) => other), random).slice(0, 3);
      return { type: 'what', compartment, correct: [name], options: this.shuffle([name, ...others], random) };
    });
    return this.shuffle(questions, random);
  },

  // Dieselben Fragen noch einmal, mit neu gemischter Reihenfolge und neu gemischten Antworten
  again(questions) {
    return this.shuffle(questions).map((q) => (q.options ? { ...q, options: this.shuffle(q.options) } : q));
  },

  // Ergebnis einer Runde; abgerundet, damit 100 % nur ohne Fehler dasteht
  score(answers) {
    const right = answers.filter((a) => a.ok).length;
    const percent = Math.floor(right / answers.length * 100);
    return { right, percent, passed: percent >= VEHICLE_PASS_PERCENT };
  },

  isCorrect(question, answer) {
    return question.correct.includes(answer);
  }
};

if (typeof window !== 'undefined') window.VehicleQuiz = VehicleQuiz;

// Vollbild der Fahrzeugkunde: hält Modus, Frage und 3D-Bühne zusammen.
// from: Fahrzeug und Bereich, aus denen man kommt ({ vehicleId, areaId }); dann führt „←“ dorthin zurück
class VehicleTrainer {
  constructor(app, unit, from = null) {
    this.app = app;
    this.unit = unit;
    this.from = from;
    this.mode = 'view'; // 'view' | 'practice' | 'exam'
    this.selected = null; // geöffnetes Fach
    this.selectedItem = null; // Stelle des markierten Geräts in diesem Fach
    this.ghost = false;
    this.exploded = false;
    this.quiz = null;
    this.direction = 'mixed'; // Fragerichtung für Übung und Prüfung
    this.length = 0; // gewählte Länge als Stelle in VehicleQuiz.lengths()
    this.shield = true; // Sichtschutz beim Üben; in der Prüfung ist er immer an
    this.stage = null;
    this.stageError = false;
    this.zoom = null; // vergrößertes Vorschaubild als „Fach:Stelle“
    this.listScroll = 0; // Position im Inventar, während die Karte eines Fachs offen ist
    this.panelHeight = null; // vom Finger gewählte Höhe des unteren Bereichs
  }

  // Baut das Vollbild auf und lädt die 3D-Ansicht
  open() {
    this.returnFocus = document.activeElement;
    this.root = document.createElement('div');
    this.root.className = 'vehicle-overlay';
    this.root.setAttribute('role', 'dialog');
    this.root.setAttribute('aria-modal', 'true');
    this.root.setAttribute('aria-label', `Fahrzeugkunde: ${this.unit.title}`);
    this.root.innerHTML = `
      <header class="vehicle-head">
        ${this.from ? '<button type="button" class="theme-pill-btn" data-act="back" aria-label="Zurück zum Fahrzeug">←</button>' : ''}
        <div class="vehicle-title">${this.app.escapeHtml(this.unit.title)}</div>
        <button type="button" class="theme-pill-btn" data-act="theme"></button>
        <button type="button" class="theme-pill-btn" data-act="close" aria-label="Schließen">✕</button>
      </header>
      ${this.modeBar()}
      <div class="vehicle-stage">
        <div class="vehicle-loading">3D-Ansicht wird geladen …</div>
        <div class="vehicle-toolbar" role="group" aria-label="3D-Ansicht"></div>
      </div>
      <div class="vehicle-split" role="separator" tabindex="0" aria-orientation="horizontal"
           aria-label="Höhe von 3D-Ansicht und unterem Bereich ändern"></div>
      <div class="vehicle-panel" aria-live="polite"></div>
      <button type="button" class="vehicle-zoom" data-act="zoom" hidden></button>
    `;
    document.body.append(this.root);
    document.body.classList.add('vehicle-open');
    document.getElementById('app-root')?.setAttribute('inert', '');

    this.root.addEventListener('click', (e) => {
      const button = e.target.closest('button[data-act]');
      if (button) this.act(button.dataset.act, button.dataset.value);
    });
    this.onKey = (e) => {
      if (e.key !== 'Escape') return;
      this.act(this.zoom ? 'zoom' : 'close');
    };
    this.bindSplit();
    document.addEventListener('keydown', this.onKey);
    this.draw();
    this.root.querySelector('[data-act="close"]').focus();
    return this.loadStage();
  }

  // Leiste mit den Modi unter der Kopfzeile
  modeBar() {
    return `
      <nav class="vehicle-modes" aria-label="Modus">
        ${VEHICLE_MODES.map(([id, label]) => `<button type="button" data-act="mode" data-value="${id}">${label}</button>`).join('')}
      </nav>
    `;
  }

  // Ohne WebGL oder nach einem Ladefehler bleiben Fachliste und Fragen über die Knöpfe nutzbar
  async loadStage() {
    const host = this.root.querySelector('.vehicle-stage');
    try {
      const stage = await window.Vehicle3D.create(host, this.unit, (id, index) => this.pickOnStage(id, index));
      if (this.closed) { stage.dispose(); return; }
      this.stage = stage;
      host.querySelector('.vehicle-loading')?.remove();
      this.syncStage();
    } catch (err) {
      console.warn('3D-Ansicht nicht verfügbar:', err);
      this.stageError = true;
      if (!this.closed) {
        host.querySelector('.vehicle-loading').textContent =
          'Die 3D-Ansicht lässt sich auf diesem Gerät nicht anzeigen. Die Fächer kannst du über die Knöpfe auswählen.';
      }
    }
  }

  // Trennleiste: mit dem Finger (oder den Pfeiltasten) die Höhe des unteren Bereichs ändern
  bindSplit() {
    const split = this.root.querySelector('.vehicle-split');
    const panel = this.root.querySelector('.vehicle-panel');
    let start = null;
    split.addEventListener('pointerdown', (e) => {
      split.setPointerCapture(e.pointerId);
      start = { y: e.clientY, height: panel.offsetHeight };
    });
    split.addEventListener('pointermove', (e) => {
      if (start) this.resizePanel(start.height + start.y - e.clientY);
    });
    const end = () => { start = null; };
    split.addEventListener('pointerup', end);
    split.addEventListener('pointercancel', end);
    split.addEventListener('keydown', (e) => {
      const step = { ArrowUp: 40, ArrowDown: -40 }[e.key];
      if (!step) return;
      e.preventDefault();
      this.resizePanel(panel.offsetHeight + step);
    });
    // Nach dem Drehen des Geräts passt die gewählte Höhe sonst nicht mehr
    this.onResize = () => { if (this.panelHeight !== null) this.resizePanel(this.panelHeight); };
    window.addEventListener('resize', this.onResize);
  }

  // Setzt die Höhe des unteren Bereichs; die 3D-Ansicht bekommt den Rest
  resizePanel(height) {
    // Im Querformat gibt es keinen Griff; die Höhe fürs Hochformat bleibt gemerkt
    if (!this.root.querySelector('.vehicle-split').offsetHeight) return;
    const panel = this.root.querySelector('.vehicle-panel');
    const stage = this.root.querySelector('.vehicle-stage');
    const max = panel.offsetHeight + stage.offsetHeight - VEHICLE_STAGE_MIN;
    this.panelHeight = Math.round(Math.max(VEHICLE_PANEL_MIN, Math.min(max, height)));
    this.root.style.setProperty('--vehicle-panel-height', `${this.panelHeight}px`);
    this.root.classList.add('vehicle-resized');
  }

  close() {
    if (this.closed) return;
    this.closed = true;
    this.stage?.dispose();
    document.removeEventListener('keydown', this.onKey);
    window.removeEventListener('resize', this.onResize);
    document.body.classList.remove('vehicle-open');
    document.getElementById('app-root')?.removeAttribute('inert');
    this.root.remove();
    this.app.vehicleTrainer = null;
    if (this.returnFocus?.isConnected) this.returnFocus.focus();
  }

  // Verteilt die Knöpfe des Vollbilds
  act(action, value) {
    const actions = {
      close: () => { if (this.confirmLeaveExam()) this.close(); },
      back: () => {
        if (!this.confirmLeaveExam()) return;
        this.close();
        this.app.openVehicle(this.from.vehicleId, this.from.areaId, this.unit.id);
      },
      mode: () => {
        // Den aktiven Modus antippen ändert nichts; nach der Auswertung führt er zurück zur Auswahl
        if (value === this.mode && !this.quiz?.finished) return;
        if (this.confirmLeaveExam()) this.setMode(value);
      },
      pick: () => this.pickCompartment(value),
      item: () => this.toggleItem(...value.split(':')),
      shut: () => this.shutCompartment(),
      zoom: () => { this.zoom = value || null; },
      theme: () => this.app.setTheme(this.isDark() ? 'light' : 'dark'),
      ghost: () => { this.ghost = !this.ghost; },
      explode: () => { this.exploded = !this.exploded; this.selected = this.selectedItem = null; this.stage?.showAll(this.exploded); },
      reset: () => {
        if (this.quiz) { this.quiz.inspect = null; this.focusQuestion(); return; }
        this.selected = this.selectedItem = null; this.exploded = false; this.stage?.resetView();
      },
      answer: () => this.answer(this.question.options[Number(value)]),
      go: () => this.goTo(Number(value)),
      direction: () => this.setDirection(value),
      length: () => { this.length = Number(value); },
      shield: () => { this.shield = !this.shield; },
      start: () => this.startRound(),
      setup: () => {
        if (!this.confirmLeaveExam()) return;
        this.quiz = null;
        this.stage?.showAll();
      },
      finish: () => this.finish(),
      filter: () => { this.quiz.onlyWrong = value === 'wrong'; },
      inspect: () => {
        this.quiz.inspect = this.quiz.inspect === value ? null : value;
        this.focusQuestion();
      },
      solve: () => { this.state.solved = true; this.focusQuestion(); },
      retry: () => {
        // Fehler aus der Prüfung werden im Üben wiederholt, damit das nicht als Prüfung zählt
        const missed = this.results().filter((a) => !a.ok).map((a) => a.question);
        if (this.mode === 'exam') this.setMode('practice');
        this.startQuiz(VehicleQuiz.again(missed));
      }
    };
    const zoomed = this.zoom;
    actions[action]?.();
    if (this.closed) return;
    this.draw();
    // Fokus auf das vergrößerte Bild und danach zurück auf das kleine
    if (this.zoom !== zoomed) {
      this.root.querySelector(this.zoom ? '.vehicle-zoom' : `.vehicle-thumb[data-value="${zoomed}"]`)?.focus({ preventScroll: true });
    }
  }

  // Offene Ebenen für die Zurück-Taste, von unten nach oben (siehe getBackSteps in js/app.js)
  getBackSteps() {
    const steps = [];
    // Aus dem Fahrzeug geöffnet: Fahrzeug und Bereich liegen noch darunter, „←“ öffnet sie wieder
    if (this.from) steps.push(() => {}, () => {}, () => this.act('back'));
    else steps.push(() => this.act('close'));
    if (this.mode !== 'view') steps.push(() => this.act('mode', 'view'));
    if (this.quiz) {
      steps.push(() => {
        // In der Prüfung fragt schon die Aktion selbst nach
        if (this.mode === 'practice' && this.question && !confirm('Möchtest du die laufende Übung wirklich beenden?')) return;
        this.act('setup');
      });
    }
    if (this.selected) steps.push(() => this.act('shut'));
    if (this.zoom) steps.push(() => this.act('zoom'));
    return steps;
  }

  // Fragt nach, wenn eine Prüfung läuft; false, wenn sie weitergehen soll
  confirmLeaveExam() {
    if (this.mode !== 'exam' || !this.question) return true;
    return confirm('Möchtest du die laufende Prüfung wirklich abbrechen?');
  }

  isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  setMode(mode) {
    // Liste und Fragen brauchen verschieden viel Platz: beim Wechsel wieder die normale Aufteilung
    if (mode !== this.mode) {
      this.panelHeight = null;
      this.root.classList.remove('vehicle-resized');
    }
    this.mode = mode;
    this.listScroll = 0;
    this.selected = this.selectedItem = null;
    this.exploded = false;
    this.ghost = false;
    this.quiz = null;
    this.stage?.showAll();
  }

  // ---------- Übung und Prüfung ----------

  get question() {
    return this.quiz && !this.quiz.finished ? this.quiz.questions[this.quiz.index] : null;
  }

  // Antworten zur aktuellen Frage: given zuletzt gewählt, first erster Versuch, tries falsche Versuche, solved Lösung ist zu sehen
  get state() {
    return this.quiz.states[this.quiz.index];
  }

  // Startet eine Runde oder Prüfung mit der gewählten Fragerichtung und Länge
  startRound() {
    const [length, count] = VehicleQuiz.lengths(VehicleQuiz.itemPlaces([this.unit]).size)[this.length];
    this.startQuiz(VehicleQuiz.build([this.unit], { direction: this.direction, count }), length);
  }

  // length: Name der gewählten Länge für die Auswertung
  startQuiz(questions, length = 'Fehler wiederholen') {
    const states = questions.map(() => ({ given: null, first: null, tries: [], solved: false }));
    this.quiz = { questions, states, length, index: 0, finished: false, onlyWrong: false, inspect: null, started: Date.now() };
    this.focusQuestion();
  }

  // Fragerichtung wählen; in einer laufenden Übung beginnt damit eine neue Runde
  setDirection(direction) {
    if (direction === this.direction) return;
    this.direction = direction;
    if (this.quiz) this.startRound();
  }

  // Stellt die Kamera passend: gefragtes Fach von vorn, gezeigtes Fach oder ganzer Container
  focusQuestion() {
    const q = this.question;
    if (!q && this.quiz.inspect) this.stage?.focus(this.quiz.inspect);
    else if (q && this.state.solved) this.stage?.focus(this.solutionCompartment());
    else if (q?.type === 'what') this.stage?.focus(q.compartment, true);
    else this.stage?.showAll();
  }

  // Wechselt zu einer Frage; unbeantwortete Fragen lassen sich überspringen
  goTo(index) {
    if (!this.quiz.questions[index]) return;
    this.quiz.index = index;
    this.focusQuestion();
  }

  // Übung wertet jede Antwort und lässt nach einer falschen weiter raten; in der Prüfung lässt sie sich bis zur Abgabe ändern
  answer(value) {
    const { question, state } = this;
    if (!question || state.solved || state.tries.includes(value)) return;
    state.given = value;
    state.first ??= value;
    if (this.mode === 'exam') return;
    if (VehicleQuiz.isCorrect(question, value)) {
      state.solved = true;
      this.focusQuestion();
    } else {
      state.tries.push(value);
    }
  }

  // Fach, das die Übung als Lösung zeigt; liegt das Gerät mehrfach, das angetippte
  solutionCompartment() {
    const q = this.question;
    if (q.type === 'what') return q.compartment;
    return VehicleQuiz.isCorrect(q, this.state.given) ? this.state.given : q.correct[0];
  }

  // Name des Geräts, um das es in der Frage geht
  questionDevice() {
    const q = this.question;
    return q.type === 'where' ? q.name : q.correct[0];
  }

  // Ergebnis je Frage. Beim Üben zählt der erste Versuch, übersprungene Fragen zählen nicht;
  // in der Prüfung zählt die letzte Antwort, fehlende gelten als falsch.
  results() {
    const { questions, states } = this.quiz;
    return questions.map((question, i) => {
      const exam = this.mode === 'exam';
      const given = exam ? states[i].given : states[i].first;
      return { question, given, number: i + 1, ok: VehicleQuiz.isCorrect(question, given), counts: exam || given !== null || states[i].solved };
    }).filter((result) => result.counts);
  }

  // Beendet die Runde oder gibt die Prüfung nach Rückfrage ab
  finish() {
    const { quiz, mode } = this;
    if (mode === 'exam') {
      const open = quiz.states.filter((s) => s.given === null).length;
      const hint = open === 0 ? '' : `${open === 1 ? 'Eine Frage ist' : `${open} Fragen sind`} noch nicht beantwortet. `;
      if (!confirm(`${hint}Prüfung jetzt abgeben und auswerten?`)) return;
      quiz.seconds = Math.max(1, Math.round((Date.now() - quiz.started) / 1000));
    } else if (this.results().length === 0) {
      // Ohne Antwort gibt es nichts auszuwerten: zurück zur Auswahl
      this.quiz = null;
      this.stage?.showAll();
      return;
    }
    quiz.finished = true;
    this.stage?.showAll();
  }

  // Gerät antippen holt nur dieses heraus. Nochmal antippen legt es zurück: Dann zeigt das Fach wieder alle Geräte,
  // ein Fach mit nur einem Gerät schließt sich.
  toggleItem(id, index) {
    if (this.selected !== id || this.selectedItem !== Number(index)) this.selectItem(id, index);
    else if (this.compartment(id).items.length > 1) this.selectedItem = null;
    else this.shutCompartment();
  }

  compartment(id) {
    return this.unit.compartments.find((c) => c.id === id);
  }

  // Anzeigename eines Fachs: eigener Name oder Fachnummer
  placeName(id) {
    return this.app.escapeHtml(this.compartment(id).name || id);
  }

  // Anzeigename im Satz, eigene Namen in Anführungszeichen
  placeInText(id) {
    return this.compartment(id).name ? `„${this.placeName(id)}“` : id;
  }

  // Wort für das 3D-Modell in Hinweisen: Gerätefächer sitzen fest im Fahrzeug
  get modelWord() {
    return this.unit.bay ? 'Fahrzeug' : 'Container';
  }

  // Schließt das offene Fach und zeigt wieder das Inventar
  shutCompartment() {
    this.selected = this.selectedItem = null;
    this.stage?.showAll();
  }

  // Öffnet das Fach eines Geräts, dreht den Container dorthin und markiert das Gerät
  selectItem(id, index) {
    this.exploded = false;
    this.selected = id;
    this.selectedItem = Number(index);
    this.stage?.focus(id);
  }

  // Am 3D-Modell angetippt: herausgezogenes Gerät oder Fach
  pickOnStage(id, index) {
    if (this.mode !== 'view' || index === undefined) {
      this.pickCompartment(id);
      return;
    }
    this.toggleItem(id, index);
    this.draw();
  }

  // Fach angetippt: am 3D-Modell oder in der Liste
  pickCompartment(id) {
    if (this.mode === 'view') {
      this.exploded = false;
      if (this.selected === id) {
        this.shutCompartment();
      } else {
        this.selected = id;
        // Bei nur einem Gerät im Fach ist klar, welches gemeint ist
        this.selectedItem = this.compartment(id).items.length === 1 ? 0 : null;
        this.stage?.focus(id);
      }
    } else if (this.question?.type === 'where') {
      this.answer(id);
    } else {
      return;
    }
    this.draw();
  }

  // ---------- Darstellung ----------

  draw() {
    this.drawFrame();
    const panel = this.root.querySelector('.vehicle-panel');
    const focused = document.activeElement?.closest?.('.vehicle-panel button');
    const key = focused ? `[data-act="${focused.dataset.act}"]${focused.dataset.value ? `[data-value="${focused.dataset.value}"]` : ''}` : '';
    // Beim Neuzeichnen desselben Inhalts bleibt die Stelle, sonst beginnt der Bereich oben. Das Inventar merkt sich seine.
    const step = this.quiz && (this.quiz.finished ? 'result' : this.quiz.index);
    const content = `${this.mode}-${step ?? this.selected ?? 'start'}`;
    if (panel.dataset.content === 'view-start') this.listScroll = panel.scrollTop;
    const scroll = content === 'view-start' ? this.listScroll : (content === panel.dataset.content ? panel.scrollTop : 0);
    panel.dataset.content = content;
    this.root.dataset.mode = this.mode;
    if (this.mode === 'view') panel.innerHTML = this.viewPanel();
    else if (!this.quiz) panel.innerHTML = this.setupPanel();
    else panel.innerHTML = this.quiz.finished ? this.resultPanel() : this.questionPanel();
    panel.scrollTop = scroll;
    // Gewähltes Gerät oder Rückmeldung in den sichtbaren Teil holen
    panel.querySelector('.vehicle-entry.active, .vehicle-feedback')?.scrollIntoView({ block: 'nearest' });
    // Tastatur: Fokus nach dem Neuzeichnen behalten
    if (key) (panel.querySelector(`${key}:not(:disabled)`) || panel.querySelector('.btn-primary:not(:disabled)') || panel.querySelector('button:not(:disabled)'))?.focus({ preventScroll: true });
    this.syncStage();
  }

  // Kopfzeile, Modus-Leiste, vergrößertes Bild und die Werkzeuge am rechten Rand des Modells
  drawFrame() {
    const theme = this.root.querySelector('[data-act="theme"]');
    theme.textContent = this.isDark() ? '☀️' : '🌙';
    theme.setAttribute('aria-label', this.isDark() ? 'Helle Ansicht' : 'Dunkle Ansicht');
    this.root.querySelectorAll('.vehicle-modes button').forEach((button) => {
      if (button.dataset.value === this.mode) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    const zoom = this.root.querySelector('.vehicle-zoom');
    zoom.hidden = !this.zoom;
    zoom.innerHTML = this.zoom ? this.zoomContent() : '';

    const toolbar = this.root.querySelector('.vehicle-toolbar');
    const focused = toolbar.contains(document.activeElement) ? document.activeElement.dataset.act : null;
    toolbar.innerHTML = this.viewTools();
    if (focused) toolbar.querySelector(`[data-act="${focused}"]`)?.focus({ preventScroll: true });
  }

  // Ein Knopf der Werkzeugleiste
  tool(act, icon, label, pressed) {
    return `
      <button type="button" data-act="${act}" title="${label}" aria-label="${label}" ${pressed === undefined ? '' : `aria-pressed="${pressed}"`}>
        <svg viewBox="0 0 24 24" aria-hidden="true">${VEHICLE_ICONS[icon]}</svg>
      </button>
    `;
  }

  viewTools() {
    const reset = this.tool('reset', 'reset', 'Ansicht zurücksetzen');
    if (this.mode !== 'view' || this.unit.compartments.length === 0) return reset;
    return this.tool('ghost', 'ghost', 'Durchblick', this.ghost)
      + this.tool('explode', this.exploded ? 'in' : 'out', this.exploded ? 'Alles hinein' : 'Alles heraus', this.exploded)
      + reset;
  }

  // Überträgt den Zustand auf das 3D-Modell
  syncStage() {
    if (!this.stage) return;
    const { quiz, question } = this;
    const marks = {};
    const covers = {};
    let open = [];
    // Gerät, das allein herausfährt und gelb markiert ist
    let item = null;
    if (this.mode === 'view') {
      open = this.exploded ? this.unit.compartments.map((c) => c.id) : [this.selected].filter(Boolean);
      if (!this.exploded) item = this.selectedItem;
    } else if (question) {
      const { state } = this;
      if (this.mode === 'exam' || this.shield) this.unit.compartments.forEach((c) => { covers[c.id] = 'plain'; });
      if (question.type === 'what') covers[question.compartment] = 'asked';
      else if (this.mode === 'exam' && state.given) marks[state.given] = VEHICLE_COLORS.chosen;
      else state.tries.forEach((id) => { marks[id] = VEHICLE_COLORS.wrong; });
      if (state.solved) {
        open = [this.solutionCompartment()];
        item = this.compartment(open[0]).items.findIndex((i) => i.name === this.questionDevice());
        delete covers[open[0]];
      }
    } else if (quiz?.inspect) {
      open = [quiz.inspect];
    }
    this.stage.setCovers(covers);
    this.stage.setOpen(open, item);
    this.stage.setGhost(this.ghost);
    this.stage.highlight(marks);
    this.stage.markItem(item === null ? null : open[0], item);
  }

  // Vorschaubild eines Geräts; fehlt die Datei, verschwindet das Bild und der Name bleibt
  deviceImage(item) {
    return `<img src="assets/geraete/${item.model}.webp" alt="" onerror="this.closest('.vehicle-thumb, .vehicle-unit-images span')?.remove()" />`;
  }

  // Vergrößertes Vorschaubild mit Namen; ein Tipp irgendwohin schließt es
  zoomContent() {
    const [id, index] = this.zoom.split(':');
    const item = this.compartment(id).items[Number(index)];
    return `
      <span class="vehicle-zoom-card">
        ${this.deviceImage(item)}
        <strong>${this.app.escapeHtml(item.name)}</strong>
        <span>Zum Schließen antippen</span>
      </span>
    `;
  }

  // Zeilen aller Geräte eines Fachs oder der Hinweis auf eine leere Kiste; beim gewählten Gerät klappt die Erklärung auf, falls es eine hat
  deviceRows(comp) {
    if (comp.items.length === 0) return '<div class="vehicle-entry"><p class="vehicle-hint">Diese Kiste ist leer.</p></div>';
    return comp.items.map((item, index) => {
      const active = comp.id === this.selected && this.selectedItem === index;
      const name = this.app.escapeHtml(item.name);
      return `
        <div class="vehicle-entry${active ? ' active' : ''}">
          <div class="vehicle-row">
            <button type="button" class="vehicle-thumb" data-act="zoom" data-value="${comp.id}:${index}" aria-label="Bild vergrößern: ${name}">${this.deviceImage(item)}</button>
            <button type="button" class="vehicle-name" data-act="item" data-value="${comp.id}:${index}" aria-pressed="${active}">
              <span>${name}</span><span class="vehicle-count">${item.count}×</span>
            </button>
          </div>
          ${active && item.info ? `
            <div class="explanation-box">
              💡 ${this.app.escapeHtml(item.info)}
              ${this.unverifiedHint()}
            </div>
          ` : ''}
        </div>
      `;
    }).join('');
  }

  // Hinweis unter Erklärungen, die noch niemand fachlich geprüft hat
  unverifiedHint() {
    return this.unit.infosUnverified ? '<div class="explanation-unverified">ℹ️ Diese Erklärung wurde automatisch erstellt und ist noch nicht fachlich geprüft.</div>' : '';
  }

  // Kopf einer Fachkarte; ein Tipp öffnet das Fach, bei offenem Fach schließt er es
  groupHead(comp, text) {
    return `
      <button type="button" class="vehicle-group-head" data-act="pick" data-value="${comp.id}" aria-expanded="${comp.id === this.selected}">
        <span class="vehicle-tag">${this.placeName(comp.id)}</span><span>${text}</span>
      </button>
    `;
  }

  // Beladung: je Fach eine Karte; ist ein Fach offen, steht dort nur dessen Karte
  viewPanel() {
    if (this.selected) return this.selectedCard();
    if (this.unit.compartments.length === 0) {
      return `
        <h2 class="vehicle-question">Ohne feste Beladung</h2>
        <div class="explanation-box">💡 ${this.app.escapeHtml(this.unit.info)}${this.unverifiedHint()}</div>
      `;
    }
    return `
      <h2 class="vehicle-question">Beladung nach Fächern</h2>
      <p class="vehicle-hint">Tippe ein Fach oder Gerät in der Liste oder am ${this.modelWord} an.</p>
      <div class="vehicle-list">
        ${this.unit.compartments.map((comp) => `
          <section class="vehicle-group" aria-label="${this.placeName(comp.id)}">${this.groupHead(comp, 'Öffnen')}${this.deviceRows(comp)}</section>
        `).join('')}
      </div>
    `;
  }

  // Karte „Ausgewähltes Fach“ mit Knöpfen zum vorigen und nächsten Fach, am Ende geht es von vorn los
  selectedCard() {
    const list = this.unit.compartments;
    const position = list.findIndex((c) => c.id === this.selected);
    const previous = list[(position + list.length - 1) % list.length].id;
    const next = list[(position + 1) % list.length].id;
    return `
      <section class="vehicle-group open" aria-label="Ausgewähltes Fach ${this.placeName(this.selected)}">
        ${this.groupHead(list[position], 'Ausgewähltes Fach')}
        ${this.deviceRows(list[position])}
        <div class="vehicle-card-nav">
          ${list.length > 1 ? `<button type="button" data-act="pick" data-value="${previous}" aria-label="Voriges Fach ${this.placeName(previous)}">←&nbsp;${this.placeName(previous)}</button>` : ''}
          <button type="button" data-act="shut">Schließen</button>
          ${list.length > 1 ? `<button type="button" data-act="pick" data-value="${next}" aria-label="Nächstes Fach ${this.placeName(next)}">${this.placeName(next)}&nbsp;→</button>` : ''}
        </div>
      </section>
    `;
  }

  // Runde Knöpfe zur Auswahl; options: [Wert, Beschriftung]
  pills(act, options, current, label) {
    return `
      <div class="vehicle-pills" role="group" aria-label="${label}">
        ${options.map(([value, text]) => `
          <button type="button" class="${value === current ? 'active' : ''}" data-act="${act}" data-value="${value}" aria-pressed="${value === current}">${text}</button>
        `).join('')}
      </div>
    `;
  }

  // Karte vor dem Start: worum es geht, Fragerichtung und Länge; gleich aufgebaut für Übung und Prüfung
  setupPanel() {
    const exam = this.mode === 'exam';
    const total = VehicleQuiz.itemPlaces([this.unit]).size;
    if (total === 0 || this.unit.quiz === false) {
      return `
        <section class="vehicle-card">
          <h2>${exam ? '🎓 Prüfung' : '🎯 Üben'} – ${this.app.escapeHtml(this.unit.title)}</h2>
          <p class="vehicle-hint">${total === 0 ? 'Dieser Rollcontainer hat keine feste Beladung.' : `Hier liegen nur ${total} verschiedene Geräte.`} Deshalb gibt es hier keine Fragen.</p>
        </section>
      `;
    }
    const lengths = VehicleQuiz.lengths(total);
    const direction = VEHICLE_DIRECTIONS.find(([id]) => id === this.direction)[1];
    const chips = [`📝 ${lengths[this.length][1]} Fragen (${direction})`,
      exam ? `🎯 Bestehensgrenze: ${VEHICLE_PASS_PERCENT}&nbsp;%` : '👀 Lösung nach jeder Frage'];
    return `
      <section class="vehicle-card">
        <h2>${exam ? '🎓 Prüfung' : '🎯 Üben'} – ${this.app.escapeHtml(this.unit.title)}</h2>
        <p class="vehicle-hint">${exam
          ? 'Die offenen Fächer sind verdeckt. Du kannst zwischen den Fragen wechseln und Antworten ändern. Ob sie stimmen, siehst du erst nach der Abgabe.'
          : 'Nach einer falschen Antwort kannst du es noch einmal versuchen oder dir die Lösung zeigen lassen. Gezählt wird der erste Versuch.'}</p>
        <h3>Was möchtest du ${exam ? 'prüfen' : 'üben'}?</h3>
        ${this.pills('direction', VEHICLE_DIRECTIONS, this.direction, 'Fragerichtung')}
        <h3>Wie viele Fragen?</h3>
        ${this.pills('length', lengths.map(([label, count], i) => [i, `${label} (${count})`]), this.length, 'Anzahl der Fragen')}
        <div class="vehicle-meta">${chips.map((text) => `<span>${text}</span>`).join('')}</div>
        <button type="button" class="btn btn-primary btn-block" data-act="start">${exam ? '🎓 Prüfung starten' : '🎯 Übung starten'}</button>
      </section>
    `;
  }

  // „Fach:Stelle“ des ersten Geräts mit diesem Namen, für Bild und Vergrößerung
  placeOf(name) {
    const comp = this.unit.compartments.find((c) => c.items.some((i) => i.name === name));
    const index = comp.items.findIndex((i) => i.name === name);
    return { value: `${comp.id}:${index}`, item: comp.items[index] };
  }

  // Fragekarte mit Kopf, Frage, Antworten und den Knöpfen zum Blättern
  questionPanel() {
    const { quiz, mode, state } = this;
    const exam = mode === 'exam';
    const answered = this.results().filter((a) => a.given !== null);
    const last = quiz.index + 1 === quiz.questions.length;
    // Prüfung: Nummernleiste zum Springen. Übung: Fragerichtung, Treffer und Sichtschutz
    const head = exam ? `
      <div class="vehicle-bar">
        <h2>🎓 Laufende Prüfung</h2>
        <span class="vehicle-score">${answered.length} / ${quiz.questions.length} beantwortet</span>
      </div>
      <div class="vehicle-numbers" role="group" aria-label="Fragennummern">
        ${quiz.states.map((s, i) => `
          <button type="button" class="${i === quiz.index ? 'current' : ''} ${s.given !== null ? 'answered' : ''}" data-act="go" data-value="${i}"
                  aria-label="Frage ${i + 1}${s.given !== null ? ', beantwortet' : ''}" ${i === quiz.index ? 'aria-current="step"' : ''}>${i + 1}</button>
        `).join('')}
      </div>
    ` : `
      ${this.pills('direction', VEHICLE_DIRECTIONS, this.direction, 'Fragerichtung')}
      <div class="vehicle-bar">
        <button type="button" class="vehicle-check" role="checkbox" aria-checked="${this.shield}" data-act="shield">🙈 Fächer verdecken</button>
        <span class="vehicle-score" aria-label="${answered.filter((a) => a.ok).length} von ${answered.length} richtig">✓ ${answered.filter((a) => a.ok).length} / ${answered.length}</span>
      </div>
    `;
    const finish = (label, style) => `<button type="button" class="btn ${style}" data-act="finish">${label}</button>`;
    return `
      <section class="vehicle-card">
        ${head}
        ${this.promptBox()}
        ${this.answerButtons()}
        ${exam ? '' : this.feedback()}
        <div class="vehicle-nav">
          <button type="button" class="btn btn-outline" data-act="go" data-value="${quiz.index - 1}" ${quiz.index === 0 ? 'disabled' : ''}>← Zurück</button>
          ${last && !exam ? finish('Auswertung anzeigen', 'btn-primary')
            : `<button type="button" class="btn ${exam || state.solved ? 'btn-primary' : 'btn-outline'}" data-act="go" data-value="${quiz.index + 1}" ${last ? 'disabled' : ''}>Nächste Frage →</button>`}
        </div>
        <div class="vehicle-submit">
          ${exam ? finish('Prüfung abgeben &amp; auswerten', 'vehicle-hand-in') : ''}
          ${!exam && !last && answered.length > 0 ? finish('Runde beenden &amp; auswerten', 'vehicle-hand-in') : ''}
          <button type="button" class="vehicle-link" data-act="setup">${exam ? 'Prüfung abbrechen' : 'Zurück zur Auswahl'}</button>
        </div>
      </section>
    `;
  }

  // Kasten mit der Frage; bei „Wo liegt …?“ mit Bild, Name und Anzahl des Geräts
  promptBox() {
    const { quiz, question: q } = this;
    const kicker = `Frage ${quiz.index + 1} von ${quiz.questions.length} · ${q.type === 'where' ? 'Gerät suchen' : 'Fach-Beladung'}`;
    if (q.type === 'what') {
      return `
        <div class="vehicle-prompt">
          <div class="vehicle-kicker">${kicker}</div>
          <h2>Was befindet sich im Fach ${this.placeInText(q.compartment)}?</h2>
          <p class="vehicle-hint">Das gesuchte Fach ist am ${this.modelWord} gelb markiert.</p>
        </div>
      `;
    }
    const { value, item } = this.placeOf(q.name);
    const name = this.app.escapeHtml(q.name);
    return `
      <div class="vehicle-prompt">
        <div class="vehicle-kicker">${kicker}</div>
        <h2>Wo befindet sich dieses Gerät?</h2>
        <div class="vehicle-asked">
          <button type="button" class="vehicle-thumb" data-act="zoom" data-value="${value}" aria-label="Bild vergrößern: ${name}">${this.deviceImage(item)}</button>
          <div><strong>${name}</strong><div class="vehicle-meta"><span>Anzahl: ${item.count}×</span></div></div>
        </div>
      </div>
    `;
  }

  // Antworten: Raster aller Fächer oder Liste aus vier Geräten.
  // Die Übung färbt richtig und falsch, die Prüfung nur die Auswahl
  answerButtons() {
    const { question: q, state, mode } = this;
    const button = (value, act, data, content) => {
      let look = '';
      if (state.solved && q.correct.includes(value)) look = 'right';
      else if (state.tries.includes(value)) look = 'wrong';
      else if (mode === 'exam' && value === state.given) look = 'active';
      return `<button type="button" class="${look}" data-act="${act}" data-value="${data}" aria-pressed="${look !== ''}" ${state.solved || look === 'wrong' ? 'disabled' : ''}>${content}</button>`;
    };
    if (q.type === 'where') {
      return `
        <p class="vehicle-hint">👆 Tippe das Fach am <strong>${this.modelWord}</strong> an oder wähle es hier:</p>
        <div class="vehicle-grid" role="group" aria-label="Fächer">${this.unit.compartments.map((c) => button(c.id, 'pick', c.id, this.placeName(c.id))).join('')}</div>
      `;
    }
    return `
      <div class="vehicle-choices" role="group" aria-label="Antworten">
        ${q.options.map((name, i) => {
          const { item } = this.placeOf(name);
          return button(name, 'answer', i, `<span class="vehicle-choice-image">${this.deviceImage(item)}</span><span>${this.app.escapeHtml(name)}<small>${item.count}×</small></span>`);
        }).join('')}
      </div>
    `;
  }

  // Rückmeldung der Übung nach einer Antwort oder der gezeigten Lösung
  feedback() {
    const { question: q, state } = this;
    const isWhere = q.type === 'where';
    if (state.solved && VehicleQuiz.isCorrect(q, state.given)) return '<div class="vehicle-feedback right">✅ Richtig</div>';
    if (state.solved) {
      const solution = isWhere ? q.correct.map((id) => this.placeName(id)).join(' oder ') : this.app.escapeHtml(q.correct[0]);
      return `<div class="vehicle-feedback">👀 Lösung: ${solution}</div>`;
    }
    if (state.tries.length === 0) return '';
    return `
      <div class="vehicle-feedback wrong">
        ❌ ${isWhere ? `Nicht in ${this.placeInText(state.given)}.` : 'Leider falsch.'} Versuche es noch einmal oder lass dir die Lösung zeigen.
        <button type="button" class="btn btn-outline btn-sm" data-act="solve">👀 Lösung am ${this.modelWord} zeigen</button>
      </div>
    `;
  }

  // Auswertung: Ergebnis, Filter „Alle“/„Fehler“ und je Frage die Lösung mit Sprung zum Fach
  resultPanel() {
    const { quiz } = this;
    const exam = this.mode === 'exam';
    const results = this.results();
    const wrong = results.filter((a) => !a.ok);
    const { right, percent, passed } = VehicleQuiz.score(results);
    const text = (value) => (value === null ? 'Keine Antwort' : (this.compartment(value) ? this.placeName(value) : this.app.escapeHtml(value)));
    const minutes = Math.floor(quiz.seconds / 60);
    const title = exam ? (passed ? '✅ BESTANDEN!' : '❌ NICHT BESTANDEN') : 'Übung beendet';
    const details = exam
      ? `Bestehensgrenze ${VEHICLE_PASS_PERCENT}&nbsp;% · Länge: ${quiz.length} · Dauer: ${minutes > 0 ? `${minutes} Min. ` : ''}${quiz.seconds % 60} Sek.`
      : `Länge: ${quiz.length}${results.length < quiz.questions.length ? ` · ${quiz.questions.length - results.length} nicht beantwortet` : ''}`;
    return `
      <section class="vehicle-card">
        <div class="vehicle-verdict ${exam ? (passed ? 'right' : 'wrong') : ''}">
          <h2>${title}</h2>
          <strong>${right} von ${results.length} richtig (${percent}&nbsp;%)</strong>
          <div>${details}</div>
        </div>
        <div class="vehicle-tools">
          ${wrong.length > 0 ? '<button type="button" class="btn btn-outline btn-sm" data-act="retry">Fehler wiederholen</button>' : ''}
          <button type="button" class="btn btn-primary btn-sm" data-act="setup">🔄 ${exam ? 'Neue Prüfung' : 'Neue Runde'}</button>
        </div>
        ${this.pills('filter', [['all', `Alle (${results.length})`], ['wrong', `Fehler (${wrong.length})`]], quiz.onlyWrong ? 'wrong' : 'all', 'Fragen filtern')}
        ${quiz.onlyWrong && wrong.length === 0 ? '<p class="vehicle-hint">🎉 Keine Fehler</p>' : ''}
        <ol class="vehicle-result">
          ${(quiz.onlyWrong ? wrong : results).map(({ question: q, given, number, ok }) => {
            const id = q.type === 'what' ? q.compartment : (ok ? given : q.correct[0]);
            return `
              <li class="${ok ? 'right' : 'wrong'}">
                <strong>${ok ? '✅' : '❌'} #${number}: ${q.type === 'where' ? `Wo liegt: ${text(q.name)}?` : `Was ist im Fach ${this.placeInText(q.compartment)}?`}</strong>
                <div>Deine Antwort: <b>${text(given)}</b></div>
                <div>Richtig: <b>${q.correct.map(text).join(' oder ')}</b></div>
                <button type="button" class="btn btn-outline btn-sm" data-act="inspect" data-value="${id}">🔍 Fach ${this.placeInText(id)} am ${this.modelWord} ${quiz.inspect === id ? 'schließen' : 'öffnen'}</button>
              </li>
            `;
          }).join('')}
        </ol>
        <p class="vehicle-hint">Das Ergebnis wird noch nicht in der Statistik gespeichert.</p>
      </section>
    `;
  }
}

// Vollbild eines ganzen Fahrzeugs: Bereich antippen, von dort weiter zum Rollcontainer oder Gerätefach
class VehicleOverview extends VehicleTrainer {
  constructor(app, vehicle, areaId = null, containerId = null) {
    const withUnit = (place) => ({ ...place, unit: vehicleUnit(place.id) });
    const areas = vehicle.areas.map((area) => ({ ...area, bay: area.bay && withUnit(area.bay), units: (area.units || []).map(withUnit) }));
    super(app, { ...vehicle, areas, compartments: [] });
    this.selected = areaId;
    this.container = containerId; // markierter Rollcontainer im GR
  }

  // Beim ganzen Fahrzeug gibt es nur das Erkunden
  modeBar() {
    return '';
  }

  get area() {
    return this.unit.areas.find((area) => area.id === this.selected);
  }

  async loadStage() {
    await super.loadStage();
    this.ghost = Boolean(this.container);
    if (this.selected) this.stage?.look(this.selected, this.ghost ? this.area.ghostView : {});
    this.draw();
  }

  // Zusätzlich zu den gemeinsamen Knöpfen: Bereich wählen, Rollcontainer wählen und öffnen
  act(action, value) {
    if (action === 'pick') this.pickArea(value);
    else if (action === 'container') this.pickContainer(value);
    else if (action === 'enter') this.enterContainer(value);
    else if (action === 'shut') this.pickArea(null);
    else if (action === 'ghost') {
      this.toggleGhost();
      this.draw();
    } else if (action === 'reset') {
      this.selected = this.container = null;
      this.ghost = false;
      this.stage?.resetView();
      this.draw();
    } else super.act(action, value);
  }

  // Wählt einen Bereich; nochmal antippen oder null führt zurück zum ganzen Fahrzeug
  pickArea(id) {
    this.selected = id === this.selected ? null : id;
    this.container = null;
    this.ghost = false;
    this.stage?.look(this.selected);
    this.draw();
  }

  // Markiert einen Rollcontainer; nochmal antippen hebt die Markierung auf.
  // „Durchblick“ geht mit an, weil die vordere Reihe sonst verdeckt ist.
  pickContainer(id) {
    this.container = id === this.container ? null : id;
    if (this.container && !this.ghost) this.toggleGhost();
    this.draw();
  }

  // „Durchblick“ an oder aus; im GR schaut man dabei von schräg oben auf alle Rollcontainer
  toggleGhost() {
    this.ghost = !this.ghost;
    if (this.area?.ghostView) this.stage?.look(this.selected, this.ghost ? this.area.ghostView : {});
  }

  // Wechselt zum Rollcontainer oder Gerätefach; von dort führt „←“ in diesen Bereich zurück
  enterContainer(id) {
    this.close();
    this.app.openVehicleTrainer(id, { vehicleId: this.unit.id, areaId: this.selected });
  }

  // Am 3D-Modell angetippt: Rollcontainer oder Bereich; ein offenes Gerätefach öffnet sich ganz
  pickOnStage(id) {
    if (this.area?.units.some((place) => place.id === id)) this.pickContainer(id);
    else if (id !== this.selected) this.pickArea(id);
    else if (this.area.bay) this.enterContainer(this.area.bay.id);
  }

  viewTools() {
    return this.tool('ghost', 'ghost', 'Durchblick', this.ghost) + this.tool('reset', 'reset', 'Ansicht zurücksetzen');
  }

  syncStage() {
    this.stage?.show(this.selected, this.container, this.ghost);
  }

  // Liste aller Bereiche oder die Karte des gewählten Bereichs
  viewPanel() {
    if (this.area) return this.areaCard(this.area);
    return `
      <h2 class="vehicle-question">Bereiche</h2>
      <p class="vehicle-hint">Tippe einen Bereich in der Liste oder am Fahrzeug an.</p>
      <div class="vehicle-list">
        ${this.unit.areas.map((area) => `<section class="vehicle-group" aria-label="${area.id}">${this.areaHead(area)}</section>`).join('')}
      </div>
    `;
  }

  // Kopf einer Bereichskarte; ein Tipp öffnet oder schließt den Bereich
  areaHead(area) {
    return `
      <button type="button" class="vehicle-group-head" data-act="pick" data-value="${area.id}" aria-expanded="${area.id === this.selected}">
        <span class="vehicle-tag">${area.id}</span><span class="vehicle-area-title">${this.app.escapeHtml(area.title)}</span><span>${area.ready ? 'Öffnen' : 'Folgt noch'}</span>
      </button>
    `;
  }

  // Karte des gewählten Bereichs mit Knöpfen zum vorigen und nächsten
  areaCard(area) {
    const list = this.unit.areas;
    const position = list.indexOf(area);
    const previous = list[(position + list.length - 1) % list.length].id;
    const next = list[(position + 1) % list.length].id;
    return `
      <section class="vehicle-group open" aria-label="Ausgewählter Bereich ${area.id}">
        <button type="button" class="vehicle-group-head" data-act="shut" aria-expanded="true">
          <span class="vehicle-tag">${area.id}</span><span class="vehicle-area-title">${this.app.escapeHtml(area.title)}</span>
        </button>
        ${this.containerPlan(area)}
        <div class="vehicle-entry">
          ${area.bay ? this.enterButton(area.bay.unit) : ''}
          ${area.ready ? `<div class="explanation-box">💡 ${this.app.escapeHtml(area.info)}</div>`
            : '<p class="vehicle-hint">Die Beladung dieses Bereichs wird noch gebaut.</p>'}
        </div>
        <div class="vehicle-card-nav">
          <button type="button" data-act="pick" data-value="${previous}" aria-label="Voriger Bereich ${previous}">← ${previous}</button>
          <button type="button" data-act="shut">Schließen</button>
          <button type="button" data-act="pick" data-value="${next}" aria-label="Nächster Bereich ${next}">${next} →</button>
        </div>
      </section>
    `;
  }

  // Knopf zur Beladung eines Rollcontainers oder Gerätefachs
  enterButton(unit) {
    return `<button type="button" class="btn btn-primary btn-block vehicle-enter" data-act="enter" data-value="${unit.id}">🔍 ${this.app.escapeHtml(unit.title)} öffnen</button>`;
  }

  // Sitzplan der Rollcontainer, von hinten gesehen; unter dem Plan der Knopf zum gewählten
  containerPlan(area) {
    if (area.units.length === 0) return '';
    const chosen = area.units.find((place) => place.id === this.container);
    return `
      <div class="vehicle-entry">
        <p class="vehicle-hint">Plätze von hinten gesehen. Oben steht die vordere Reihe zur Kabine, unten die hintere an der Ladebordwand.</p>
        <div class="vehicle-places">
          ${area.units.map(({ id, place, unit }) => `
            <button type="button" data-act="container" data-value="${id}" aria-pressed="${id === this.container}" aria-label="${this.app.escapeHtml(unit.title)}, ${place}">
              <strong>${id}</strong><span>${this.app.escapeHtml(unit.title.replace(`${id} `, ''))}</span>
            </button>
          `).join('')}
        </div>
        ${chosen ? this.enterButton(chosen.unit) : ''}
      </div>
    `;
  }
}

// Rollcontainer oder Gerätefach mit dieser Kennung
function vehicleUnit(id) {
  return (window.DEFAULT_VEHICLE_UNITS || []).find((unit) => unit.id === id);
}

// Nur erweitern, wenn js/app.js schon geladen ist (Reihenfolge in index.html)
if (typeof FeuerwehrApp !== 'undefined') {
  // Reiter „🚒 Fahrzeuge“: je Fahrzeug eine Karte, darunter seine Gerätefächer und Rollcontainer (#10)
  FeuerwehrApp.prototype.renderVehiclesView = function() {
    const image = (model) => `<span>${VehicleTrainer.prototype.deviceImage({ model })}</span>`;
    const card = (unit) => {
      const items = unit.compartments.flatMap((c) => c.items);
      const models = items.length > 0 ? [...new Set(items.map((item) => item.model))].slice(0, 4) : [unit.body].filter(Boolean);
      const count = unit.compartments.length;
      const content = count > 0
        ? `${count} ${count === 1 ? 'Fach' : 'Fächer'} · ${VehicleQuiz.itemPlaces([unit]).size} verschiedene Geräte` : 'Ohne feste Beladung';
      return `
        <button type="button" class="card vehicle-unit" onclick="app.openVehicleTrainer('${unit.id}')">
          <span class="vehicle-unit-images" aria-hidden="true">${models.map(image).join('')}</span>
          <strong>${this.escapeHtml(unit.title)}</strong>
          <span>${content}</span>
        </button>
      `;
    };
    return `
      <h2 class="vehicle-select-title">🚒 Fahrzeuge</h2>
      ${(window.DEFAULT_VEHICLES || []).map((vehicle) => {
        const units = (window.DEFAULT_VEHICLE_UNITS || []).filter((unit) => unit.vehicle === vehicle.name);
        return `
          <button type="button" class="card vehicle-unit" onclick="app.openVehicle('${vehicle.id}')">
            <span class="vehicle-unit-images whole" aria-hidden="true">${image(`vehicle-${vehicle.body}`)}</span>
            <strong>${this.escapeHtml(vehicle.title)}</strong>
            <span>Ganzes Fahrzeug in 3D: ${vehicle.areas.map((area) => area.id).join(' · ')}</span>
          </button>
          ${[['Gerätefächer', units.filter((unit) => unit.bay)], ['Rollcontainer', units.filter((unit) => !unit.bay)]].filter(([, list]) => list.length > 0).map(([title, list]) => `
            <h3 class="vehicle-select-title">${title} im ${this.escapeHtml(vehicle.title)}</h3>
            ${list.map(card).join('')}
          `).join('')}
        `;
      }).join('')}
    `;
  };

  // Öffnet ein ganzes Fahrzeug im Vollbild, auf Wunsch gleich in einem Bereich
  FeuerwehrApp.prototype.openVehicle = function(vehicleId, areaId, containerId) {
    const vehicle = (window.DEFAULT_VEHICLES || []).find((v) => v.id === vehicleId);
    if (!vehicle || this.vehicleTrainer) return;
    this.vehicleTrainer = new VehicleOverview(this, vehicle, areaId, containerId);
    this.vehicleTrainer.open();
  };

  // Öffnet einen Rollcontainer im Vollbild; from führt zurück zum Fahrzeug
  FeuerwehrApp.prototype.openVehicleTrainer = function(unitId, from = null) {
    const unit = vehicleUnit(unitId);
    if (!unit || this.vehicleTrainer) return;
    this.vehicleTrainer = new VehicleTrainer(this, unit, from);
    this.vehicleTrainer.open();
  };
}
