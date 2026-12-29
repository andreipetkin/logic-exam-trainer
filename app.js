(function () {
  const { engine, theory, utils } = window.LogicTrainer;
  const STORAGE_ACTIVE = "logic_trainer_active_v1";
  const STORAGE_HISTORY = "logic_trainer_history_v1";
  const STORAGE_LAST_RESULT = "logic_trainer_last_result_v1";
  const STORAGE_TIMER_VIS = "logic_trainer_timer_visible_v1";

  const mainEl = document.getElementById("app-main");
  const navHome = document.getElementById("nav-home");
  const btnTheory = document.getElementById("btn-open-theory");
  const btnHistory = document.getElementById("btn-open-history");

  function loadTimerVisible() {
    try {
      return localStorage.getItem(STORAGE_TIMER_VIS) !== "0";
    } catch {
      return true;
    }
  }

  function saveTimerVisible(visible) {
    try {
      localStorage.setItem(STORAGE_TIMER_VIS, visible ? "1" : "0");
    } catch {}
  }

  let state = {
    view: "home", // home | quiz | result | theory | history
    returnView: "home", // home | quiz | result (не перезаписывается переключением между теорией и историей)
    openedFromHistory: false,
    activeAttempt: loadActive(),
    lastResult: loadLastResult(),
    resultFilter: "wrong", // wrong | all
    theoryTopicId: 1,
    timerVisible: loadTimerVisible()
  };

  let timerHandle = null;
  let timerLastTickAt = null;
  let timerCarryMs = 0;

  function formatDuration(totalSec) {
    const s = Math.max(0, Math.floor(Number(totalSec) || 0));
    const hrs = Math.floor(s / 3600);
    const mins = Math.floor((s % 3600) / 60);
    const secs = s % 60;
    const pad = (x) => String(x).padStart(2, "0");
    return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
  }

  function flushQuizTimer(stopAfter) {
    if (timerLastTickAt !== null && state.view === "quiz" && state.activeAttempt && !document.hidden) {
      const now = Date.now();
      timerCarryMs += Math.max(0, now - timerLastTickAt);
      timerLastTickAt = now;
      const wholeSec = Math.floor(timerCarryMs / 1000);
      if (wholeSec > 0) {
        timerCarryMs -= wholeSec * 1000;
        state.activeAttempt.elapsedSeconds = (Number(state.activeAttempt.elapsedSeconds) || 0) + wholeSec;
        saveActive(state.activeAttempt);
        syncQuizTimerDisplay();
      }
    }
    if (stopAfter) {
      if (timerHandle !== null) {
        clearInterval(timerHandle);
        timerHandle = null;
      }
      timerLastTickAt = null;
      timerCarryMs = 0;
    }
  }

  function stopQuizTimer() {
    flushQuizTimer(true);
  }

  function syncQuizTimerDisplay() {
    const valEl = document.getElementById("quiz-timer-val");
    if (valEl && state.activeAttempt) {
      valEl.textContent = formatDuration(state.activeAttempt.elapsedSeconds || 0);
    }
  }

  function startQuizTimer() {
    if (timerHandle !== null) {
      if (document.hidden) {
        timerLastTickAt = Date.now();
      }
      syncQuizTimerDisplay();
      return;
    }
    timerLastTickAt = Date.now();
    timerCarryMs = 0;
    timerHandle = setInterval(() => {
      if (state.view !== "quiz" || !state.activeAttempt) {
        stopQuizTimer();
        return;
      }
      if (document.hidden) {
        timerLastTickAt = Date.now();
        return;
      }
      flushQuizTimer(false);
    }, 250);
  }

  function loadLastResult() {
    try {
      const raw = localStorage.getItem(STORAGE_LAST_RESULT);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveLastResult(res) {
    try {
      if (res) localStorage.setItem(STORAGE_LAST_RESULT, JSON.stringify(res));
      else localStorage.removeItem(STORAGE_LAST_RESULT);
    } catch {}
  }

  function loadActive() {
    try {
      const raw = localStorage.getItem(STORAGE_ACTIVE);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveActive(attempt) {
    try {
      if (attempt) localStorage.setItem(STORAGE_ACTIVE, JSON.stringify(attempt));
      else localStorage.removeItem(STORAGE_ACTIVE);
    } catch {}
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_HISTORY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function pushHistory(summary) {
    const hist = loadHistory();
    hist.unshift(summary);
    // Храним полные разборы для последних 10 попыток (чтобы не переполнять localStorage)
    const trimmed = hist.slice(0, 30).map((item, idx) => {
      if (idx >= 10 && item.details) {
        const copy = Object.assign({}, item);
        delete copy.details;
        return copy;
      }
      return item;
    });
    try {
      localStorage.setItem(STORAGE_HISTORY, JSON.stringify(trimmed));
    } catch {}
  }

  function formatDate(iso) {
    try {
      return new Date(iso).toLocaleString("ru-RU", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit"
      });
    } catch {
      return iso;
    }
  }

  function countAnswered(attempt) {
    return attempt.questions.filter((q) => {
      const a = attempt.answers[q.index];
      return Array.isArray(a) && a.length > 0;
    }).length;
  }

  function pluralRu(n, one, few, many) {
    const abs = Math.abs(n) % 100;
    const last = abs % 10;
    if (abs >= 11 && abs <= 19) return many;
    if (last === 1) return one;
    if (last >= 2 && last <= 4) return few;
    return many;
  }

  function computeTopicHistoryStats(hist) {
    const map = {};
    engine.TOPICS.forEach((t) => {
      map[t.id] = { id: t.id, name: t.name, short: t.short, right: 0, total: 0, earned: 0, max: 0 };
    });
    hist.forEach((h) => {
      if (!Array.isArray(h.byTopic)) return;
      h.byTopic.forEach((bt) => {
        const target = map[bt.id];
        if (!target || !bt.total) return;
        target.right += bt.right || 0;
        target.total += bt.total || 0;
        target.earned += bt.earned || 0;
        target.max += bt.max || 0;
      });
    });
    return map;
  }

  function updateNavHighlight() {
    btnTheory.classList.toggle("active", state.view === "theory");
    btnHistory.classList.toggle("active", state.view === "history");
  }

  function render() {
    updateNavHighlight();
    if (state.view !== "quiz") stopQuizTimer();
    if (state.view === "home") renderHome();
    else if (state.view === "quiz") renderQuiz();
    else if (state.view === "result") renderResult();
    else if (state.view === "theory") renderTheory();
    else if (state.view === "history") renderHistory();
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function goView(target) {
    if (target === "home") {
      state.returnView = "home";
      state.openedFromHistory = false;
    } else if (target === "quiz" || target === "result") {
      state.returnView = target;
    }
    state.view = target;
    render();
  }

  function startAttempt(mode, topicId) {
    if (state.activeAttempt && !confirm("Есть незавершённая попытка. Заменить её новой?")) return;
    const attempt = engine.buildVariant(mode, topicId);
    state.activeAttempt = attempt;
    saveActive(attempt);
    state.openedFromHistory = false;
    state.returnView = "quiz";
    state.view = "quiz";
    render();
  }

  /* ---------------------- ГЛАВНЫЙ ЭКРАН ---------------------- */
  function renderHome() {
    const active = state.activeAttempt;
    const resumeHtml = active
      ? `<div class="resume-banner">
           <div class="resume-info">
             <strong>Незавершённая попытка: ${active.modeLabel}</strong>
             <span>Отвечено ${countAnswered(active)} из ${active.questions.length} · сохранено ${formatDate(active.createdAt)}</span>
           </div>
           <div style="display:flex;gap:8px;">
             <button type="button" class="btn btn-primary btn-sm" id="btn-resume">Продолжить</button>
             <button type="button" class="btn btn-ghost btn-sm" id="btn-discard">Сбросить</button>
           </div>
         </div>`
      : "";

    const histStats = computeTopicHistoryStats(loadHistory());
    const topicButtons = engine.TOPICS.map((t) => {
      const stats = engine.getTopicStats(t.id);
      const hs = histStats[t.id];
      let progressHtml = "";
      if (hs && hs.max > 0) {
        const pct = Math.round((hs.earned / hs.max) * 100);
        const weak = pct < 70;
        progressHtml = `
          <div class="topic-stat-wrap">
            <div class="topic-stat-row">
              <span><strong>${pct}%</strong> баллов · ${hs.right}/${hs.total} зад.</span>
              ${weak ? `<span>повторить</span>` : ""}
            </div>
            <div class="bar-track bar-track-sm"><div class="bar-fill" style="width:${pct}%"></div></div>
          </div>`;
      }
      return `<button type="button" class="topic-pick-btn" data-start-topic="${t.id}">
        <strong>${t.id}. ${t.short}</strong>
        <span>${stats.count} ${pluralRu(stats.count, "задание", "задания", "заданий")} · ${stats.maxPoints} ${pluralRu(stats.maxPoints, "балл", "балла", "баллов")}</span>
        ${progressHtml}
      </button>`;
    }).join("");

    mainEl.innerHTML = `
      <h1>Пробный экзамен по логике</h1>
      <p class="lead">
        Комбинированный банк заданий по программе В. В. Долгорукова (7 тем): процедурные генераторы, оригинальные задания и проверенные упражнения из сборника. Без жёсткого таймера (есть необязательный скрываемый секундомер для темпа), с автоматическим сохранением прогресса, строгим зачётом «всё или ничего» и подробными разборами.
      </p>

      ${resumeHtml}

      <div class="mode-grid">
        <div class="mode-card">
          <div>
            <h2>Полный вариант</h2>
            <p style="margin:6px 0 0;color:var(--text-muted);font-size:14px;">
              Все 59 заданий экзамена сразу (53 типа, некоторые повторяются).
            </p>
            <div class="mode-meta">
              <span class="tag tag-strong">59 заданий</span>
              <span class="tag tag-strong">119 баллов</span>
              <span class="tag">ориентир ~3 ч</span>
            </div>
          </div>
          <button type="button" class="btn btn-primary" data-start="full">Начать полный вариант</button>
        </div>

        <div class="mode-card">
          <div>
            <h2>Короткий вариант</h2>
            <p style="margin:6px 0 0;color:var(--text-muted);font-size:14px;">
              Быстрый срез из 15 случайных заданий по всем 7 темам. Все 53 типа покрываются за несколько попыток.
            </p>
            <div class="mode-meta">
              <span class="tag tag-strong">15 заданий</span>
              <span class="tag tag-strong">30 баллов</span>
              <span class="tag">ориентир ~30 мин</span>
            </div>
          </div>
          <button type="button" class="btn" data-start="short">Начать короткий вариант</button>
        </div>
      </div>

      <div class="card topic-mode-card">
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
          <h2 style="margin:0;">Тренировка по темам</h2>
          <span class="tag">выберите тему для точечной отработки</span>
        </div>
        <div class="topic-picker-grid">${topicButtons}</div>
      </div>

      <div class="card card-subtle">
        <h3 style="margin-top:0;">Структура полного и короткого вариантов</h3>
        <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Тема</th>
              <th class="num">Полный (заданий)</th>
              <th class="num">Вес (баллы)</th>
              <th class="num">Короткий (заданий)</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>1. Теория множеств, Венн, включения-исключения</td><td class="num">7</td><td class="num">14</td><td class="num">2</td></tr>
            <tr><td>2. Понятия (Эйлер, деление, ограничение/обобщение)</td><td class="num">3</td><td class="num">6</td><td class="num">1</td></tr>
            <tr><td>3. Суждения и непосредственные умозаключения</td><td class="num">7</td><td class="num">12</td><td class="num">2</td></tr>
            <tr><td>4. Силлогизмы и энтимемы</td><td class="num">7</td><td class="num">14</td><td class="num">2</td></tr>
            <tr><td>5. Логика высказываний (КЛВ)</td><td class="num">20</td><td class="num">41</td><td class="num">5</td></tr>
            <tr><td>6. Натуральный вывод Фитча и метатеория</td><td class="num">6</td><td class="num">13</td><td class="num">1</td></tr>
            <tr><td>7. Логика предикатов (КЛП) и аналитические таблицы</td><td class="num">9</td><td class="num">19</td><td class="num">2</td></tr>
            <tr><th>Итого</th><th class="num">59</th><th class="num">119</th><th class="num">15 (30 баллов)</th></tr>
          </tbody>
        </table>
        </div>
      </div>
    `;

    mainEl.querySelectorAll("[data-start]").forEach((btn) => {
      btn.addEventListener("click", () => {
        startAttempt(btn.getAttribute("data-start"));
      });
    });

    mainEl.querySelectorAll("[data-start-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        startAttempt("topic", Number(btn.getAttribute("data-start-topic")));
      });
    });

    const resumeBtn = document.getElementById("btn-resume");
    if (resumeBtn) {
      resumeBtn.addEventListener("click", () => {
        goView("quiz");
      });
    }
    const discardBtn = document.getElementById("btn-discard");
    if (discardBtn) {
      discardBtn.addEventListener("click", () => {
        if (!confirm("Удалить сохранённую незавершённую попытку?")) return;
        state.activeAttempt = null;
        saveActive(null);
        render();
      });
    }
  }

  /* ---------------------- ЭКРАН ПРОХОЖДЕНИЯ ---------------------- */
  function renderQuiz() {
    const attempt = state.activeAttempt;
    if (!attempt) { state.view = "home"; render(); return; }

    const q = attempt.questions[attempt.currentIndex];
    const total = attempt.questions.length;
    const answered = countAnswered(attempt);
    const pct = Math.round((answered / total) * 100);
    const topicObj = engine.TOPICS.find((t) => t.id === q.topicId);
    const currentSel = Array.isArray(attempt.answers[q.index]) ? attempt.answers[q.index] : [];

    const navButtons = attempt.questions.map((item, i) => {
      const hasAns = Array.isArray(attempt.answers[item.index]) && attempt.answers[item.index].length > 0;
      const cls = ["qnav-btn", hasAns ? "answered" : "", i === attempt.currentIndex ? "current" : ""].filter(Boolean).join(" ");
      return `<button type="button" class="${cls}" data-goto="${i}" title="Задание ${i + 1} (вес ${item.weight})">${i + 1}</button>`;
    }).join("");

    const optsHtml = q.options.map((opt, idx) => {
      const checked = currentSel.includes(idx);
      const labelHtml = opt.isHtml ? opt.text : utils.escapeHtml(opt.text);
      return `
        <label class="option-row ${checked ? "selected" : ""}">
          <input type="checkbox" name="q-${q.index}" value="${idx}" ${checked ? "checked" : ""} />
          <span class="option-label">${labelHtml}</span>
        </label>`;
    }).join("");

    mainEl.innerHTML = `
      <div class="quiz-header">
        <div class="quiz-progress-meta">
          <strong>${attempt.modeLabel}</strong> · Отвечено <strong>${answered}</strong> из ${total} (${pct}%)
        </div>
        <div class="quiz-header-actions">
          <div class="quiz-timer" title="Секундомер для ориентира по темпу (без ограничения времени)">
            ${state.timerVisible
              ? `<span class="quiz-timer-val" id="quiz-timer-val">${formatDuration(attempt.elapsedSeconds || 0)}</span>`
              : `<span>Таймер скрыт</span>`}
            <button type="button" class="quiz-timer-toggle" id="btn-toggle-timer">${state.timerVisible ? "Скрыть" : "Показать"}</button>
          </div>
          <button type="button" class="btn btn-sm btn-ghost" id="btn-save-exit">На главную</button>
          <button type="button" class="btn btn-sm btn-primary" id="btn-finish-top">Завершить и проверить</button>
        </div>
      </div>

      <div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
      <div class="qnav">${navButtons}</div>

      <div class="question-card">
        <div class="question-meta-row">
          <span class="tag tag-strong">Задание ${attempt.currentIndex + 1} / ${total}</span>
          <span class="tag">${topicObj ? topicObj.short : "Тема " + q.topicId}</span>
          <span class="tag">вес: ${q.weight} ${pluralRu(q.weight, "балл", "балла", "баллов")}</span>
          <span class="tag">от 1 до нескольких ответов</span>
        </div>

        <div class="question-prompt">${q.prompt}</div>

        ${q.stimulusHtml ? `<div class="question-stimulus">${q.stimulusHtml}</div>` : ""}

        <div class="multi-hint">Выберите <strong>все</strong> верные варианты (от 1 до нескольких). Балл начисляется только при полном совпадении ответа.</div>

        <div class="options-list">${optsHtml}</div>
      </div>

      <div class="quiz-footer">
        <button type="button" class="btn" id="btn-prev" ${attempt.currentIndex === 0 ? "disabled" : ""}>← Назад</button>
        <span style="font-size:13px;color:var(--text-muted);">Ответ сохраняется автоматически</span>
        ${attempt.currentIndex < total - 1
          ? `<button type="button" class="btn btn-primary" id="btn-next">Далее →</button>`
          : `<button type="button" class="btn btn-primary" id="btn-finish-bottom">Завершить и проверить</button>`}
      </div>
    `;

    // Обработчики выбора вариантов (всегда чек-боксы: от 1 до нескольких верных)
    mainEl.querySelectorAll(`input[name="q-${q.index}"]`).forEach((inp) => {
      inp.addEventListener("change", () => {
        const val = Number(inp.value);
        const prev = new Set(Array.isArray(attempt.answers[q.index]) ? attempt.answers[q.index] : []);
        if (inp.checked) prev.add(val);
        else prev.delete(val);
        attempt.answers[q.index] = Array.from(prev).sort((a, b) => a - b);
        inp.closest(".option-row").classList.toggle("selected", inp.checked);
        saveActive(attempt);
        // Обновим индикатор навигации и счётчик без перерисовки всей карточки
        const newAns = countAnswered(attempt);
        const newPct = Math.round((newAns / total) * 100);
        const fill = mainEl.querySelector(".progress-bar-fill");
        if (fill) fill.style.width = newPct + "%";
        const meta = mainEl.querySelector(".quiz-progress-meta");
        if (meta) meta.innerHTML = `<strong>${attempt.modeLabel}</strong> · Отвечено <strong>${newAns}</strong> из ${total} (${newPct}%)`;
        const curBtn = mainEl.querySelector(`[data-goto="${attempt.currentIndex}"]`);
        if (curBtn) curBtn.classList.toggle("answered", attempt.answers[q.index].length > 0);
      });
    });

    mainEl.querySelectorAll("[data-goto]").forEach((b) => {
      b.addEventListener("click", () => {
        attempt.currentIndex = Number(b.getAttribute("data-goto"));
        saveActive(attempt);
        renderQuiz();
      });
    });

    const prevBtn = document.getElementById("btn-prev");
    if (prevBtn) prevBtn.addEventListener("click", () => {
      if (attempt.currentIndex > 0) {
        attempt.currentIndex--;
        saveActive(attempt);
        renderQuiz();
      }
    });

    const nextBtn = document.getElementById("btn-next");
    if (nextBtn) nextBtn.addEventListener("click", () => {
      if (attempt.currentIndex < total - 1) {
        attempt.currentIndex++;
        saveActive(attempt);
        renderQuiz();
      }
    });

    const toggleTimerBtn = document.getElementById("btn-toggle-timer");
    if (toggleTimerBtn) toggleTimerBtn.addEventListener("click", () => {
      state.timerVisible = !state.timerVisible;
      saveTimerVisible(state.timerVisible);
      renderQuiz();
    });

    startQuizTimer();

    document.getElementById("btn-save-exit").addEventListener("click", () => {
      saveActive(attempt);
      goView("home");
    });

    function finishAttempt() {
      const unanswered = total - countAnswered(attempt);
      if (unanswered > 0) {
        const ok = confirm(`Не дано ответов на ${unanswered} из ${total} заданий. Завершить тест и посчитать результат?`);
        if (!ok) return;
      }
      stopQuizTimer();
      const res = engine.evaluateAttempt(attempt);
      pushHistory({
        id: attempt.id,
        date: new Date().toISOString(),
        mode: attempt.mode,
        topicId: attempt.topicId,
        modeLabel: attempt.modeLabel,
        earned: res.earned,
        maxScore: res.maxScore,
        correctCount: res.correctCount,
        totalCount: res.totalCount,
        grade10: res.grade10,
        elapsedSeconds: res.elapsedSeconds,
        byTopic: res.byTopic,
        details: res.details
      });
      state.lastResult = res;
      saveLastResult(res);
      state.resultFilter = res.correctCount < res.totalCount ? "wrong" : "all";
      state.activeAttempt = null;
      saveActive(null);
      state.openedFromHistory = false;
      state.returnView = "result";
      state.view = "result";
      render();
    }

    document.getElementById("btn-finish-top").addEventListener("click", finishAttempt);
    const fb = document.getElementById("btn-finish-bottom");
    if (fb) fb.addEventListener("click", finishAttempt);
  }

  /* ---------------------- ЭКРАН РЕЗУЛЬТАТОВ ---------------------- */
  function renderResult() {
    const res = state.lastResult;
    if (!res) { state.view = "home"; render(); return; }

    const percent = res.maxScore > 0 ? Math.round((res.earned / res.maxScore) * 100) : 0;

    const visibleTopics = res.byTopic.filter((t) => t.total > 0);
    const topicRows = visibleTopics.map((t) => {
      const p = t.max > 0 ? Math.round((t.earned / t.max) * 100) : 0;
      const weak = p < 70;
      return `
        <tr>
          <td>
            <strong>${t.name}</strong>
            ${weak ? ' <span class="tag tag-strong">повторить</span>' : ""}
          </td>
          <td class="num">${t.right} / ${t.total}</td>
          <td class="num">${t.earned} / ${t.max}</td>
          <td style="width:130px;">
            <div class="bar-track"><div class="bar-fill" style="width:${p}%"></div></div>
            <div style="font-size:12px;color:var(--text-muted);text-align:right;">${p}%</div>
          </td>
          <td class="num" style="white-space:nowrap;">
            <button type="button" class="btn btn-sm btn-ghost" data-theory-topic="${t.id}">Теория</button>
            <button type="button" class="btn btn-sm btn-ghost" data-drill-topic="${t.id}">Ещё раз</button>
          </td>
        </tr>`;
    }).join("");

    const filtered = state.resultFilter === "wrong"
      ? res.details.filter((d) => !d.isCorrect)
      : res.details;

    const reviewCards = filtered.length === 0
      ? `<div class="empty-state">Ошибок нет — все задания выполнены полностью верно.</div>`
      : filtered.map((d) => {
          const q = d.question;
          const optsHtml = q.options.map((opt, idx) => {
            const isRight = q.correct.includes(idx);
            const isPicked = d.userSel.includes(idx);
            const cls = [
              "review-option",
              isRight ? "opt-correct" : "",
              isPicked && !isRight ? "opt-wrong-picked" : ""
            ].filter(Boolean).join(" ");
            let badge = "";
            if (isRight && isPicked) badge = `<span class="review-badge strong">✓ верно выбрано</span>`;
            else if (isRight && !isPicked) badge = `<span class="review-badge strong">✓ верный (пропущено)</span>`;
            else if (!isRight && isPicked) badge = `<span class="review-badge strong">× лишний выбор</span>`;
            const txt = opt.isHtml ? opt.text : utils.escapeHtml(opt.text);
            return `<div class="${cls}"><div>${txt}</div>${badge}</div>`;
          }).join("");

          const fitchCheatHtml = q.topicId === 6
            ? `<details class="inline-cheat">
                <summary>Памятка по правилам Фитча (схемы и пояснения)</summary>
                <div class="inline-cheat-body">
                  ${window.LogicTrainer.fitchRuleSchemasHtml || ""}
                  <ul>
                    <li><strong>Введение конъюнкции</strong> (<span class="formula-inline">∧в n, m</span>): соединить две доступные формулы (<span class="formula-inline">A, B ⊢ A ∧ B</span>).</li>
                    <li><strong>Исключение конъюнкции</strong> (<span class="formula-inline">∧и n</span>): взять одну часть (<span class="formula-inline">A ∧ B ⊢ A</span> или <span class="formula-inline">B</span>).</li>
                    <li><strong>Введение дизъюнкции</strong> (<span class="formula-inline">∨в n</span>): дописать любую альтернативу (<span class="formula-inline">A ⊢ A ∨ B</span>).</li>
                    <li><strong>Исключение дизъюнкции</strong> (<span class="formula-inline">∨и n, m–l, i–j</span>): из <span class="formula-inline">A ∨ B</span> и двух подвыводов (от <span class="formula-inline">A</span> к <span class="formula-inline">C</span> и от <span class="formula-inline">B</span> к <span class="formula-inline">C</span>) получаем <span class="formula-inline">C</span>.</li>
                    <li><strong>Введение импликации</strong> (<span class="formula-inline">→в n–m</span>): закрывает подвывод от допущения <span class="formula-inline">A</span> до вывода <span class="formula-inline">B</span> и даёт <span class="formula-inline">A → B</span>.</li>
                    <li><strong>Исключение импликации</strong> (<span class="formula-inline">→и n, m</span>): из <span class="formula-inline">A</span> и <span class="formula-inline">A → B</span> даёт <span class="formula-inline">B</span>.</li>
                    <li><strong>Введение отрицания</strong> (<span class="formula-inline">¬в n–m</span>): от допущения <span class="formula-inline">A</span> до противоречия <span class="formula-inline">⊥</span> даёт <span class="formula-inline">¬A</span>.</li>
                    <li><strong>Исключение отрицания</strong> (<span class="formula-inline">¬и n</span>): снимает двойное отрицание (<span class="formula-inline">¬¬A ⊢ A</span>).</li>
                    <li><strong>Введение эквивалентности</strong> (<span class="formula-inline">↔в n, m</span>): из <span class="formula-inline">A → B</span> и <span class="formula-inline">B → A</span> даёт <span class="formula-inline">A ↔ B</span>.</li>
                    <li><strong>Исключение эквивалентности</strong> (<span class="formula-inline">↔и n, m</span>): из <span class="formula-inline">A ↔ B</span> и одной части выводит другую.</li>
                    <li><strong>Введение противоречия</strong> (<span class="formula-inline">⊥в n, m</span>): из <span class="formula-inline">A</span> и <span class="formula-inline">¬A</span> даёт <span class="formula-inline">⊥</span>.</li>
                    <li><strong>Исключение противоречия</strong> (<span class="formula-inline">⊥и n</span>): из <span class="formula-inline">⊥</span> выводится любая формула.</li>
                    <li><strong>Итерация</strong> (<span class="formula-inline">итер. n</span>): перенос доступной формулы внутрь открытого подвывода.</li>
                  </ul>
                </div>
              </details>`
            : "";

          return `
            <div class="review-card ${d.isCorrect ? "is-correct" : "is-wrong"}">
              <div class="question-meta-row">
                <span class="tag tag-strong">${d.isCorrect ? "✓ Верно" : "× Неверно"} · №${q.index + 1}</span>
                <span class="tag">вес: ${q.weight}</span>
                <span class="tag">Тема ${q.topicId}</span>
                <span class="tag">${d.isCorrect ? `+${q.weight} ${pluralRu(q.weight, "балл", "балла", "баллов")}` : "0 баллов"}</span>
              </div>
              <div style="margin-bottom:10px;">${q.prompt}</div>
              ${q.stimulusHtml ? `<div class="question-stimulus">${q.stimulusHtml}</div>` : ""}
              <div>${optsHtml}</div>
              <div class="explanation-box"><strong>Разбор:</strong> ${q.explanation}</div>
              ${fitchCheatHtml}
              <div class="review-actions-row">
                <button type="button" class="btn btn-sm btn-ghost" data-theory-topic="${q.topicId}">Открыть теорию по теме ${q.topicId} →</button>
              </div>
            </div>`;
        }).join("");

    mainEl.innerHTML = `
      <h1>Результат попытки</h1>
      ${res.modeLabel ? `<p class="result-mode-sub">${utils.escapeHtml(res.modeLabel)}</p>` : ""}
      <div class="result-summary">
        <div class="stat-box">
          <div class="stat-label">Оценка (из 10)</div>
          <div class="stat-value">${res.grade10}</div>
          <div class="stat-sub">балл / максимум × 10</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Набранные баллы</div>
          <div class="stat-value">${res.earned} / ${res.maxScore}</div>
          <div class="stat-sub">${percent}% от максимума</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Полностью верные задания</div>
          <div class="stat-value">${res.correctCount} / ${res.totalCount}</div>
          <div class="stat-sub">правило «всё или ничего»</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">Время прохождения</div>
          <div class="stat-value">${typeof res.elapsedSeconds === "number" ? formatDuration(res.elapsedSeconds) : "—"}</div>
          <div class="stat-sub">ориентир по темпу</div>
        </div>
      </div>

      <div class="card">
        <h2 style="margin-top:0;">Диагностика по темам</h2>
        <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Тема</th>
              <th class="num">Задания</th>
              <th class="num">Баллы</th>
              <th class="num">Доля</th>
              <th class="num">Действия</th>
            </tr>
          </thead>
          <tbody>${topicRows}</tbody>
        </table>
        </div>
      </div>

      <div class="filter-bar">
        <button type="button" class="btn btn-sm ${state.resultFilter === "wrong" ? "btn-primary" : ""}" id="flt-wrong">Только ошибки (${res.totalCount - res.correctCount})</button>
        <button type="button" class="btn btn-sm ${state.resultFilter === "all" ? "btn-primary" : ""}" id="flt-all">Все задания (${res.totalCount})</button>
        <div style="margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;">
          ${state.openedFromHistory ? `<button type="button" class="btn btn-sm btn-ghost" id="btn-back-history">← К истории попыток</button>` : ""}
          <button type="button" class="btn btn-sm" id="btn-back-home">Новый вариант</button>
        </div>
      </div>

      <div>${reviewCards}</div>
    `;

    document.getElementById("flt-wrong").addEventListener("click", () => {
      state.resultFilter = "wrong";
      renderResult();
    });
    document.getElementById("flt-all").addEventListener("click", () => {
      state.resultFilter = "all";
      renderResult();
    });
    const bh = document.getElementById("btn-back-history");
    if (bh) bh.addEventListener("click", () => {
      goView("history");
    });
    document.getElementById("btn-back-home").addEventListener("click", () => {
      goView("home");
    });
    mainEl.querySelectorAll("[data-theory-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.theoryTopicId = Number(btn.getAttribute("data-theory-topic"));
        goView("theory");
      });
    });
    mainEl.querySelectorAll("[data-drill-topic]").forEach((btn) => {
      btn.addEventListener("click", () => {
        startAttempt("topic", Number(btn.getAttribute("data-drill-topic")));
      });
    });
  }

  /* ---------------------- СПРАВОЧНИК ТЕОРИИ ---------------------- */
  function buildReturnButtonHtml() {
    if (state.returnView === "result" && state.lastResult) {
      return `<div style="margin-bottom:14px;"><button type="button" class="btn btn-sm" id="btn-back-to-result">← Вернуться к результатам</button></div>`;
    }
    if (state.returnView === "quiz" && state.activeAttempt) {
      return `<div style="margin-bottom:14px;"><button type="button" class="btn btn-sm" id="btn-back-to-quiz">← Вернуться к тесту</button></div>`;
    }
    return "";
  }

  function wireReturnButtons() {
    const backRes = document.getElementById("btn-back-to-result");
    if (backRes) backRes.addEventListener("click", () => goView("result"));
    const backQuiz = document.getElementById("btn-back-to-quiz");
    if (backQuiz) backQuiz.addEventListener("click", () => goView("quiz"));
  }

  function renderTheory() {
    const tabs = theory.map((t) =>
      `<button type="button" class="theory-tab ${t.id === state.theoryTopicId ? "active" : ""}" data-tab="${t.id}">${t.shortTitle}</button>`
    ).join("");
    const current = theory.find((t) => t.id === state.theoryTopicId) || theory[0];

    mainEl.innerHTML = `
      ${buildReturnButtonHtml()}
      <h1>Краткая теория (7 тем)</h1>
      <p class="lead">Краткий справочник простым русским языком строго в символике курса В. В. Долгорукова.</p>
      <div class="theory-tabs">${tabs}</div>
      <div class="card theory-section">
        <div style="display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:8px;">
          <h2 style="margin:0;">${current.title}</h2>
          <span class="tag">${current.ref}</span>
        </div>
        <div style="margin-top:14px;">${current.html}</div>
      </div>

      <div class="card card-subtle theory-section">
        <h2 style="margin-top:0;">Публичные материалы и онлайн-тренажёры В. В. Долгорукова</h2>
        <h3>Учебные материалы</h3>
        <ul>
          <li><a href="https://drive.google.com/file/d/1WskDfE-xQjnUb39SBFlwtW-6y7qD1O-G/view" target="_blank" rel="noopener">Сборник упражнений по логике (PDF на Google Диск)</a></li>
          <li><a href="https://drive.google.com/drive/folders/12ONYhqVi2rgx_uOa0htcKrDZs4TpKEaO?usp=sharing" target="_blank" rel="noopener">Папка с материалами к курсу (Google Диск)</a></li>
        </ul>
        <h3>Онлайн-тренажёры</h3>
        <ul>
          <li><strong>Тема 1:</strong> <a href="https://vdolgorukov.github.io/venn-formula/" target="_blank" rel="noopener">Описать область / заштриховать область по диаграмме Венна</a></li>
          <li><strong>Тема 1:</strong> <a href="https://vdolgorukov.github.io/sets-trainer/" target="_blank" rel="noopener">Проверка базовых фактов в теории множеств</a></li>
          <li><strong>Тема 1:</strong> <a href="https://vdolgorukov.github.io/inclusion-exclusion/" target="_blank" rel="noopener">Задачи на формулу включений-исключений</a></li>
          <li><strong>Темы 3 и 4:</strong> <a href="https://vdolgorukov.github.io/syllogistics-trainer/" target="_blank" rel="noopener">Непосредственные умозаключения, проверка силлогизмов, энтимемы, сориты</a></li>
          <li><strong>Тема 5:</strong> <a href="https://vdolgorukov.github.io/truth-tables/" target="_blank" rel="noopener">Построение таблиц истинности</a></li>
          <li><strong>Дополнительно (3-й модуль):</strong> <a href="https://vdolgorukov.github.io/kripke-intro/" target="_blank" rel="noopener">Модели Крипке — самые простые</a></li>
          <li><strong>Дополнительно (3-й модуль):</strong> <a href="https://vdolgorukov.github.io/kripke/" target="_blank" rel="noopener">Модели Крипке</a></li>
        </ul>
      </div>
    `;

    wireReturnButtons();

    mainEl.querySelectorAll("[data-tab]").forEach((b) => {
      b.addEventListener("click", () => {
        state.theoryTopicId = Number(b.getAttribute("data-tab"));
        renderTheory();
      });
    });
  }

  /* ---------------------- ИСТОРИЯ ПОПЫТОК ---------------------- */
  function renderHistory() {
    const hist = loadHistory();
    const histStats = computeTopicHistoryStats(hist);
    const statRows = engine.TOPICS
      .map((t) => histStats[t.id])
      .filter((s) => s.max > 0)
      .map((s) => {
        const pct = Math.round((s.earned / s.max) * 100);
        const weak = pct < 70;
        return `
          <tr>
            <td><strong>${s.name}</strong>${weak ? ' <span class="tag tag-strong">повторить</span>' : ""}</td>
            <td class="num">${s.right} / ${s.total}</td>
            <td class="num">${s.earned} / ${s.max}</td>
            <td style="width:130px;">
              <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
              <div style="font-size:12px;color:var(--text-muted);text-align:right;">${pct}%</div>
            </td>
            <td class="num"><button type="button" class="btn btn-sm btn-ghost" data-drill-topic-hist="${s.id}">Тренировать</button></td>
          </tr>`;
      }).join("");

    const summaryCard = statRows
      ? `<div class="card" style="margin-bottom:18px;">
          <h2 style="margin-top:0;">Статистика по темам за все попытки</h2>
          <div class="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Тема</th>
                  <th class="num">Верно / Всего</th>
                  <th class="num">Баллы</th>
                  <th class="num">Доля</th>
                  <th class="num">Действие</th>
                </tr>
              </thead>
              <tbody>${statRows}</tbody>
            </table>
          </div>
        </div>`
      : "";

    const hasAnyState = hist.length > 0 || Boolean(state.activeAttempt) || Boolean(state.lastResult);
    const clearBtnHtml = hasAnyState
      ? `<div style="margin-top:14px;">
          <button type="button" class="btn btn-sm btn-ghost" id="btn-clear-history">Сбросить всю статистику</button>
        </div>`
      : "";

    const content = hist.length === 0
      ? `<div class="empty-state">Завершённых попыток пока нет. Пройдите короткий, полный вариант или тренировку по теме — результат сохранится здесь автоматически.</div>${clearBtnHtml}`
      : `${summaryCard}
        <div class="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Дата</th>
              <th>Режим</th>
              <th class="num">Время</th>
              <th class="num">Задания</th>
              <th class="num">Баллы</th>
              <th class="num">Оценка (из 10)</th>
              <th class="num">Разбор</th>
            </tr>
          </thead>
          <tbody>
            ${hist.map((h, idx) => `
              <tr>
                <td>${formatDate(h.date)}</td>
                <td>${h.modeLabel}</td>
                <td class="num">${typeof h.elapsedSeconds === "number" ? formatDuration(h.elapsedSeconds) : "—"}</td>
                <td class="num">${h.correctCount} / ${h.totalCount}</td>
                <td class="num">${h.earned} / ${h.maxScore}</td>
                <td class="num"><strong>${h.grade10}</strong></td>
                <td class="num">${h.details ? `<button type="button" class="btn btn-sm btn-ghost" data-open-hist="${idx}">Открыть</button>` : `<span style="color:var(--text-muted);font-size:12px;">—</span>`}</td>
              </tr>`).join("")}
          </tbody>
        </table>
        </div>
        ${clearBtnHtml}`;

    mainEl.innerHTML = `
      ${buildReturnButtonHtml()}
      <h1>История попыток</h1>
      <p class="lead">Хранится локально в этом браузере (последние 30 попыток; для последних 10 сохраняется полный разбор).</p>
      ${content}
    `;

    wireReturnButtons();

    mainEl.querySelectorAll("[data-drill-topic-hist]").forEach((btn) => {
      btn.addEventListener("click", () => {
        startAttempt("topic", Number(btn.getAttribute("data-drill-topic-hist")));
      });
    });

    mainEl.querySelectorAll("[data-open-hist]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-open-hist"));
        const entry = hist[idx];
        if (!entry || !entry.details) return;
        state.lastResult = entry;
        saveLastResult(entry);
        state.resultFilter = entry.correctCount < entry.totalCount ? "wrong" : "all";
        state.openedFromHistory = true;
        state.returnView = "result";
        state.view = "result";
        render();
      });
    });

    const clr = document.getElementById("btn-clear-history");
    if (clr) clr.addEventListener("click", () => {
      if (!confirm("Сбросить всю статистику: историю попыток, последний результат и незавершённую попытку?")) return;
      localStorage.removeItem(STORAGE_HISTORY);
      localStorage.removeItem(STORAGE_ACTIVE);
      localStorage.removeItem(STORAGE_LAST_RESULT);
      state.activeAttempt = null;
      state.lastResult = null;
      state.returnView = "home";
      state.openedFromHistory = false;
      renderHistory();
    });
  }

  /* ---------------------- НАВИГАЦИЯ ---------------------- */
  navHome.addEventListener("click", () => { goView("home"); });
  navHome.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goView("home"); }
  });
  btnTheory.addEventListener("click", () => { goView("theory"); });
  btnHistory.addEventListener("click", () => { goView("history"); });

  render();
})();
