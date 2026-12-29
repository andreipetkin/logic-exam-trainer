(function () {
  window.LogicTrainer = window.LogicTrainer || {};
  const U = window.LogicTrainer.utils;
  const G = {};

  /* ==================================================================
   * ТЕМА 5. Логика высказываний (КЛВ) — 20 заданий, сумма весов = 41
   * ================================================================== */

  // T5.1 (вес 1, 1 ответ) — антецедент / консеквент / главная связка (в т.ч. ⊻)
  G["T5.1"] = function () {
    const mode = U.pick(["imp", "main"]);
    if (mode === "imp") {
      const bank = [
        { s: "Если наступит оттепель, то снег растает", ant: "наступит оттепель", cons: "снег растает" },
        { s: "Если в формуле есть противоречие, то она невыполнима", ant: "в формуле есть противоречие", cons: "она невыполнима" },
        { s: "Поездка состоится, если команда соберётся вовремя", ant: "команда соберётся вовремя", cons: "поездка состоится" }
      ];
      const b = U.pick(bank);
      const askAnt = Math.random() < 0.5;
      const right = askAnt ? b.ant : b.cons;
      const wrong = askAnt ? b.cons : b.ant;
      const { options, correct } = U.makeOptions([
        { text: `«${right}»`, correct: true },
        { text: `«${wrong}»`, correct: false },
        { text: "Вся фраза целиком", correct: false },
        { text: "У данного высказывания нет этой части", correct: false }
      ]);
      return {
        slot: "T5.1", topicId: 5, weight: 1, multi: false,
        prompt: `Укажите <strong>${askAnt ? "антецедент" : "консеквент"}</strong> импликации: «${b.s}».`,
        options, correct,
        explanation: `В импликации «A → B» часть A (условие после слова «если») называется антецедентом, а часть B (следствие) — консеквентом. Здесь антецедент — «${b.ant}», консеквент — «${b.cons}».`
      };
    } else {
      const bank = [
        { f: "(p → q) ⊻ ¬r", ans: "⊻ (строгая дизъюнкция)", d: ["→ (импликация)", "¬ (отрицание)", "∧ (конъюнкция)"], why: "стоит вне всех скобок и вычисляется последней" },
        { f: "¬((p ∧ q) ∨ r)", ans: "¬ (отрицание)", d: ["∨ (дизъюнкция)", "∧ (конъюнкция)", "→ (импликация)"], why: "это внешнее отрицание относится ко всей скобке целиком" },
        { f: "(p ∨ q) → (r ∧ s)", ans: "→ (импликация)", d: ["∨ (дизъюнкция)", "∧ (конъюнкция)", "↔ (эквивалентность)"], why: "связывает две главные скобки и стоит на верхнем уровне" },
        { f: "(p → q) ↔ (¬p ∨ q)", ans: "↔ (эквивалентность)", d: ["→ (импликация)", "∨ (дизъюнкция)", "¬ (отрицание)"], why: "стоит между двумя внешними скобками" }
      ];
      const b = U.pick(bank);
      const { options, correct } = U.makeOptions([
        { text: b.ans, correct: true },
        ...b.d.map((x) => ({ text: x, correct: false }))
      ]);
      return {
        slot: "T5.1", topicId: 5, weight: 1, multi: false,
        prompt: `Какая связка является <strong>главной</strong> в формуле <span class="formula-inline">${b.f}</span>?`,
        options, correct,
        explanation: `Главная связка — та, которая выполняется в самую последнюю очередь. В формуле ${b.f} это ${b.ans}: ${b.why.startsWith("это ") ? b.why.slice(4) : "она " + b.why}.`
      };
    }
  };

  // T5.2 (вес 2, мн. выбор) — «A, только если B», необходимое и достаточное условие
  G["T5.2"] = function () {
    const sc = U.pick([
      { A: "треугольник равносторонний", B: "все его углы равны" },
      { A: "студент допущен к экзамену", B: "он сдал контрольные работы" },
      { A: "фигура является квадратом", B: "она является прямоугольником" }
    ]);
    const raw = [
      { text: `Записывается как A → B (если верно A, то верно B)`, correct: true },
      { text: `A — достаточное условие для B`, correct: true },
      { text: `B — необходимое условие для A`, correct: true },
      { text: `Записывается как B → A (если верно B, то верно A)`, correct: false },
      { text: `A — необходимое условие для B`, correct: false },
      { text: `B — достаточное условие для A`, correct: false }
    ];
    const picked = U.sample(raw.filter((o) => o.correct), 3)
      .concat(U.sample(raw.filter((o) => !o.correct), 2));
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T5.2", topicId: 5, weight: 2, multi: true,
      prompt: `Дано высказывание вида «<strong>A, только если B</strong>», где A — «${sc.A}», B — «${sc.B}». Отметьте все верные утверждения.`,
      options, correct,
      explanation: "Фразу «A, только если B» всегда переводят как A → B (не путать с «A, если B», которое переводится как B → A!). В импликации A → B левая часть (A) — достаточное условие для B, а правая часть (B) — необходимое условие для A."
    };
  };

  // T5.3 (вес 2, мн. выбор) — свойства штриха Шеффера | и стрелки Пирса ↓
  G["T5.3"] = function (ctx) {
    const candidates = [
      { f: "p | q", ref: "¬(p ∧ q)", label: "Штрих Шеффера p | q ложен только тогда, когда p = 1 и q = 1", truth: true, why: "p | q ≡ ¬(p ∧ q) обращается в 0 только при p = 1, q = 1" },
      { f: "p ↓ q", ref: "¬(p ∨ q)", label: "Стрелка Пирса p ↓ q истинна только тогда, когда p = 0 и q = 0", truth: true, why: "p ↓ q ≡ ¬(p ∨ q) обращается в 1 только при p = 0, q = 0" },
      { f: "p | p", ref: "¬p", label: "Формула p | p эквивалентна ¬p", truth: true, why: "p | p ≡ ¬(p ∧ p) ≡ ¬p" },
      { f: "p ↓ p", ref: "¬p", label: "Формула p ↓ p эквивалентна ¬p", truth: true, why: "p ↓ p ≡ ¬(p ∨ p) ≡ ¬p" },
      { f: "(p | q) | (p | q)", ref: "p ∧ q", label: "Формула (p | q) | (p | q) эквивалентна p ∧ q", truth: true, why: "(p | q) | (p | q) ≡ ¬(p | q) ≡ ¬¬(p ∧ q) ≡ p ∧ q" },
      { f: "p | q", ref: "¬(p ∨ q)", label: "Штрих Шеффера p | q истинен только тогда, когда p = 0 и q = 0", truth: false, why: "p | q истинен на трёх наборах (00, 01, 10), а не только на 00" },
      { f: "p ↓ q", ref: "¬(p ∧ q)", label: "Стрелка Пирса p ↓ q ложна только тогда, когда p = 1 и q = 1", truth: false, why: "p ↓ q ложна на трёх наборах (01, 10, 11), а не только на 11" },
      { f: "p | p", ref: "p", label: "Формула p | p эквивалентна p", truth: false, why: "p | p эквивалентна ¬p, а не p" },
      { f: "p ↓ p", ref: "p", label: "Формула p ↓ p эквивалентна p", truth: false, why: "p ↓ p эквивалентна ¬p, а не p" }
    ];
    // Автопроверка через парсер!
    const checked = candidates.map((c) => ({
      f: c.f,
      why: c.why,
      text: c.label,
      correct: U.areEquivalent(c.f, c.ref) === c.truth ? c.truth : !c.truth
    }));
    const pickedTrue = U.sample(checked.filter((o) => o.correct), 3);
    const pickedFalse = U.sample(checked.filter((o) => !o.correct), 3);
    const picked = pickedTrue.concat(pickedFalse);
    if (ctx) {
      ctx.t53Exprs = new Set(
        picked.filter((o) => o.f === "p | p" || o.f === "p ↓ p" || o.f === "(p | q) | (p | q)").map((o) => o.f)
      );
    }
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T5.3", topicId: 5, weight: 2, multi: true,
      prompt: "Отметьте все верные утверждения о штрихе Шеффера (<span class=\"formula-inline\">p | q</span>, «не-и») и стрелке Пирса (<span class=\"formula-inline\">p ↓ q</span>, «не-или»).",
      options, correct,
      explanation: `По определению штрих Шеффера p | q ≡ ¬(p ∧ q), а стрелка Пирса p ↓ q ≡ ¬(p ∨ q). Верны: ${pickedTrue.map((o) => o.why).join("; ")}. Ошибочны: ${pickedFalse.map((o) => o.why).join("; ")}.`
    };
  };

  // T5.4 (вес 2, 1 ответ) — выражение связки через | или ↓ (проверено в коде: все 4 варианта попарно неэквивалентны!)
  G["T5.4"] = function (ctx) {
    const cases = [
      {
        target: "p ∧ q",
        expr: "(p | q) | (p | q)",
        d: ["(p | p) | (q | q)", "p | q", "p ↓ q"],
        steps: "По определению p | q ≡ ¬(p ∧ q). Повторим штрих с двумя копиями (p | q): (p | q) | (p | q) ≡ ¬((p | q) ∧ (p | q)) ≡ ¬(p | q) ≡ ¬¬(p ∧ q) ≡ p ∧ q."
      },
      {
        target: "p ∨ q",
        expr: "(p | p) | (q | q)",
        d: ["(p | q) | (p | q)", "p | q", "p ↓ q"],
        steps: "Так как p | p ≡ ¬p и q | q ≡ ¬q, выражение (p | p) | (q | q) превращается в ¬(¬p ∧ ¬q). По закону де Моргана это равно ¬¬p ∨ ¬¬q ≡ p ∨ q."
      },
      {
        target: "p ∨ q",
        expr: "(p ↓ q) ↓ (p ↓ q)",
        d: ["(p ↓ p) ↓ (q ↓ q)", "p ↓ q", "p | q"],
        steps: "По определению p ↓ q ≡ ¬(p ∨ q). Выражение (p ↓ q) ↓ (p ↓ q) отрицает (p ↓ q), то есть даёт ¬¬(p ∨ q) ≡ p ∨ q."
      },
      {
        target: "p ∧ q",
        expr: "(p ↓ p) ↓ (q ↓ q)",
        d: ["(p ↓ q) ↓ (p ↓ q)", "p ↓ q", "p | q"],
        steps: "Так как p ↓ p ≡ ¬p и q ↓ q ≡ ¬q, выражение (p ↓ p) ↓ (q ↓ q) превращается в ¬(¬p ∨ ¬q). По закону де Моргана это равно p ∧ q."
      },
      {
        target: "p → q",
        expr: "p | (q | q)",
        d: ["(p | p) | q", "p | q", "(p | p) ↓ q"],
        steps: "Так как q | q ≡ ¬q, выражение p | (q | q) означает ¬(p ∧ ¬q) ≡ ¬p ∨ q ≡ p → q."
      },
      {
        target: "¬p",
        expr: "p | p",
        d: ["(p | p) | (p | p)", "p ↓ (p | p)", "p | (p | p)"],
        steps: "По определению p | p ≡ ¬(p ∧ p) ≡ ¬p. А вот (p | p) | (p | p) ≡ ¬¬p ≡ p, p ↓ (p | p) ≡ ¬(p ∨ ¬p) ≡ 0 и p | (p | p) ≡ ¬(p ∧ ¬p) ≡ 1."
      },
      {
        target: "¬p",
        expr: "p ↓ p",
        d: ["(p ↓ p) ↓ (p ↓ p)", "p ↓ (p | p)", "p | (p | p)"],
        steps: "По определению p ↓ p ≡ ¬(p ∨ p) ≡ ¬p. При двойном применении получаем p, p ↓ (p | p) ≡ 0, а p | (p | p) ≡ 1."
      }
    ];
    const banned = (ctx && ctx.t53Exprs) || new Set();
    const pool = cases.filter((x) => !banned.has(x.expr));
    const c = U.pick(pool.length ? pool : cases);
    // Double-check
    const raw = [
      { text: c.expr, correct: U.areEquivalent(c.expr, c.target) },
      ...c.d.map((x) => ({ text: x, correct: U.areEquivalent(x, c.target) }))
    ];
    const { options, correct } = U.makeOptions(raw);
    return {
      slot: "T5.4", topicId: 5, weight: 2, multi: false,
      prompt: `Какая формула логически эквивалентна выражению <span class="formula-inline">${c.target}</span>?`,
      options, correct,
      explanation: `${c.steps} Значит, верный ответ — ${c.expr}.`
    };
  };

  // T5.5 (вес 1, 1 ответ) — количество строк в таблице истинности
  G["T5.5"] = function () {
    const pool = [
      { f: "(p → q) ∧ (r ∨ ¬p)", n: 3 },
      { f: "((p ∧ q) ∨ r) → (s ↔ ¬p)", n: 4 },
      { f: "(p ∨ ¬q) ↔ (p ∧ q)", n: 2 },
      { f: "(p → (q → r)) ∧ (¬s ∨ t)", n: 5 }
    ];
    const item = U.pick(pool);
    const total = 1 << item.n;
    const wrongPool = [item.n * 2, total / 2, total * 2, item.n * item.n, total + item.n, item.n + 2]
      .filter((x) => Number.isInteger(x) && x > 0 && x !== total);
    const uniqWrongs = Array.from(new Set(wrongPool)).slice(0, 3);
    const { options, correct } = U.makeOptions([
      { text: String(total), correct: true },
      ...uniqWrongs.map((w) => ({ text: String(w), correct: false }))
    ]);
    const pluralRows = (n) => {
      const a = Math.abs(n) % 100, l = a % 10;
      if (a >= 11 && a <= 19) return "строк";
      if (l === 1) return "строка";
      if (l >= 2 && l <= 4) return "строки";
      return "строк";
    };
    return {
      slot: "T5.5", topicId: 5, weight: 1, multi: false,
      prompt: `Сколько строк содержит полная таблица истинности для формулы <span class="formula-inline">${item.f}</span>?`,
      options, correct,
      explanation: `В формуле ровно ${item.n} различных пропозициональных переменных (${U.getVars(item.f).join(", ")}). Для n переменных в полной таблице истинности 2<sup>n</sup> = 2<sup>${item.n}</sup> = ${total} ${pluralRows(total)}.`
    };
  };

  // T5.6 (вес 3, 1 ответ) — процедурная генерация системы из 4 формул с РОВНО 1 решением!
  G["T5.6"] = function () {
    const vars = ["p", "q", "r"];
    const allEnvs = U.allValuations(vars);
    const clausePool = [
      "p → q", "q → r", "p → r", "r → p", "q → p", "r → q",
      "¬p → q", "¬q → r", "¬r → p", "p → ¬q", "q → ¬r", "r → ¬p",
      "p ∨ q", "p ∨ r", "q ∨ r", "¬p ∨ ¬q", "¬p ∨ ¬r", "¬q ∨ ¬r",
      "¬p ∨ q", "¬q ∨ r", "p ∨ ¬r", "¬(p ∧ q)", "¬(q ∧ r)", "¬(p ∧ r)",
      "p ↔ q", "q ↔ r", "p ↔ r", "p ↔ ¬q", "q ↔ ¬r", "p ↔ ¬r",
      "p ⊻ q", "q ⊻ r", "p ⊻ r", "p", "¬p", "q", "¬q", "r", "¬r"
    ];

    let chosen = null;
    let sol = null;
    // Целевая оценка выбирается случайно, чтобы решения не повторялись!
    const targetEnv = U.pick(allEnvs);
    const trueForTarget = clausePool.filter((f) => U.evalFormula(f, targetEnv));

    for (let attempt = 0; attempt < 250; attempt++) {
      // Берём 3 нетривиальные формулы (желательно не более одной простой) + 1 ещё
      const pick4 = U.sample(trueForTarget, 4);
      const singles = pick4.filter((f) => f.length <= 2).length;
      if (singles > 1) continue;
      const matches = allEnvs.filter((env) => pick4.every((f) => U.evalFormula(f, env)));
      if (matches.length === 1) {
        chosen = U.shuffle(pick4);
        sol = matches[0];
        break;
      }
    }
    if (!chosen) {
      // надёжный запасной набор с ровно 1 решением: p=0, q=1, r=1
      chosen = ["¬p", "p ∨ q", "q → r", "p ↔ ¬r"];
      sol = { p: false, q: true, r: true };
    }

    const others = U.sample(
      allEnvs.filter((e) => !(e.p === sol.p && e.q === sol.q && e.r === sol.r)),
      3
    );
    const { options, correct } = U.makeOptions([
      { text: U.formatValuation(sol, vars), correct: true },
      ...others.map((e) => ({ text: U.formatValuation(e, vars), correct: false }))
    ]);
    const checks = chosen.map((f, i) => `${i + 1}) ${f} = 1`).join("; ");
    return {
      slot: "T5.6", topicId: 5, weight: 3, multi: false,
      prompt: `При какой оценке переменных <span class="formula-inline">p, q, r</span> одновременно истинны все четыре формулы?<div class="formula-box" style="margin-top:8px;">${chosen.map((f, i) => `${i + 1}. ${f}`).join("<br>")}</div>`,
      options, correct,
      explanation: `Проверим единственно подходящую оценку ${U.formatValuation(sol, vars)}: ${checks}. На остальных трёх вариантах ответа хотя бы одна из формул обращается в 0.`
    };
  };

  // T5.7 (вес 2, 1 ответ) — какие 2 из 3 формул логически эквивалентны
  G["T5.7"] = function () {
    const triples = [
      ["p → q", "¬p ∨ q", "¬(p → q)"],
      ["¬(p ∧ q)", "¬p ∨ ¬q", "¬p ∧ ¬q"],
      ["¬(p ∨ q)", "¬p ∧ ¬q", "¬p ∨ ¬q"],
      ["p → q", "¬q → ¬p", "q → p"],
      ["p ↔ q", "(p → q) ∧ (q → p)", "p ⊻ q"]
    ];
    const t = U.shuffle(U.pick(triples));
    const names = ["1", "2", "3"];
    let rightPair = "";
    for (let i = 0; i < 3; i++) {
      for (let j = i + 1; j < 3; j++) {
        if (U.areEquivalent(t[i], t[j])) rightPair = `${names[i]} и ${names[j]}`;
      }
    }
    const rows = [
      { p: true, q: true },
      { p: true, q: false },
      { p: false, q: true },
      { p: false, q: false }
    ];
    const vec = (f) => rows.map((e) => (U.evalFormula(f, e) ? "1" : "0")).join("");
    const tableInfo = t.map((f, i) => `${i + 1}) ${f}: [${vec(f)}]`).join("; ");

    const { options, correct } = U.makeOptions([
      { text: "1 и 2", correct: rightPair === "1 и 2" },
      { text: "1 и 3", correct: rightPair === "1 и 3" },
      { text: "2 и 3", correct: rightPair === "2 и 3" },
      { text: "Никакие две не эквивалентны", correct: rightPair === "" }
    ], true);
    return {
      slot: "T5.7", topicId: 5, weight: 2, multi: false,
      prompt: `Какие две из трёх формул логически эквивалентны между собой?<div class="formula-box" style="margin-top:8px;">1. ${t[0]}<br>2. ${t[1]}<br>3. ${t[2]}</div>`,
      options, correct,
      explanation: `Столбцы значений на наборах (p, q) = (1,1), (1,0), (0,1), (0,0): ${tableInfo}. Полностью совпадают только формулы ${rightPair}.`
    };
  };

  // T5.8 (вес 2, 1 ответ) — отношение между 2 СЛУЧАЙНЫМИ формулами (подчинение / независимость / др.)
  G["T5.8"] = function () {
    const pairs = [
      ["p ∧ q", "p ∨ q"],          // A подчиняет B
      ["p → q", "¬q → ¬p"],        // эквивалентность
      ["p ∧ q", "¬(p ∧ q)"],       // контрадикторность
      ["p ∧ q", "¬p ∧ ¬q"],        // контрарность
      ["p ∨ q", "¬p ∨ ¬q"],        // субконтрарность
      ["p ∧ q", "q"],              // A подчиняет B
      ["p", "p ∨ q"],              // A подчиняет B
      ["p → q", "q → p"],          // субконтрарность (нет 00)
      ["p → q", "q"],              // B подчиняет A
      ["p", "q"],                  // независимость (все 4 пары)
      ["p → q", "r"]               // независимость (все 4 пары)
    ];
    // Фильтруем только пары с ровно одним отношением (обе случайные!)
    const valid = pairs
      .map(([A, B]) => ({ A, B, rel: U.formulaRelation(A, B) }))
      .filter((x) => x.rel.isContingentPair && U.classifyFormula(x.A) === "contingent" && U.classifyFormula(x.B) === "contingent");
    const chosen = U.pick(valid);
    const labelMap = {
      equivalence: "эквивалентность",
      contradictory: "контрадикторность (противоречие)",
      contrary: "контрарность (оба не могут быть 1)",
      subcontrary: "субконтрарность (оба не могут быть 0)",
      subord_ab: "подчинение: из A следует B (A ⊨ B, но не наоборот)",
      subord_ba: "подчинение: из B следует A (B ⊨ A, но не наоборот)",
      independent: "независимость (встречаются все 4 пары значений)"
    };
    const allPairs = ["11", "10", "01", "00"];
    const present = allPairs.filter((p) => chosen.rel.pairs.includes(p));
    const missing = allPairs.filter((p) => !chosen.rel.pairs.includes(p));
    const missText = missing.length === 1
      ? `Отсутствует пара ${missing[0]}, поэтому это не независимость.`
      : missing.length > 1
        ? `Отсутствуют пары ${missing.join(" и ")}, поэтому это не независимость.`
        : `Присутствуют все четыре пары, поэтому формулы независимы.`;

    const allChoices = Object.keys(labelMap);
    const rightKey = chosen.rel.relation;
    const distrKeys = U.sample(allChoices.filter((k) => k !== rightKey), 3);
    const { options, correct } = U.makeOptions([
      { text: labelMap[rightKey], correct: true },
      ...distrKeys.map((k) => ({ text: labelMap[k], correct: false }))
    ]);
    return {
      slot: "T5.8", topicId: 5, weight: 2, multi: false,
      prompt: `В каком логическом отношении (по терминологии курса) находятся две формулы:<div class="formula-box" style="margin-top:8px;">A: ${chosen.A}<br>B: ${chosen.B}</div>`,
      options, correct,
      explanation: `В совместной таблице истинности для (A, B) встречаются пары: {${present.join(", ")}}. ${missText} Правильный ответ — ${labelMap[rightKey]}.`
    };
  };

  // T5.9 (вес 2, мн. выбор) — определения типов формул
  G["T5.9"] = function () {
    const bank = [
      { text: "Тавтология истинна при всех возможных оценках переменных", correct: true },
      { text: "Каждая тавтология является выполнимой формулой", correct: true },
      { text: "Каждое противоречие является опровержимой формулой", correct: true },
      { text: "Случайная формула одновременно выполнима и опровержима", correct: true },
      { text: "Выполнимая формула — это обязательно тавтология", correct: false },
      { text: "Опровержимая формула — это обязательно противоречие", correct: false },
      { text: "Случайная формула не может быть истинна ни на одной оценке", correct: false }
    ];
    const picked = U.sample(bank.filter((o) => o.correct), 3)
      .concat(U.sample(bank.filter((o) => !o.correct), 3));
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T5.9", topicId: 5, weight: 2, multi: true,
      prompt: "Отметьте все верные утверждения о типах формул классической логики высказываний.",
      options, correct,
      explanation: "Выполнимая — это формула, у которой есть хотя бы одна единица в таблице (значит, сюда входят и тавтологии, и случайные формулы). Опровержимая — есть хотя бы один ноль (сюда входят и противоречия, и случайные формулы). Поэтому случайная формула одновременно выполнима и опровержима."
    };
  };

  // T5.10 (вес 2, мн. выбор) — утверждения о логическом следовании и выполнимости
  G["T5.10"] = function () {
    const bank = [
      { text: "Если Γ ⊨ A, то множество Γ ∪ {¬A} невыполнимо", correct: true, why: "следование Γ ⊨ A означает отсутствие оценки, на которой все формулы Γ истинны, а A ложна — то есть невыполнимость Γ ∪ {¬A}" },
      { text: "Из противоречия логически следует любая формула", correct: true, why: "из противоречия следует любая формула (нет ни одной строки, где противоречивая посылка истинна)" },
      { text: "Тавтология логически следует из любого множества посылок", correct: true, why: "тавтология следует из любых посылок (нет ни одной строки, где заключение-тавтология ложно)" },
      { text: "Формула A является тавтологией тогда и только тогда, когда ¬A — противоречие", correct: true, why: "A всегда равна 1 тогда и только тогда, когда ¬A всегда равна 0" },
      { text: "Если посылки выполнимы, то из них нельзя получить ложное заключение", correct: false, why: "даже из выполнимой посылки p логически следует она сама (p), которая на половине оценок ложна" },
      { text: "Конъюнкция любых двух выполнимых формул всегда выполнима", correct: false, why: "две по отдельности выполнимые формулы могут противоречить друг другу (например, p и ¬p, чья конъюнкция p ∧ ¬p невыполнима)" },
      { text: "Если Γ ⊨ A, то каждая посылка в Γ по отдельности обязана быть тавтологией", correct: false, why: "для следования Γ ⊨ A посылки вовсе не обязаны быть тавтологиями (например, {p, p → q} ⊨ q при случайных посылках)" }
    ];
    const pickedTrue = U.sample(bank.filter((o) => o.correct), 3);
    const pickedFalse = U.sample(bank.filter((o) => !o.correct), 3);
    const picked = pickedTrue.concat(pickedFalse);
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T5.10", topicId: 5, weight: 2, multi: true,
      prompt: "Отметьте все верные утверждения о логическом следовании (⊨) и выполнимости.",
      options, correct,
      explanation: `Верны: ${pickedTrue.map((o) => o.why).join("; ")}. Ошибочны: ${pickedFalse.map((o) => o.why).join("; ")}.`
    };
  };

  // T5.11 (вес 2, мн. выбор) — узнавание законов де Моргана
  G["T5.11"] = function () {
    const bank = [
      { f: "¬(p ∧ q) ↔ (¬p ∨ ¬q)", correct: true },
      { f: "¬(p ∨ q) ↔ (¬p ∧ ¬q)", correct: true },
      { f: "¬(¬p ∧ q) ↔ (p ∨ ¬q)", correct: true },
      { f: "¬(p ∧ q) ↔ (¬p ∧ ¬q)", correct: false },
      { f: "¬(p ∨ q) ↔ (¬p ∨ ¬q)", correct: false },
      { f: "(¬p ∨ ¬q) ↔ (p → q)", correct: false }
    ];
    const checked = bank.map((b) => ({ text: b.f, correct: U.classifyFormula(b.f) === "tautology" }));
    const { options, correct } = U.makeOptions(checked);
    return {
      slot: "T5.11", topicId: 5, weight: 2, multi: true,
      prompt: "Отметьте все верные формулировки законов де Моргана (логические эквивалентности).",
      options, correct,
      explanation: "При внесении отрицания внутрь скобок конъюнкция (∧) меняется на дизъюнкцию (∨), а дизъюнкция (∨) — на конъюнкцию (∧), и перед каждой частью ставится отрицание. В частности, для ¬(¬p ∧ q) это даёт ¬¬p ∨ ¬q, что после снятия двойного отрицания равносильно p ∨ ¬q. Замена знака без переключения ∧ ↔ ∨ ошибочна."
    };
  };

  // T5.12 (вес 3, мн. выбор) — законы КЛВ (включая закон Пирса и контрапозицию) среди двойников
  G["T5.12"] = function () {
    const bank = [
      { f: "((p → q) → p) → p", name: "закон Пирса" },
      { f: "(p → q) ↔ (¬q → ¬p)", name: "закон контрапозиции" },
      { f: "p → (q → p)", name: "парадокс импликации: из истины следует что угодно" },
      { f: "¬p → (p → q)", name: "закон Дунса Скота: из лжи следует что угодно" },
      { f: "((p → q) ∧ p) → q", name: "modus ponens" },
      { f: "((p → q) ∧ ¬q) → ¬p", name: "modus tollens" },
      { f: "(p → (q → p)) → p", name: "ложный двойник закона Пирса" },
      { f: "(p → q) ↔ (q → p)", name: "ложная обратная импликация" },
      { f: "(p → q) → (¬p → ¬q)", name: "ошибка отрицания антецедента" },
      { f: "((p → q) ∧ q) → p", name: "ошибка утверждения консеквента" },
      { f: "(p ∨ q) → (p ∧ q)", name: "ложная замена ∨ на ∧" }
    ];
    const items = bank.map((x) => ({
      f: x.f,
      name: x.name,
      isLaw: U.classifyFormula(x.f) === "tautology"
    }));
    const picked = U.sample(items.filter((x) => x.isLaw), 3)
      .concat(U.sample(items.filter((x) => !x.isLaw), 3));
    const { options, correct } = U.makeOptions(picked.map((x) => ({ text: x.f, correct: x.isLaw })));

    const trueNotes = picked.filter((x) => x.isLaw).map((x) => `${x.f} (${x.name})`).join("; ");
    const falseNotes = picked.filter((x) => !x.isLaw).map((x) => {
      const vars = U.getVars(x.f);
      const falsifier = U.allValuations(vars).find((e) => !U.evalFormula(x.f, e));
      return `${x.f} ложна при ${U.formatValuation(falsifier, vars)}`;
    }).join("; ");

    return {
      slot: "T5.12", topicId: 5, weight: 3, multi: true,
      prompt: "Отметьте все формулы, которые являются <strong>законами классической логики высказываний</strong> (тавтологиями).",
      options, correct,
      explanation: `Законы среди вариантов: ${trueNotes}. Контрпримеры для остальных формул: ${falseNotes}.`
    };
  };

  // T5.13 (вес 1, 1 ответ) — распознавание схемы MP / MT / DS
  G["T5.13"] = function () {
    const bank = [
      { schema: "p → q,  ¬q  ⊨  ¬p", name: "Modus Tollens (отрицающий модус)", d: ["Modus Ponens (утверждающий модус)", "Утверждение консеквента (ошибка)", "Дизъюнктивный силлогизм"] },
      { schema: "p → q,  p  ⊨  q", name: "Modus Ponens (утверждающий модус)", d: ["Modus Tollens (отрицающий модус)", "Отрицание антецедента (ошибка)", "Закон контрапозиции"] },
      { schema: "p ∨ q,  ¬p  ⊨  q", name: "Дизъюнктивный силлогизм", d: ["Modus Tollens (отрицающий модус)", "Modus Ponens (утверждающий модус)", "Закон Пирса"] }
    ];
    const b = U.pick(bank);
    const { options, correct } = U.makeOptions([
      { text: b.name, correct: true },
      ...b.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T5.13", topicId: 5, weight: 1, multi: false,
      prompt: `Как называется следующее правило вывода?<div class="formula-box" style="margin-top:8px;">${b.schema}</div>`,
      options, correct,
      explanation: `Схема «${b.schema}» — это классическое правило «${b.name}».`
    };
  };

  // T5.14 (×5, вес 2 каждый = 10, 1 ответ) — проверка правильности рассуждения на русском с контрпримером!
  const NL_ARGUMENTS_BANK = [
    {
      text: "Если пойдёт ливень, то тропинка размокнет. Тропинка размокла. Значит, шёл ливень.",
      premises: ["p → q", "q"], concl: "p",
      legend: "p — пойдёт ливень, q — тропинка размокнет"
    },
    {
      text: "Если сервер перезагрузится, сессия оборвётся. Сессия не оборвалась. Значит, сервер не перезагружался.",
      premises: ["p → q", "¬q"], concl: "¬p",
      legend: "p — сервер перезагрузится, q — сессия оборвётся"
    },
    {
      text: "Если студент выучит таблицы истинности, он решит задачу. Студент не выучил таблицы истинности. Значит, он не решит задачу.",
      premises: ["p → q", "¬p"], concl: "¬q",
      legend: "p — выучит таблицы, q — решит задачу"
    },
    {
      text: "Анна пойдёт в библиотеку или в кино. В библиотеку она не пошла. Значит, Анна пошла в кино.",
      premises: ["p ∨ q", "¬p"], concl: "q",
      legend: "p — пойдёт в библиотеку, q — пойдёт в кино"
    },
    {
      text: "Если курьер опоздает, заказ перенесут. Если заказ перенесут, клиент откажется. Значит, если курьер опоздает, клиент откажется.",
      premises: ["p → q", "q → r"], concl: "p → r",
      legend: "p — курьер опоздает, q — заказ перенесут, r — клиент откажется"
    },
    {
      text: "Если проект примут, бюджет увеличат. Если проект не примут, команду расформируют. Бюджет не увеличили. Значит, команду расформируют.",
      premises: ["p → q", "¬p → r", "¬q"], concl: "r",
      legend: "p — проект примут, q — бюджет увеличат, r — команду расформируют"
    },
    {
      text: "Отключат свет или пропадёт связь. Свет отключили. Значит, связь не пропала.",
      premises: ["p ∨ q", "p"], concl: "¬q",
      legend: "p — отключат свет, q — пропадёт связь (обычное неисключающее «или»)"
    },
    {
      text: "Если в договоре есть ошибка, его вернут на правку. Если его вернут на правку, сроки сдвинутся. Сроки не сдвинулись. Значит, в договоре нет ошибки.",
      premises: ["p → q", "q → r", "¬r"], concl: "¬p",
      legend: "p — есть ошибка, q — вернут на правку, r — сроки сдвинутся"
    },
    {
      text: "Всегда верно: если нажать кнопку, загорится лампа. Лампа не горит. Значит, кнопку не нажимали.",
      premises: ["p → q", "¬q"], concl: "¬p",
      legend: "p — кнопку нажали, q — лампа горит"
    },
    {
      text: "Павел поедет в горы, только если возьмёт отпуск. Он взял отпуск. Значит, Павел поедет в горы.",
      premises: ["p → q", "q"], concl: "p",
      legend: "p — поедет в горы, q — возьмёт отпуск («A, только если B» = A → B)"
    },
    {
      text: "Если файл заархивирован, он занимает меньше места. Файл заархивирован. Значит, он занимает меньше места.",
      premises: ["p → q", "p"], concl: "q",
      legend: "p — файл заархивирован, q — занимает меньше места"
    },
    {
      text: "Неверно, что одновременно включены оба датчика. Первый датчик включён. Значит, второй датчик выключен.",
      premises: ["¬(p ∧ q)", "p"], concl: "¬q",
      legend: "p — первый включён, q — второй включён"
    },
    {
      text: "Если пойдёт снег, движение замедлится. Движение замедлилось. Если движение замедлится, автобусы опоздают. Значит, шёл снег.",
      premises: ["p → q", "q", "q → r"], concl: "p",
      legend: "p — пойдёт снег, q — движение замедлится, r — автобусы опоздают"
    },
    {
      text: "Студент выберет курс логики или курс риторики. Если выберет логику, решит задачи Фитча. Если выберет риторику, подготовит речь. Значит, он решит задачи Фитча или подготовит речь.",
      premises: ["p ∨ q", "p → r", "q → s"], concl: "r ∨ s",
      legend: "p — логика, q — риторика, r — задачи Фитча, s — речь"
    },
    {
      text: "В аудитории жарко или шумно. Если шумно, окна закрывают. Окна не закрывают. Значит, в аудитории жарко.",
      premises: ["p ∨ q", "q → r", "¬r"], concl: "p",
      legend: "p — жарко, q — шумно, r — окна закрывают"
    },
    {
      text: "Команда победит, если забьёт первой. Команда не забила первой. Значит, она не победит.",
      premises: ["p → q", "¬p"], concl: "¬q",
      legend: "p — забьёт первой, q — победит («B, если A» = A → B)"
    },
    {
      text: "Команда пройдёт дальше, только если выиграет матч. Команда прошла дальше. Значит, она выиграла матч.",
      premises: ["p → q", "p"], concl: "q",
      legend: "p — пройдёт дальше, q — выиграет матч («A, только если B» = A → B)"
    },
    {
      text: "Если лампа перегорела или нет тока, экран тёмный. Экран не тёмный. Значит, лампа не перегорела.",
      premises: ["(p ∨ q) → r", "¬r"], concl: "¬p",
      legend: "p — лампа перегорела, q — нет тока, r — экран тёмный"
    },
    {
      text: "Если лекция отменена, то студенты разойдутся. Студенты разошлись. Значит, лекция отменена.",
      premises: ["p → q", "q"], concl: "p",
      legend: "p — лекция отменена, q — студенты разойдутся"
    },
    {
      text: "Маша либо на лекции, либо в библиотеке. Маша не в библиотеке. Следовательно, Маша на лекции.",
      premises: ["p ⊻ q", "¬q"], concl: "p",
      legend: "p — Маша на лекции, q — Маша в библиотеке («либо… либо» = строгая дизъюнкция ⊻)"
    },
    {
      text: "Если будет мороз, то каток зальют. Если каток зальют, то Петя пойдёт кататься. Петя не пошёл кататься. Значит, мороза не было.",
      premises: ["p → q", "q → r", "¬r"], concl: "¬p",
      legend: "p — будет мороз, q — каток зальют, r — Петя пойдёт кататься"
    },
    {
      text: "Если проект сдан вовремя, то премию получат все сотрудники. Если премию получат все сотрудники, то получит её и Иванов. Иванов получил премию. Значит, проект сдан вовремя.",
      premises: ["p → q", "q → r", "r"], concl: "p",
      legend: "p — проект сдан вовремя, q — премию получат все сотрудники, r — Иванов получил премию"
    },
    {
      text: "Студент пропускает семинар, только если он болен или уехал на конференцию. Вася пропустил семинар, но на конференцию не уезжал. Значит, Вася болен.",
      premises: ["s → (b ∨ c)", "s", "¬c"], concl: "b",
      legend: "s — Вася пропустил семинар, b — Вася болен, c — Вася уехал на конференцию"
    },
    {
      text: "Если налоги повысят, то цены вырастут или зарплаты сократятся. Цены не вырастут. Значит, если налоги повысят, то зарплаты сократятся.",
      premises: ["t → (c ∨ z)", "¬c"], concl: "t → z",
      legend: "t — налоги повысят, c — цены вырастут, z — зарплаты сократятся"
    },
    {
      text: "Если Аня придёт, то придёт и Боря. Если Боря придёт, то Аня не придёт. Следовательно, Аня не придёт.",
      premises: ["a → b", "b → ¬a"], concl: "¬a",
      legend: "a — Аня придёт, b — Боря придёт"
    },
    {
      text: "Эксперимент удастся, только если прибор исправен и образец чист. Прибор исправен. Значит, эксперимент удастся.",
      premises: ["u → (i ∧ c)", "i"], concl: "u",
      legend: "u — эксперимент удастся, i — прибор исправен, c — образец чист"
    },
    {
      text: "Либо гипотеза верна, либо данные ошибочны, но не то и другое вместе. Данные не ошибочны. Следовательно, гипотеза верна.",
      premises: ["g ⊻ d", "¬d"], concl: "g",
      legend: "g — гипотеза верна, d — данные ошибочны (строгая дизъюнкция ⊻)"
    },
    {
      text: "Если он принадлежит нашей компании, то он храбр и на него можно положиться. Он не принадлежит к нашей компании. Значит, он не храбр или же на него нельзя положиться.",
      premises: ["k → (x ∧ p)", "¬k"], concl: "¬x ∨ ¬p",
      legend: "k — принадлежит компании, x — храбр, p — можно положиться"
    },
    {
      text: "В бюджете возникает дефицит, если не повысят пошлины. Если в бюджете имеется дефицит, то государственные расходы на общественные нужды сократятся. Значит, если повысят пошлины, то государственные расходы на общественные нужды не сократятся.",
      premises: ["¬t → d", "d → s"], concl: "t → ¬s",
      legend: "t — повысят пошлины, d — дефицит, s — расходы сократятся"
    },
    {
      text: "Если он автор этого слуха, то он глуп или беспринципен. Он не глуп и не лишён принципов, значит, не он автор этого слуха.",
      premises: ["a → (g ∨ b)", "¬g ∧ ¬b"], concl: "¬a",
      legend: "a — автор слуха, g — глуп, b — беспринципен"
    },
    {
      text: "Намеченная атака удастся, только если захватить противника врасплох или же если позиции его плохо защищены. Захватить его врасплох можно, только если он беспечен. Он не будет беспечен, если его позиции плохо защищены. Значит, атака не удастся.",
      premises: ["u → (s ∨ w)", "s → c", "w → ¬c"], concl: "¬u",
      legend: "u — атака удастся, s — врасплох, w — позиции плохо защищены, c — беспечен"
    },
    {
      text: "Если мы не будем продолжать политику сохранения цен, то мы потеряем голоса фермеров. Если же мы будем продолжать эту политику, то продолжится перепроизводство, разве что мы прибегнем к контролю над производством. Без голосов фермеров нас не переизберут. Значит, если нас переизберут и мы не прибегнем к контролю над производством, то будет продолжаться перепроизводство.",
      premises: ["¬p → f", "p → (¬c → o)", "f → ¬e"], concl: "(e ∧ ¬c) → o",
      legend: "p — сохраняем цены, f — потеряем голоса, o — перепроизводство, c — контроль, e — переизберут («A, разве что B» = ¬B → A)"
    }
  ];

  G["T5.14"] = function (ctx) {
    const used = (ctx && ctx.usedT514) || new Set();
    const pool = NL_ARGUMENTS_BANK.filter((_, idx) => !used.has(idx));
    const idx = NL_ARGUMENTS_BANK.indexOf(U.pick(pool.length ? pool : NL_ARGUMENTS_BANK));
    used.add(idx);
    if (ctx) ctx.usedT514 = used;

    const item = NL_ARGUMENTS_BANK[idx];
    const ce = U.findCounterexample(item.premises, item.concl);
    const isValid = ce === null;

    const { options, correct } = U.makeOptions([
      { text: "Правильное рассуждение (заключение логически следует из посылок)", correct: isValid },
      { text: "Неправильное рассуждение (существует контрпример)", correct: !isValid },
      { text: "Нельзя определить без дополнительных сведений о реальности", correct: false }
    ], true);

    const exp = isValid
      ? `Обозначения: ${item.legend}. Формализация: посылки {${item.premises.join(", ")}}, заключение ${item.concl}. Полная проверка таблицы истинности показывает, что нет ни одной строки, где все посылки истинны, а заключение ложно. Рассуждение правильное.`
      : `Обозначения: ${item.legend}. Формализация: посылки {${item.premises.join(", ")}}, заключение ${item.concl}. Рассуждение неправильное — контрпример: ${U.formatValuation(ce.env, ce.vars)}. При этой оценке все посылки истинны (1), а заключение ложно (0).`;

    const hasPlainOr = /(^|[^а-яёa-z])или([^а-яёa-z]|$)/i.test(item.text) && !/не то и другое/i.test(item.text);
    const orNote = hasPlainOr ? " (считая обычное «или» неисключающим)" : "";

    return {
      slot: "T5.14", topicId: 5, weight: 2, multi: false,
      prompt: `Оцените правильность рассуждения${orNote}:<br><em>«${item.text}»</em>`,
      options, correct,
      explanation: exp
    };
  };

  // T5.15 (вес 3, 1 ответ) — задача о подозреваемых (проверено полным перебором!)
  G["T5.15"] = function () {
    const allCases = [
      {
        intro: "Задержаны трое: Глеб, Денис и Кирилл. Известно, что виновен <strong>ровно один</strong> из них, и правду сказал <strong>ровно один</strong>.",
        stmts: [
          "Глеб: «Это сделал не я».",
          "Денис: «Это сделал Кирилл».",
          "Кирилл: «Денис лжёт»."
        ],
        suspects: ["Глеб", "Денис", "Кирилл"],
        gender: "m",
        evalTruths: (g) => [g !== "Глеб", g === "Кирилл", g !== "Кирилл"],
        needTrue: 1
      },
      {
        intro: "Разбита ваза в гостиной. Под подозрением трое: Артур, Борис и Виктор. Виновен <strong>ровно один</strong>, а правду сказал <strong>ровно один</strong>.",
        stmts: [
          "Артур: «Вазу разбил Борис».",
          "Борис: «Артур говорит неправду».",
          "Виктор: «Вазу разбил не я»."
        ],
        suspects: ["Артур", "Борис", "Виктор"],
        gender: "m",
        evalTruths: (g) => [g === "Борис", g !== "Борис", g !== "Виктор"],
        needTrue: 1
      },
      {
        intro: "В библиотеке пропал редкий том. Подозреваемых трое: Ирина, Марина и Ольга. Виновна <strong>ровно одна</strong>, а правду сказали <strong>ровно двое</strong>.",
        stmts: [
          "Ирина: «Книгу взяла не я».",
          "Марина: «Книгу взяла Ольга».",
          "Ольга: «Книгу взяла Ирина»."
        ],
        // Ирина -> (0, 0, 1) => 1; Марина -> (1, 0, 0) => 1; Ольга -> (1, 1, 0) => 2 (ОДНОЗНАЧНО!)
        suspects: ["Ирина", "Марина", "Ольга"],
        gender: "f",
        evalTruths: (g) => [g !== "Ирина", g === "Ольга", g === "Ирина"],
        needTrue: 2
      },
      {
        intro: "Кто-то забыл запереть лабораторию. Подозреваемые: Антон, Максим и Роман. Виновен <strong>ровно один</strong>, и ровно <strong>двое</strong> сказали правду.",
        stmts: [
          "Антон: «Это был Максим».",
          "Максим: «Это был Роман».",
          "Роман: «Это был не я»."
        ],
        suspects: ["Антон", "Максим", "Роман"],
        gender: "m",
        evalTruths: (g) => [g === "Максим", g === "Роман", g !== "Роман"],
        needTrue: 2
      },
      {
        intro: "Пропал ключ от архива. Под подозрением трое: Анна, Вера и Нина. Виновна <strong>ровно одна</strong>, а правду сказала <strong>ровно одна</strong>.",
        stmts: [
          "Анна: «Ключ взяла Нина».",
          "Вера: «Ключ взяла не я».",
          "Нина: «Ключ взяла не я»."
        ],
        suspects: ["Анна", "Вера", "Нина"],
        gender: "f",
        evalTruths: (g) => [g === "Нина", g !== "Вера", g !== "Нина"],
        needTrue: 1
      }
    ];
    // Строгая проверка единственности решения прямо в коде:
    const verifiedCases = allCases.filter((c) => {
      const ws = c.suspects.filter((s) => c.evalTruths(s).filter(Boolean).length === c.needTrue);
      return ws.length === 1;
    });

    const c = U.pick(verifiedCases);
    const winners = c.suspects.filter((s) => c.evalTruths(s).filter(Boolean).length === c.needTrue);
    const winner = winners[0];
    const wordGuilty = c.gender === "f" ? "виновна" : "виновен";
    const needPhrase = c.needTrue === 1 ? "ровно одно истинное показание" : `ровно ${c.needTrue} истинных показания`;
    const tableLines = c.suspects.map((s) => {
      const ts = c.evalTruths(s);
      return `если ${wordGuilty} ${s} — показания (${ts.map((x) => (x ? "1" : "0")).join(", ")}), истинных: ${ts.filter(Boolean).length}`;
    }).join("; ");

    const { options, correct } = U.makeOptions([
      ...c.suspects.map((s) => ({ text: s, correct: s === winner })),
      { text: "Невозможно определить однозначно", correct: false }
    ]);
    return {
      slot: "T5.15", topicId: 5, weight: 3, multi: false,
      prompt: `${c.intro}<br>${c.stmts.map((x) => `• ${x}`).join("<br>")}<br>Кто виновен?`,
      options, correct,
      explanation: `Проверим все три гипотезы: ${tableLines}. Условию (${needPhrase}) удовлетворяет единственный случай: ${wordGuilty} ${winner}.`
    };
  };

  // T5.16 (вес 3, 1 ответ) — задача о принцессе и тиграх (3 двери, проверено полным перебором!)
  G["T5.16"] = function () {
    const allPuzzles = [
      {
        signs: [
          "Дверь 1: «Принцесса здесь».",
          "Дверь 2: «Принцесса не в этой комнате».",
          "Дверь 3: «Принцесса не в первой комнате»."
        ],
        eval: (p) => [p === 1, p !== 2, p !== 1],
        needTrue: 1
      },
      {
        signs: [
          "Дверь 1: «Принцесса не здесь».",
          "Дверь 2: «Принцесса здесь».",
          "Дверь 3: «На второй двери написана правда»."
        ],
        eval: (p) => [p !== 1, p === 2, p === 2],
        needTrue: 1
      },
      {
        signs: [
          "Дверь 1: «Принцесса не здесь».",
          "Дверь 2: «Принцесса не здесь».",
          "Дверь 3: «Принцесса не в первой комнате»."
        ],
        // p=1: 0,1,0 (1!) p=2: 1,0,1 (2) p=3: 1,1,1 (3)
        eval: (p) => [p !== 1, p !== 2, p !== 1],
        needTrue: 1
      },
      {
        signs: [
          "Дверь 1: «Принцесса в первой или во второй комнате».",
          "Дверь 2: «Принцесса не во второй комнате».",
          "Дверь 3: «Принцесса в третьей комнате»."
        ],
        // p=1: 1,1,0 (2); p=2: 1,0,0 (1!); p=3: 0,1,1 (2)
        eval: (p) => [p === 1 || p === 2, p !== 2, p === 3],
        needTrue: 1
      },
      {
        signs: [
          "Дверь 1: «Принцесса в первой комнате».",
          "Дверь 2: «На первой двери правда».",
          "Дверь 3: «Принцесса в третьей комнате»."
        ],
        // p=1: 1,1,0 (2); p=2: 0,0,0 (0); p=3: 0,0,1 (1!) — ОДНОЗНАЧНО: дверь 3
        eval: (p) => [p === 1, p === 1, p === 3],
        needTrue: 1
      },
      {
        signs: [
          "Дверь 1: «Принцесса в первой комнате».",
          "Дверь 2: «Принцесса не в третьей комнате».",
          "Дверь 3: «Принцесса не в первой комнате»."
        ],
        // p=1: 1,1,0 (2); p=2: 0,1,1 (2); p=3: 0,0,1 (1!) — ОДНОЗНАЧНО: дверь 3
        eval: (p) => [p === 1, p !== 3, p !== 1],
        needTrue: 1
      }
    ];
    const rooms = [1, 2, 3];
    const verified = allPuzzles.filter((pz) => rooms.filter((r) => pz.eval(r).filter(Boolean).length === pz.needTrue).length === 1);

    const z = U.pick(verified);
    const winner = rooms.filter((r) => z.eval(r).filter(Boolean).length === z.needTrue)[0];
    const check = rooms.map((r) => {
      const ts = z.eval(r);
      return `если принцесса за дверью ${r} — таблички (${ts.map((x) => (x ? "1" : "0")).join(", ")}), истинных: ${ts.filter(Boolean).length}`;
    }).join("; ");

    const { options, correct } = U.makeOptions([
      { text: "За дверью 1", correct: winner === 1 },
      { text: "За дверью 2", correct: winner === 2 },
      { text: "За дверью 3", correct: winner === 3 },
      { text: "Определить нельзя", correct: false }
    ], true);
    return {
      slot: "T5.16", topicId: 5, weight: 3, multi: false,
      prompt: `Перед путником три двери: за одной — принцесса, за двумя другими — тигры. Известно, что на табличках ровно <strong>одно</strong> утверждение истинно, а два ложны:<br>${z.signs.map((s) => `• ${s}`).join("<br>")}<br>За какой дверью находится принцесса?`,
      options, correct,
      explanation: `Перебираем все три варианта расположения принцессы: ${check}. Ровно одна истинная табличка получается только при ответе «За дверью ${winner}».`
    };
  };

  /* ==================================================================
   * ТЕМА 6. Натуральный вывод Фитча и метатеория — 6 заданий, вес = 13
   * ================================================================== */

  // T6.1 (×3, вес 2 каждый = 6, 1 ответ) — определить правило и ссылки в пропущенной строке
  const FITCH_FILL_BANK = [
    {
      rows: [
        { n: 1, depth: 0, formula: "p → q", rule: "(посылка)" },
        { n: 2, depth: 0, formula: "q → r", rule: "(посылка)", premiseEnd: true },
        { n: 3, depth: 1, formula: "p", rule: "(допущение)", premiseEnd: true },
        { n: 4, depth: 1, formula: "q", rule: "→и 1, 3" },
        { n: 5, depth: 1, formula: "r", rule: "→и 2, 4" },
        { n: 6, depth: 0, formula: "p → r", rule: "[ ? ]", highlight: true }
      ],
      ans: "→в 3–5",
      d: ["→и 3, 5", "→в 1–5", "¬в 3–5"],
      exp: "Строка 6 закрывает подвывод, начатый допущением <span class=\"formula-inline\">p</span> (строка 3) и завершённый выводом <span class=\"formula-inline\">r</span> (строка 5). Это правило введения импликации: <span class=\"formula-inline\">→в 3–5</span> (указывается диапазон строк подвывода через тире)."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "p ∧ q", rule: "(посылка)", premiseEnd: true },
        { n: 2, depth: 0, formula: "p", rule: "∧и 1" },
        { n: 3, depth: 0, formula: "q", rule: "∧и 1" },
        { n: 4, depth: 0, formula: "q ∧ p", rule: "[ ? ]", highlight: true }
      ],
      ans: "∧в 3, 2",
      d: ["∧и 1", "∧в 1", "∨в 3"],
      exp: "Формула q ∧ p получена соединением уже выведенных строк 3 (q) и 2 (p) с помощью правила введения конъюнкции: ∧в 3, 2."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "p", rule: "(посылка)", premiseEnd: true },
        { n: 2, depth: 1, formula: "¬p", rule: "(допущение)", premiseEnd: true },
        { n: 3, depth: 1, formula: "⊥", rule: "[ ? ]", highlight: true },
        { n: 4, depth: 0, formula: "¬¬p", rule: "¬в 2–3" }
      ],
      ans: "⊥в 1, 2",
      d: ["⊥и 2", "¬в 1, 2", "¬и 2"],
      exp: "Противоречие ⊥ получено из формулы p (строка 1, доступна внутри подвывода) и её отрицания ¬p (строка 2) по правилу введения противоречия: ⊥в 1, 2."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "p → q", rule: "(посылка)" },
        { n: 2, depth: 0, formula: "¬q", rule: "(посылка)", premiseEnd: true },
        { n: 3, depth: 1, formula: "p", rule: "(допущение)", premiseEnd: true },
        { n: 4, depth: 1, formula: "q", rule: "→и 1, 3" },
        { n: 5, depth: 1, formula: "⊥", rule: "⊥в 2, 4" },
        { n: 6, depth: 0, formula: "¬p", rule: "[ ? ]", highlight: true }
      ],
      ans: "¬в 3–5",
      d: ["¬и 3–5", "→в 3–5", "⊥и 5"],
      exp: "Из допущения p (строка 3) внутри подвывода получено противоречие ⊥ (строка 5). Закрывая этот подвывод, мы делаем вывод ¬p по правилу введения отрицания: ¬в 3–5."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "p", rule: "(посылка)", premiseEnd: true },
        { n: 2, depth: 0, formula: "p ∨ r", rule: "[ ? ]", highlight: true }
      ],
      ans: "∨в 1",
      d: ["∨и 1", "∧в 1", "→в 1"],
      exp: "Правило введения дизъюнкции (<span class=\"formula-inline\">∨в</span>) позволяет дописать к любой доступной формуле через знак ∨ произвольное выражение: из строки 1 (<span class=\"formula-inline\">p</span>) получаем <span class=\"formula-inline\">p ∨ r</span> по правилу введения дизъюнкции (<span class=\"formula-inline\">∨в 1</span>)."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "¬¬(p → q)", rule: "(посылка)", premiseEnd: true },
        { n: 2, depth: 0, formula: "p → q", rule: "[ ? ]", highlight: true }
      ],
      ans: "¬и 1",
      d: ["¬в 1", "→и 1", "⊥и 1"],
      exp: "Двойное отрицание ¬¬A снимается правилом исключения отрицания: ¬и 1."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "⊥", rule: "(посылка)", premiseEnd: true },
        { n: 2, depth: 0, formula: "p ∧ q", rule: "[ ? ]", highlight: true }
      ],
      ans: "⊥и 1",
      d: ["⊥в 1", "∧в 1", "∨в 1"],
      exp: "Из противоречия ⊥ можно вывести любую формулу по правилу исключения противоречия: ⊥и 1."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "p ∨ q", rule: "(посылка)" },
        { n: 2, depth: 0, formula: "p → r", rule: "(посылка)" },
        { n: 3, depth: 0, formula: "q → r", rule: "(посылка)", premiseEnd: true },
        { n: 4, depth: 1, formula: "p", rule: "(допущение)", premiseEnd: true },
        { n: 5, depth: 1, formula: "r", rule: "→и 2, 4" },
        { n: 6, depth: 1, formula: "q", rule: "(допущение)", premiseEnd: true },
        { n: 7, depth: 1, formula: "r", rule: "→и 3, 6" },
        { n: 8, depth: 0, formula: "r", rule: "[ ? ]", highlight: true }
      ],
      ans: "∨и 1, 4–5, 6–7",
      d: ["∨в 1, 4–5, 6–7", "→в 4–7", "∨и 5, 7"],
      exp: "Правило исключения дизъюнкции (<span class=\"formula-inline\">∨и</span>) требует саму дизъюнкцию (строка 1) и два подвывода к одной и той же цели <span class=\"formula-inline\">r</span>: из <span class=\"formula-inline\">p</span> (строки 4–5) и из <span class=\"formula-inline\">q</span> (строки 6–7). Итоговая ссылка: <span class=\"formula-inline\">∨и 1, 4–5, 6–7</span>."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "p", rule: "(посылка)", premiseEnd: true },
        { n: 2, depth: 1, formula: "q", rule: "(допущение)", premiseEnd: true },
        { n: 3, depth: 1, formula: "p", rule: "[ ? ]", highlight: true },
        { n: 4, depth: 0, formula: "q → p", rule: "→в 2–3" }
      ],
      ans: "итер. 1",
      d: ["∧и 1", "→в 1–2", "∨в 1"],
      exp: "Строка 1 (p) находится во внешней области и доступна внутри подвывода. Повторный перенос уже доказанной формулы внутрь подвывода называется итерацией: итер. 1."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "p → q", rule: "(посылка)" },
        { n: 2, depth: 0, formula: "q → p", rule: "(посылка)", premiseEnd: true },
        { n: 3, depth: 0, formula: "p ↔ q", rule: "[ ? ]", highlight: true }
      ],
      ans: "↔в 1, 2",
      d: ["↔и 1, 2", "→в 1, 2", "∧в 1, 2"],
      exp: "Эквивалентность p ↔ q вводится из двух встречных импликаций p → q (строка 1) и q → p (строка 2) по правилу введения эквивалентности (↔в 1, 2)."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "p ↔ q", rule: "(посылка)" },
        { n: 2, depth: 0, formula: "p", rule: "(посылка)", premiseEnd: true },
        { n: 3, depth: 0, formula: "q", rule: "[ ? ]", highlight: true }
      ],
      ans: "↔и 1, 2",
      d: ["→и 1, 2", "↔в 1, 2", "∧и 1"],
      exp: "В правиле исключения эквивалентности (<span class=\"formula-inline\">↔и</span>) из <span class=\"formula-inline\">p ↔ q</span> (строка 1) и одной из частей <span class=\"formula-inline\">p</span> (строка 2) сразу выводится другая часть <span class=\"formula-inline\">q</span>: <span class=\"formula-inline\">↔и 1, 2</span>."
    },
    {
      rows: [
        { n: 1, depth: 0, formula: "(p ∧ q) ∧ r", rule: "(посылка)", premiseEnd: true },
        { n: 2, depth: 0, formula: "p ∧ q", rule: "[ ? ]", highlight: true },
        { n: 3, depth: 0, formula: "q", rule: "∧и 2" }
      ],
      ans: "∧и 1",
      d: ["∧в 1", "∨и 1", "итер. 1"],
      exp: "Главная связка в (p ∧ q) ∧ r — правая конъюнкция ∧. Её левый конъюнкт p ∧ q выделяется правилом исключения конъюнкции: ∧и 1."
    }
  ];

  G["T6.1"] = function (ctx) {
    const used = (ctx && ctx.usedT61) || new Set();
    const pool = FITCH_FILL_BANK.filter((_, i) => !used.has(i));
    const idx = FITCH_FILL_BANK.indexOf(U.pick(pool.length ? pool : FITCH_FILL_BANK));
    used.add(idx);
    if (ctx) ctx.usedT61 = used;
    const b = FITCH_FILL_BANK[idx];
    const { options, correct } = U.makeOptions([
      { text: b.ans, correct: true },
      ...b.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T6.1", topicId: 6, weight: 2, multi: false,
      prompt: "Какое правило (и ссылки на строки) пропущено в выделенной строке <strong>[ ? ]</strong> натурального вывода в стиле Фитча?",
      stimulusHtml: U.renderFitch(b.rows),
      options, correct,
      explanation: b.exp
    };
  };

  // T6.2 (вес 3, 1 ответ) — найти ошибочную строку в готовом выводе Фитча
  G["T6.2"] = function () {
    const bank = [
      {
        rows: [
          { n: 1, depth: 0, formula: "p ∨ q", rule: "(посылка)", premiseEnd: true },
          { n: 2, depth: 0, formula: "p", rule: "∨и 1" },
          { n: 3, depth: 0, formula: "p ∨ r", rule: "∨в 2" }
        ],
        bad: 2,
        exp: "Грубая ошибка в строке 2: из дизъюнкции <span class=\"formula-inline\">p ∨ q</span> НЕЛЬЗЯ напрямую вывести <span class=\"formula-inline\">p</span> по правилу исключения дизъюнкции (<span class=\"formula-inline\">∨и</span>)! Для исключения дизъюнкции нужны два отдельных подвывода (один из <span class=\"formula-inline\">p</span> к цели, другой из <span class=\"formula-inline\">q</span> к той же цели)."
      },
      {
        rows: [
          { n: 1, depth: 0, formula: "p → q", rule: "(посылка)", premiseEnd: true },
          { n: 2, depth: 1, formula: "p", rule: "(допущение)", premiseEnd: true },
          { n: 3, depth: 1, formula: "q", rule: "→и 1, 2" },
          { n: 4, depth: 0, formula: "p → q", rule: "→в 2–3" },
          { n: 5, depth: 0, formula: "q", rule: "итер. 3" }
        ],
        bad: 5,
        exp: "Ошибка в строке 5: подвывод (строки 2–3) уже ЗАКРЫТ в строке 4. Ссылаться внутрь закрытого подвывода (на строку 3) строго запрещено."
      },
      {
        rows: [
          { n: 1, depth: 0, formula: "¬(p ∧ q)", rule: "(посылка)", premiseEnd: true },
          { n: 2, depth: 0, formula: "¬p", rule: "∧и 1" }
        ],
        bad: 2,
        exp: "Ошибка в строке 2: правило исключения конъюнкции (∧и) применяется только к самой конъюнкции (главная связка — ∧), а в строке 1 главная связка — отрицание ¬."
      },
      {
        rows: [
          { n: 1, depth: 0, formula: "p", rule: "(посылка)", premiseEnd: true },
          { n: 2, depth: 1, formula: "q", rule: "(допущение)", premiseEnd: true },
          { n: 3, depth: 1, formula: "p ∧ q", rule: "∧в 1, 2" },
          { n: 4, depth: 0, formula: "p → (p ∧ q)", rule: "→в 2–3" }
        ],
        bad: 4,
        exp: "Ошибка в строке 4: правило введения импликации (<span class=\"formula-inline\">→в 2–3</span>) закрывает допущение <span class=\"formula-inline\">q</span> (строка 2), значит в левой части импликации должно стоять <span class=\"formula-inline\">q</span> (должно получиться <span class=\"formula-inline\">q → (p ∧ q)</span>), а не <span class=\"formula-inline\">p</span>."
      },
      {
        rows: [
          { n: 1, depth: 0, formula: "p ∨ q", rule: "(посылка)" },
          { n: 2, depth: 0, formula: "p → r", rule: "(посылка)" },
          { n: 3, depth: 0, formula: "q → s", rule: "(посылка)", premiseEnd: true },
          { n: 4, depth: 1, formula: "p", rule: "(допущение)", premiseEnd: true },
          { n: 5, depth: 1, formula: "r", rule: "→и 2, 4" },
          { n: 6, depth: 1, formula: "q", rule: "(допущение)", premiseEnd: true },
          { n: 7, depth: 1, formula: "s", rule: "→и 3, 6" },
          { n: 8, depth: 0, formula: "r", rule: "∨и 1, 4–5, 6–7" }
        ],
        bad: 8,
        exp: "Ошибка в строке 8: в правиле исключения дизъюнкции (<span class=\"formula-inline\">∨и</span>) оба подвывода должны заканчиваться ОДНОЙ И ТОЙ ЖЕ формулой! Здесь первый подвывод дал <span class=\"formula-inline\">r</span> (строка 5), а второй — <span class=\"formula-inline\">s</span> (строка 7), поэтому вывести <span class=\"formula-inline\">r</span> нельзя."
      },
      {
        rows: [
          { n: 1, depth: 0, formula: "p → q", rule: "(посылка)", premiseEnd: true },
          { n: 2, depth: 1, formula: "p", rule: "(допущение)", premiseEnd: true },
          { n: 3, depth: 2, formula: "r", rule: "(допущение)", premiseEnd: true },
          { n: 4, depth: 2, formula: "q", rule: "→и 1, 2" },
          { n: 5, depth: 1, formula: "r → q", rule: "→в 3–4" },
          { n: 6, depth: 1, formula: "q", rule: "итер. 4" },
          { n: 7, depth: 0, formula: "p → q", rule: "→в 2–6" }
        ],
        bad: 6,
        exp: "Ошибка в строке 6: внутренний подвывод (строки 3–4) уже закрыт в строке 5. Ссылаться внутрь закрытого вложенного подвывода на строку 4 запрещено даже внутри внешнего подвывода."
      },
      {
        rows: [
          { n: 1, depth: 0, formula: "¬p", rule: "(посылка)", premiseEnd: true },
          { n: 2, depth: 0, formula: "p", rule: "¬и 1" }
        ],
        bad: 2,
        exp: "Ошибка в строке 2: правило исключения отрицания (<span class=\"formula-inline\">¬и</span>) снимает ДВОЙНОЕ отрицание (<span class=\"formula-inline\">¬¬A ⊢ A</span>). Из одиночного отрицания <span class=\"formula-inline\">¬p</span> получить <span class=\"formula-inline\">p</span> нельзя."
      }
    ];
    const b = U.pick(bank);
    const { options, correct } = U.makeOptions(
      b.rows.map((r) => ({ text: `Строка ${r.n}`, correct: r.n === b.bad })),
      true
    );
    return {
      slot: "T6.2", topicId: 6, weight: 3, multi: false,
      prompt: "В приведённом фрагменте натурального вывода в стиле Фитча допущена ошибка. В какой строке она находится?",
      stimulusHtml: U.renderFitch(b.rows),
      options, correct,
      explanation: b.exp
    };
  };

  // T6.3 (вес 2, 1 ответ) — выбор первой эвристики по главной связке цели
  G["T6.3"] = function () {
    const bank = [
      { goal: "⊢ (p → p) ∧ (q → q)", kind: "conj", right: "0-я эвристика: разбить цель на две части (p → p) и (q → q)", exp: "Главная связка цели — конъюнкция ∧. Значит, сначала применяем 0-ю эвристику: доказываем отдельно левую и правую части, затем соединяем по правилу введения конъюнкции (∧в)." },
      { goal: "⊢ (¬p → q) → (¬q → p)", kind: "imp", right: "1-я эвристика: допустить антецедент (¬p → q) и стремиться к (¬q → p)", exp: "Главная связка цели — импликация →. По 1-й эвристике делаем допущение левой части и доказываем правую, чтобы потом закрыть подвывод по правилу введения импликации (→в)." },
      { goal: "⊢ p ∨ ¬p", kind: "disj", right: "2-я эвристика (от противного): допустить ¬(p ∨ ¬p) и искать противоречие ⊥", exp: "Главная связка цели — дизъюнкция ∨ (не ∧ и не →). Поэтому 0-я и 1-я эвристики не подходят — применяем 2-ю эвристику (доказательство от противного)." },
      { goal: "⊢ ¬(p ∧ ¬p)", kind: "neg", right: "2-я эвристика (для отрицания): допустить (p ∧ ¬p) и получить ⊥", exp: "Главная связка цели — отрицание ¬. Допускаем формулу под отрицанием (p ∧ ¬p), сразу получаем противоречие ⊥ и закрываем подвывод по правилу введения отрицания (¬в), даже без исключения отрицания (¬и)." },
      { goal: "⊢ (p → (q → r)) → ((p ∧ q) → r)", kind: "imp", right: "1-я эвристика: допустить p → (q → r) и стремиться к (p ∧ q) → r", exp: "Главная связка формулы — внешняя импликация →. По 1-й эвристике открываем подвывод с допущением p → (q → r) и выводим правую часть, чтобы закрыть его по правилу введения импликации (→в)." },
      { goal: "⊢ (p → (q → p)) ∧ (p ∨ ¬p)", kind: "conj", right: "0-я эвристика: отдельно вывести (p → (q → p)) и (p ∨ ¬p), затем соединить по правилу введения конъюнкции (∧в)", exp: "Главная связка цели — конъюнкция ∧. Сначала доказываем каждый конъюнкт отдельно, а на последнем шаге объединяем их по правилу введения конъюнкции (∧в)." },
      { goal: "⊢ ¬(p ∨ q) → (¬p ∧ ¬q)", kind: "imp", right: "1-я эвристика: допустить ¬(p ∨ q) и стремиться к (¬p ∧ ¬q)", exp: "Главная связка — импликация → (между ¬(p ∨ q) и (¬p ∧ ¬q)). Поэтому первый шаг — допущение ¬(p ∨ q), чтобы затем закрыть подвывод по правилу введения импликации (→в)." },
      { goal: "⊢ p → (q ∨ p)", kind: "imp", right: "1-я эвристика: допустить p и доказать q ∨ p (например, по правилу введения дизъюнкции)", exp: "Главная связка — импликация →: достаточно допустить p и сразу получить q ∨ p по правилу введения дизъюнкции (∨в), затем закрыть подвывод по правилу введения импликации (→в)." },
      { goal: "⊢ (p ∧ q) → q", kind: "imp", right: "1-я эвристика: допустить (p ∧ q) и доказать q", exp: "Главная связка — импликация →. По 1-й эвристике допускаем p ∧ q, затем по правилу исключения конъюнкции (∧и) выводим q и закрываем подвывод по правилу введения импликации (→в)." },
      { goal: "⊢ (p → q) → ((q → r) → (p → r))", kind: "imp", right: "1-я эвристика: допустить (p → q) и стремиться к (q → r) → (p → r)", exp: "Главная связка — внешняя импликация →. Трижды применяем 1-ю эвристику: допускаем p → q, затем q → r, затем p, выводим r двумя применениями →и и закрываем все три подвывода по →в." },
      { goal: "⊢ (p → (q ∧ r)) → ((p → q) ∧ (p → r))", kind: "imp", right: "1-я эвристика: допустить p → (q ∧ r) и стремиться к (p → q) ∧ (p → r)", exp: "Главная связка цели — импликация →. Сначала применяем 1-ю эвристику (допускаем p → (q ∧ r)), а уже затем к оставшейся цели (p → q) ∧ (p → r) применяем 0-ю эвристику." },
      { goal: "⊢ (p ∧ q) → (q ∧ p)", kind: "imp", right: "1-я эвристика: допустить (p ∧ q) и стремиться к (q ∧ p)", exp: "Главная связка цели — импликация →. Допускаем p ∧ q, затем по ∧и получаем отдельно q и p, соединяем их по ∧в в q ∧ p и закрываем подвывод по →в." },
      { goal: "⊢ p → ((p → q) → q)", kind: "imp", right: "1-я эвристика: допустить p и стремиться к (p → q) → q", exp: "Главная связка — внешняя импликация →. Дважды применяем 1-ю эвристику (допускаем p, затем p → q), выводим q по →и и закрываем оба подвывода по →в." },
      { goal: "⊢ (p → q) → ((p → ¬q) → ¬p)", kind: "imp", right: "1-я эвристика: допустить (p → q) и стремиться к (p → ¬q) → ¬p", exp: "Главная связка — импликация →. Сначала допускаем антецедент p → q, затем p → ¬q, и только потом для оставшейся цели ¬p применяем 2-ю эвристику (допускаем p и ищем ⊥)." },
      { goal: "⊢ ¬p → (p → q)", kind: "imp", right: "1-я эвристика: допустить ¬p и стремиться к p → q", exp: "Главная связка — внешняя импликация →. Допускаем ¬p, затем p, по ⊥в получаем противоречие ⊥ и по ⊥и выводим любую формулу q." },
      { goal: "⊢ ¬(p → q) → p", kind: "imp", right: "1-я эвристика: допустить ¬(p → q) и стремиться к p", exp: "Главная связка цели — импликация →. По 1-й эвристике допускаем ¬(p → q), после чего для цели p применяем доказательство от противного." },
      { goal: "⊢ ((p ∧ q) → p) ∧ ((p ∧ q) → q)", kind: "conj", right: "0-я эвристика: отдельно вывести (p ∧ q) → p и (p ∧ q) → q, затем соединить по правилу введения конъюнкции (∧в)", exp: "Главная связка цели — конъюнкция ∧. По 0-й эвристике доказываем обе импликации порознь и соединяем их по ∧в." },
      { goal: "⊢ (p → q) ∨ (q → p)", kind: "disj", right: "2-я эвристика (от противного): допустить ¬((p → q) ∨ (q → p)) и искать противоречие ⊥", exp: "Главная связка цели — дизъюнкция ∨ (не ∧ и не →). Поэтому 0-я и 1-я эвристики не подходят — применяем доказательство от противного." },
      { goal: "⊢ ¬(p ↔ ¬p)", kind: "neg", right: "2-я эвристика (для отрицания): допустить (p ↔ ¬p) и получить ⊥", exp: "Главная связка цели — отрицание ¬. Допускаем (p ↔ ¬p), выводим противоречие ⊥ и закрываем подвывод по правилу введения отрицания (¬в)." },
      { goal: "⊢ ¬(¬p ∧ ¬¬p)", kind: "neg", right: "2-я эвристика (для отрицания): допустить (¬p ∧ ¬¬p) и получить ⊥", exp: "Главная связка цели — отрицание ¬. Допускаем (¬p ∧ ¬¬p), из обеих частей по ∧и и ⊥в сразу получаем ⊥ и закрываем подвывод по ¬в." }
    ];
    // Сбалансированный выбор: сначала равновероятно выбираем тип главной связки, затем формулу внутри категории
    const chosenKind = U.pick(["conj", "imp", "disj", "neg"]);
    const b = U.pick(bank.filter((item) => item.kind === chosenKind));
    const distrTemplates = {
      conj: "0-я эвристика: разбить цель на две части и соединить по правилу введения конъюнкции (∧в)",
      imp: "1-я эвристика: допустить антецедент и стремиться к консеквенту (правило введения импликации, →в)",
      disj: "2-я эвристика (от противного): допустить отрицание цели и искать противоречие ⊥",
      neg: "2-я эвристика (для отрицания): допустить формулу под знаком ¬ и получить противоречие ⊥"
    };
    const otherKinds = Object.keys(distrTemplates).filter((k) => k !== b.kind);
    const { options, correct } = U.makeOptions([
      { text: b.right, correct: true },
      ...otherKinds.map((k) => ({ text: distrTemplates[k], correct: false }))
    ]);
    return {
      slot: "T6.3", topicId: 6, weight: 2, multi: false,
      prompt: `Какую <strong>первую</strong> эвристику поиска вывода следует выбрать, чтобы доказать теорему:<div class="formula-box" style="margin-top:8px;">${b.goal}</div>`,
      options, correct,
      explanation: b.exp
    };
  };

  // T6.4 (вес 2, 1 ответ) — семантическая корректность и полнота исчисления
  G["T6.4"] = function () {
    const bank = [
      {
        prompt: "Что утверждает теорема о <strong>семантической корректности</strong> натурального исчисления?",
        ans: "Все доказуемые в исчислении формулы являются общезначимыми (⊢ A ⇒ ⊨ A)",
        d: [
          "Все общезначимые формулы доказуемы в исчислении (⊨ A ⇒ ⊢ A)",
          "В исчислении не существует ни одной случайной формулы",
          "Любое противоречие можно доказать без посылок"
        ],
        exp: "Семантическая корректность (непротиворечивость относительно семантики) гарантирует, что наши правила не врут: всё, что можно вывести (⊢ A), действительно общезначимо (⊨ A)."
      },
      {
        prompt: "Что утверждает теорема о <strong>семантической полноте</strong> натурального исчисления?",
        ans: "Все общезначимые формулы доказуемы в исчислении (⊨ A ⇒ ⊢ A)",
        d: [
          "Все доказуемые в исчислении формулы являются общезначимыми (⊢ A ⇒ ⊨ A)",
          "Любая выполнимая формула доказуема без посылок",
          "Для каждого вывода существует только один способ записи"
        ],
        exp: "Семантическая полнота означает достаточность наших правил: любую общезначимую формулу (тавтологию, ⊨ A) обязательно можно вывести в исчислении (⊢ A)."
      },
      {
        prompt: "Какому свойству исчисления соответствует запись <span class=\"formula-inline\">⊢ A ⇒ ⊨ A</span>?",
        ans: "Семантическая корректность (всё выводимое общезначимо)",
        d: [
          "Семантическая полнота (всё общезначимое выводимо)",
          "Независимость системы аксиом",
          "Разрешимость проблемы останова"
        ],
        exp: "Стрелка идёт от выводимости (⊢ A) к общезначимости (⊨ A): это определение семантической корректности."
      },
      {
        prompt: "Какому свойству исчисления соответствует запись <span class=\"formula-inline\">⊨ A ⇒ ⊢ A</span>?",
        ans: "Семантическая полнота (всё общезначимое выводимо)",
        d: [
          "Семантическая корректность (всё выводимое общезначимо)",
          "Синтаксическая противоречивость",
          "Двойственность логических связок"
        ],
        exp: "Стрелка идёт от семантической истинности (⊨ A) к синтаксической выводимости (⊢ A): это определение семантической полноты."
      }
    ];
    const q = U.pick(bank);
    const { options, correct } = U.makeOptions([
      { text: q.ans, correct: true },
      ...q.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T6.4", topicId: 6, weight: 2, multi: false,
      prompt: q.prompt,
      options, correct,
      explanation: q.exp
    };
  };

  /* ==================================================================
   * ТЕМА 7. Логика предикатов и аналитические таблицы — 9 заданий, вес = 19
   * ================================================================== */

  // T7.1 (вес 1, 1 ответ) — интерпретация предиката / местность / константа
  G["T7.1"] = function () {
    const bank = [
      {
        prompt: "Чем является интерпретация <span class=\"formula-inline\">I(P)</span> одноместного предиката <span class=\"formula-inline\">P</span> на непустой области <span class=\"formula-inline\">M</span>?",
        ans: "Некоторое подмножество области интерпретации: I(P) ⊆ M",
        d: [
          "Один конкретный элемент области интерпретации: I(P) ∈ M",
          "Истинностное значение (0 или 1), не зависящее от M",
          "Множество всех подмножеств M целиком: I(P) = 𝒫(M)"
        ],
        exp: "Одноместный предикат выражает свойство объектов. Его интерпретация I(P) — это множество всех тех элементов из M, которые этим свойством обладают, то есть подмножество I(P) ⊆ M."
      },
      {
        prompt: "Какова местность предиката <span class=\"formula-inline\">L</span> в записи <span class=\"formula-inline\">∀x ∃y L(x, y)</span> («каждый любит кого-то»)?",
        ans: "Двухместный (бинарный) предикат",
        d: ["Одноместный (унарный) предикат", "Трёхместный предикат", "Пропозициональная переменная"],
        exp: "В выражении L(x, y) два аргумента (x и y), значит предикат L двухместный (бинарный): его интерпретация — множество упорядоченных пар I(L) ⊆ M × M."
      },
      {
        prompt: "Чем является интерпретация <span class=\"formula-inline\">I(B)</span> трёхместного предиката <span class=\"formula-inline\">B(x, y, z)</span> («y лежит между x и z») на области <span class=\"formula-inline\">M</span>?",
        ans: "Подмножество упорядоченных троек: I(B) ⊆ M × M × M",
        d: ["Подмножество самой области: I(B) ⊆ M", "Отдельный элемент области: I(B) ∈ M", "Пара множеств без учёта порядка аргументов"],
        exp: "Трёхместный предикат задаёт отношение между тремя объектами в заданном порядке, поэтому его интерпретация — подмножество декартова куба M³ = M × M × M."
      },
      {
        prompt: "Чем является интерпретация индивидной константы <span class=\"formula-inline\">I(a)</span> в модели с областью интерпретации <span class=\"formula-inline\">M</span>?",
        ans: "Конкретный элемент области: I(a) ∈ M",
        d: ["Подмножество области: I(a) ⊆ M", "Бинарное отношение на M", "Логическая связка"],
        exp: "Индивидная константа (имя объекта, например «Сократ» или «число 2») всегда интерпретируется как один конкретный элемент области M: I(a) ∈ M."
      }
    ];
    const q = U.pick(bank);
    const { options, correct } = U.makeOptions([
      { text: q.ans, correct: true },
      ...q.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T7.1", topicId: 7, weight: 1, multi: false,
      prompt: q.prompt,
      options, correct,
      explanation: q.exp
    };
  };

  // T7.2 (вес 1, 1 ответ) — отличие логики 1-го порядка от 2-го порядка
  G["T7.2"] = function () {
    const bank = [
      {
        prompt: "Чем логика предикатов <strong>первого порядка</strong> отличается от логики <strong>второго порядка</strong>?",
        ans: "В логике второго порядка кванторы могут связывать предикатные переменные (например, ∀P), а в первой — только индивидные",
        d: [
          "В логике второго порядка разрешены только два квантора, а в первой — один",
          "В логике первого порядка нельзя использовать двухместные предикаты",
          "В логике второго порядка область интерпретации обязана быть пустой"
        ],
        exp: "В логике первого порядка кванторы ∀ и ∃ пробегают только по объектам (индивидным переменным x, y, z). Только в логике второго порядка можно «квантифицировать» сами свойства и отношения (∀P, ∃R)."
      },
      {
        prompt: "Какая из приведённых формул относится к <strong>логике второго порядка</strong> (недопустима в логике первого порядка)?",
        ans: "∀P (P(a) ↔ P(b))",
        d: ["∀x (P(x) → Q(x))", "∀x ∃y R(x, y)", "∃x (A(x) ∧ ¬B(x))"],
        exp: "В формуле ∀P (P(a) ↔ P(b)) квантор ∀ связывает предикатную переменную P («для любого свойства P…»). В логике первого порядка кванторы можно ставить только перед индивидными переменными (x, y, z)."
      },
      {
        prompt: "Какое ограничение действует на кванторы ∀ и ∃ в классической логике предикатов <strong>первого порядка</strong>?",
        ans: "Они могут связывать только индивидные переменные (обозначающие объекты области M)",
        d: [
          "Они могут связывать только константы (a, b, c)",
          "Кванторы нельзя вкладывать друг в друга",
          "Квантор ∀ разрешён только для одноместных предикатов"
        ],
        exp: "В КЛП первого порядка кванторы могут связывать только индивидные переменные, пробегающие объекты области M (а не предикаты или свойства), — отсюда и название «первый порядок»."
      }
    ];
    const q = U.pick(bank);
    const { options, correct } = U.makeOptions([
      { text: q.ans, correct: true },
      ...q.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T7.2", topicId: 7, weight: 1, multi: false,
      prompt: q.prompt,
      options, correct,
      explanation: q.exp
    };
  };

  // T7.3 (вес 2, 1 ответ) — порядок кванторов (∀x∃y vs ∃y∀x) и скобки области действия
  G["T7.3"] = function () {
    const bank = [
      {
        ru: "«У каждого числа есть число, которое строго больше него» (область — числа; G(y, x) — «y > x»)",
        right: "∀x ∃y G(y, x)",
        d: ["∃y ∀x G(y, x)", "∀x ∀y G(y, x)", "∃x ∃y G(y, x)"],
        exp: "Здесь G(y, x) означает «y > x». Для КАЖДОГО x существует СВОЁ y (которое зависит от x), поэтому порядок кванторов — сначала ∀x, потом ∃y."
      },
      {
        ru: "«Существует хотя бы один человек, который уважает всех» (область — люди; R(x, y) — «x уважает y»)",
        right: "∃x ∀y R(x, y)",
        d: ["∀y ∃x R(x, y)", "∀x ∃y R(x, y)", "∀x ∀y R(x, y)"],
        exp: "Здесь R(x, y) означает «x уважает y». Сначала фиксируем общего человека x (∃x), а потом утверждаем, что он уважает любого y (∀y)."
      },
      {
        ru: "«Существует хотя бы одна общая книга, которую прочитал каждый студент» (x — студенты, y — книги; B(x, y) — «x прочитал y»)",
        right: "∃y ∀x B(x, y)",
        d: ["∀x ∃y B(x, y)", "∃x ∀y B(x, y)", "∀y ∃x B(x, y)"],
        exp: "Речь об общей для всех книге y, поэтому квантор ∃y стоит снаружи, а затем ∀x утверждает, что каждый студент x прочитал именно её: ∃y ∀x B(x, y)."
      },
      {
        ru: "«Каждый студент прочитал хотя бы одну книгу» (x — студенты, y — книги; B(x, y) — «x прочитал y»)",
        right: "∀x ∃y B(x, y)",
        d: ["∃y ∀x B(x, y)", "∀x ∀y B(x, y)", "∃x ∃y B(x, y)"],
        exp: "У каждого студента x книга y может быть своя, поэтому сначала идёт ∀x, а потом ∃y: ∀x ∃y B(x, y)."
      },
      {
        ru: "«Некоторые любят всех» (область — люди; L(x, y) — «x любит y»)",
        right: "∃x ∀y L(x, y)",
        d: ["∀x ∃y L(x, y)", "∀x ∀y L(x, y)", "∃x ∃y L(x, y)"],
        exp: "Сначала утверждается существование хотя бы одного такого человека x (∃x), а затем — что он любит всех людей y (∀y): ∃x ∀y L(x, y)."
      },
      {
        ru: "«Все любят кого-то» в смысле «у каждого есть тот, кого он любит» (область — люди; L(x, y) — «x любит y»)",
        right: "∀x ∃y L(x, y)",
        d: ["∃y ∀x L(x, y)", "∀x ∀y L(x, y)", "∃x ∀y L(x, y)"],
        exp: "При прочтении «у каждого есть кто-то свой» для каждого x находится свой y (зависит от x), поэтому порядок кванторов — ∀x ∃y L(x, y)."
      },
      {
        ru: "«Некоторых никто не любит» (область — люди; L(x, y) — «x любит y»)",
        right: "∃x ∀y ¬L(y, x)",
        d: ["∀x ∃y ¬L(y, x)", "∃x ∀y ¬L(x, y)", "∀x ∀y ¬L(y, x)"],
        exp: "Существует человек x (∃x), которого не любит никто y (∀y ¬L(y, x)). Обратите внимание на порядок аргументов: L(y, x) означает «y любит x»."
      }
    ];
    const b = U.pick(bank);
    const { options, correct } = U.makeOptions([
      { text: b.right, correct: true },
      ...b.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T7.3", topicId: 7, weight: 2, multi: false,
      prompt: `Выберите точную формализацию предложения ${b.ru} на языке логики предикатов:`,
      options, correct,
      explanation: b.exp
    };
  };

  // T7.4 (вес 2, 1 ответ) — формализация «Все друзья X уважают Y» и др.
  G["T7.4"] = function () {
    const bank = [
      {
        ru: "«Все друзья Анны уважают Бориса»",
        legend: "F(x, y) — «x дружит с y», R(x, y) — «x уважает y», a — Анна, b — Борис",
        right: "∀x (F(x, a) → R(x, b))",
        d: ["∀x (F(x, a) ∧ R(x, b))", "∃x (F(x, a) → R(x, b))", "∀x (R(x, b) → F(x, a))"],
        exp: "Высказывание типа «все S суть P» в КЛП всегда записывается через импликацию ∀x (Sx → Px). Здесь S — «дружит с Анной» F(x, a), P — «уважает Бориса» R(x, b)."
      },
      {
        ru: "«Некоторые студенты кружка читали книгу Платона»",
        legend: "Sx — «x студент кружка», Cx — «x читал книгу Платона»",
        right: "∃x (Sx ∧ Cx)",
        d: ["∃x (Sx → Cx)", "∀x (Sx ∧ Cx)", "∀x (Sx → Cx)"],
        exp: "Высказывание типа «некоторые S суть P» записывается через конъюнкцию ∃x (Sx ∧ Cx). Запись ∃x (Sx → Cx) — классическая ловушка: она истинна даже тогда, когда нет ни одного студента!"
      },
      {
        ru: "«Ни один логик не верит в невозможные гипотезы»",
        legend: "Lx — «x логик», Hx — «x верит в невозможные гипотезы»",
        right: "∀x (Lx → ¬Hx)",
        d: ["∀x (Lx ∧ ¬Hx)", "¬∀x (Lx → Hx)", "∃x (Lx → ¬Hx)"],
        exp: "Общеотрицательное суждение «ни один S не есть P» записывается как ∀x (Sx → ¬Px) (эквивалентно ¬∃x (Sx ∧ Px)). Запись ∀x (Lx ∧ ¬Hx) ошибочно утверждала бы, что вообще все объекты в мире — логики."
      },
      {
        ru: "«Некоторые участники семинара не сдали работу»",
        legend: "Ux — «x участник семинара», Wx — «x сдал работу»",
        right: "∃x (Ux ∧ ¬Wx)",
        d: ["∃x (Ux → ¬Wx)", "∀x (Ux → ¬Wx)", "∃x (Ux ∧ Wx)"],
        exp: "Частноотрицательное суждение «некоторые S не суть P» всегда записывается через конъюнкцию: ∃x (Ux ∧ ¬Wx)."
      },
      {
        ru: "«Если Боря умный, то все умные»",
        legend: "область — люди; U(x) — «x умный», b — Боря",
        right: "U(b) → ∀x U(x)",
        d: ["∀x (U(b) ∧ U(x))", "∀x U(x) → U(b)", "∃x (U(b) ∧ U(x))"],
        exp: "Здесь антецедент — конкретное утверждение U(b), а консеквент — «все умные» (∀x U(x)). Запись ∀x U(x) → U(b) переворачивает условие, а варианты с ∧ вообще не являются импликациями. (По законам КЛП форма U(b) → ∀x U(x) равносильна ∀x (U(b) → U(x)), поскольку x не входит свободно в U(b).)"
      },
      {
        ru: "«Если Аня не красивая, то тогда никто не красивый»",
        legend: "область — люди; K(x) — «x красивый», a — Аня",
        right: "¬K(a) → ∀x ¬K(x)",
        d: ["¬K(a) → ¬∀x K(x)", "K(a) → ∀x ¬K(x)", "¬(K(a) → ∀x K(x))"],
        exp: "«Никто не красивый» записывается как ∀x ¬K(x) (или равносильно ¬∃x K(x)), а не как ¬∀x K(x) («не все красивые»). Кроме того, условие начинается с отрицания ¬K(a), поэтому вариант K(a) → ∀x ¬K(x) также неверен. Правильный перевод — ¬K(a) → ∀x ¬K(x)."
      },
      {
        ru: "«Кое-кто и умён, и красив»",
        legend: "область — люди; Ux — «x умный», Kx — «x красивый»",
        right: "∃x (Ux ∧ Kx)",
        d: ["∃x (Ux → Kx)", "∀x (Ux ∧ Kx)", "∃x Ux ∧ ∃x Kx"],
        exp: "Нужен один и тот же человек, который одновременно и умён, и красив — поэтому ∃x (Ux ∧ Kx). Запись ∃x Ux ∧ ∃x Kx говорит лишь, что есть кто-то умный и (возможно другой) кто-то красивый."
      },
      {
        ru: "«Все друзья Бори любят Аню»",
        legend: "F(x, y) — «x друг y», L(x, y) — «x любит y», a — Аня, b — Боря",
        right: "∀x (F(x, b) → L(x, a))",
        d: ["∀x (F(x, b) ∧ L(x, a))", "∃x (F(x, b) → L(x, a))", "∀x (L(x, a) → F(x, b))"],
        exp: "Высказывание «все S суть P» переводится через импликацию ∀x (Sx → Px): для любого x, если x дружит с Борей, то x любит Аню."
      },
      {
        ru: "«Некоторые Анины подруги любят Борю»",
        legend: "D(x, y) — «x подруга y», L(x, y) — «x любит y», a — Аня, b — Боря",
        right: "∃x (D(x, a) ∧ L(x, b))",
        d: ["∃x (D(x, a) → L(x, b))", "∀x (D(x, a) → L(x, b))", "∃x (D(x, a) ∧ L(b, x))"],
        exp: "Частное утверждение «некоторые S суть P» переводится через конъюнкцию ∃x (D(x, a) ∧ L(x, b)). В L(b, x) перепутано направление отношения (получилось бы «Боря любит её»)."
      },
      {
        ru: "«Всех подруг Ани любят какие-то друзья Бори»",
        legend: "D(x, y) — «x подруга y», F(x, y) — «x друг y», L(x, y) — «x любит y», a — Аня, b — Боря",
        right: "∀x (D(x, a) → ∃y (F(y, b) ∧ L(y, x)))",
        d: ["∃y (F(y, b) ∧ ∀x (D(x, a) → L(y, x)))", "∀x (D(x, a) ∧ ∃y (F(y, b) → L(y, x)))", "∀x (D(x, a) → ∀y (F(y, b) → L(y, x)))"],
        exp: "У каждой подруги Ани (∀x (D(x, a) → …)) может быть свой поклонник среди друзей Бори (∃y (F(y, b) ∧ L(y, x))). Вынос ∃y наружу ошибочно утверждал бы, что один и тот же друг Бори любит всех подруг сразу."
      },
      {
        ru: "«Все красивые люди — умные»",
        legend: "область — люди; Kx — «x красивый», Ux — «x умный»",
        right: "∀x (Kx → Ux)",
        d: ["∀x (Kx ∧ Ux)", "∃x (Kx → Ux)", "∀x (Ux → Kx)"],
        exp: "Общеутвердительное суждение «все S суть P» всегда записывается через импликацию ∀x (Kx → Ux). В ∀x (Ux → Kx) перепутаны субъект и предикат («все умные — красивые»)."
      },
      {
        ru: "«Боря любит себя и Анину подругу»",
        legend: "D(x, y) — «x подруга y», L(x, y) — «x любит y», a — Аня, b — Боря",
        right: "L(b, b) ∧ ∃x (D(x, a) ∧ L(b, x))",
        d: ["L(b, b) ∧ ∀x (D(x, a) → L(b, x))", "L(b, b) ∧ ∃x (D(x, a) → L(b, x))", "L(b, b) ∧ ∃x (D(x, a) ∧ L(x, b))"],
        exp: "«Любит себя» — это L(b, b), а «любит (какую-то) Анину подругу» — экзистенциальное утверждение с конъюнкцией: ∃x (D(x, a) ∧ L(b, x)). В L(x, b) перепутано направление отношения."
      }
    ];
    const b = U.pick(bank);
    const { options, correct } = U.makeOptions([
      { text: b.right, correct: true },
      ...b.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T7.4", topicId: 7, weight: 2, multi: false,
      prompt: `Формализуйте высказывание ${b.ru} (${b.legend}):`,
      options, correct,
      explanation: b.exp
    };
  };

  // T7.5 (вес 2, 1 ответ) — условное предложение и скобки области действия квантора
  G["T7.5"] = function () {
    const bank = [
      {
        prompt: "Как верно записать предложение: <em>«Если все студенты подготовились, то преподаватель доволен»</em> (область — студенты; <span class=\"formula-inline\">Sx</span> — «x подготовился», <span class=\"formula-inline\">P</span> — «преподаватель доволен»; обратите внимание на скобки!)?",
        ans: "∀x Sx → P",
        d: ["∀x (Sx → P)", "∃x (Sx ∧ P)", "∀x (Sx ∧ P)"],
        exp: "Квантор ∀x относится ТОЛЬКО к антецеденту («все студенты подготовились»), поэтому он закрывается до импликации: (∀x Sx) → P, или без скобок ∀x Sx → P. А запись ∀x (Sx → P) эквивалентна ∃x Sx → P («если хоть один студент подготовился, то преподаватель доволен») — это совсем другой смысл!"
      },
      {
        prompt: "Как верно записать предложение: <em>«Если существует хоть одна ошибка, то программа завершится сбоем»</em> (<span class=\"formula-inline\">Ex</span> — «x является ошибкой», <span class=\"formula-inline\">F</span> — «программа завершится сбоем»)?",
        ans: "∃x Ex → F",
        d: ["∃x (Ex → F)", "∀x (Ex ∧ F)", "∃x (Ex ∧ F)"],
        exp: "Антецедент — замкнутое высказывание «существует хотя бы одна ошибка» (∃x Ex). Поэтому верная запись — (∃x Ex) → F, то есть ∃x Ex → F. Запись ∃x (Ex → F) ложно срабатывает, если существует любой объект без ошибки (а по законам КЛП она эквивалентна ∀x Ex → F), а ∀x (Ex ∧ F) и ∃x (Ex ∧ F) вообще не являются условными высказываниями."
      },
      {
        prompt: "В каком варианте область действия квантора <span class=\"formula-inline\">∀x</span> охватывает <strong>всю</strong> импликацию целиком (переменная x связана в обеих частях)?",
        ans: "∀x (Px → Qx)",
        d: ["∀x Px → Qx", "(∀x Px) → Q", "∃x Px → ∀y Qy"],
        exp: "В записи ∀x (Px → Qx) скобки распространяют действие квантора ∀x на обе части импликации. В записи ∀x Px → Qx второе вхождение x остаётся свободным."
      }
    ];
    const q = U.pick(bank);
    const { options, correct } = U.makeOptions([
      { text: q.ans, correct: true },
      ...q.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T7.5", topicId: 7, weight: 2, multi: false,
      prompt: q.prompt,
      options, correct,
      explanation: q.exp
    };
  };

  // T7.6 (вес 3, мн. выбор) — законы КЛП vs ложные двойники (с контрмоделями на M = {a, b}!)
  G["T7.6"] = function () {
    const bank = [
      { text: "¬∀x A(x) ↔ ∃x ¬A(x)", correct: true, why: "¬∀x A(x) ↔ ∃x ¬A(x) (закон отрицания квантора всеобщности)" },
      { text: "¬∃x A(x) ↔ ∀x ¬A(x)", correct: true, why: "¬∃x A(x) ↔ ∀x ¬A(x) (закон отрицания квантора существования)" },
      { text: "∀x (A(x) ∧ B(x)) ↔ (∀x A(x) ∧ ∀x B(x))", correct: true, why: "∀x (A(x) ∧ B(x)) ↔ (∀x A(x) ∧ ∀x B(x)) (дистрибутивность ∀ относительно ∧)" },
      { text: "∃x (A(x) ∨ B(x)) ↔ (∃x A(x) ∨ ∃x B(x))", correct: true, why: "∃x (A(x) ∨ B(x)) ↔ (∃x A(x) ∨ ∃x B(x)) (дистрибутивность ∃ относительно ∨)" },
      { text: "∃y ∀x R(x, y) → ∀x ∃y R(x, y)", correct: true, why: "∃y ∀x R(x, y) → ∀x ∃y R(x, y) (если есть общий для всех y, то у каждого x он тем более найдётся)" },
      { text: "∀x ∃y R(x, y) → ∃y ∀x R(x, y)", correct: false, why: "∀x ∃y R(x, y) → ∃y ∀x R(x, y) опровергается на M = {a, b} при I(R) = {(a, b), (b, a)}" },
      { text: "∀x (A(x) ∨ B(x)) → (∀x A(x) ∨ ∀x B(x))", correct: false, why: "∀x (A(x) ∨ B(x)) → (∀x A(x) ∨ ∀x B(x)) опровергается на M = {a, b} при I(A) = {a}, I(B) = {b}" },
      { text: "(∃x A(x) ∧ ∃x B(x)) → ∃x (A(x) ∧ B(x))", correct: false, why: "(∃x A(x) ∧ ∃x B(x)) → ∃x (A(x) ∧ B(x)) опровергается на M = {a, b} при I(A) = {a}, I(B) = {b}" }
    ];
    const pickedTrue = U.sample(bank.filter((o) => o.correct), 3);
    const pickedFalse = U.sample(bank.filter((o) => !o.correct), 3);
    const picked = pickedTrue.concat(pickedFalse);
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T7.6", topicId: 7, weight: 3, multi: true,
      prompt: "Отметьте все формулы, которые являются <strong>законами логики предикатов</strong> (общезначимыми формулами).",
      options, correct,
      explanation: `Общезначимые законы среди вариантов: ${pickedTrue.map((o) => o.why).join("; ")}. Контрмодели для необщезначимых формул: ${pickedFalse.map((o) => o.why).join("; ")}.`
    };
  };

  // T7.7 (вес 2, мн. выбор) — для каких формул в аналитической таблице нужна НОВАЯ константа
  G["T7.7"] = function () {
    const bank = [
      {
        prompt: "Для раскрытия каких формул в аналитической таблице обязательно требуется подставить <strong>новую константу</strong>, которой ещё не было выше на ветви?",
        raw: [
          { text: "∃x A(x)", correct: true },
          { text: "¬∀x A(x)", correct: true },
          { text: "∀x A(x)", correct: false },
          { text: "¬∃x A(x)", correct: false }
        ],
        exp: "Правила существования — ∃x A(x) и ¬∀x A(x) — вводят нового свидетеля <span class=\"formula-inline\">c</span>, поэтому константа ОБЯЗАНА быть новой (нельзя использовать константу, уже встречавшуюся выше на ветви; правило применяется к формуле 1 раз). А вот правила всеобщности — ∀x A(x) и ¬∃x A(x) — применяются к любой константе на ветви и могут применяться многократно."
      },
      {
        prompt: "Какие формулы в аналитической таблице раскрываются с <strong>подстановкой любой уже имеющейся</strong> на ветви константы (и допускают повторное применение)?",
        raw: [
          { text: "∀x P(x)", correct: true },
          { text: "¬∃x P(x)", correct: true },
          { text: "∃x P(x)", correct: false },
          { text: "¬∀x P(x)", correct: false }
        ],
        exp: "Универсальные формулы ∀x P(x) и ¬∃x P(x) (равносильная ∀x ¬P(x)) говорят обо ВСЕХ объектах области, поэтому их можно применять к каждой константе, уже появившейся на ветви. Правила ∃ и ¬∀ требуют строго новой константы."
      }
    ];
    const q = U.pick(bank);
    const { options, correct } = U.makeOptions(q.raw);
    return {
      slot: "T7.7", topicId: 7, weight: 2, multi: true,
      prompt: q.prompt,
      options, correct,
      explanation: q.exp
    };
  };

  // T7.8 (вес 3, 1 ответ) — следующая допустимая строка аналитической таблицы
  G["T7.8"] = function () {
    const bank = [
      {
        stem: [
          { n: 1, formula: "∀x (Px → Qx)", ref: "" },
          { n: 2, formula: "∃x Px", ref: "" },
          { n: 3, formula: "Pa", ref: "(2)" }
        ],
        opts: [
          { text: "4.  Pa → Qa   (1)", correct: true },
          { text: "4.  Pb → Qb   (1) — обязательно с новой константой b", correct: false },
          { text: "4.  Pb   (2) — повторно с новой константой", correct: false },
          { text: "4.  Qa   (1) — сразу вывод следствия", correct: false }
        ],
        exp: "Сначала раскрыли ∃x Px (строка 2), введя свежую константу <span class=\"formula-inline\">a</span> (строка 3). Теперь раскрываем универсальную формулу ∀x (Px → Qx) из строки 1, подставляя уже имеющуюся константу <span class=\"formula-inline\">a</span> — получаем 4. Pa → Qa (1)."
      },
      {
        stem: [
          { n: 1, formula: "∀x (Ax ∧ Bx)", ref: "" },
          { n: 2, formula: "¬∀x Bx", ref: "" }
        ],
        opts: [
          { text: "3.  ¬Ba   (2) — сначала раскрываем ¬∀ с новой константой a", correct: true },
          { text: "3.  Aa ∧ Ba   (1), затем 4. ¬Ba   (2) с той же константой a", correct: false },
          { text: "3.  Ba   (2) — без знака отрицания", correct: false },
          { text: "3.  ¬Aa   (1) — отрицаем антецедент", correct: false }
        ],
        exp: "Хорошая стратегия — сначала раскрывать экзистенциальные формулы (∃ и ¬∀), чтобы ввести свежую константу <span class=\"formula-inline\">a</span> в строке 3: ¬Ba (2). Потом к этой же константе <span class=\"formula-inline\">a</span> можно применить универсальную формулу 1."
      },
      {
        stem: [
          { n: 1, formula: "¬(Pa ∨ Qb)", ref: "" },
          { n: 2, formula: "Pa", ref: "" }
        ],
        opts: [
          { text: "3.  ¬Pa  и  4.  ¬Qb  (в один столбик, без ветвления)   (1)", correct: true },
          { text: "Ветвление на ¬Pa и ¬Qb   (1)", correct: false },
          { text: "3.  Pa  и  4.  ¬Qb   (1)", correct: false },
          { text: "Ветвление на Pa и Qb   (1)", correct: false }
        ],
        exp: "Отрицание дизъюнкции ¬(Pa ∨ Qb) равносильно ¬Pa ∧ ¬Qb — это α-правило (не ветвится!): обе формулы ¬Pa и ¬Qb записываются друг под другом в один столбик."
      }
    ];
    const b = U.pick(bank);
    const { options, correct } = U.makeOptions(b.opts);
    return {
      slot: "T7.8", topicId: 7, weight: 3, multi: false,
      prompt: "Дано начало аналитической таблицы (формат <em>Tree Proof Generator</em>). Какой шаг является верным и наиболее разумным продолжением?",
      stimulusHtml: U.renderTableau(b.stem),
      options, correct,
      explanation: b.exp
    };
  };

  // T7.9 (вес 3, 1 ответ) — найти ошибочную строку в аналитической таблице
  G["T7.9"] = function () {
    const bank = [
      {
        stem: [
          { n: 1, formula: "∃x Px", ref: "" },
          { n: 2, formula: "∃x ¬Px", ref: "" },
          { n: 3, formula: "Pa", ref: "(1)" },
          { n: 4, formula: "¬Pa", ref: "(2)" },
          { n: "", formula: "×", ref: "3, 4" }
        ],
        bad: "4",
        opts: ["1", "2", "3", "4"],
        exp: "Классическая ошибка в строке 4: формула ∃x ¬Px (строка 2) требует НОВОЙ константы (например, <span class=\"formula-inline\">b</span>), которой ещё не было на ветви! Подставлять уже занятую константу <span class=\"formula-inline\">a</span> (введённую в строке 3) строго запрещено — иначе мы ложно «закроем» выполнимое множество."
      },
      {
        stem: [
          { n: 1, formula: "¬∀x Qx", ref: "" },
          { n: 2, formula: "Qa", ref: "" },
          { n: 3, formula: "¬Qa", ref: "(1)" },
          { n: "", formula: "×", ref: "2, 3" }
        ],
        bad: "3",
        opts: ["1", "2", "3"],
        exp: "Ошибка в строке 3: формула ¬∀x Qx (равносильна ∃x ¬Qx) при раскрытии обязана ввести НОВУЮ константу, отличную от уже присутствующей на ветви константы <span class=\"formula-inline\">a</span> (строка 2)."
      },
      {
        stem: [
          { n: 1, formula: "∀x (Ax → Bx)", ref: "" },
          { n: 2, formula: "Aa", ref: "" },
          { n: 3, formula: "Aa → Ba", ref: "(1)" }
        ],
        branches: [
          { rows: [{ n: 4, formula: "Aa", ref: "(3)" }] },
          { rows: [{ n: 5, formula: "Ba", ref: "(3)" }] }
        ],
        bad: "4",
        opts: ["2", "3", "4", "5"],
        exp: "Ошибка в строке 4: при ветвлении импликации Aa → Ba (строка 3) на левой ветви должно стоять <strong>отрицание</strong> антецедента (<span class=\"formula-inline\">¬Aa</span>), а не сама формула <span class=\"formula-inline\">Aa</span>. (Импликация A → B равносильна ¬A ∨ B.)"
      },
      {
        stem: [
          { n: 1, formula: "¬(Pa ∧ Qa)", ref: "" },
          { n: 2, formula: "Pa", ref: "" },
          { n: 3, formula: "¬Pa", ref: "(1)" },
          { n: "", formula: "×", ref: "2, 3" }
        ],
        bad: "3",
        opts: ["1", "2", "3"],
        exp: "Ошибка в строке 3: отрицание конъюнкции ¬(Pa ∧ Qa) равносильно дизъюнкции ¬Pa ∨ ¬Qa — оно обязано ВЕТВИТЬСЯ на две отдельные ветви (¬Pa и ¬Qa), а не давать одиночную строку ¬Pa на той же ветви."
      },
      {
        stem: [
          { n: 1, formula: "∃x (Px ∧ Qx)", ref: "" },
          { n: 2, formula: "Pa ∧ Qa", ref: "(1)" },
          { n: 3, formula: "Pa", ref: "(2)" },
          { n: 4, formula: "Qa", ref: "(2)" },
          { n: "", formula: "×", ref: "3, 4" }
        ],
        bad: "×",
        opts: ["Строка 2", "Строка 3", "Строка 4", "Отметка × (закрытие ветви)"],
        isRawOpts: true,
        exp: "Ошибка в отметке закрытия ×: ветвь закрывается только при наличии на ней противоречивой пары (A и ¬A). Формулы Pa и Qa не противоречат друг другу!"
      }
    ];
    const b = U.pick(bank);
    const { options, correct } = b.isRawOpts
      ? U.makeOptions(b.opts.map((text) => ({ text, correct: text.startsWith("Отметка") })), true)
      : U.makeOptions(b.opts.map((n) => ({ text: `Строка ${n}`, correct: n === b.bad })), true);
    return {
      slot: "T7.9", topicId: 7, weight: 3, multi: false,
      prompt: "В приведённой аналитической таблице допущена грубая ошибка. Укажите ошибочный шаг.",
      stimulusHtml: U.renderTableau(b.stem, b.branches),
      options, correct,
      explanation: b.exp
    };
  };

  window.LogicTrainer.generators = Object.assign(window.LogicTrainer.generators || {}, G);
})();
