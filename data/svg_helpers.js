(function () {
  window.LogicTrainer = window.LogicTrainer || {};
  const S = {};

  /**
   * Диаграмма Венна для 3 множеств A, B, C (монохромная, с диагональной штриховкой).
   * activeRegions: массив битовых масок (строки '000'..'111'), где 1-й бит = A, 2-й = B, 3-й = C.
   * Вычисляет точный результат через SVG clipPath для каждой области!
   */
  S.renderVenn3 = function (activeRegions, uid) {
    const id = uid || "v" + Math.floor(Math.random() * 1e6);
    const active = new Set(activeRegions);

    // Координаты 3 кругов
    const cxA = 120, cyA = 100, r = 60;
    const cxB = 180, cyB = 100;
    const cxC = 150, cyC = 150;
    const W = 300, H = 252;

    // Для точной отрисовки произвольной комбинации 8 областей используем
    // аккуратную растеризованную SVG-сетку точек/клеток внутри областей (не требует сложных Bezier!)
    // Нет — ещё чище: малые SVG clipPath-композиции с <mask>!
    let defs = `
      <pattern id="hatch-${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="7" stroke="#243b61" stroke-width="2.2" />
      </pattern>
      <mask id="mA-${id}"><rect width="${W}" height="${H}" fill="#fff"/></mask>
    `;

    // Используем маски для каждой из 8 областей (bit A, bit B, bit C)
    const regions = ["000", "100", "010", "001", "110", "101", "011", "111"];
    let fills = "";

    regions.forEach((bits) => {
      if (!active.has(bits)) return;
      const inA = bits[0] === "1";
      const inB = bits[1] === "1";
      const inC = bits[2] === "1";
      const mid = `rm-${id}-${bits}`;
      // Строим булеву маску: сначала включаем нужное множество, потом вычитаем лишние
      // В SVG пересечение достигается вложенными mask/clipPath; проще всего:
      // последовательно создать 3 clipPath (A, B, C) и инвертированные маски (~A, ~B, ~C).
      let inner = `<rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="url(#hatch-${id})" />`;
      // Применим последовательную обёртку в <g> с маской для каждого круга
      defs += `
        <mask id="${mid}-a">
          <rect width="${W}" height="${H}" fill="${inA ? "#000" : "#fff"}" />
          <circle cx="${cxA}" cy="${cyA}" r="${r}" fill="${inA ? "#fff" : "#000"}" />
        </mask>
        <mask id="${mid}-b">
          <rect width="${W}" height="${H}" fill="${inB ? "#000" : "#fff"}" />
          <circle cx="${cxB}" cy="${cyB}" r="${r}" fill="${inB ? "#fff" : "#000"}" />
        </mask>
        <mask id="${mid}-c">
          <rect width="${W}" height="${H}" fill="${inC ? "#000" : "#fff"}" />
          <circle cx="${cxC}" cy="${cyC}" r="${r}" fill="${inC ? "#fff" : "#000"}" />
        </mask>
      `;
      fills += `<g mask="url(#${mid}-a)"><g mask="url(#${mid}-b)"><g mask="url(#${mid}-c)">${inner}</g></g></g>`;
    });

    return `
      <div class="svg-wrap">
        <svg viewBox="0 0 ${W} ${H}" width="320" height="269" role="img" aria-label="Диаграмма Венна для множеств A, B, C">
          <defs>${defs}</defs>
          <rect x="10" y="10" width="${W - 20}" height="${H - 20}" fill="#fff" stroke="#1e2229" stroke-width="1.3" />
          ${fills}
          <circle cx="${cxA}" cy="${cyA}" r="${r}" fill="none" stroke="#1e2229" stroke-width="1.5" />
          <circle cx="${cxB}" cy="${cyB}" r="${r}" fill="none" stroke="#1e2229" stroke-width="1.5" />
          <circle cx="${cxC}" cy="${cyC}" r="${r}" fill="none" stroke="#1e2229" stroke-width="1.5" />
          <text x="64" y="60" font-size="14" font-weight="700" fill="#181a1f">A</text>
          <text x="226" y="60" font-size="14" font-weight="700" fill="#181a1f">B</text>
          <text x="150" y="230" font-size="14" font-weight="700" text-anchor="middle" fill="#181a1f">C</text>
          <text x="272" y="28" font-size="12" font-style="italic" fill="#555b66">U</text>
        </svg>
        <div class="svg-legend"><span>Заштрихована искомая область множеств A, B, C</span></div>
      </div>`;
  };

  /**
   * Круги Эйлера для 3 понятий (монохромные, компактные для вариантов ответа и вопросов).
   * preset: ключ схемы.
   */
  S.renderEuler3 = function (preset, labels, size) {
    const [L1, L2, L3] = labels || ["A", "B", "C"];
    const w = size === "sm" ? 190 : 240;
    const h = size === "sm" ? 118 : 148;
    const stroke = "#1e2229";
    let body = "";

    switch (preset) {
      case "nested": // L1 ⊂ L2 ⊂ L3
        body = `
          <circle cx="120" cy="74" r="60" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="110" cy="78" r="40" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="102" cy="82" r="20" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <text x="102" y="86" font-size="12" text-anchor="middle" font-weight="600">${L1}</text>
          <text x="135" y="72" font-size="12" text-anchor="middle" font-weight="600">${L2}</text>
          <text x="155" y="42" font-size="12" text-anchor="middle" font-weight="600">${L3}</text>
        `;
        break;
      case "two_inside_one_disjoint": // L1, L2 ⊂ L3, L1 ∩ L2 = ∅
        body = `
          <ellipse cx="120" cy="74" rx="92" ry="56" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="80" cy="82" r="30" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="160" cy="82" r="30" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <text x="80" y="86" font-size="12" text-anchor="middle" font-weight="600">${L1}</text>
          <text x="160" y="86" font-size="12" text-anchor="middle" font-weight="600">${L2}</text>
          <text x="120" y="38" font-size="12" text-anchor="middle" font-weight="600">${L3}</text>
        `;
        break;
      case "two_inside_one_overlap": // L1, L2 ⊂ L3, L1 ∩ L2 ≠ ∅
        body = `
          <ellipse cx="120" cy="74" rx="92" ry="56" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="96" cy="82" r="34" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="144" cy="82" r="34" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <text x="84" y="86" font-size="12" text-anchor="middle" font-weight="600">${L1}</text>
          <text x="156" y="86" font-size="12" text-anchor="middle" font-weight="600">${L2}</text>
          <text x="120" y="36" font-size="12" text-anchor="middle" font-weight="600">${L3}</text>
        `;
        break;
      case "sub_and_overlap": // L1 целиком внутри пересечения L2 ∩ L3
        body = `
          <circle cx="94" cy="76" r="48" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="146" cy="76" r="48" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="120" cy="76" r="17" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <text x="120" y="80" font-size="12" text-anchor="middle" font-weight="600">${L1}</text>
          <text x="72" y="80" font-size="12" text-anchor="middle" font-weight="600">${L2}</text>
          <text x="168" y="80" font-size="12" text-anchor="middle" font-weight="600">${L3}</text>
        `;
        break;
      case "chain_overlap": // L1∩L2≠∅, L2∩L3≠∅, L1∩L3=∅
        body = `
          <circle cx="66" cy="76" r="38" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="120" cy="76" r="38" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="174" cy="76" r="38" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <text x="52" y="80" font-size="12" text-anchor="middle" font-weight="600">${L1}</text>
          <text x="120" y="80" font-size="12" text-anchor="middle" font-weight="600">${L2}</text>
          <text x="188" y="80" font-size="12" text-anchor="middle" font-weight="600">${L3}</text>
        `;
        break;
      case "one_sub_one_disjoint": // L1 ⊂ L2, L3 отдельно от обоих
        body = `
          <circle cx="76" cy="74" r="44" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="76" cy="82" r="22" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="178" cy="74" r="36" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <text x="76" y="86" font-size="12" text-anchor="middle" font-weight="600">${L1}</text>
          <text x="76" y="48" font-size="12" text-anchor="middle" font-weight="600">${L2}</text>
          <text x="178" y="78" font-size="12" text-anchor="middle" font-weight="600">${L3}</text>
        `;
        break;
      case "all_disjoint": // попарно несовместимы
        body = `
          <circle cx="52" cy="76" r="30" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="120" cy="76" r="30" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="188" cy="76" r="30" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <text x="52" y="80" font-size="12" text-anchor="middle" font-weight="600">${L1}</text>
          <text x="120" y="80" font-size="12" text-anchor="middle" font-weight="600">${L2}</text>
          <text x="188" y="80" font-size="12" text-anchor="middle" font-weight="600">${L3}</text>
        `;
        break;
      case "all_overlap": // все три попарно пересекаются
        body = `
          <circle cx="102" cy="64" r="36" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="138" cy="64" r="36" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="120" cy="94" r="36" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <text x="82" y="54" font-size="12" text-anchor="middle" font-weight="600">${L1}</text>
          <text x="158" y="54" font-size="12" text-anchor="middle" font-weight="600">${L2}</text>
          <text x="120" y="114" font-size="12" text-anchor="middle" font-weight="600">${L3}</text>
        `;
        break;
      case "sub_and_side_overlap": // L1 ⊂ L2, L3 пересекает L2, но не L1
        body = `
          <circle cx="90" cy="74" r="46" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="70" cy="74" r="20" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <circle cx="164" cy="74" r="42" fill="none" stroke="${stroke}" stroke-width="1.4"/>
          <text x="70" y="78" font-size="12" text-anchor="middle" font-weight="600">${L1}</text>
          <text x="96" y="45" font-size="12" text-anchor="middle" font-weight="600">${L2}</text>
          <text x="174" y="78" font-size="12" text-anchor="middle" font-weight="600">${L3}</text>
        `;
        break;
      default:
        body = `<text x="120" y="74" font-size="12" text-anchor="middle">?</text>`;
    }

    return `<svg viewBox="0 0 240 148" width="${w}" height="${h}" role="img" aria-label="Круги Эйлера">${body}</svg>`;
  };

  /**
   * Монохромный логический шестиугольник (по В. В. Долгорукову, с. 35).
   * Без цветового светофора — типы связей различаются стилем линий + стрелками + легендой:
   *   - Подчинение:        тонкие сплошные со стрелкой
   *   - Контрадикторность: жирные сплошные (3 диагонали через центр)
   *   - Контрарность:      двойной пунктир (длинные штрихи, перевёрнутый треугольник SAP–SEP–SYP)
   *   - Субконтрарность:   точечный пунктир (прямой треугольник SUP–SiP–SoP)
   */
  S.renderHexagon = function (highlightPair, opts) {
    const showLegend = !(opts && opts.showLegend === false);
    const W = 430, H = 315;
    const pts = {
      SUP: [215, 36],
      SAP: [85, 102],
      SEP: [345, 102],
      SiP: [85, 212],
      SoP: [345, 212],
      SYP: [215, 278]
    };
    const id = "hex-" + Math.floor(Math.random() * 1e6);

    function shorten(a, b, d1, d2) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const len = Math.hypot(dx, dy);
      return [
        a[0] + (dx / len) * d1,
        a[1] + (dy / len) * d1,
        b[0] - (dx / len) * d2,
        b[1] - (dy / len) * d2
      ];
    }

    function line(k1, k2, attrs, d1 = 22, d2 = 22) {
      const [x1, y1, x2, y2] = shorten(pts[k1], pts[k2], d1, d2);
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" ${attrs} />`;
    }

    // 6 стрелок подчинения
    const subArrows = [
      ["SAP", "SUP"], ["SEP", "SUP"],
      ["SAP", "SiP"], ["SEP", "SoP"],
      ["SYP", "SiP"], ["SYP", "SoP"]
    ].map(([a, b]) => line(a, b, `stroke="#1e2229" stroke-width="1.4" marker-end="url(#${id}-arr)"`, 24, 26)).join("");

    // 3 диагонали контрадикторности
    const contraDict = [
      ["SAP", "SoP"], ["SEP", "SiP"], ["SUP", "SYP"]
    ].map(([a, b]) => line(a, b, `stroke="#1e2229" stroke-width="2.1"`, 22, 22)).join("");

    // Контрарность: перевёрнутый треугольник SAP - SEP - SYP (длинный пунктир)
    const contrary = [
      ["SAP", "SEP"], ["SAP", "SYP"], ["SEP", "SYP"]
    ].map(([a, b]) => line(a, b, `stroke="#4d5563" stroke-width="1.6" stroke-dasharray="9 5"`, 24, 24)).join("");

    // Субконтрарность: прямой треугольник SUP - SiP - SoP (точки)
    const subcontrary = [
      ["SUP", "SiP"], ["SUP", "SoP"], ["SiP", "SoP"]
    ].map(([a, b]) => line(a, b, `stroke="#4d5563" stroke-width="1.7" stroke-dasharray="2 5" stroke-linecap="round"`, 24, 24)).join("");

    const labels = [
      { k: "SUP", title: "SUP", sub: "(SAP или SEP)", dy: -16 },
      { k: "SAP", title: "SAP", sub: "", dx: -44 },
      { k: "SEP", title: "SEP", sub: "", dx: 44 },
      { k: "SiP", title: "SiP", sub: "", dx: -44 },
      { k: "SoP", title: "SoP", sub: "", dx: 44 },
      { k: "SYP", title: "SYP", sub: "(SiP и SoP)", dy: 24 }
    ];

    const nodes = Object.keys(pts).map((k) => {
      const [x, y] = pts[k];
      const active = highlightPair && (highlightPair.includes(k));
      return `<circle cx="${x}" cy="${y}" r="18" fill="${active ? "#eef2f8" : "#fff"}" stroke="${active ? "#243b61" : "#1e2229"}" stroke-width="${active ? "2.4" : "1.5"}" />
              <text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="#181a1f">${k}</text>`;
    }).join("");

    const captions = labels.filter((l) => l.sub).map((l) => {
      const [x, y] = pts[l.k];
      return `<text x="${x}" y="${y + l.dy + (l.dy < 0 ? -8 : 8)}" text-anchor="middle" font-size="11" fill="#555b66">${l.sub}</text>`;
    }).join("");

    return `
      <div class="svg-wrap">
        <svg viewBox="0 -10 ${W} ${H + 22}" width="420" height="324" role="img" aria-label="Логический шестиугольник (предполагается, что S непусто)">
          <defs>
            <marker id="${id}-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#1e2229" />
            </marker>
          </defs>
          ${subcontrary}
          ${contrary}
          ${contraDict}
          ${subArrows}
          ${nodes}
          ${captions}
        </svg>
        ${showLegend ? `<div class="svg-legend">
          <span>→ <b>подчинение</b></span>
          <span><b>———</b> (жирная) контрадикторность</span>
          <span><b>— — —</b> контрарность</span>
          <span><b>· · · ·</b> субконтрарность</span>
          <span>(<i>S</i> ≠ ∅)</span>
        </div>` : `<div class="svg-legend"><span>Предполагается, что <i>S</i> ≠ ∅</span></div>`}
      </div>`;
  };

  /**
   * Мини-круги Эйлера с точкой «•» для наглядных разборов в Теме 3 (без цвета).
   */
  S.renderSyllogismDot = function (type) {
    const W = 136, H = 86;
    let inside = "";
    if (type === "SAP") {
      // S целиком внутри P, точка в S (значит и в P)
      inside = `
        <circle cx="68" cy="43" r="28" fill="none" stroke="#1e2229" stroke-width="1.3"/>
        <circle cx="68" cy="46" r="15" fill="none" stroke="#1e2229" stroke-width="1.3"/>
        <circle cx="68" cy="49" r="3" fill="#1e2229"/>
        <text x="53" y="42" font-size="10">S</text><text x="86" y="30" font-size="10">P</text>`;
    } else if (type === "SEP") {
      // S и P отдельно, точка в S (вне P)
      inside = `
        <circle cx="44" cy="44" r="20" fill="none" stroke="#1e2229" stroke-width="1.3"/>
        <circle cx="94" cy="44" r="20" fill="none" stroke="#1e2229" stroke-width="1.3"/>
        <circle cx="44" cy="48" r="3" fill="#1e2229"/>
        <text x="39" y="36" font-size="10">S</text><text x="90" y="36" font-size="10">P</text>`;
    } else if (type === "SiP") {
      // точка в пересечении S и P
      inside = `
        <circle cx="56" cy="44" r="22" fill="none" stroke="#1e2229" stroke-width="1.3"/>
        <circle cx="82" cy="44" r="22" fill="none" stroke="#1e2229" stroke-width="1.3"/>
        <circle cx="69" cy="44" r="3.2" fill="#1e2229"/>
        <text x="41" y="34" font-size="10">S</text><text x="92" y="34" font-size="10">P</text>`;
    } else if (type === "SoP") {
      // точка в S вне P
      inside = `
        <circle cx="56" cy="44" r="22" fill="none" stroke="#1e2229" stroke-width="1.3"/>
        <circle cx="82" cy="44" r="22" fill="none" stroke="#1e2229" stroke-width="1.3"/>
        <circle cx="47" cy="48" r="3.2" fill="#1e2229"/>
        <text x="41" y="34" font-size="10">S</text><text x="92" y="34" font-size="10">P</text>`;
    }
    return `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" style="border:1px solid #d6d9df;border-radius:4px;background:#fff;">${inside}</svg>`;
  };

  window.LogicTrainer.svg = S;
})();
