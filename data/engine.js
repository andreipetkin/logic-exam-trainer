(function () {
  window.LogicTrainer = window.LogicTrainer || {};
  const U = window.LogicTrainer.utils;
  const G = window.LogicTrainer.generators;

  const TOPICS = [
    { id: 1, name: "1. Теория множеств, Венн, включения-исключения", short: "Теория множеств" },
    { id: 2, name: "2. Понятия (Эйлер, деление, ограничение/обобщение)", short: "Понятия" },
    { id: 3, name: "3. Суждения и непосредственные умозаключения", short: "Суждения и квадрат" },
    { id: 4, name: "4. Силлогизмы и энтимемы", short: "Силлогизмы" },
    { id: 5, name: "5. Логика высказываний (КЛВ)", short: "КЛВ" },
    { id: 6, name: "6. Натуральный вывод Фитча и метатеория", short: "Натуральный вывод" },
    { id: 7, name: "7. Логика предикатов (КЛП) и аналитические таблицы", short: "КЛП и таблицы" }
  ];

  // Точная спецификация полного варианта (59 заданий, 119 баллов)
  const FULL_SLOTS = [
    // Тема 1 (7 заданий, вес 14)
    "T1.1", "T1.2", "T1.3", "T1.4", "T1.5", "T1.6", "T1.7",
    // Тема 2 (3 задания, вес 6)
    "T2.1", "T2.2", "T2.3",
    // Тема 3 (7 заданий, вес 12)
    "T3.1", "T3.2", "T3.3", "T3.4", "T3.5", "T3.6", "T3.7",
    // Тема 4 (7 заданий, вес 14)
    "T4.1", "T4.2", "T4.3", "T4.4", "T4.5", "T4.6", "T4.7",
    // Тема 5 (20 заданий, вес 41)
    "T5.1", "T5.2", "T5.3", "T5.4", "T5.5", "T5.6", "T5.7", "T5.8", "T5.9", "T5.10",
    "T5.11", "T5.12", "T5.13", "T5.14", "T5.14", "T5.14", "T5.14", "T5.14", "T5.15", "T5.16",
    // Тема 6 (6 заданий, вес 13)
    "T6.1", "T6.1", "T6.1", "T6.2", "T6.3", "T6.4",
    // Тема 7 (9 заданий, вес 19)
    "T7.1", "T7.2", "T7.3", "T7.4", "T7.5", "T7.6", "T7.7", "T7.8", "T7.9"
  ];

  // Стратифицированный короткий вариант: три сбалансированных профиля.
  // КАЖДЫЙ профиль даёт ровно 15 заданий (2+1+2+2+5+1+2), ровно 30 баллов (3×1 + 9×2 + 3×3)
  // и суммарно профили покрывают все 53 уникальных слота экзамена (приоритет практическому Фитчу).
  function pickShortSlots() {
    const profile = U.pick(["A", "A", "B", "C"]);

    if (profile === "A") {
      // Профиль A: практический поиск ошибки в Фитче (T6.2, вес 3)
      return [
        "T1.4", U.pick(["T1.1", "T1.2", "T1.3", "T1.6", "T1.7"]), // 1+2 = 3
        U.pick(["T2.1", "T2.2", "T2.3"]),                         // 2
        U.pick(["T3.1", "T3.5"]), U.pick(["T3.2", "T3.3", "T3.4", "T3.6", "T3.7"]), // 1+2 = 3
        U.pick(["T4.2", "T4.3", "T4.5"]), U.pick(["T4.6", "T4.7"]), // 2+2 = 4
        U.pick(["T5.1", "T5.5", "T5.13"]),
        U.pick(["T5.2", "T5.3", "T5.4"]),
        U.pick(["T5.7", "T5.8"]),
        "T5.14",
        U.pick(["T5.6", "T5.12", "T5.15", "T5.16"]),              // 1+2+2+2+3 = 10
        "T6.2",                                                   // 3
        U.pick(["T7.3", "T7.4", "T7.5", "T7.7"]),
        U.pick(["T7.6", "T7.8", "T7.9"])                          // 2+3 = 5
      ];
    }

    if (profile === "B") {
      // Профиль B: диаграмма Венна (T1.5, вес 3) + пропуск шага Фитча (T6.1, вес 2) + термины силлогизма (T4.1, вес 1)
      return [
        "T1.4", "T1.5",                                           // 1+3 = 4
        U.pick(["T2.1", "T2.2", "T2.3"]),                         // 2
        U.pick(["T3.1", "T3.5"]), U.pick(["T3.2", "T3.3", "T3.4", "T3.6", "T3.7"]), // 1+2 = 3
        "T4.1", U.pick(["T4.2", "T4.3", "T4.5", "T4.6", "T4.7"]), // 1+2 = 3
        U.pick(["T5.2", "T5.3", "T5.4"]),
        U.pick(["T5.7", "T5.8"]),
        U.pick(["T5.9", "T5.10", "T5.11"]),
        "T5.14",
        U.pick(["T5.6", "T5.12", "T5.15", "T5.16"]),              // 2+2+2+2+3 = 11
        "T6.1",                                                   // 2
        U.pick(["T7.3", "T7.4", "T7.5", "T7.7"]),
        U.pick(["T7.6", "T7.8", "T7.9"])                          // 2+3 = 5
      ];
    }

    // Профиль C: 3-посылочный силлогизм (T4.4, вес 3) + метатеория/эвристики Фитча (T6.1/T6.3/T6.4, вес 2) + основы КЛП (T7.1/T7.2, вес 1)
    return [
      "T1.4", U.pick(["T1.1", "T1.2", "T1.3", "T1.6", "T1.7"]),   // 1+2 = 3
      U.pick(["T2.1", "T2.2", "T2.3"]),                           // 2
      U.pick(["T3.1", "T3.5"]), U.pick(["T3.2", "T3.3", "T3.4", "T3.6", "T3.7"]), // 1+2 = 3
      "T4.4", U.pick(["T4.2", "T4.3", "T4.5", "T4.6", "T4.7"]),   // 3+2 = 5
      U.pick(["T5.2", "T5.3", "T5.4"]),
      U.pick(["T5.7", "T5.8"]),
      U.pick(["T5.9", "T5.10", "T5.11"]),
      "T5.14",
      U.pick(["T5.6", "T5.12", "T5.15", "T5.16"]),                // 2+2+2+2+3 = 11
      U.pick(["T6.1", "T6.3", "T6.4"]),                           // 2
      U.pick(["T7.1", "T7.2"]),
      U.pick(["T7.6", "T7.8", "T7.9"])                            // 1+3 = 4
    ];
  }

  function getTopicSlots(topicId) {
    const prefix = "T" + topicId + ".";
    return FULL_SLOTS.filter((s) => s.indexOf(prefix) === 0);
  }

  let topicStatsCache = null;
  function getTopicStats(topicId) {
    if (!topicStatsCache) {
      topicStatsCache = {};
      const ctx = { usedT514: new Set(), usedT61: new Set() };
      TOPICS.forEach((t) => {
        const slots = getTopicSlots(t.id);
        const maxPoints = slots.reduce((sum, slot) => sum + G[slot](ctx).weight, 0);
        topicStatsCache[t.id] = { count: slots.length, maxPoints };
      });
    }
    return topicStatsCache[topicId] || { count: 0, maxPoints: 0 };
  }

  function buildVariant(mode, topicIdOpt) {
    let slots;
    let topicId = null;
    let modeLabel;
    if (mode === "topic") {
      topicId = Number(topicIdOpt) || 1;
      const tObj = TOPICS.find((t) => t.id === topicId) || TOPICS[0];
      slots = getTopicSlots(tObj.id);
      modeLabel = `Тема ${tObj.id}: ${tObj.short}`;
    } else if (mode === "short") {
      slots = pickShortSlots();
      modeLabel = "Короткий вариант (~30 мин)";
    } else {
      slots = FULL_SLOTS.slice();
      modeLabel = "Полный вариант (~3 ч)";
    }
    const ctx = { usedT514: new Set(), usedT61: new Set() };
    const questions = slots.map((slot, idx) => {
      const q = G[slot](ctx);
      return Object.assign({}, q, { index: idx });
    });
    const maxScore = questions.reduce((sum, q) => sum + q.weight, 0);
    return {
      id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      mode,
      topicId,
      modeLabel,
      createdAt: new Date().toISOString(),
      questions,
      maxScore,
      answers: {}, // index -> array of selected option indices
      currentIndex: 0,
      elapsedSeconds: 0
    };
  }

  function evaluateAttempt(attempt) {
    let earned = 0;
    let correctCount = 0;
    const byTopic = {};
    TOPICS.forEach((t) => {
      byTopic[t.id] = { id: t.id, name: t.name, short: t.short, earned: 0, max: 0, right: 0, total: 0 };
    });

    const details = attempt.questions.map((q) => {
      const userSel = Array.isArray(attempt.answers[q.index]) ? attempt.answers[q.index] : [];
      const isCorrect = U.arraysEqualAsSets(userSel, q.correct);
      if (isCorrect) {
        earned += q.weight;
        correctCount++;
      }
      const tp = byTopic[q.topicId];
      tp.max += q.weight;
      tp.total++;
      if (isCorrect) {
        tp.earned += q.weight;
        tp.right++;
      }
      return { question: q, userSel, isCorrect };
    });

    const grade10 = attempt.maxScore > 0 ? ((earned / attempt.maxScore) * 10) : 0;
    return {
      mode: attempt.mode || "full",
      topicId: attempt.topicId || null,
      modeLabel: attempt.modeLabel || "",
      earned,
      maxScore: attempt.maxScore,
      correctCount,
      totalCount: attempt.questions.length,
      grade10: grade10.toFixed(2),
      elapsedSeconds: Number(attempt.elapsedSeconds) || 0,
      byTopic: TOPICS.map((t) => byTopic[t.id]),
      details
    };
  }

  window.LogicTrainer.engine = {
    TOPICS,
    FULL_SLOTS,
    getTopicSlots,
    getTopicStats,
    buildVariant,
    evaluateAttempt
  };
})();
