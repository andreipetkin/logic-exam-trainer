(function () {
  window.LogicTrainer = window.LogicTrainer || {};
  const U = window.LogicTrainer.utils;
  const svg = window.LogicTrainer.svg;
  const G = {};

  /* ==================================================================
   * ТЕМА 1. Язык теории множеств (7 заданий, сумма весов = 14)
   * ================================================================== */

  // T1.1 (вес 2, мн. выбор) — ∈ vs ⊆ во вложенном множестве
  G["T1.1"] = function () {
    const a = U.randInt(1, 3);
    const b = U.randInt(4, 6);
    const c = U.randInt(7, 9);
    const d = c + 1;
    const scenario = U.pick([
      {
        label: `A = {${a}, {${b}}, {${c}, ${d}}}`,
        intro: `Прямые элементы множества A — число ${a}, одноэлементное множество {${b}} и пара {${c}, ${d}}.`,
        opts: [
          { text: `${a} ∈ A`, correct: true, why: `${a} ∈ A (число ${a} — прямой элемент A)` },
          { text: `{${b}} ∈ A`, correct: true, why: `{${b}} ∈ A ({${b}} указано в A как отдельный элемент)` },
          { text: `{{${b}}} ⊆ A`, correct: true, why: `{{${b}}} ⊆ A (его единственный элемент {${b}} принадлежит A)` },
          { text: `∅ ⊆ A`, correct: true, why: `∅ ⊆ A (пустое множество — подмножество любого множества)` },
          { text: `{${b}} ⊆ A`, correct: false, why: `{${b}} ⊆ A неверно, так как само число ${b} не является элементом A` },
          { text: `${b} ∈ A`, correct: false, why: `${b} ∈ A неверно (в A лежит множество {${b}}, а не число ${b})` },
          { text: `∅ ∈ A`, correct: false, why: `∅ ∈ A неверно (символ ∅ не перечислен среди элементов A)` }
        ]
      },
      {
        label: `B = {∅, ${a}, {${b}, ${c}}}`,
        intro: `Прямые элементы множества B — пустое множество ∅, число ${a} и пара {${b}, ${c}}.`,
        opts: [
          { text: `∅ ∈ B`, correct: true, why: `∅ ∈ B (символ ∅ явно входит в список элементов B)` },
          { text: `∅ ⊆ B`, correct: true, why: `∅ ⊆ B (пустое множество — подмножество любого множества)` },
          { text: `{${b}, ${c}} ∈ B`, correct: true, why: `{${b}, ${c}} ∈ B (эта пара целиком является элементом B)` },
          { text: `{${a}} ⊆ B`, correct: true, why: `{${a}} ⊆ B (число ${a} принадлежит B)` },
          { text: `{${b}, ${c}} ⊆ B`, correct: false, why: `{${b}, ${c}} ⊆ B неверно (числа ${b} и ${c} по отдельности в B не лежат)` },
          { text: `${b} ∈ B`, correct: false, why: `${b} ∈ B неверно (число ${b} спрятано внутри элемента-пары)` },
          { text: `{${a}} ∈ B`, correct: false, why: `{${a}} ∈ B неверно (в B лежит само число ${a}, а не множество {${a}})` }
        ]
      }
    ]);
    const pickedTrue = U.sample(scenario.opts.filter((o) => o.correct), 3);
    const pickedFalse = U.sample(scenario.opts.filter((o) => !o.correct), 3);
    const picked = pickedTrue.concat(pickedFalse);
    const { options, correct } = U.makeOptions(picked);
    const exp = `${scenario.intro} Знак «∈» проверяет прямое вхождение элемента, а «⊆» — принадлежность всех элементов левого множества правому. Верны: ${pickedTrue.map((o) => o.why).join("; ")}. Ошибочны: ${pickedFalse.map((o) => o.why).join("; ")}.`;
    return {
      slot: "T1.1", topicId: 1, weight: 2, multi: true,
      prompt: `Дано множество <span class="formula-inline">${scenario.label}</span>. Отметьте все верные утверждения.`,
      options, correct,
      explanation: exp
    };
  };

  // T1.2 (вес 2, мн. выбор) — булеан P(K), мощность, ∈ vs ⊆
  G["T1.2"] = function () {
    const pools = [
      ["α", "β"],
      ["k", "m", "n"],
      ["1", "2", "3"],
      ["x", "y"]
    ];
    const elems = U.pick(pools);
    const n = elems.length;
    const pSize = 1 << n;
    const kStr = U.formatSet(elems);
    const e1 = elems[0];
    const e2 = elems[1];

    const raw = [
      { text: `|𝒫(K)| = ${pSize}`, correct: true, why: `|𝒫(K)| = 2<sup>${n}</sup> = ${pSize}` },
      { text: `∅ ∈ 𝒫(K)`, correct: true, why: `∅ ⊆ K, поэтому ∅ ∈ 𝒫(K)` },
      { text: `K ∈ 𝒫(K)`, correct: true, why: `K ⊆ K, поэтому K ∈ 𝒫(K)` },
      { text: `{${e1}} ∈ 𝒫(K)`, correct: true, why: `{${e1}} — подмножество K, значит {${e1}} ∈ 𝒫(K)` },
      { text: `|𝒫(K)| = ${n * 2 === pSize ? n + 1 : n * 2}`, correct: false, why: `мощность булеана равна 2<sup>${n}</sup> = ${pSize}, а не ${n * 2 === pSize ? n + 1 : n * 2}` },
      { text: `${e1} ∈ 𝒫(K)`, correct: false, why: `отдельный элемент ${e1} не является подмножеством K, поэтому ${e1} ∉ 𝒫(K)` },
      { text: `{${e1}, ${e2}} ⊆ 𝒫(K)`, correct: false, why: `{${e1}, ${e2}} — элемент булеана 𝒫(K), но не его подмножество (элементы ${e1} и ${e2} не лежат в 𝒫(K))` }
    ];
    const pickedTrue = U.sample(raw.filter((o) => o.correct), 3);
    const pickedFalse = U.sample(raw.filter((o) => !o.correct), 3);
    const picked = pickedTrue.concat(pickedFalse);
    const { options, correct } = U.makeOptions(picked);
    const elemWord = (n % 10 === 1 && n % 100 !== 11) ? "элемент" : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? "элемента" : "элементов";
    const subWord = (pSize % 10 === 1 && pSize % 100 !== 11) ? "подмножество" : (pSize % 10 >= 2 && pSize % 10 <= 4 && (pSize % 100 < 10 || pSize % 100 >= 20)) ? "подмножества" : "подмножеств";
    return {
      slot: "T1.2", topicId: 1, weight: 2, multi: true,
      prompt: `Пусть <span class="formula-inline">K = ${kStr}</span> (где элементы попарно различны и не являются множествами), а <span class="formula-inline">𝒫(K)</span> — множество всех подмножеств K (булеан). Какие утверждения верны?`,
      options, correct,
      explanation: `В множестве K ровно ${n} ${elemWord}, поэтому его булеан 𝒫(K) содержит 2<sup>${n}</sup> = ${pSize} ${subWord}. Верные утверждения среди вариантов: ${pickedTrue.map((o) => o.why).join("; ")}. Неверные: ${pickedFalse.map((o) => o.why).join("; ")}.`
    };
  };

  // T1.3 (вес 2, мн. выбор) — общие свойства операций над множествами
  G["T1.3"] = function () {
    const bank = [
      { text: "X ∪ X = X для любого множества X", correct: true, why: "X ∪ X = X (идемпотентность объединения)" },
      { text: "X ∩ ∅ = ∅ для любого множества X", correct: true, why: "X ∩ ∅ = ∅ (у X и ∅ нет общих элементов)" },
      { text: "X ∖ X = ∅ для любого множества X", correct: true, why: "X ∖ X = ∅ (при удалении всех элементов X ничего не остаётся)" },
      { text: "X △ X = ∅ для любого множества X", correct: true, why: "X △ X = ∅ (нет элементов, входящих ровно в одну из двух копий X)" },
      { text: "X ∩ Y ⊆ X для любых множеств X и Y", correct: true, why: "X ∩ Y ⊆ X (каждый общий элемент X и Y принадлежит X)" },
      { text: "X ∖ Y = Y ∖ X для любых множеств X и Y", correct: false, why: "разность множеств не коммутативна (при X ≠ Y множества X ∖ Y и Y ∖ X различны)" },
      { text: "X ∪ ∅ = ∅ для любого множества X", correct: false, why: "X ∪ ∅ = X, а не ∅ (при X ≠ ∅)" },
      { text: "X ⊆ X ∩ Y для любых множеств X и Y", correct: false, why: "пересечение X ∩ Y лежит в X (X ∩ Y ⊆ X), а обратное X ⊆ X ∩ Y верно лишь при X ⊆ Y" },
      { text: "(X △ Y) ∩ (X ∩ Y) ≠ ∅ при непустых X и Y", correct: false, why: "симметрическая разность X △ Y по определению исключает общие элементы X ∩ Y, поэтому их пересечение всегда пусто (∅)" }
    ];
    const pickedTrue = U.sample(bank.filter((o) => o.correct), 3);
    const pickedFalse = U.sample(bank.filter((o) => !o.correct), 3);
    const picked = pickedTrue.concat(pickedFalse);
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T1.3", topicId: 1, weight: 2, multi: true,
      prompt: "Отметьте все утверждения об операциях над множествами, которые верны для любых множеств X и Y.",
      options, correct,
      explanation: `Тождественно верны: ${pickedTrue.map((o) => o.why).join("; ")}. Ошибочны: ${pickedFalse.map((o) => o.why).join("; ")}.`
    };
  };

  // T1.4 (вес 1, мн. выбор) — конкретный результат операции (∩, ∪, ∖, △)
  G["T1.4"] = function () {
    const all = [1, 2, 3, 4, 5, 6, 7];
    const A = U.sample(all, 4).sort((x, y) => x - y);
    const B = U.sample(all, 4).sort((x, y) => x - y);
    const op = U.pick(["∩", "∪", "∖", "△"]);
    const setA = new Set(A), setB = new Set(B);
    let res = [];
    let desc = "";
    if (op === "∩") {
      res = A.filter((x) => setB.has(x));
      desc = "пересечение A ∩ B (только общие элементы)";
    } else if (op === "∪") {
      res = Array.from(new Set([...A, ...B])).sort((x, y) => x - y);
      desc = "объединение A ∪ B (все элементы хотя бы из одного множества без повторов)";
    } else if (op === "∖") {
      res = A.filter((x) => !setB.has(x));
      desc = "разность A ∖ B (есть в A, но нет в B)";
    } else {
      res = Array.from(new Set([...A.filter((x) => !setB.has(x)), ...B.filter((x) => !setA.has(x))])).sort((x, y) => x - y);
      desc = "симметрическую разность A △ B (элементы, входящие ровно в одно из двух множеств)";
    }
    const rev = res.slice().reverse();
    const resDup = res.length > 0 ? [...res, res[0]] : [];
    const altWrong = op === "∖"
      ? B.filter((x) => !setA.has(x))
      : op === "∩"
        ? Array.from(new Set([...A, ...B])).sort((x, y) => x - y)
        : A.filter((x) => setB.has(x));

    const optsRaw = [];
    optsRaw.push({ text: U.formatSet(res), correct: true });
    if (res.length >= 2) {
      optsRaw.push({ text: U.formatSet(rev), correct: true });
    } else if (res.length === 1) {
      optsRaw.push({ text: U.formatSet([res[0], res[0]]), correct: true });
    } else {
      optsRaw.push({ text: "{}", correct: true });
    }
    if (resDup.length > res.length) {
      const s = U.formatSet(resDup);
      if (!optsRaw.some((o) => o.text === s)) optsRaw.push({ text: s, correct: true });
    }
    const wrongs = [
      U.formatSet(altWrong),
      U.formatSet(all.filter((x) => !res.includes(x)).slice(0, 3)),
      U.formatSet([A[0], B[B.length - 1]].filter((v, i, ar) => ar.indexOf(v) === i))
    ];
    for (const w of wrongs) {
      if (!optsRaw.some((o) => o.text === w) && !U.arraysEqualAsSets(res, w === "∅" || w === "{}" ? [] : w.replace(/[{}]/g, "").split(",").map((t) => Number(t.trim())))) {
        optsRaw.push({ text: w, correct: false });
      }
    }
    if (optsRaw.filter((o) => !o.correct).length === 0) {
      optsRaw.push({ text: "{9}", correct: false });
    }
    const { options, correct } = U.makeOptions(optsRaw.slice(0, 5));
    const displayA = U.formatSet([A[0], ...A]); // с повтором для проверки понимания
    const displayB = U.formatSet(B.slice().reverse());
    return {
      slot: "T1.4", topicId: 1, weight: 1, multi: true,
      prompt: `Даны множества <span class="formula-inline">A = ${displayA}</span> и <span class="formula-inline">B = ${displayB}</span>. Отметьте все записи, равные результату операции <span class="formula-inline">A ${op} B</span>.`,
      options, correct,
      explanation: `Порядок и повторы внутри фигурных скобок не меняют множество. Ищем ${desc}: это ${U.formatSet(res)}. Любая перестановка тех же элементов или дублирование уже имеющегося элемента задаёт то же самое множество.`
    };
  };

  // T1.5 (вес 3, мн. выбор) — SVG диаграмма Венна для 3 кругов (проверка битовой маской!)
  G["T1.5"] = function () {
    const regions = ["000", "100", "010", "001", "110", "101", "011", "111"];
    const maskOf = (fn) => regions.filter((r) => fn(r[0] === "1", r[1] === "1", r[2] === "1"));

    const exprs = [
      { label: "(A ∩ B) ∖ C", fn: (a, b, c) => a && b && !c },
      { label: "A ∩ (B ∖ C)", fn: (a, b, c) => a && b && !c },
      { label: "(A ∖ C) ∩ (B ∖ C)", fn: (a, b, c) => a && b && !c },
      { label: "A ∖ (B ∪ C)", fn: (a, b, c) => a && !b && !c },
      { label: "(A ∖ B) ∖ C", fn: (a, b, c) => a && !b && !c },
      { label: "(A ∪ B) ∖ C", fn: (a, b, c) => (a || b) && !c },
      { label: "(A ∖ C) ∪ (B ∖ C)", fn: (a, b, c) => (a || b) && !c },
      { label: "C ∩ (A ∪ B)", fn: (a, b, c) => c && (a || b) },
      { label: "(C ∩ A) ∪ (C ∩ B)", fn: (a, b, c) => c && (a || b) },
      { label: "(A △ B) ∖ C", fn: (a, b, c) => (a !== b) && !c },
      { label: "((A ∪ B) ∖ (A ∩ B)) ∖ C", fn: (a, b, c) => (a !== b) && !c },
      { label: "(A ∩ B) ∪ (B ∩ C)", fn: (a, b, c) => (a && b) || (b && c) },
      { label: "B ∩ (A ∪ C)", fn: (a, b, c) => (a && b) || (b && c) },
      { label: "A ∩ B ∩ C", fn: (a, b, c) => a && b && c },
      { label: "A ∩ (B ∩ C)", fn: (a, b, c) => a && b && c },
      { label: "(A ∩ C) ∖ B", fn: (a, b, c) => a && !b && c },
      { label: "C ∩ (A ∖ B)", fn: (a, b, c) => a && !b && c },
      { label: "(B ∪ C) ∖ A", fn: (a, b, c) => !a && (b || c) },
      { label: "(B ∖ A) ∪ (C ∖ A)", fn: (a, b, c) => !a && (b || c) }
    ];

    const targets = [
      { name: "только в пересечении A и B, но не в C", regions: ["110"] },
      { name: "только в A (вне B и вне C)", regions: ["100"] },
      { name: "в объединении A и B, но вне C", regions: ["100", "010", "110"] },
      { name: "в C и одновременно хотя бы в одном из A или B", regions: ["101", "011", "111"] },
      { name: "ровно в одном из A и B, и при этом не в C", regions: ["100", "010"] },
      { name: "в B и одновременно хотя бы в одном из A или C", regions: ["110", "011", "111"] },
      { name: "в пересечении A и C, но вне B", regions: ["101"] },
      { name: "в объединении B и C, но вне A", regions: ["010", "001", "011"] }
    ];
    const target = U.pick(targets);
    const targetKey = target.regions.slice().sort().join(",");

    const good = exprs.filter((e) => maskOf(e.fn).sort().join(",") === targetKey);
    const bad = exprs.filter((e) => maskOf(e.fn).sort().join(",") !== targetKey);
    const picked = U.sample(good, Math.min(2, good.length))
      .concat(U.sample(bad, 3));
    const { options, correct } = U.makeOptions(picked.map((x) => ({ text: x.label, correct: maskOf(x.fn).sort().join(",") === targetKey })));

    return {
      slot: "T1.5", topicId: 1, weight: 3, multi: true,
      prompt: "Отметьте все формулы, которые описывают заштрихованную область на диаграмме Венна.",
      stimulusHtml: svg.renderVenn3(target.regions),
      options, correct,
      explanation: `На рисунке заштрихована область: ${target.name}. Проверять выражения удобно по трём вопросам для любой точки области: лежит ли она в A, лежит ли в B, лежит ли в C. Этому описанию точно соответствуют формулы: ${picked.filter((e) => maskOf(e.fn).sort().join(",") === targetKey).map((e) => e.label).join(" и ")}.`
    };
  };

  // T1.6 (вес 2, 1 ответ) — включения-исключения для 2 множеств
  G["T1.6"] = function () {
    const scenarios = [
      { total: "участников кружка", a: "изучают греческий", b: "изучают латынь" },
      { total: "студентов группы", a: "ходят на киноклуб", b: "посещают дебаты" },
      { total: "читателей библиотеки", a: "берут книги по истории", b: "берут книги по логике" },
      { total: "слушателей курса", a: "читают на английском", b: "читают на немецком" }
    ];
    const sc = U.pick(scenarios);
    const nA = U.randInt(14, 28);
    const nB = U.randInt(12, 26);
    const both = U.randInt(4, Math.min(nA, nB) - 3);
    const union = nA + nB - both;
    const askType = U.pick(["union", "both", "onlyA"]);

    function makeNumOptions(rightVal, candidates) {
      const seen = new Set([String(rightVal)]);
      const out = [{ text: String(rightVal), correct: true }];
      for (const c of [...candidates, rightVal + 2, rightVal + 4, rightVal - 2, rightVal + 1, rightVal + 3]) {
        if (out.length >= 4) break;
        const v = Math.max(0, c);
        if (!seen.has(String(v))) {
          seen.add(String(v));
          out.push({ text: String(v), correct: false });
        }
      }
      return U.makeOptions(out);
    }

    if (askType === "union") {
      const { options, correct } = makeNumOptions(union, [nA + nB, nA + nB + both, Math.abs(nA - nB) + both]);
      return {
        slot: "T1.6", topicId: 1, weight: 2, multi: false,
        prompt: `Среди ${sc.total} ${nA} человек ${sc.a}, ${nB} человек ${sc.b}, а ${both} человек делают и то, и другое. Сколько человек участвует хотя бы в одном из этих двух занятий?`,
        options, correct,
        explanation: `По формуле включений-исключений |A ∪ B| = |A| + |B| − |A ∩ B| = ${nA} + ${nB} − ${both} = ${union}. Мы вычитаем ${both}, потому что тех, кто совмещает оба занятия, иначе посчитали бы дважды.`
      };
    } else if (askType === "both") {
      const { options, correct } = makeNumOptions(both, [Math.max(1, union - nA), both + 2, Math.max(1, both - 2)]);
      return {
        slot: "T1.6", topicId: 1, weight: 2, multi: false,
        prompt: `Всего ${union} ${sc.total} (каждый участвует хотя бы в одном занятии). Из них ${nA} ${sc.a} и ${nB} ${sc.b}. Сколько человек совмещают оба занятия?`,
        options, correct,
        explanation: `Выражаем пересечение из формулы включений-исключений: |A ∩ B| = |A| + |B| − |A ∪ B| = ${nA} + ${nB} − ${union} = ${both}.`
      };
    } else {
      const onlyA = nA - both;
      const { options, correct } = makeNumOptions(onlyA, [union, nB - both, onlyA + both]);
      return {
        slot: "T1.6", topicId: 1, weight: 2, multi: false,
        prompt: `Из ${union} ${sc.total} каждый занят хотя бы одним из двух дел: ${nA} человек ${sc.a}, ${nB} человек ${sc.b}. Сколько человек ${sc.a}, но НЕ ${sc.b}?`,
        options, correct,
        explanation: `Сначала найдём пересечение: ${nA} + ${nB} − ${union} = ${both} человек совмещают оба занятия. Затем вычтем их из первой группы: ${nA} − ${both} = ${onlyA}.`
      };
    }
  };

  // T1.7 (вес 2, 1 ответ) — парадокс Рассела
  G["T1.7"] = function () {
    const variant = U.pick([
      {
        prompt: "Какое множество порождает противоречие в парадоксе Рассела?",
        opts: [
          { text: "Множество всех множеств, которые не являются элементами самих себя: R = {X | X ∉ X}", correct: true },
          { text: "Множество всех множеств, которые являются элементами самих себя: R = {X | X ∈ X}", correct: false },
          { text: "Множество всех пустых множеств, не содержащих ни одного элемента", correct: false },
          { text: "Множество всех подмножеств некоторого конечного множества K", correct: false }
        ],
        exp: "В парадоксе Рассела рассматривается множество R = {X | X ∉ X} всех множеств, не содержащих самих себя как элемент. Если R ∈ R, то по определению должно быть R ∉ R; если R ∉ R, то по определению R обязано входить в себя (R ∈ R). Для R = {X | X ∈ X} такого противоречия нет."
      },
      {
        prompt: "Почему вопрос «принадлежит ли R само себе?» в парадоксе Рассела для R = {X | X ∉ X} приводит к противоречию?",
        opts: [
          { text: "Из R ∈ R следует R ∉ R, а из R ∉ R следует R ∈ R", correct: true },
          { text: "Потому что пустое множество не может быть элементом другого множества", correct: false },
          { text: "Потому что мощность R строго меньше мощности любого его подмножества", correct: false },
          { text: "Потому что любое множество в наивной теории множеств обязательно содержит само себя", correct: false }
        ],
        exp: "Парадокс возникает именно из самоотнесения в определении R: условие попадания в R — «не принадлежать себе». Оба возможных исхода (R ∈ R и R ∉ R) сразу же влекут противоположный."
      },
      {
        prompt: "Рассмотрите популярную иллюстрацию парадокса Рассела — «парадокс брадобрея»: брадобрей бреет всех тех и только тех мужчин деревни, кто не бреет себя сам. Какой вывод следует из этого условия?",
        opts: [
          { text: "Такого брадобрея не может существовать (если он бреет себя — не должен, если не бреет — должен)", correct: true },
          { text: "Брадобрей обязан брить себя ровно один раз в неделю", correct: false },
          { text: "В деревне не может быть ни одного мужчины, кроме брадобрея", correct: false },
          { text: "Брадобрей должен входить во множество тех, кто бреет себя сам, без противоречия", correct: false }
        ],
        exp: "Парадокс брадобрея показывает противоречивость неограниченного правила отбора («все те, кто не … сам»): вопрос о самом брадобрее не имеет непротиворечивого ответа «да» или «нет», значит описанного лица попросту не существует."
      },
      {
        prompt: "Какой принцип наивной теории множеств оказался противоречивым из-за парадокса Рассела?",
        opts: [
          { text: "Неограниченная аксиома свёртывания: будто для любого свойства можно образовать множество всех объектов с этим свойством", correct: true },
          { text: "Принцип экстенсиональности: два множества равны, если у них совпадают элементы", correct: false },
          { text: "Правило вычисления мощности булеана |𝒫(K)| = 2^|K| для конечных множеств", correct: false },
          { text: "Закон коммутативности объединения A ∪ B = B ∪ A", correct: false }
        ],
        exp: "Парадокс Рассела разрушил наивное предположение, что любое грамматически осмысленное свойство (например, X ∉ X) автоматически задаёт множество. В аксиоматических теориях (вроде ZFC) выделять множества можно только из уже существующего множества."
      }
    ]);
    const { options, correct } = U.makeOptions(variant.opts);
    return {
      slot: "T1.7", topicId: 1, weight: 2, multi: false,
      prompt: variant.prompt,
      options, correct,
      explanation: variant.exp
    };
  };

  /* ==================================================================
   * ТЕМА 2. Понятия (3 задания, сумма весов = 6)
   * ================================================================== */

  // T2.1 (вес 2, 1 ответ) — круги Эйлера для 3 понятий
  G["T2.1"] = function () {
    const cases = [
      {
        terms: ["A — «поэт»", "B — «автор сонетов»", "C — «человек»"],
        right: "nested",
        wrongs: ["two_inside_one_disjoint", "sub_and_overlap", "chain_overlap"],
        exp: "Правильно: «автор сонетов» (B) — это разновидность «поэта» (A), а любой поэт — «человек» (C). Получается матрёшка: B внутри A, а A внутри C."
      },
      {
        terms: ["A — «планета»", "B — «звезда»", "C — «небесное тело»"],
        right: "two_inside_one_disjoint",
        wrongs: ["two_inside_one_overlap", "nested", "all_disjoint"],
        exp: "И планета (A), и звезда (B) — это небесные тела (C), поэтому оба круга лежат внутри C. При этом никакая планета не является звездой, значит круги A и B не пересекаются."
      },
      {
        terms: ["A — «врач»", "B — «писатель»", "C — «человек»"],
        right: "two_inside_one_overlap",
        wrongs: ["two_inside_one_disjoint", "chain_overlap", "nested"],
        exp: "И врачи (A), и писатели (B) входят в круг «человек» (C). При этом врач может одновременно быть писателем (например, А. П. Чехов), значит круги A и B пересекаются внутри C."
      },
      {
        terms: ["A — «квадрат»", "B — «четырёхугольник»", "C — «многоугольник с равными сторонами»"],
        right: "sub_and_overlap",
        wrongs: ["two_inside_one_overlap", "sub_and_side_overlap", "nested"],
        exp: "Пересечение четырёхугольников (B) и многоугольников с равными сторонами (C) — это ромбы. Каждый квадрат (A) является ромбом, но не каждый ромб является квадратом, поэтому круг A целиком лежит внутри пересечения B ∩ C (не заполняя его полностью)."
      },
      {
        terms: ["A — «четырёхугольник»", "B — «правильный многоугольник»", "C — «треугольник»"],
        right: "chain_overlap",
        wrongs: ["all_overlap", "two_inside_one_disjoint", "all_disjoint"],
        exp: "Четырёхугольник (A) и треугольник (C) не имеют общих фигур. Правильный многоугольник (B) пересекается и с A (квадрат), и с C (равносторонний треугольник). Получается цепочка из трёх кругов."
      },
      {
        terms: ["A — «роза»", "B — «цветок»", "C — «минерал»"],
        right: "one_sub_one_disjoint",
        wrongs: ["two_inside_one_disjoint", "all_disjoint", "nested"],
        exp: "Роза (A) — разновидность цветка (B), значит круг A лежит внутри круга B. Минерал (C) не пересекается ни с розами, ни с цветами вообще."
      },
      {
        terms: ["A — «целые числа»", "B — «натуральные числа»", "C — «рациональные числа»"],
        right: "nested",
        wrongs: ["two_inside_one_overlap", "two_inside_one_disjoint", "sub_and_overlap"],
        exp: "Каждое натуральное число (B) является целым (A), а каждое целое число является рациональным (C). Получается матрёшка: B ⊂ A ⊂ C."
      },
      {
        terms: ["A — «прямоугольник»", "B — «ромб»", "C — «параллелограмм»"],
        right: "two_inside_one_overlap",
        wrongs: ["two_inside_one_disjoint", "nested", "chain_overlap"],
        exp: "И прямоугольники (A), и ромбы (B) — разновидности параллелограммов (C), поэтому оба круга лежат внутри C. При этом они пересекаются: их общая часть — квадраты."
      }
    ];
    const c = U.pick(cases);
    // Подпишем вершины аккуратно под порядок в схеме
    const labelsMap = (preset) => {
      if (c.right === "nested" && preset === "nested") return ["B", "A", "C"];
      if (c.right === "chain_overlap" && preset === "chain_overlap") return ["A", "B", "C"];
      if (c.right === "sub_and_overlap" && preset === "sub_and_overlap") return ["A", "B", "C"];
      return ["A", "B", "C"];
    };
    const raw = [
      { text: svg.renderEuler3(c.right, labelsMap(c.right), "sm"), html: true, correct: true },
      ...c.wrongs.map((w) => ({ text: svg.renderEuler3(w, ["A", "B", "C"], "sm"), html: true, correct: false }))
    ];
    const { options, correct } = U.makeOptions(raw);
    return {
      slot: "T2.1", topicId: 2, weight: 2, multi: false,
      prompt: `Какая диаграмма из кругов Эйлера верно передаёт отношения между понятиями:<br>${c.terms.map((t) => `<strong>${t}</strong>`).join("; ")}?`,
      options, correct,
      explanation: c.exp
    };
  };

  // T2.2 (вес 2, 1 ответ) — правильное деление понятия (род–вид vs часть–целое, 3 правила)
  G["T2.2"] = function () {
    const goodBank = [
      { text: "Треугольники делятся на остроугольные, прямоугольные и тупоугольные", why: "одно основание (величина углов), члены не пересекаются и покрывают все треугольники" },
      { text: "Натуральные числа делятся на чётные и нечётные", why: "одно основание (делимость на 2), члены не пересекаются и в сумме дают все натуральные числа" },
      { text: "Углы от 0° до 360° (строго больше 0° и не больше 360°) делятся на острые, прямые, тупые, развёрнутые, невыпуклые (больше 180° и меньше 360°) и полные (360°)", why: "единое основание — градусная мера, все члены не пересекаются и покрывают весь указанный диапазон" },
      { text: "Целые числа делятся на положительные, отрицательные и нуль", why: "одно основание (знак числа), группы не пересекаются и покрывают все целые числа" },
      { text: "Предложения по цели высказывания делятся на повествовательные, вопросительные и побудительные", why: "одно основание, деление строго на виды" }
    ];
    const badBank = [
      { text: "Дерево делится на корни, ствол, ветви и крону", why: "это разбиение предмета на части (часть–целое), а не деление понятия на виды" },
      { text: "Год делится на зиму, весну, лето и осень", why: "это разбиение временного отрезка на части, а не выделение видов понятия «год»" },
      { text: "Книги делятся на художественные, учебные и бумажные", why: "смешаны разные основания деления (жанр и материал)" },
      { text: "Животные делятся на хищников, травоядных и млекопитающих", why: "смешаны основания (способ питания и класс), члены пересекаются" },
      { text: "Обувь делится на сапоги и туфли", why: "неполное деление (потеряны ботинки, кроссовки и др.)" },
      { text: "Аудитория делится на стены, потолок, пол и окна", why: "это отношение часть–целое, а не деление понятия" },
      { text: "Птицы делятся на перелётных, зимующих и домашних", why: "смешаны разные основания, одна птица может попасть сразу в две группы" }
    ];
    const g = U.pick(goodBank);
    const bs = U.sample(badBank, 3);
    const { options, correct } = U.makeOptions([
      { text: g.text, correct: true },
      ...bs.map((b) => ({ text: b.text, correct: false }))
    ]);
    return {
      slot: "T2.2", topicId: 2, weight: 2, multi: false,
      prompt: "Отметьте все логически правильные примеры деления понятия.",
      options, correct,
      explanation: `Верный вариант: «${g.text}» (${g.why}). Ошибки в остальных примерах: ${bs.map((b) => `«${b.text.split(" делятся")[0].split(" делится")[0]}…» — ${b.why}`).join("; ")}.`
    };
  };

  // T2.3 (вес 2, 1 ответ) — ограничение ИЛИ обобщение понятия (чередование)
  G["T2.3"] = function () {
    const mode = U.pick(["limit", "generalize"]);
    if (mode === "limit") {
      const validChains = [
        "многоугольник → четырёхугольник → прямоугольник → квадрат",
        "транспорт → наземный транспорт → поезд → скоростной поезд",
        "треугольник → равнобедренный треугольник → равносторонний треугольник",
        "животное → млекопитающее → кошка → сиамская кошка"
      ];
      const invalidChains = [
        { text: "автомобиль → двигатель → поршень → кольцо поршня", why: "переход от целого к части, а не к виду" },
        { text: "страна → область → город → улица", why: "каждый шаг выделяет часть территории, а не вид предыдущего понятия" },
        { text: "роман → глава → абзац → предложение", why: "это отношение «целое → часть»" },
        { text: "студент → факультет → кафедра → преподаватель", why: "сменены понятия без отношения «род → вид»" },
        { text: "квадрат → прямоугольник → четырёхугольник → фигура", why: "это обобщение (расширение объёма), а не ограничение" }
      ];
      const ok = U.pick(validChains);
      const bads = U.sample(invalidChains, 3);
      const { options, correct } = U.makeOptions([
        { text: ok, correct: true },
        ...bads.map((b) => ({ text: b.text, correct: false }))
      ]);
      return {
        slot: "T2.3", topicId: 2, weight: 2, multi: false,
        prompt: "В каком варианте выполнена правильная цепочка <strong>ограничения</strong> понятия (переход от рода к виду)?",
        options, correct,
        explanation: `При ограничении каждое следующее понятие должно быть видом предыдущего (проверка: «каждый X — это Y»). Это выполняется только в цепочке «${ok}». В остальных вариантах: ${bads.map((b) => `«${b.text}» — ${b.why}`).join("; ")}.`
      };
    } else {
      const validChains = [
        "сосна → хвойное дерево → дерево → растение",
        "скрипка → смычковый инструмент → музыкальный инструмент → предмет",
        "квадрат → прямоугольник → четырёхугольник → многоугольник",
        "сонет → лирическое стихотворение → литературное произведение → произведение искусства"
      ];
      const invalidChains = [
        { text: "лист → ветка → ствол → дерево", why: "переход от части к целому, а не от вида к роду" },
        { text: "день → неделя → месяц → год", why: "это объединение частей во временной отрезок, а не обобщение" },
        { text: "квартира → дом → квартал → район", why: "это переход от части к целому" },
        { text: "спортсмен → бегун → спринтер", why: "это ограничение (сужение объёма), а не обобщение" }
      ];
      const ok = U.pick(validChains);
      const bads = U.sample(invalidChains, 3);
      const { options, correct } = U.makeOptions([
        { text: ok, correct: true },
        ...bads.map((b) => ({ text: b.text, correct: false }))
      ]);
      return {
        slot: "T2.3", topicId: 2, weight: 2, multi: false,
        prompt: "В каком варианте выполнена правильная цепочка <strong>обобщения</strong> понятия (переход от вида к роду)?",
        options, correct,
        explanation: `При обобщении каждое следующее понятие должно быть более широким родом для предыдущего. Это соблюдается только в цепочке «${ok}». В остальных вариантах: ${bads.map((b) => `«${b.text}» — ${b.why}`).join("; ")}.`
      };
    }
  };

  /* ==================================================================
   * ТЕМА 3. Суждения и непосредственные умозаключения (7 заданий, вес = 12)
   * ================================================================== */

  // T3.1 (вес 1, 1 ответ) — определить тип атрибутивного суждения A, E, I, O (включая ловушки «не все», «только»)
  G["T3.1"] = function () {
    const bank = [
      { s: "Все студенты первого курса сдали зачёт", t: "A", why: "общеутвердительное суждение — говорится обо всех S и утверждается P" },
      { s: "Не все участники конференции выступили с докладом", t: "O", why: "«не все S суть P» логически равно «некоторые S не суть P» — это частноотрицательное суждение O" },
      { s: "Ни один участник не опоздал на семинар", t: "E", why: "общеотрицательное суждение — целиком исключаются все S из P" },
      { s: "Некоторые философы писали художественные романы", t: "I", why: "частноутвердительное суждение — утверждается связь для части S" },
      { s: "Часть экспериментов не подтвердила гипотезу", t: "O", why: "частноотрицательное суждение — говорится о некоторых S, не обладающих свойством P" },
      { s: "Лишь отличники получили повышенную стипендию", t: "A", why: "«только P суть S» переводится как «все S суть P» (все получившие стипендию — отличники) — это тип A" },
      { s: "Отсутствуют люди, не умеющие ошибаться", t: "A", why: "двойное отрицание сводится к «все люди умеют ошибаться» — общеутвердительное суждение A" },
      { s: "Не бывает квадратов с тремя углами", t: "E", why: "то есть «ни один квадрат не имеет трёх углов» — общеотрицательное суждение E" },
      { s: "Кое-кто из слушателей не согласился с лектором", t: "O", why: "частноотрицательное суждение O («некоторые S не суть P»)" }
    ];
    const item = U.pick(bank);
    const { options, correct } = U.makeOptions([
      { text: "A (общеутвердительное, SAP)", correct: item.t === "A" },
      { text: "E (общеотрицательное, SEP)", correct: item.t === "E" },
      { text: "I (частноутвердительное, SiP)", correct: item.t === "I" },
      { text: "O (частноотрицательное, SoP)", correct: item.t === "O" }
    ], true);
    return {
      slot: "T3.1", topicId: 3, weight: 1, multi: false,
      prompt: `К какому типу категорических суждений относится высказывание: «${item.s}»?`,
      options, correct,
      explanation: `Это тип ${item.t}: ${item.why}.`
    };
  };

  // T3.2 (вес 2, мн. выбор) — распределённость терминов в суждениях
  G["T3.2"] = function () {
    const bank = [
      { text: "В суждении «Все S суть P» (A) субъект S распределён", correct: true },
      { text: "В суждении «Ни одно S не есть P» (E) распределены и S, и P", correct: true },
      { text: "В суждении «Некоторые S суть P» (I) ни один термин не распределён", correct: true },
      { text: "В суждении «Некоторые S не суть P» (O) предикат P распределён", correct: true },
      { text: "В суждении «Все S суть P» (A) предикат P распределён", correct: false },
      { text: "В суждении «Некоторые S не суть P» (O) субъект S распределён", correct: false },
      { text: "В суждении «Некоторые S суть P» (I) предикат P распределён", correct: false },
      { text: "В суждении «Ни одно S не есть P» (E) распределён только субъект S", correct: false }
    ];
    const picked = U.sample(bank.filter((o) => o.correct), 3)
      .concat(U.sample(bank.filter((o) => !o.correct), 3));
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T3.2", topicId: 3, weight: 2, multi: true,
      prompt: "Отметьте все верные утверждения о распределённости терминов в простых категорических суждениях.",
      options, correct,
      explanation: "Термин распределён, когда суждение говорит обо всём его объёме целиком. В A (Все S суть P) распределён только S; в E (Ни одно S не есть P) распределены оба — и S, и P; в I (Некоторые S суть P) не распределён ни один; в O (Некоторые S не суть P) распределён только P."
    };
  };

  // T3.3 (вес 2, 1 ответ) — превращение (или противопоставление предикату)
  G["T3.3"] = function () {
    const mode = U.pick(["obv", "obv", "contraP"]);
    const subj = U.pick([
      { s: "романтик", sPl: "романтики", p: "прагматик", pPl: "прагматики", np: "не-прагматики", npSg: "не-прагматик", nsPl: "не-романтики" },
      { s: "логик", sPl: "логики", p: "поэт", pPl: "поэты", np: "не-поэты", npSg: "не-поэт", nsPl: "не-логики" },
      { s: "студент", sPl: "студенты", p: "музыкант", pPl: "музыканты", np: "не-музыканты", npSg: "не-музыкант", nsPl: "не-студенты" }
    ]);
    if (mode === "obv") {
      const t = U.pick(["A", "E", "I", "O"]);
      // Чёткие русские формы без искажений падежей и опечаток:
      const clean = {
        A: { q: `Все ${subj.sPl} суть ${subj.pPl}`, a: `Ни один ${subj.s} не есть ${subj.npSg}`, d: [`Все ${subj.sPl} суть ${subj.np}`, `Некоторые ${subj.pPl} суть ${subj.sPl}`, `Ни один ${subj.npSg} не есть ${subj.s}`] },
        E: { q: `Ни один ${subj.s} не есть ${subj.p}`, a: `Все ${subj.sPl} суть ${subj.np}`, d: [`Ни один ${subj.s} не есть ${subj.npSg}`, `Все ${subj.pPl} суть ${subj.nsPl}`, `Некоторые ${subj.sPl} суть ${subj.np}`] },
        I: { q: `Некоторые ${subj.sPl} суть ${subj.pPl}`, a: `Некоторые ${subj.sPl} не суть ${subj.np}`, d: [`Некоторые ${subj.sPl} суть ${subj.np}`, `Некоторые ${subj.sPl} не суть ${subj.pPl}`, `Ни один ${subj.s} не есть ${subj.npSg}`] },
        O: { q: `Некоторые ${subj.sPl} не суть ${subj.pPl}`, a: `Некоторые ${subj.sPl} суть ${subj.np}`, d: [`Некоторые ${subj.sPl} не суть ${subj.np}`, `Некоторые ${subj.np} не суть ${subj.sPl}`, `Превращение невозможно`] }
      };
      const cur = clean[t];
      const dotType = "S" + (t === "A" ? "A" : t === "E" ? "E" : t === "I" ? "i" : "o") + "P";
      const { options, correct } = U.makeOptions([
        { text: cur.a, correct: true },
        ...cur.d.map((x) => ({ text: x, correct: false }))
      ]);
      return {
        slot: "T3.3", topicId: 3, weight: 2, multi: false,
        prompt: `Какое суждение является результатом <strong>превращения</strong> суждения: «${cur.q}»?`,
        options, correct,
        explanation: `При превращении субъект остаётся на месте, связка меняется на противоположную (утвердительная ↔ отрицательная), а предикат заменяется на отрицание («не-P»). Из исходного суждения типа ${t} получаем: «${cur.a}».<div style="margin-top:8px;">${svg.renderSyllogismDot(dotType)}</div>`
      };
    } else {
      const t = U.pick(["A", "E", "I", "O"]);
      const map = {
        A: { q: "Все S суть P", a: "Ни одно не-P не есть S (P̄ES)", d: ["Все не-P суть S (P̄AS)", "Некоторые не-P суть S (P̄iS)", "Противопоставление предикату невозможно"] },
        E: { q: "Ни одно S не есть P", a: "Некоторые не-P суть S (P̄iS)", d: ["Ни одно не-P не есть S (P̄ES)", "Все не-P суть S (P̄AS)", "Противопоставление предикату невозможно"] },
        I: { q: "Некоторые S суть P", a: "Противопоставление предикату невозможно", d: ["Некоторые не-P суть S (P̄iS)", "Некоторые не-P не суть S (P̄oS)", "Ни одно не-P не есть S (P̄ES)"] },
        O: { q: "Некоторые S не суть P", a: "Некоторые не-P суть S (P̄iS)", d: ["Ни одно не-P не есть S (P̄ES)", "Некоторые не-P не суть S (P̄oS)", "Противопоставление предикату невозможно"] }
      };
      const cur = map[t];
      const { options, correct } = U.makeOptions([
        { text: cur.a, correct: true },
        ...cur.d.map((x) => ({ text: x, correct: false }))
      ]);
      return {
        slot: "T3.3", topicId: 3, weight: 2, multi: false,
        prompt: `Что получится при <strong>противопоставлении предикату</strong> для суждения «${cur.q}» (${t}) (считая все термины и их дополнения непустыми)?`,
        options, correct,
        explanation: `Противопоставление предикату выполняется в два шага: сначала превращение исходного суждения, затем обращение результата. Для ${t} это даёт: «${cur.a}». (Для I после превращения получается частноотрицательное O, которое нельзя обратить.)`
      };
    }
  };

  // T3.4 (вес 2, 1 ответ) — обращение / противопоставление субъекту / чистое
  G["T3.4"] = function () {
    const mode = U.pick(["conv", "contraS", "pure"]);
    const t = U.pick(["A", "E", "I", "O"]);
    const tables = {
      conv: {
        title: "обращения",
        how: "меняем местами субъект и предикат (нельзя, чтобы термин стал распределённым, если раньше не был)",
        map: {
          A: { q: "Все S суть P", a: "Некоторые P суть S (PiS)", d: ["Все P суть S (PAS)", "Ни одно P не есть S (PES)", "Обращение невозможно"] },
          E: { q: "Ни одно S не есть P", a: "Ни одно P не есть S (PES)", d: ["Некоторые P не суть S (PoS)", "Все P суть S (PAS)", "Обращение невозможно"] },
          I: { q: "Некоторые S суть P", a: "Некоторые P суть S (PiS)", d: ["Все P суть S (PAS)", "Некоторые P не суть S (PoS)", "Обращение невозможно"] },
          O: { q: "Некоторые S не суть P", a: "Обращение невозможно", d: ["Некоторые P не суть S (PoS)", "Ни одно P не есть S (PES)", "Некоторые P суть S (PiS)"] }
        }
      },
      contraS: {
        title: "противопоставления субъекту",
        how: "сначала обращение, затем превращение результата",
        map: {
          A: { q: "Все S суть P", a: "Некоторые P не суть не-S (PoS̄)", d: ["Ни одно P не есть не-S (PES̄)", "Все P суть не-S (PAS̄)", "Операция невозможна"] },
          E: { q: "Ни одно S не есть P", a: "Все P суть не-S (PAS̄)", d: ["Некоторые P не суть не-S (PoS̄)", "Ни одно P не есть не-S (PES̄)", "Операция невозможна"] },
          I: { q: "Некоторые S суть P", a: "Некоторые P не суть не-S (PoS̄)", d: ["Некоторые P суть не-S (PiS̄)", "Все P суть не-S (PAS̄)", "Операция невозможна"] },
          O: { q: "Некоторые S не суть P", a: "Операция невозможна", d: ["Некоторые P суть не-S (PiS̄)", "Некоторые P не суть не-S (PoS̄)", "Все P суть не-S (PAS̄)"] }
        }
      },
      pure: {
        title: "чистого противопоставления",
        how: "превращение → обращение → превращение",
        map: {
          A: { q: "Все S суть P", a: "Все не-P суть не-S (P̄AS̄)", d: ["Ни одно не-P не есть не-S (P̄ES̄)", "Некоторые не-P суть не-S (P̄iS̄)", "Операция невозможна"] },
          E: { q: "Ни одно S не есть P", a: "Некоторые не-P не суть не-S (P̄oS̄)", d: ["Все не-P суть не-S (P̄AS̄)", "Ни одно не-P не есть не-S (P̄ES̄)", "Операция невозможна"] },
          I: { q: "Некоторые S суть P", a: "Операция невозможна", d: ["Некоторые не-P не суть не-S (P̄oS̄)", "Некоторые не-P суть не-S (P̄iS̄)", "Все не-P суть не-S (P̄AS̄)"] },
          O: { q: "Некоторые S не суть P", a: "Некоторые не-P не суть не-S (P̄oS̄)", d: ["Все не-P суть не-S (P̄AS̄)", "Некоторые не-P суть не-S (P̄iS̄)", "Операция невозможна"] }
        }
      }
    };
    const tbl = tables[mode];
    const cur = tbl.map[t];
    const { options, correct } = U.makeOptions([
      { text: cur.a, correct: true },
      ...cur.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T3.4", topicId: 3, weight: 2, multi: false,
      prompt: `Выберите результат <strong>${tbl.title}</strong> для суждения «${cur.q}» (${t}) (считая все термины и их дополнения непустыми).`,
      options, correct,
      explanation: `Правило ${tbl.title}: ${tbl.how}. Для исходного суждения типа ${t} получаем: «${cur.a}».`
    };
  };

  // T3.5 (вес 1, 1 ответ) — отношение в логическом квадрате
  G["T3.5"] = function () {
    const pairs = [
      { p: ["A", "O"], a: "контрадикторность", gen: "контрадикторности", ex: "«Все S суть P» и «Некоторые S не суть P»" },
      { p: ["E", "I"], a: "контрадикторность", gen: "контрадикторности", ex: "«Ни одно S не есть P» и «Некоторые S суть P»" },
      { p: ["A", "E"], a: "контрарность", gen: "контрарности", ex: "«Все S суть P» и «Ни одно S не есть P»" },
      { p: ["I", "O"], a: "субконтрарность", gen: "субконтрарности", ex: "«Некоторые S суть P» и «Некоторые S не суть P»" },
      { p: ["A", "I"], a: "подчинение", gen: "подчинения", ex: "«Все S суть P» — подчиняющее, «Некоторые S суть P» — подчинённое" },
      { p: ["E", "O"], a: "подчинение", gen: "подчинения", ex: "«Ни одно S не есть P» — подчиняющее, «Некоторые S не суть P» — подчинённое" }
    ];
    const item = U.pick(pairs);
    const { options, correct } = U.makeOptions([
      { text: "контрадикторность", correct: item.a === "контрадикторность" },
      { text: "контрарность", correct: item.a === "контрарность" },
      { text: "субконтрарность", correct: item.a === "субконтрарность" },
      { text: "подчинение", correct: item.a === "подчинение" }
    ], true);
    return {
      slot: "T3.5", topicId: 3, weight: 1, multi: false,
      prompt: `В каком отношении по логическому квадрату (при условии S ≠ ∅) находятся суждения <strong>${item.p[0]}</strong> и <strong>${item.p[1]}</strong>?`,
      options, correct,
      explanation: `Суждения ${item.p[0]} и ${item.p[1]} (${item.ex}) находятся в отношении ${item.gen}.`
    };
  };

  // T3.6 (вес 2, мн. выбор) — определения отношений ИЛИ перенос истинности по квадрату
  G["T3.6"] = function () {
    const mode = U.pick(["defs", "propagate"]);
    if (mode === "defs") {
      const bank = [
        { text: "Контрадикторные суждения не могут быть ни одновременно истинными, ни одновременно ложными", correct: true },
        { text: "Контрарные суждения не могут быть оба истинными, но могут быть оба ложными", correct: true },
        { text: "Субконтрарные суждения не могут быть оба ложными, но могут быть оба истинными", correct: true },
        { text: "Если подчиняющее суждение истинно, то подчинённое также истинно", correct: true },
        { text: "Если подчинённое суждение истинно, то подчиняющее обязательно истинно", correct: false },
        { text: "Контрарные суждения не могут быть оба ложными", correct: false },
        { text: "Субконтрарные суждения не могут быть оба истинными", correct: false }
      ];
      const picked = U.sample(bank.filter((o) => o.correct), 3)
        .concat(U.sample(bank.filter((o) => !o.correct), 3));
      const { options, correct } = U.makeOptions(picked);
      return {
        slot: "T3.6", topicId: 3, weight: 2, multi: true,
        prompt: "Отметьте все верные утверждения об отношениях в логическом квадрате (при S ≠ ∅).",
        options, correct,
        explanation: "По квадрату: контрадикторные (A–O, E–I) всегда имеют противоположные значения; контрарные (A–E) не могут быть оба истинны (но оба ложны — могут); субконтрарные (I–O) не могут быть оба ложны (но оба истинны — могут); подчинение идёт только сверху вниз (A⇒I, E⇒O), но не обратно."
      };
    } else {
      const given = U.pick([
        { label: "A истинно", opts: [
          { text: "E ложно", correct: true }, { text: "I истинно", correct: true }, { text: "O ложно", correct: true },
          { text: "E неопределённо", correct: false }, { text: "O истинно", correct: false }, { text: "I ложно", correct: false }
        ], exp: "Если A истинно: противоречащее O ложно, противоположное E ложно, подчинённое I истинно." },
        { label: "A ложно", opts: [
          { text: "O истинно", correct: true }, { text: "E неопределённо (может быть и 1, и 0)", correct: true }, { text: "I неопределённо (может быть и 1, и 0)", correct: true },
          { text: "E обязательно истинно", correct: false }, { text: "I обязательно ложно", correct: false }, { text: "O ложно", correct: false }
        ], exp: "Если A ложно: точно известно только про противоречащее O — оно истинно. Об E и I ничего однозначно сказать нельзя (например, если сдали «некоторые, но не все», то I истинно, а E ложно; если никто не сдал — наоборот)." },
        { label: "O ложно", opts: [
          { text: "A истинно", correct: true }, { text: "E ложно", correct: true }, { text: "I истинно", correct: true },
          { text: "A неопределённо", correct: false }, { text: "I ложно", correct: false }, { text: "E истинно", correct: false }
        ], exp: "Если O ложно: противоречащее A обязано быть истинным. Из истинности A сразу следуют ложность E и истинность I." }
      ]);
      const { options, correct } = U.makeOptions(given.opts);
      return {
        slot: "T3.6", topicId: 3, weight: 2, multi: true,
        prompt: `Известно, что суждение <strong>${given.label}</strong> (при условии S ≠ ∅). Отметьте все верные выводы об остальных вершинах логического квадрата.`,
        options, correct,
        explanation: given.exp
      };
    }
  };

  // T3.7 (вес 2, 1 ответ) — чтение монохромного логического шестиугольника (В. В. Долгоруков, с. 35)
  G["T3.7"] = function () {
    const questions = [
      {
        pair: ["SUP", "SYP"],
        prompt: "Какое отношение связывает верхнюю вершину <strong>SUP</strong> («либо все S суть P, либо ни одно S не есть P») и нижнюю <strong>SYP</strong> («некоторые, но не все S суть P») на логическом шестиугольнике?",
        ans: "контрадикторность",
        d: ["подчинение", "контрарность", "субконтрарность"],
        exp: "SUP и SYP соединены центральной жирной диагональю — они противоречат друг другу: либо выполняется одно из крайних утверждений (все или ни одно), либо промежуточное (некоторые, но не все)."
      },
      {
        pair: ["SAP", "SYP"],
        prompt: "В каком отношении находятся вершины <strong>SAP</strong> и <strong>SYP</strong> на логическом шестиугольнике?",
        ans: "контрарность",
        d: ["контрадикторность", "субконтрарность", "подчинение"],
        exp: "Вершины SAP, SEP и SYP образуют перевёрнутый треугольник контрарности (длинный пунктир): любые две из них не могут быть одновременно истинными, но могут быть одновременно ложными (когда истинна третья)."
      },
      {
        pair: ["SUP", "SiP"],
        prompt: "В каком отношении находятся вершины <strong>SUP</strong> и <strong>SiP</strong> на логическом шестиугольнике?",
        ans: "субконтрарность",
        d: ["контрарность", "контрадикторность", "подчинение"],
        exp: "Вершины SUP, SiP и SoP образуют прямой треугольник субконтрарности (точечный пунктир): они не могут быть одновременно ложными, но могут быть одновременно истинными."
      },
      {
        pair: ["SYP", "SoP"],
        prompt: "Что означает стрелка от <strong>SYP</strong> к <strong>SoP</strong> на логическом шестиугольнике?",
        ans: "подчинение: из истинности SYP следует истинность SoP",
        d: ["подчинение: из истинности SoP следует истинность SYP", "контрадикторность между SYP и SoP", "субконтрарность между SYP и SoP"],
        exp: "Стрелка подчинения всегда направлена от более сильного утверждения к более слабому. Поскольку SYP означает «SiP и SoP», из него непосредственно следует SoP."
      }
    ];
    const q = U.pick(questions);
    const { options, correct } = U.makeOptions([
      { text: q.ans, correct: true },
      ...q.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T3.7", topicId: 3, weight: 2, multi: false,
      prompt: q.prompt,
      stimulusHtml: svg.renderHexagon(q.pair, { showLegend: false }),
      options, correct,
      explanation: q.exp
    };
  };

  /* ==================================================================
   * ТЕМА 4. Силлогизмы и энтимемы (7 заданий, сумма весов = 14)
   * ================================================================== */

  // Вспомогательная проверка силлогизма в коде (8 правил!)
  function isDist(type, pos) {
    // pos: 'S' (субъект) или 'P' (предикат)
    if (type === "A") return pos === "S";
    if (type === "E") return true;
    if (type === "I") return false;
    if (type === "O") return pos === "P";
    return false;
  }
  function isNeg(type) { return type === "E" || type === "O"; }
  function isPart(type) { return type === "I" || type === "O"; }

  function checkSyllogism(fig, t1, t2, tc) {
    // Возвращает true, если модус t1 t2 tc по фигуре fig правильный (S,P,M ≠ ∅)
    const mDist1 = (fig === 1 || fig === 3) ? isDist(t1, "S") : isDist(t1, "P");
    const mDist2 = (fig === 1 || fig === 2) ? isDist(t2, "P") : isDist(t2, "S");
    if (!mDist1 && !mDist2) return false; // правило 2
    const pDistPrem = (fig === 1 || fig === 3) ? isDist(t1, "P") : isDist(t1, "S");
    const sDistPrem = (fig === 1 || fig === 2) ? isDist(t2, "S") : isDist(t2, "P");
    if (isDist(tc, "P") && !pDistPrem) return false; // правило 3 для P
    if (isDist(tc, "S") && !sDistPrem) return false; // правило 3 для S
    if (isNeg(t1) && isNeg(t2)) return false; // правило 4
    if (isPart(t1) && isPart(t2)) return false; // правило 5
    if ((isNeg(t1) || isNeg(t2)) && !isNeg(tc)) return false; // правило 6
    if ((isPart(t1) || isPart(t2)) && !isPart(tc)) return false; // правило 7
    if (!isNeg(t1) && !isNeg(t2) && isNeg(tc)) return false; // правило 8
    return true;
  }

  function formatCat(type, S, P) {
    if (type === "A") return `Все ${S} суть ${P}`;
    if (type === "E") return `Ни один ${S} не есть ${P}`;
    if (type === "I") return `Некоторые ${S} суть ${P}`;
    return `Некоторые ${S} не суть ${P}`;
  }

  // T4.1 (вес 1, 1 ответ) — определить P, S, M
  G["T4.1"] = function () {
    const sets = [
      { M: "логик", S: "декан", P: "поэт", p1: "Все логики — поэты.", p2: "Некоторые деканы — логики.", c: "Некоторые деканы — поэты." },
      { M: "учёный", S: "астроном", P: "скептик", p1: "Ни один учёный не является скептиком.", p2: "Все астрономы — учёные.", c: "Ни один астроном не является скептиком." },
      { M: "пианист", S: "студент", P: "композитор", p1: "Некоторые студенты — пианисты.", p2: "Все пианисты — композиторы.", c: "Некоторые студенты — композиторы." }
    ];
    const s = U.pick(sets);
    const { options, correct } = U.makeOptions([
      { text: `больший — «${s.P}», меньший — «${s.S}», средний — «${s.M}»`, correct: true },
      { text: `больший — «${s.S}», меньший — «${s.P}», средний — «${s.M}»`, correct: false },
      { text: `больший — «${s.M}», меньший — «${s.S}», средний — «${s.P}»`, correct: false },
      { text: `больший — «${s.P}», меньший — «${s.M}», средний — «${s.S}»`, correct: false }
    ]);
    return {
      slot: "T4.1", topicId: 4, weight: 1, multi: false,
      prompt: `Укажите больший (P), меньший (S) и средний (M) термины силлогизма:<br><em>«${s.p1} ${s.p2} Следовательно, ${s.c.toLowerCase()}»</em>`,
      options, correct,
      explanation: `Смотрим сначала на заключение «${s.c.replace(/\.$/, "")}»: его субъект — меньший термин S («${s.S}»), предикат — больший термин P («${s.P}», без связки). Понятие, связывающее обе посылки и отсутствующее в заключении, — средний термин M («${s.M}»).`
    };
  };

  // T4.2 (вес 2, 1 ответ) — фигура и модус на живых текстовых суждениях (иногда с переставленными посылками!)
  G["T4.2"] = function () {
    const validModes = [
      { fig: 1, m: "AAA", name: "Barbara" },
      { fig: 1, m: "EAE", name: "Celarent" },
      { fig: 1, m: "AII", name: "Darii" },
      { fig: 2, m: "EAE", name: "Cesare" },
      { fig: 2, m: "AEE", name: "Camestres" },
      { fig: 2, m: "EIO", name: "Festino" },
      { fig: 3, m: "AII", name: "Datisi" },
      { fig: 3, m: "IAI", name: "Disamis" },
      { fig: 4, m: "AEE", name: "Camenes" }
    ];
    const termTriples = [
      { S: { sg: "поэт", pl: "поэты" }, P: { sg: "логик", pl: "логики" }, M: { sg: "философ", pl: "философы" } },
      { S: { sg: "шахматист", pl: "шахматисты" }, P: { sg: "математик", pl: "математики" }, M: { sg: "программист", pl: "программисты" } },
      { S: { sg: "музыкант", pl: "музыканты" }, P: { sg: "критик", pl: "критики" }, M: { sg: "художник", pl: "художники" } },
      { S: { sg: "историк", pl: "историки" }, P: { sg: "биолог", pl: "биологи" }, M: { sg: "исследователь", pl: "исследователи" } },
      { S: { sg: "астроном", pl: "астрономы" }, P: { sg: "химик", pl: "химики" }, M: { sg: "физик", pl: "физики" } },
      { S: { sg: "студент", pl: "студенты" }, P: { sg: "атлет", pl: "атлеты" }, M: { sg: "пианист", pl: "пианисты" } },
      { S: { sg: "экономист", pl: "экономисты" }, P: { sg: "юрист", pl: "юристы" }, M: { sg: "журналист", pl: "журналисты" } },
      { S: { sg: "археолог", pl: "археологи" }, P: { sg: "лингвист", pl: "лингвисты" }, M: { sg: "путешественник", pl: "путешественники" } }
    ];
    const classicCases = [
      {
        fig: 2, m: "AEE", name: "Camestres",
        line1: "Все философы читали Канта.",
        line2: "Миша не читал Канта.",
        concl: "Миша не философ.",
        majorText: "Все философы читали Канта (A)",
        minorText: "Миша не читал Канта (E)",
        termsNote: "P — философ, S — Миша (единичные суждения в силлогистике считаются общими), M — читавшие Канта"
      },
      {
        fig: 1, m: "AAA", name: "Barbara",
        line1: "Свет есть вид огня.",
        line2: "Огонь есть тело.",
        concl: "Свет есть тело.",
        majorText: "Огонь есть тело (A)",
        minorText: "Свет есть вид огня (A)",
        termsNote: "P — тело, S — свет, M — огонь (в исходном тексте посылки идут в обратном порядке: сначала меньшая, затем большая)"
      }
    ];

    const romanArr = ["", "I", "II", "III", "IV"];
    let fig, m, name, line1, line2, concl, explanation;

    if (Math.random() < 0.2) {
      const c = U.pick(classicCases);
      fig = c.fig; m = c.m; name = c.name;
      line1 = c.line1; line2 = c.line2; concl = c.concl;
      const roman = romanArr[fig];
      explanation = `Термины: ${c.termsNote}. Модус записывают в порядке «большая посылка (с P) — меньшая (с S) — заключение»: большая — ${c.majorText}, меньшая — ${c.minorText}, заключение имеет тип ${m[2]}. Значит, модус — ${m}, фигура — ${roman} (${name}).`;
    } else {
      const item = U.pick(validModes);
      const t = U.pick(termTriples);
      const swap = Math.random() < 0.5;
      const fmtTerm = (type, a, b) => formatCat(type, type === "E" ? a.sg : a.pl, type === "E" ? b.sg : b.pl);
      const major = item.fig === 1 || item.fig === 3 ? fmtTerm(item.m[0], t.M, t.P) : fmtTerm(item.m[0], t.P, t.M);
      const minor = item.fig === 1 || item.fig === 2 ? fmtTerm(item.m[1], t.S, t.M) : fmtTerm(item.m[1], t.M, t.S);
      const majorSym = item.fig === 1 || item.fig === 3 ? formatCat(item.m[0], "M", "P") : formatCat(item.m[0], "P", "M");
      const minorSym = item.fig === 1 || item.fig === 2 ? formatCat(item.m[1], "S", "M") : formatCat(item.m[1], "M", "S");
      fig = item.fig; m = item.m; name = item.name;
      line1 = swap ? minor : major;
      line2 = swap ? major : minor;
      concl = fmtTerm(item.m[2], t.S, t.P);
      const roman = romanArr[fig];
      explanation = `Из заключения выделяем термины: меньший S — «${t.S.pl}», больший P — «${t.P.pl}», средний M — «${t.M.pl}». Модус всегда записывают в порядке «большая посылка (с P) — меньшая посылка (с S) — заключение»: большая имеет тип ${m[0]} (${majorSym}), меньшая — ${m[1]} (${minorSym}), заключение — ${m[2]}. Значит, модус — ${m}. Положение среднего термина M даёт фигуру ${roman} (${name}).`;
    }

    const roman = romanArr[fig];
    const wrongFig = U.shuffle([1, 2, 3, 4].filter((f) => f !== fig));
    const revMode = m[1] + m[0] + m[2];
    const raw = [
      { text: `фигура ${roman}, модус ${m}`, correct: true }
    ];
    const seen = new Set([raw[0].text]);
    const candidates = [
      `фигура ${romanArr[wrongFig[0]]}, модус ${m}`,
      `фигура ${romanArr[wrongFig[1]]}, модус ${m}`,
      `фигура ${roman}, модус ${revMode}`,
      `фигура ${romanArr[wrongFig[2]]}, модус ${m}`,
      `фигура ${romanArr[wrongFig[0]]}, модус ${m[0]}${m[2]}${m[1]}`
    ];
    for (const cText of candidates) {
      if (raw.length >= 4) break;
      if (!seen.has(cText)) {
        seen.add(cText);
        raw.push({ text: cText, correct: false });
      }
    }
    const { options, correct } = U.makeOptions(raw);
    return {
      slot: "T4.2", topicId: 4, weight: 2, multi: false,
      prompt: `Определите фигуру и модус силлогизма:<div class="formula-box" style="margin-top:8px;">${line1}<br>${line2}<hr style="border:none;border-top:1px solid #1e2229;margin:4px 0;">${concl}</div>`,
      options, correct,
      explanation
    };
  };

  // T4.3 (вес 2, 1 ответ) — вывод заключения из 2 посылок (проверяется функцией checkSyllogism!)
  G["T4.3"] = function () {
    const cases = [
      {
        fig: 1, t1: "A", t2: "A", best: "A",
        p1: "Все философы любят споры.",
        p2: "Все логики — философы.",
        ans: "Все логики любят споры",
        d: ["Ни один логик не любит споры", "Некоторые логики не любят споры", "Ни одно из заключений вида A, E, I, O не следует"]
      },
      {
        fig: 1, t1: "E", t2: "A", best: "E",
        p1: "Ни один рептилоид не изучает историю.",
        p2: "Все члены кружка — рептилоиды.",
        ans: "Ни один член кружка не изучает историю",
        d: ["Все члены кружка изучают историю", "Некоторые члены кружка изучают историю", "Ни одно из заключений вида A, E, I, O не следует"]
      },
      {
        fig: 2, t1: "A", t2: "E", best: "E",
        p1: "Все отличники сдали тест.",
        p2: "Ни один опоздавший не сдал тест.",
        ans: "Ни один опоздавший не является отличником",
        d: ["Все опоздавшие — отличники", "Некоторые опоздавшие — отличники", "Ни одно из заключений вида A, E, I, O не следует"]
      },
      {
        fig: 2, t1: "E", t2: "I", best: "O",
        p1: "Ни один скептик не верит гороскопам.",
        p2: "Некоторые студенты верят гороскопам.",
        ans: "Некоторые студенты не являются скептиками",
        d: ["Ни один студент не является скептиком", "Некоторые студенты — скептики", "Ни одно из заключений вида A, E, I, O не следует"]
      },
      {
        fig: 3, t1: "A", t2: "A", best: "I",
        p1: "Все ласточки — птицы.",
        p2: "Все ласточки перелётные.",
        ans: "Некоторые перелётные существа — птицы",
        d: ["Все перелётные существа — птицы", "Некоторые перелётные существа не являются птицами", "Ни одно из заключений вида A, E, I, O не следует"]
      },
      {
        fig: 1, t1: "A", t2: "I", best: "I",
        p1: "Все киты — млекопитающие.",
        p2: "Некоторые морские животные — киты.",
        ans: "Некоторые морские животные — млекопитающие",
        d: ["Все морские животные — млекопитающие", "Некоторые морские животные не являются млекопитающими", "Ни одно из заключений вида A, E, I, O не следует"]
      },
      {
        fig: 1, t1: "I", t2: "A", best: null,
        p1: "Некоторые учёные — музыканты.",
        p2: "Все философы — учёные.",
        ans: "Ни одно из заключений вида A, E, I, O не следует",
        d: ["Некоторые философы — музыканты", "Все философы — музыканты", "Ни один философ не является музыкантом"],
        whyNull: "Средний термин («учёные») не распределён ни в одной из посылок (в «Некоторые учёные — музыканты» он стоит в частном суждении, а в «Все философы — учёные» является предикатом общеутвердительного). Нарушено правило 2 — достоверный вывод сделать нельзя."
      },
      {
        fig: 2, t1: "A", t2: "A", best: null,
        p1: "Все поэты — мечтатели.",
        p2: "Все астрономы — мечтатели.",
        ans: "Ни одно из заключений вида A, E, I, O не следует",
        d: ["Все астрономы — поэты", "Некоторые астрономы — поэты", "Ни один астроном не является поэтом"],
        whyNull: "Обе посылки — общеутвердительные (A), причём средний термин («мечтатели») в обеих стоит на месте предиката и поэтому ни разу не распределён. Нарушено правило 2 — никакой обязательный вывод о связи астрономов и поэтов не следует."
      }
    ];
    const c = U.pick(cases);
    const hasValid = c.best !== null;
    const raw = [
      { text: c.ans, correct: true },
      ...c.d.map((x) => ({ text: x, correct: false }))
    ];
    const { options, correct } = U.makeOptions(raw);
    const exp = hasValid
      ? `Проверяем по общим правилам силлогизма: для фигуры ${["", "I", "II", "III", "IV"][c.fig]} и посылок ${c.t1}, ${c.t2} допустимый вывод — «${c.ans}» (тип ${c.best}).`
      : c.whyNull;
    return {
      slot: "T4.3", topicId: 4, weight: 2, multi: false,
      prompt: `Какое заключение логически следует из двух посылок (все термины считаются непустыми):<br>1. <em>${c.p1}</em><br>2. <em>${c.p2}</em>`,
      options, correct,
      explanation: exp
    };
  };

  // T4.4 (вес 3, мн. выбор) — выводы из 3 посылок (непустые термины, ослабленные модусы!)
  G["T4.4"] = function () {
    const scenario = U.pick([
      {
        premises: ["Все астрономы — физики.", "Все физики изучают математику.", "Ни один поэт не изучает математику."],
        opts: [
          { text: "Все астрономы изучают математику", correct: true, why: "«Все астрономы изучают математику» (Barbara из 1 и 2)" },
          { text: "Некоторые астрономы изучают математику", correct: true, why: "«Некоторые астрономы изучают математику» (ослабленный вывод при непустых терминах)" },
          { text: "Ни один астроном не является поэтом", correct: true, why: "«Ни один астроном не является поэтом» (Cesare из 3-й посылки и вывода 1–2)" },
          { text: "Некоторые поэты не являются астрономами", correct: true, why: "«Некоторые поэты не являются астрономами» (обращение E и ослабление до O)" },
          { text: "Все поэты — физики", correct: false, why: "«Все поэты — физики» противоречит 2-й и 3-й посылкам (ни один поэт не является физиком)" },
          { text: "Некоторые физики — поэты", correct: false, why: "«Некоторые физики — поэты» противоречит 2-й и 3-й посылкам" }
        ]
      },
      {
        premises: ["Ни один историк не является ботаником.", "Все ботаники любят прогулки.", "Все архивариусы — историки."],
        opts: [
          { text: "Ни один архивариус не является ботаником", correct: true, why: "«Ни один архивариус не является ботаником» (Celarent из 1 и 3)" },
          { text: "Некоторые любители прогулок не являются историками", correct: true, why: "«Некоторые любители прогулок не являются историками» (Fesapo, EAO-4, из 1 и 2 при непустоте ботаников)" },
          { text: "Некоторые архивариусы не являются ботаниками", correct: true, why: "«Некоторые архивариусы не являются ботаниками» (ослабление E до O при непустых терминах)" },
          { text: "Ни один архивариус не любит прогулки", correct: false, why: "«Ни один архивариус не любит прогулки» не следует (больший термин «любящий прогулки» не распределён во 2-й посылке)" },
          { text: "Все любители прогулок — ботаники", correct: false, why: "«Все любители прогулок — ботаники» — незаконное чистое обращение A-посылки 2" },
          { text: "Некоторые ботаники — архивариусы", correct: false, why: "«Некоторые ботаники — архивариусы» противоречит выводу «Ни один архивариус не является ботаником»" }
        ]
      },
      {
        premises: ["Все логики внимательно читают тексты.", "Некоторые студенты — логики.", "Ни один человек, внимательно читающий тексты, не верит первому слуху."],
        opts: [
          { text: "Некоторые студенты внимательно читают тексты", correct: true, why: "«Некоторые студенты внимательно читают тексты» (Darii из 1 и 2)" },
          { text: "Некоторые студенты не верят первому слуху", correct: true, why: "«Некоторые студенты не верят первому слуху» (Ferio из вывода 1–3 и 2-й посылки)" },
          { text: "Ни один логик не верит первому слуху", correct: true, why: "«Ни один логик не верит первому слуху» (Celarent из 1 и 3)" },
          { text: "Ни один студент не верит первому слуху", correct: false, why: "«Ни один студент не верит первому слуху» не следует (термин «студенты» не распределён в частной посылке 2)" },
          { text: "Все студенты — логики", correct: false, why: "«Все студенты — логики» — незаконное усиление частной посылки 2 до общей" },
          { text: "Все, кто внимательно читает тексты, — логики", correct: false, why: "«Все, кто внимательно читает тексты, — логики» — незаконное чистое обращение A-посылки 1" }
        ]
      },
      {
        premises: ["Все скрипачи умеют читать с листа.", "Все музыканты оркестра — скрипачи.", "Некоторые дирижёры — музыканты оркестра."],
        opts: [
          { text: "Все музыканты оркестра умеют читать с листа", correct: true, why: "«Все музыканты оркестра умеют читать с листа» (Barbara из 1 и 2)" },
          { text: "Некоторые дирижёры — скрипачи", correct: true, why: "«Некоторые дирижёры — скрипачи» (Darii из 2 и 3)" },
          { text: "Некоторые дирижёры умеют читать с листа", correct: true, why: "«Некоторые дирижёры умеют читать с листа» (Darii из 1 и предыдущего вывода)" },
          { text: "Все дирижёры умеют читать с листа", correct: false, why: "«Все дирижёры умеют читать с листа» не следует (термин «дирижёры» не распределён в частной посылке 3)" },
          { text: "Ни один дирижёр не является скрипачом", correct: false, why: "«Ни один дирижёр не является скрипачом» противоречит выводу «Некоторые дирижёры — скрипачи»" },
          { text: "Все умеющие читать с листа — скрипачи", correct: false, why: "«Все умеющие читать с листа — скрипачи» — незаконное чистое обращение A-посылки 1" }
        ]
      }
    ]);
    const pickedTrue = U.sample(scenario.opts.filter((o) => o.correct), 3);
    const pickedFalse = U.sample(scenario.opts.filter((o) => !o.correct), 2);
    const picked = pickedTrue.concat(pickedFalse);
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T4.4", topicId: 4, weight: 3, multi: true,
      prompt: `Приняты три посылки (все термины непустые):<br>${scenario.premises.map((p, i) => `${i + 1}. <em>${p}</em>`).join("<br>")}<br>Отметьте все заключения, которые достоверно следуют из этих посылок.`,
      options, correct,
      explanation: `Достоверно следуют: ${pickedTrue.map((o) => o.why).join("; ")}. Остальные варианты не следуют: ${pickedFalse.map((o) => o.why).join("; ")}.`
    };
  };

  // T4.5 (вес 2, 1 ответ) — восстановление пропущенной посылки энтимемы (вкл. «нельзя восстановить»)
  G["T4.5"] = function (ctx) {
    const bank = [
      {
        tag: "negPrem",
        p: "Все киты — млекопитающие.",
        c: "Ни один кит не является рыбой.",
        a: "Ни одно млекопитающее не является рыбой.",
        d: ["Некоторые рыбы — млекопитающие.", "Все рыбы — млекопитающие.", "Энтимему нельзя восстановить."],
        exp: "Заключение отрицательное (E), а данная посылка утвердительная (A) — значит, пропущенная посылка обязана быть отрицательной. Термин «рыба» распределён в заключении, значит должен быть распределён и в новой посылке. Подходит «Ни одно млекопитающее не является рыбой»."
      },
      {
        tag: "singular",
        p: "Все участники хора умеют читать ноты.",
        c: "Антон умеет читать ноты.",
        a: "Антон — участник хора.",
        d: ["Ни один участник хора не умеет читать ноты.", "Некоторые умеющие читать ноты — участники хора.", "Энтимему нельзя восстановить."],
        exp: "В заключении субъект «Антон», а в данной посылке есть только предикат «умеют читать ноты». Не хватает меньшей посылки, связывающей «Антона» со средним термином: «Антон — участник хора». (Единичные высказывания в силлогистике трактуются как общие суждения типа A.)"
      },
      {
        tag: "negToAff",
        p: "Ни один спортсмен не курит.",
        c: "Все марафонцы курят.",
        a: "Энтимему нельзя восстановить.",
        d: ["Все марафонцы — спортсмены.", "Ни один марафонец не является спортсменом.", "Некоторые спортсмены — марафонцы."],
        exp: "Посылка отрицательная, а заключение утвердительное! По общим правилам силлогизма, если одна из посылок отрицательная, заключение также обязано быть отрицательным — никакая вторая посылка этого не исправит."
      },
      {
        tag: "partToUniv",
        p: "Некоторые студенты изучают греческий.",
        c: "Все логики изучают греческий.",
        a: "Энтимему нельзя восстановить.",
        d: ["Все логики — студенты.", "Все студенты — логики.", "Ни один логик не является студентом."],
        exp: "Посылка частная, а заключение общее! По общим правилам силлогизма, если одна из посылок частная, заключение обязано быть частным. Восстановить правильный силлогизм невозможно."
      }
    ];
    const b = U.pick(bank);
    if (ctx) ctx.t45Tag = b.tag;
    const { options, correct } = U.makeOptions([
      { text: b.a, correct: true },
      ...b.d.map((x) => ({ text: x, correct: false }))
    ]);
    return {
      slot: "T4.5", topicId: 4, weight: 2, multi: false,
      prompt: `Какой посылки не хватает в энтимеме, чтобы восстановить её до правильного силлогизма?<br>Данная посылка: <em>«${b.p}»</em><br>Заключение: <em>«${b.c}»</em>`,
      options, correct,
      explanation: b.exp
    };
  };

  // T4.6 (вес 2, мн. выбор) — неверные утверждения о правильных силлогизмах
  G["T4.6"] = function (ctx) {
    const bank = [
      { tag: "twoNeg", text: "В правильном силлогизме обе посылки могут быть отрицательными", correct: true, why: "из двух отрицательных посылок вывод невозможен" },
      { tag: "twoPart", text: "В правильном силлогизме обе посылки могут быть частными", correct: true, why: "из двух частных посылок достоверный вывод не следует" },
      { tag: "affToNeg", text: "В правильном силлогизме из двух утвердительных посылок можно получить отрицательное заключение", correct: true, why: "из двух утвердительных посылок следует только утвердительное заключение" },
      { tag: "midInConcl", text: "Средний термин обязательно должен входить в заключение", correct: true, why: "средний термин связывает посылки и никогда не входит в заключение" },
      { tag: "fourTerms", text: "В простом категорическом силлогизме допускается четыре различных термина", correct: true, why: "в силлогизме должно быть строго три термина (учетверение терминов — логическая ошибка)" },
      { tag: "partToUniv", text: "Если одна посылка частная, заключение обязано быть частным", correct: false, why: "при наличии частной посылки заключение действительно обязано быть частным (это верное правило, поэтому отмечать его не нужно)" },
      { tag: "midDist", text: "Средний термин должен быть распределён хотя бы в одной посылке", correct: false, why: "обязательная распределённость среднего термина хотя бы в одной посылке — верное правило силлогизма" },
      { tag: "threeTerms", text: "В правильном силлогизме должно быть ровно три термина", correct: false, why: "наличие ровно трёх терминов (S, P, M) — верное требование к простому категорическому силлогизму" },
      { tag: "fourFigs", text: "Простой категорический силлогизм имеет четыре фигуры в зависимости от положения среднего термина", correct: false, why: "деление на четыре фигуры по положению среднего термина M — верное положение силлогистики" }
    ];
    const banTag = ctx && ctx.t45Tag;
    const avail = banTag ? bank.filter((o) => o.tag !== banTag) : bank;
    const pickedTrue = U.sample(avail.filter((o) => o.correct), 3);
    const pickedFalse = U.sample(avail.filter((o) => !o.correct), 3);
    const picked = pickedTrue.concat(pickedFalse);
    if (ctx) ctx.t46Tags = new Set(picked.map((o) => o.tag));
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T4.6", topicId: 4, weight: 2, multi: true,
      prompt: "Отметьте все <strong>неверные</strong> утверждения о правильных категорических силлогизмах.",
      options, correct,
      explanation: `В вопросе требовалось отметить именно ЛОЖНЫЕ утверждения. Ложны (и потому отмечаются): ${pickedTrue.map((o) => o.why).join("; ")}. Остальные три пункта являются истинными правилами силлогистики: ${pickedFalse.map((o) => o.why).join("; ")}.`
    };
  };

  // T4.7 (вес 2, мн. выбор) — правила простого категорического силлогизма
  G["T4.7"] = function (ctx) {
    const bank = [
      { tag: "twoNeg", text: "Из двух отрицательных посылок нельзя сделать достоверный вывод", correct: true, why: "из двух отрицательных посылок действительно нельзя сделать достоверный вывод" },
      { tag: "negToAff", text: "Если одна посылка отрицательная, то и заключение должно быть отрицательным", correct: true, why: "при одной отрицательной посылке заключение обязано быть отрицательным" },
      { tag: "extDist", text: "Термин, распределённый в заключении, должен быть распределён и в своей посылке", correct: true, why: "крайний термин (S или P) не может быть распределён в заключении, если он не был распределён в посылке" },
      { tag: "univToPart", text: "Из двух общих посылок (при непустых терминах) иногда можно получить частное заключение", correct: true, why: "из двух общих посылок при непустых терминах может следовать частный вывод (например, в модусах III фигуры вроде Darapti или в ослабленных модусах вроде Barbari)" },
      { tag: "fig2Neg", text: "Во второй фигуре силлогизма одна из посылок обязательно отрицательная, а большая посылка — общая", correct: true, why: "по специальным правилам II фигуры (где M — предикат обеих посылок) одна посылка обязана быть отрицательной, а большая — общей" },
      { tag: "twoPart", text: "Из двух частных посылок всегда следует частное заключение", correct: false, why: "из двух частных посылок никакой достоверный вывод вообще не следует" },
      { tag: "midDist", text: "Средний термин достаточно не распределять ни в одной из посылок", correct: false, why: "средний термин обязан быть распределён хотя бы в одной из посылок" },
      { tag: "univOnly", text: "Если обе посылки общие, заключение обязательно должно быть общим", correct: false, why: "из двух общих посылок при непустых терминах вполне может следовать частное заключение (например, в модусах III фигуры вроде Darapti или в ослабленных модусах вроде Barbari)" },
      { tag: "fig1Aff", text: "В первой фигуре силлогизма меньшая посылка обязательно должна быть отрицательной", correct: false, why: "по специальным правилам I фигуры меньшая посылка, напротив, обязана быть утвердительной (а большая — общей)" }
    ];
    const usedTags = (ctx && ctx.t46Tags) || new Set();
    const ban45 = ctx && ctx.t45Tag;
    const preferFilter = (arr, k) => {
      const fresh = arr.filter((o) => !usedTags.has(o.tag) && o.tag !== ban45);
      if (fresh.length >= k) return U.sample(fresh, k);
      const rest = arr.filter((o) => !fresh.includes(o));
      return fresh.concat(U.sample(rest, k - fresh.length));
    };
    let pickedTrue = preferFilter(bank.filter((o) => o.correct), 3);
    // Не ставим одновременно зеркальную пару univToPart (true) и univOnly (false) в один и тот же вопрос
    const falsePool = pickedTrue.some((o) => o.tag === "univToPart")
      ? bank.filter((o) => !o.correct && o.tag !== "univOnly")
      : bank.filter((o) => !o.correct);
    let pickedFalse = preferFilter(falsePool, 3);
    const picked = pickedTrue.concat(pickedFalse);
    const { options, correct } = U.makeOptions(picked);
    return {
      slot: "T4.7", topicId: 4, weight: 2, multi: true,
      prompt: "Какие из следующих утверждений являются верными правилами (или следствиями правил) простого категорического силлогизма?",
      options, correct,
      explanation: `Верные правила среди вариантов: ${pickedTrue.map((o) => o.why).join("; ")}. Ошибочные утверждения: ${pickedFalse.map((o) => o.why).join("; ")}.`
    };
  };

  window.LogicTrainer.generators = Object.assign(window.LogicTrainer.generators || {}, G);
})();
