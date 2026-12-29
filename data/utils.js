(function () {
  window.LogicTrainer = window.LogicTrainer || {};
  const U = {};

  U.randInt = function (min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  };

  U.pick = function (arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  };

  U.shuffle = function (arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  U.sample = function (arr, k) {
    return U.shuffle(arr).slice(0, Math.min(k, arr.length));
  };

  U.escapeHtml = function (str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  };

  U.formatSet = function (arr) {
    if (!arr || arr.length === 0) return "∅";
    return "{" + arr.join(", ") + "}";
  };

  U.arraysEqualAsSets = function (a, b) {
    const sa = new Set(a);
    const sb = new Set(b);
    if (sa.size !== sb.size) return false;
    for (const x of sa) {
      if (!sb.has(x)) return false;
    }
    return true;
  };

  /**
   * Сборка вариантов ответа с перемешиванием и сохранением индексов верных.
   * optionsRaw: [{ text: string, correct: boolean, html?: boolean, note?: string }]
   */
  U.makeOptions = function (optionsRaw, preserveOrder) {
    const list = preserveOrder ? optionsRaw.slice() : U.shuffle(optionsRaw);
    const options = list.map((o) => ({
      text: o.text,
      isHtml: Boolean(o.html)
    }));
    const correct = [];
    list.forEach((o, idx) => {
      if (o.correct) correct.push(idx);
    });
    return { options, correct };
  };

  /* ------------------------------------------------------------------
   *  Парсер и вычислитель формул КЛВ
   *  Поддерживает: ¬, !, ∧, &, ∨, →, ↔, ⊻, |, ↓, скобки, переменные p,q,r,s,a,b,c и 0/1
   *  Приоритет (от слабого к сильному):
   *    ↔  <  →  <  ∨ / ⊻ / ↓  <  ∧ / |  <  ¬
   * ------------------------------------------------------------------ */
  function tokenize(expr) {
    const tokens = [];
    let i = 0;
    const s = expr.replace(/\s+/g, "");
    while (i < s.length) {
      const ch = s[i];
      if (ch === "(" || ch === ")" || ch === "0" || ch === "1") {
        tokens.push({ type: ch, val: ch });
        i++;
      } else if (ch === "¬" || ch === "!" || ch === "~") {
        tokens.push({ type: "NOT", val: "¬" });
        i++;
      } else if (ch === "∧" || ch === "&") {
        tokens.push({ type: "AND", val: "∧" });
        i++;
      } else if (ch === "|") {
        tokens.push({ type: "NAND", val: "|" });
        i++;
      } else if (ch === "∨") {
        tokens.push({ type: "OR", val: "∨" });
        i++;
      } else if (ch === "⊻" || ch === "⊕") {
        tokens.push({ type: "XOR", val: "⊻" });
        i++;
      } else if (ch === "↓") {
        tokens.push({ type: "NOR", val: "↓" });
        i++;
      } else if (ch === "→") {
        tokens.push({ type: "IMP", val: "→" });
        i++;
      } else if (ch === "-" && s[i + 1] === ">") {
        tokens.push({ type: "IMP", val: "→" });
        i += 2;
      } else if (ch === "↔") {
        tokens.push({ type: "IFF", val: "↔" });
        i++;
      } else if (ch === "<" && s[i + 1] === "-" && s[i + 2] === ">") {
        tokens.push({ type: "IFF", val: "↔" });
        i += 3;
      } else if (/[a-zA-Z]/.test(ch)) {
        tokens.push({ type: "VAR", val: ch });
        i++;
      } else {
        throw new Error("Неизвестный символ в формуле: " + ch + " (" + expr + ")");
      }
    }
    return tokens;
  }

  U.parseFormula = function (expr) {
    const tokens = tokenize(expr);
    let pos = 0;
    function peek() { return tokens[pos]; }
    function consume() { return tokens[pos++]; }

    function parseIff() {
      let left = parseImp();
      while (peek() && peek().type === "IFF") {
        consume();
        const right = parseImp();
        left = { op: "IFF", left, right };
      }
      return left;
    }

    function parseImp() {
      const left = parseOr();
      if (peek() && peek().type === "IMP") {
        consume();
        const right = parseImp(); // правоассоциативна
        return { op: "IMP", left, right };
      }
      return left;
    }

    function parseOr() {
      let left = parseAnd();
      while (peek() && (peek().type === "OR" || peek().type === "XOR" || peek().type === "NOR")) {
        const t = consume();
        const right = parseAnd();
        left = { op: t.type, left, right };
      }
      return left;
    }

    function parseAnd() {
      let left = parseNot();
      while (peek() && (peek().type === "AND" || peek().type === "NAND")) {
        const t = consume();
        const right = parseNot();
        left = { op: t.type, left, right };
      }
      return left;
    }

    function parseNot() {
      if (peek() && peek().type === "NOT") {
        consume();
        return { op: "NOT", arg: parseNot() };
      }
      if (peek() && peek().type === "(") {
        consume();
        const inner = parseIff();
        if (!peek() || peek().type !== ")") {
          throw new Error("Не закрыта скобка в формуле: " + expr);
        }
        consume();
        return inner;
      }
      if (peek() && (peek().type === "0" || peek().type === "1")) {
        const t = consume();
        return { op: "CONST", val: t.val === "1" };
      }
      if (peek() && peek().type === "VAR") {
        const t = consume();
        return { op: "VAR", name: t.val };
      }
      throw new Error("Синтаксическая ошибка в формуле: " + expr);
    }

    const ast = parseIff();
    if (pos !== tokens.length) {
      throw new Error("Лишние символы в формуле: " + expr);
    }
    return ast;
  };

  U.evalAst = function (ast, env) {
    switch (ast.op) {
      case "CONST": return ast.val;
      case "VAR": return Boolean(env[ast.name]);
      case "NOT": return !U.evalAst(ast.arg, env);
      case "AND": return U.evalAst(ast.left, env) && U.evalAst(ast.right, env);
      case "NAND": return !(U.evalAst(ast.left, env) && U.evalAst(ast.right, env));
      case "OR": return U.evalAst(ast.left, env) || U.evalAst(ast.right, env);
      case "NOR": return !(U.evalAst(ast.left, env) || U.evalAst(ast.right, env));
      case "XOR": return U.evalAst(ast.left, env) !== U.evalAst(ast.right, env);
      case "IMP": return !U.evalAst(ast.left, env) || U.evalAst(ast.right, env);
      case "IFF": return U.evalAst(ast.left, env) === U.evalAst(ast.right, env);
      default: throw new Error("Неизвестный узел AST: " + ast.op);
    }
  };

  U.getVars = function (exprOrAst) {
    const ast = typeof exprOrAst === "string" ? U.parseFormula(exprOrAst) : exprOrAst;
    const set = new Set();
    (function walk(node) {
      if (!node) return;
      if (node.op === "VAR") set.add(node.name);
      walk(node.arg);
      walk(node.left);
      walk(node.right);
    })(ast);
    return Array.from(set).sort();
  };

  U.allValuations = function (vars) {
    const rows = [];
    const n = vars.length;
    const total = 1 << n;
    for (let mask = 0; mask < total; mask++) {
      const env = {};
      for (let i = 0; i < n; i++) {
        // стандартный порядок: сначала 1, потом 0
        env[vars[i]] = Boolean(((total - 1 - mask) >> (n - 1 - i)) & 1);
      }
      rows.push(env);
    }
    return rows;
  };

  U.evalFormula = function (expr, env) {
    return U.evalAst(U.parseFormula(expr), env);
  };

  U.formatValuation = function (env, vars) {
    const keys = vars || Object.keys(env).sort();
    return keys.map((k) => k + " = " + (env[k] ? "1" : "0")).join(", ");
  };

  U.classifyFormula = function (expr) {
    const ast = U.parseFormula(expr);
    const vars = U.getVars(ast);
    const rows = U.allValuations(vars);
    let hasT = false;
    let hasF = false;
    for (const env of rows) {
      if (U.evalAst(ast, env)) hasT = true;
      else hasF = true;
    }
    if (hasT && !hasF) return "tautology";
    if (!hasT && hasF) return "contradiction";
    return "contingent";
  };

  U.areEquivalent = function (e1, e2, varsOpt) {
    const a1 = U.parseFormula(e1);
    const a2 = U.parseFormula(e2);
    const vars = varsOpt || Array.from(new Set([...U.getVars(a1), ...U.getVars(a2)])).sort();
    return U.allValuations(vars).every((env) => U.evalAst(a1, env) === U.evalAst(a2, env));
  };

  /**
   * Возвращает множество пар значений (valA, valB) и название отношения
   * строго по терминологии В. В. Долгорукова (для двух случайных формул — ровно одно!).
   */
  U.formulaRelation = function (exprA, exprB) {
    const a = U.parseFormula(exprA);
    const b = U.parseFormula(exprB);
    const vars = Array.from(new Set([...U.getVars(a), ...U.getVars(b)])).sort();
    const pairs = new Set();
    for (const env of U.allValuations(vars)) {
      const va = U.evalAst(a, env) ? "1" : "0";
      const vb = U.evalAst(b, env) ? "1" : "0";
      pairs.add(va + vb);
    }
    const key = ["11", "10", "01", "00"].filter((p) => pairs.has(p)).join(",");
    const names = {
      "11,00": "equivalence",
      "10,01": "contradictory",
      "10,01,00": "contrary",
      "11,10,01": "subcontrary",
      "11,01,00": "subord_ab", // A подчиняет B (из A следует B)
      "11,10,00": "subord_ba", // B подчиняет A (из B следует A)
      "11,10,01,00": "independent"
    };
    return {
      key,
      pairs: Array.from(pairs),
      relation: names[key] || "non_contingent",
      isContingentPair: Boolean(names[key])
    };
  };

  U.findCounterexample = function (premises, conclusion) {
    const pAsts = premises.map((p) => U.parseFormula(p));
    const cAst = U.parseFormula(conclusion);
    const vars = Array.from(new Set([
      ...pAsts.flatMap((a) => U.getVars(a)),
      ...U.getVars(cAst)
    ])).sort();
    for (const env of U.allValuations(vars)) {
      const allP = pAsts.every((a) => U.evalAst(a, env));
      const cVal = U.evalAst(cAst, env);
      if (allP && !cVal) {
        return { env, vars };
      }
    }
    return null;
  };

  /**
   * Рендер доказательства в стиле Фитча (чистая монохромная графика).
   * rows: [{ n, depth, formula, rule, premiseEnd?, highlight? }]
   */
  U.renderFitch = function (rows) {
    let html = '<table class="fitch-proof">';
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i];
      const prev = i > 0 ? rows[i - 1] : null;
      const cls = r.highlight ? ' class="highlight-row"' : "";
      const isNewSubproof = r.depth > 0 && (
        (r.rule && r.rule.indexOf("допущение") !== -1) ||
        !prev || prev.depth < r.depth
      );
      let bars = "";
      for (let d = 0; d < r.depth; d++) {
        const isOpeningBar = isNewSubproof && d === r.depth - 1;
        bars += isOpeningBar
          ? '<span class="fitch-bar fitch-bar-start"></span>'
          : '<span class="fitch-bar"></span>';
      }
      const endCls = (r.premiseEnd ? " premise-end" : "") + (r.depth > 0 ? " has-bar" : "");
      html += `<tr${cls}>
        <td class="fitch-num">${U.escapeHtml(r.n)}</td>
        <td class="fitch-bars"><div class="fitch-cell-inner">${bars}<span class="fitch-formula${endCls}">${U.escapeHtml(r.formula)}</span></div></td>
        <td class="fitch-rule">${U.escapeHtml(r.rule || "")}</td>
      </tr>`;
    }
    html += "</table>";
    return html;
  };

  /**
   * Рендер аналитической таблицы (формат Tree Proof Generator).
   * stem: [{ n, formula, ref, highlight? }]
   * branches?: [{ rows: [{ n, formula, ref, highlight? }], closed?: boolean }]
   */
  U.renderTableau = function (stem, branches) {
    function renderRow(r) {
      const cls = r.highlight ? "tableau-row highlight-row" : "tableau-row";
      const hasNum = r.n !== "" && r.n !== null && r.n !== undefined;
      return `<div class="${cls}">
        <span class="tableau-num">${hasNum ? U.escapeHtml(r.n) + "." : ""}</span>
        <span>${U.escapeHtml(r.formula)}</span>
        <span class="tableau-ref">${U.escapeHtml(r.ref || "")}</span>
      </div>`;
    }
    let html = '<div class="tableau-box">';
    stem.forEach((r) => { html += renderRow(r); });
    if (branches && branches.length > 0) {
      html += '<div class="tableau-branches">';
      for (const b of branches) {
        html += '<div class="tableau-branch">';
        b.rows.forEach((r) => { html += renderRow(r); });
        if (b.closed) html += '<div class="tableau-close">×</div>';
        html += "</div>";
      }
      html += "</div>";
    }
    html += "</div>";
    return html;
  };

  window.LogicTrainer.utils = U;
})();
