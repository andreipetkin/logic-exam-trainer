(function () {
  window.LogicTrainer = window.LogicTrainer || {};
  const svg = window.LogicTrainer.svg;

  // Компактные монохромные визуальные схемы правил натурального вывода Фитча (по В. В. Долгорукову)
  const fitchRuleSchemasHtml = `
    <div class="fitch-rules-grid" aria-label="Визуальные схемы правил Фитча">
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">∧в</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">A</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">m</span><span class="fr-f">B</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">A ∧ B</span><span class="fr-r">∧в n, m</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">∧и</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">A ∧ B</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">A <em>(или B)</em></span><span class="fr-r">∧и n</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">∨в</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">A</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">A ∨ B <em>(или B ∨ A)</em></span><span class="fr-r">∨в n</span></div>
        </div>
      </div>
      <div class="fitch-rule-card fitch-rule-card-wide">
        <div class="fitch-rule-title">∨и</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">A ∨ B</span><span class="fr-r"></span></div>
          <div class="fr-sub"><div class="fr-row"><span class="fr-n">m</span><span class="fr-f fr-prem">A</span><span class="fr-r">допущ.</span></div><div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div><div class="fr-row"><span class="fr-n">l</span><span class="fr-f">C</span><span class="fr-r"></span></div></div>
          <div class="fr-sub"><div class="fr-row"><span class="fr-n">i</span><span class="fr-f fr-prem">B</span><span class="fr-r">допущ.</span></div><div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div><div class="fr-row"><span class="fr-n">j</span><span class="fr-f">C</span><span class="fr-r"></span></div></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">C</span><span class="fr-r">∨и n, m–l, i–j</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">→в</div>
        <div class="fitch-rule-body">
          <div class="fr-sub"><div class="fr-row"><span class="fr-n">n</span><span class="fr-f fr-prem">A</span><span class="fr-r">допущ.</span></div><div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div><div class="fr-row"><span class="fr-n">m</span><span class="fr-f">B</span><span class="fr-r"></span></div></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">A → B</span><span class="fr-r">→в n–m</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">→и</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">A</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">m</span><span class="fr-f">A → B</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">B</span><span class="fr-r">→и n, m</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">¬в</div>
        <div class="fitch-rule-body">
          <div class="fr-sub"><div class="fr-row"><span class="fr-n">n</span><span class="fr-f fr-prem">A</span><span class="fr-r">допущ.</span></div><div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div><div class="fr-row"><span class="fr-n">m</span><span class="fr-f">⊥</span><span class="fr-r"></span></div></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">¬A</span><span class="fr-r">¬в n–m</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">¬и</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">¬¬A</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">A</span><span class="fr-r">¬и n</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">↔в</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">A → B</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">m</span><span class="fr-f">B → A</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">A ↔ B</span><span class="fr-r">↔в n, m</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">↔и</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">A ↔ B</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">m</span><span class="fr-f">A <em>(или B)</em></span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">B <em>(или A)</em></span><span class="fr-r">↔и n, m</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">⊥в</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">A</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">m</span><span class="fr-f">¬A</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">⊥</span><span class="fr-r">⊥в n, m</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">⊥и</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">⊥</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n"></span><span class="fr-f fr-dots">⋮</span><span class="fr-r"></span></div>
          <div class="fr-row"><span class="fr-n">k</span><span class="fr-f">A <em>(любая)</em></span><span class="fr-r">⊥и n</span></div>
        </div>
      </div>
      <div class="fitch-rule-card">
        <div class="fitch-rule-title">итер.</div>
        <div class="fitch-rule-body">
          <div class="fr-row"><span class="fr-n">n</span><span class="fr-f">A</span><span class="fr-r"></span></div>
          <div class="fr-sub"><div class="fr-row"><span class="fr-n">m</span><span class="fr-f fr-prem">B</span><span class="fr-r">допущ.</span></div><div class="fr-row"><span class="fr-n">k</span><span class="fr-f">A</span><span class="fr-r">итер. n</span></div></div>
        </div>
      </div>
    </div>
  `;
  window.LogicTrainer.fitchRuleSchemasHtml = fitchRuleSchemasHtml;

  window.LogicTrainer.theory = [
    {
      id: 1,
      shortTitle: "1. Множества",
      title: "Тема 1. Язык теории множеств",
      ref: "В. В. Долгоруков, гл. 1",
      html: `
        <p><strong>Множество</strong> — это совокупность различных объектов (<em>элементов</em>). Порядок и повторы записи не влияют на само множество: например, <span class="formula-inline">{a, b, a} = {b, a}</span>.</p>
        <h3>Главное различие: «∈» (элемент) и «⊆» (подмножество)</h3>
        <ul>
          <li><span class="formula-inline">x ∈ A</span> читается: «<strong>x</strong> лежит внутри <strong>A</strong> как один из его прямых элементов».</li>
          <li><span class="formula-inline">B ⊆ A</span> читается: «каждый элемент множества <strong>B</strong> одновременно является элементом <strong>A</strong>».</li>
          <li><strong>Частая ловушка со скобками:</strong> если <span class="formula-inline">{m} ∈ A</span>, это значит, что само множество <span class="formula-inline">{m}</span> лежит в <span class="formula-inline">A</span> как элемент. Тогда его обёртка <span class="formula-inline">{{m}}</span> является подмножеством <span class="formula-inline">A</span>, а вот <span class="formula-inline">{m} ⊆ A</span> не обязано быть верным (оно верно, только если сам <span class="formula-inline">m</span> отдельно лежит в <span class="formula-inline">A</span>).</li>
          <li><strong>Пустое множество ∅</strong> является подмножеством <em>любого</em> множества (<span class="formula-inline">∅ ⊆ A</span>), но элементом (<span class="formula-inline">∅ ∈ A</span>) — только если знак <span class="formula-inline">∅</span> или пустые скобки <span class="formula-inline">{}</span> прямо записаны в списке элементов <span class="formula-inline">A</span>.</li>
        </ul>
        <h3>Основные операции</h3>
        <ul>
          <li><strong>Пересечение</strong> <span class="formula-inline">X ∩ Y</span> — только общие элементы (и в X, и в Y).</li>
          <li><strong>Объединение</strong> <span class="formula-inline">X ∪ Y</span> — все элементы хотя бы из одного множества (без повторов).</li>
          <li><strong>Разность</strong> <span class="formula-inline">X ∖ Y</span> — то, что есть в X, но отсутствует в Y.</li>
          <li><strong>Симметрическая разность</strong> <span class="formula-inline">X △ Y = (X ∖ Y) ∪ (Y ∖ X)</span> — то, что входит ровно в одно из двух множеств.</li>
        </ul>
        <h3>Булеан, мощность и включения-исключения</h3>
        <ul>
          <li><strong>Мощность</strong> <span class="formula-inline">|X|</span> — число <em>различных</em> элементов (вложенное множество <span class="formula-inline">{2, 3}</span> считается за один элемент).</li>
          <li><strong>Булеан</strong> <span class="formula-inline">𝒫(X)</span> — множество всех подмножеств <span class="formula-inline">X</span>. В него всегда входят <span class="formula-inline">∅</span> и само <span class="formula-inline">X</span>. Если в <span class="formula-inline">X</span> всего <span class="formula-inline">n</span> элементов, то <span class="formula-inline">|𝒫(X)| = 2ⁿ</span>.</li>
          <li><strong>Формула включений-исключений:</strong> для 2 множеств — <span class="formula-inline">|A ∪ B| = |A| + |B| − |A ∩ B|</span>; для 3 множеств — <span class="formula-inline">|A ∪ B ∪ C| = |A| + |B| + |C| − |A ∩ B| − |A ∩ C| − |B ∩ C| + |A ∩ B ∩ C|</span>.</li>
        </ul>
        <h3>Основные законы операций над множествами</h3>
        <ul>
          <li><strong>Коммутативность:</strong> <span class="formula-inline">A ∩ B = B ∩ A</span>; <span class="formula-inline">A ∪ B = B ∪ A</span>.</li>
          <li><strong>Ассоциативность:</strong> <span class="formula-inline">(A ∩ B) ∩ C = A ∩ (B ∩ C)</span>; <span class="formula-inline">(A ∪ B) ∪ C = A ∪ (B ∪ C)</span>.</li>
          <li><strong>Дистрибутивность:</strong> <span class="formula-inline">A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)</span>; <span class="formula-inline">A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)</span>.</li>
          <li><strong>Законы де Моргана:</strong> <span class="formula-inline">(A ∪ B)ᶜ = Aᶜ ∩ Bᶜ</span>; <span class="formula-inline">(A ∩ B)ᶜ = Aᶜ ∪ Bᶜ</span> (где <span class="formula-inline">Aᶜ = U ∖ A</span> — дополнение множества <span class="formula-inline">A</span> до универсума <span class="formula-inline">U</span>; аналогично через разность: <span class="formula-inline">U ∖ (A ∪ B) = (U ∖ A) ∩ (U ∖ B)</span>).</li>
          <li><strong>Свойства с ∅ и универсальным множеством U:</strong> <span class="formula-inline">A ∪ ∅ = A</span>; <span class="formula-inline">A ∩ ∅ = ∅</span>; <span class="formula-inline">A ∖ A = ∅</span>; <span class="formula-inline">A ∩ B ⊆ A ⊆ A ∪ B</span>.</li>
        </ul>
        <div class="note-box">
          <strong>Парадокс Рассела:</strong> рассмотрим множество всех множеств, которые <em>не являются элементами самих себя</em>: <span class="formula-inline">R = {X | X ∉ X}</span>. Спросим себя, принадлежит ли <span class="formula-inline">R</span> самому себе. Если да — по правилу оно не должно себя содержать; если нет — по правилу оно обязано себя содержать. Получается противоречие.
        </div>
        <div class="note-box">
          <strong>Интерактивные тренажёры В. В. Долгорукова по этой теме:</strong>
          <ul>
            <li><a href="https://vdolgorukov.github.io/sets-trainer/" target="_blank" rel="noopener">Проверка базовых фактов в теории множеств</a></li>
            <li><a href="https://vdolgorukov.github.io/venn-formula/" target="_blank" rel="noopener">Описать область / заштриховать область по диаграмме Венна</a></li>
            <li><a href="https://vdolgorukov.github.io/inclusion-exclusion/" target="_blank" rel="noopener">Задачи на формулу включений-исключений</a></li>
          </ul>
        </div>
      `
    },
    {
      id: 2,
      shortTitle: "2. Понятия",
      title: "Тема 2. Понятия",
      ref: "В. В. Долгоруков, гл. 2",
      html: `
        <p><strong>Объём понятия</strong> — это круг всех предметов, к которым оно применимо. <strong>Содержание понятия</strong> — набор признаков, по которым эти предметы выделяются. Чем богаче содержание (больше признаков), тем уже объём.</p>
        <h3>4 отношения между объёмами (круги Эйлера)</h3>
        <ul>
          <li><strong>Равнозначность:</strong> круги полностью совпадают (один и тот же набор предметов).</li>
          <li><strong>Подчинение:</strong> один круг целиком внутри другого (вид внутри рода: например, «квадраты» внутри «прямоугольников»).</li>
          <li><strong>Пересечение:</strong> круги частично перекрываются (есть общие предметы, но каждый содержит и свои).</li>
          <li><strong>Несовместимость:</strong> круги вообще не имеют общих точек.</li>
        </ul>
        <h3>Три правила деления понятия (род → виды)</h3>
        <p>Чтобы правильно разделить <em>делимое понятие</em> на <em>члены деления</em>, нужно соблюсти три условия:</p>
        <ul>
          <li><strong>Одно основание деления:</strong> делить по одному признаку, не смешивая разные критерии (нельзя делить книги на «учебники, толстые книги и детективы»).</li>
          <li><strong>Члены не пересекаются:</strong> один предмет не должен попадать сразу в две группы.</li>
          <li><strong>Соразмерность (полнота):</strong> в сумме все члены полностью покрывают весь объём исходного понятия — ничего не потеряно и нет лишнего.</li>
        </ul>
        <div class="note-box">
          <strong>Главная проверка — тест «это вид?»:</strong> деление понятия работает <em>только</em> как «род → виды». Разбиение предмета на части (например, «дерево → корни, ствол, крона») — это отношение <strong>часть–целое</strong>, а <strong>не</strong> деление понятия! То же самое для <strong>ограничения</strong> (переход от более широкого понятия к его <em>виду</em>) и <strong>обобщения</strong> (от вида к его <em>роду</em>): спрашивайте себя, верно ли «каждый X — это Y».
        </div>
      `
    },
    {
      id: 3,
      shortTitle: "3. Суждения",
      title: "Тема 3. Суждения и непосредственные умозаключения",
      ref: "В. В. Долгоруков, гл. 3",
      html: `
        <p>В простом категорическом суждении есть <strong>субъект S</strong> (о ком речь), <strong>предикат P</strong> (что о нём сказано), связка («есть / не есть») и кванторное слово («все / ни один / некоторые»).</p>
        <div class="table-scroll">
        <table>
          <thead><tr><th>Тип</th><th>Слова на русском</th><th>Распределённость</th><th>Картинка с точкой</th></tr></thead>
          <tbody>
            <tr><td><strong>SAP (A)</strong></td><td>Все S суть P (<em>«только P суть S»</em> — это тоже SAP!)</td><td><span class="formula-inline">S</span> распределён (знаем обо всех <span class="formula-inline">S</span>), <span class="formula-inline">P</span> не распределён</td><td>${svg.renderSyllogismDot("SAP")}</td></tr>
            <tr><td><strong>SEP (E)</strong></td><td>Ни одно S не есть P</td><td>Распределены оба: и <span class="formula-inline">S</span>, и <span class="formula-inline">P</span></td><td>${svg.renderSyllogismDot("SEP")}</td></tr>
            <tr><td><strong>SiP (I)</strong></td><td>Некоторые S суть P</td><td>Ни <span class="formula-inline">S</span>, ни <span class="formula-inline">P</span> не распределены</td><td>${svg.renderSyllogismDot("SiP")}</td></tr>
            <tr><td><strong>SoP (O)</strong></td><td>Некоторые S не суть P (<em>«не все S суть P»</em> — это SoP!)</td><td><span class="formula-inline">S</span> не распределён, <span class="formula-inline">P</span> распределён</td><td>${svg.renderSyllogismDot("SoP")}</td></tr>
          </tbody>
        </table>
        </div>
        <p><strong>Что значит «термин распределён»?</strong> Это значит, что суждение прямо говорит обо <em>всех</em> предметах этого термина целиком (исключает или включает весь круг). Если речь только о части круга — термин не распределён.</p>
        <h3>Логический квадрат и шестиугольник (при <span class="formula-inline">S ≠ ∅</span>)</h3>
        <ul>
          <li><strong>Контрадикторность (противоречие):</strong> <span class="formula-inline">A–O</span>, <span class="formula-inline">E–I</span>, <span class="formula-inline">SUP–SYP</span> — не могут быть ни оба истинны, ни оба ложны (ровно одно истинно).</li>
          <li><strong>Контрарность:</strong> <span class="formula-inline">A–E</span> (и на шестиугольнике треугольник <span class="formula-inline">A–E–SYP</span>) — не могут быть оба истинны, но могут быть оба ложны.</li>
          <li><strong>Субконтрарность:</strong> <span class="formula-inline">I–O</span> (и треугольник <span class="formula-inline">SUP–I–O</span>) — не могут быть оба ложны, но могут быть оба истинны.</li>
          <li><strong>Подчинение (стрелка →):</strong> из истинности начала стрелки следует истинность конца (например, из <span class="formula-inline">A</span> следует <span class="formula-inline">I</span>, из <span class="formula-inline">A</span> и <span class="formula-inline">E</span> следует <span class="formula-inline">SUP</span>, из <span class="formula-inline">SYP</span> следуют <span class="formula-inline">I</span> и <span class="formula-inline">O</span>).</li>
        </ul>
        <div style="margin:12px 0;">${svg.renderHexagon(null, { showLegend: true })}</div>
        <h3>Непосредственные умозаключения (в таблице — итог)</h3>
        <p><strong>Превращение</strong> — меняем связку на противоположную и ставим «не-» перед предикатом. <strong>Обращение</strong> — меняем местами <span class="formula-inline">S</span> и <span class="formula-inline">P</span> (следя, чтобы ни один термин не стал распределённым, если раньше не был). <strong>Противопоставления:</strong> предикату = сначала превращение, потом обращение; субъекту = сначала обращение, потом превращение; чистое = превращение → обращение → превращение.</p>
        <div class="table-scroll">
        <table>
          <thead><tr><th>Исходное</th><th>Превращение</th><th>Обращение</th><th>Противопоставление предикату</th><th>Противопоставление субъекту</th><th>Чистое противопоставление</th></tr></thead>
          <tbody>
            <tr><td><strong>SAP</strong></td><td>SE P̄</td><td>PiS</td><td>P̄ES</td><td>Po S̄</td><td>P̄A S̄</td></tr>
            <tr><td><strong>SEP</strong></td><td>SA P̄</td><td>PES</td><td>P̄iS</td><td>PA S̄</td><td>P̄o S̄</td></tr>
            <tr><td><strong>SiP</strong></td><td>So P̄</td><td>PiS</td><td>невозможно</td><td>Po S̄</td><td>невозможно</td></tr>
            <tr><td><strong>SoP</strong></td><td>Si P̄</td><td>невозможно</td><td>P̄iS</td><td>невозможно</td><td>P̄o S̄</td></tr>
          </tbody>
        </table>
        </div>
        <div class="note-box">
          <strong>Интерактивный тренажёр В. В. Долгорукова:</strong> <a href="https://vdolgorukov.github.io/syllogistics-trainer/" target="_blank" rel="noopener">непосредственные умозаключения, проверка силлогизмов, энтимемы и сориты</a>.
        </div>
      `
    },
    {
      id: 4,
      shortTitle: "4. Силлогизмы",
      title: "Тема 4. Силлогизмы и энтимемы",
      ref: "В. В. Долгоруков, гл. 4",
      html: `
        <p>В простом категорическом силлогизме есть три термина:</p>
        <ul>
          <li><strong>Больший термин (P)</strong> — предикат заключения (то, что утверждается или отрицается о субъекте, <em>без связки</em>). Посылка с ним называется <em>большей</em> (принято ставить её первой).</li>
          <li><strong>Меньший термин (S)</strong> — субъект заключения (то, о чём говорится в заключении). Посылка с ним — <em>меньшая</em>.</li>
          <li><strong>Средний термин (M)</strong> — связующее слово, которое есть в обеих посылках, но отсутствует в заключении.</li>
        </ul>
        <h3>Четыре фигуры и правильные модусы (при <span class="formula-inline">S, P, M ≠ ∅</span>)</h3>
        <ul>
          <li><strong>I фигура</strong> (<span class="formula-inline">M–P, S–M</span>): <span class="formula-inline">AAA</span> (Barbara), <span class="formula-inline">EAE</span> (Celarent), <span class="formula-inline">AII</span> (Darii), <span class="formula-inline">EIO</span> (Ferio), ослабленные: <span class="formula-inline">AAI</span>, <span class="formula-inline">EAO</span>.</li>
          <li><strong>II фигура</strong> (<span class="formula-inline">P–M, S–M</span>): <span class="formula-inline">EAE</span> (Cesare), <span class="formula-inline">AEE</span> (Camestres), <span class="formula-inline">EIO</span> (Festino), <span class="formula-inline">AOO</span> (Baroco), ослабленные: <span class="formula-inline">EAO</span>, <span class="formula-inline">AEO</span>.</li>
          <li><strong>III фигура</strong> (<span class="formula-inline">M–P, M–S</span>): <span class="formula-inline">AAI</span> (Darapti), <span class="formula-inline">IAI</span> (Disamis), <span class="formula-inline">AII</span> (Datisi), <span class="formula-inline">EAO</span> (Felapton), <span class="formula-inline">OAO</span> (Bocardo), <span class="formula-inline">EIO</span> (Ferison).</li>
          <li><strong>IV фигура</strong> (<span class="formula-inline">P–M, M–S</span>): <span class="formula-inline">AAI</span> (Bramantip), <span class="formula-inline">AEE</span> (Camenes), <span class="formula-inline">IAI</span> (Dimaris), <span class="formula-inline">EAO</span> (Fesapo), <span class="formula-inline">EIO</span> (Fresison), ослабленный: <span class="formula-inline">AEO</span>.</li>
        </ul>
        <p><strong>Модус</strong> — это три буквы типов суждений: сначала большая посылка, затем меньшая, затем заключение (например, <span class="formula-inline">EAE</span>). Даже если в условии посылки переставлены местами, сначала найдите, где P, а где S!</p>
        <h3>8 общих правил правильного силлогизма</h3>
        <ol>
          <li>Ровно <strong>три</strong> термина (остерегайтесь омонимов и подмены вроде «X» vs «не-X»).</li>
          <li>Средний термин должен быть распределён хотя бы в одной посылке.</li>
          <li>Если термин распределён в заключении, он должен быть распределён и в своей посылке.</li>
          <li>Хотя бы одна посылка должна быть утвердительной (из двух отрицательных ничего не следует).</li>
          <li>Хотя бы одна посылка должна быть общей (из двух частных ничего не следует).</li>
          <li>Если одна посылка отрицательная, заключение обязано быть отрицательным.</li>
          <li>Если одна посылка частная, заключение обязано быть частным.</li>
          <li>Если обе посылки утвердительные, заключение не может быть отрицательным.</li>
        </ol>
        <div class="note-box">
          <strong>Энтимема</strong> — силлогизм с пропущенной посылкой или заключением. Сначала посмотрите на заключение: если <em>уже данная</em> посылка сама нарушает правило 3, 6 или 7 (например, посылка отрицательная, а заключение утвердительное), то восстановить энтимему <strong>невозможно</strong>. <em>Примечание:</em> единичные высказывания вроде «Антон — участник хора» в силлогистике трактуются как общие (<span class="formula-inline">A</span>).
        </div>
        <div class="note-box">
          <strong>Интерактивный тренажёр В. В. Долгорукова:</strong> <a href="https://vdolgorukov.github.io/syllogistics-trainer/" target="_blank" rel="noopener">непосредственные умозаключения, проверка силлогизмов, энтимемы и сориты</a>.
        </div>
      `
    },
    {
      id: 5,
      shortTitle: "5. КЛВ",
      title: "Тема 5. Классическая логика высказываний (КЛВ)",
      ref: "В. В. Долгоруков, гл. 5",
      html: `
        <p>В таблице истинности для формулы с <span class="formula-inline">n</span> различными переменными ровно <strong><span class="formula-inline">2ⁿ</span> строк</strong>. <strong>Главная связка</strong> — та, которая выполняется последней (стоит вне всех скобок).</p>
        <h3>Связки и перевод с русского</h3>
        <ul>
          <li><span class="formula-inline">p → q</span> — импликация (ложна только при <span class="formula-inline">p = 1, q = 0</span>). <strong>p</strong> — <em>антецедент</em> и <strong>достаточное условие</strong> для q; <strong>q</strong> — <em>консеквент</em> и <strong>необходимое условие</strong> для p.</li>
          <li>«A, <strong>если</strong> B» переводится как <span class="formula-inline">B → A</span>. А вот «A, <strong>только если</strong> B» переводится как <span class="formula-inline">A → B</span>!</li>
          <li>«A, <strong>разве что</strong> B» (если не B, то A) переводится как <span class="formula-inline">¬B → A</span> (что равносильно <span class="formula-inline">A ∨ B</span>).</li>
          <li><span class="formula-inline">p ⊻ q</span> — строгая дизъюнкция («либо p, либо q, но не оба»): истинна, когда значения разные.</li>
          <li><strong>Штрих Шеффера</strong> <span class="formula-inline">p | q</span> («не-и»): ложен только когда оба истинны (<span class="formula-inline">¬(p ∧ q)</span>). Через него: <span class="formula-inline">¬p ≡ p | p</span>; <span class="formula-inline">p ∧ q ≡ (p | q) | (p | q)</span>.</li>
          <li><strong>Стрелка Пирса</strong> <span class="formula-inline">p ↓ q</span> («не-или»): истинна только когда оба ложны (<span class="formula-inline">¬(p ∨ q)</span>). Через неё: <span class="formula-inline">¬p ≡ p ↓ p</span>; <span class="formula-inline">p ∨ q ≡ (p ↓ q) ↓ (p ↓ q)</span>.</li>
        </ul>
        <h3>Типы формул и отношения между двумя случайными формулами</h3>
        <ul>
          <li><strong>Тавтология (закон логики)</strong> — истинна во всех строках; <strong>противоречие</strong> — ложна во всех строках; <strong>случайная</strong> — где-то 1, где-то 0.</li>
          <li><strong>Выполнимая</strong> — истинна хотя бы в одной строке; <strong>опровержимая</strong> — ложна хотя бы в одной строке.</li>
          <li>Чтобы определить отношение между двумя случайными формулами A и B, выпишите, какие пары значений <span class="formula-inline">(A, B)</span> встречаются в совместной таблице:
            <span class="formula-inline">{11, 00}</span> — эквивалентность;
            <span class="formula-inline">{10, 01}</span> — контрадикторность;
            <span class="formula-inline">{10, 01, 00}</span> — контрарность;
            <span class="formula-inline">{11, 10, 01}</span> — субконтрарность;
            <span class="formula-inline">{11, 01, 00}</span> — A <strong>подчиняет</strong> B (из A следует B);
            <span class="formula-inline">{11, 10, 00}</span> — B <strong>подчиняет</strong> A;
            <span class="formula-inline">{11, 10, 01, 00}</span> (есть все четыре пары!) — независимость.
          </li>
        </ul>
        <div class="note-box">
          <strong>Важнейшие законы КЛВ и контрпримеры:</strong>
          <ul>
            <li><strong>Закон Пирса:</strong> <span class="formula-inline">((p → q) → p) → p</span>; <strong>контрапозиция:</strong> <span class="formula-inline">(p → q) ↔ (¬q → ¬p)</span>.</li>
            <li><strong>Законы де Моргана:</strong> <span class="formula-inline">¬(p ∧ q) ↔ (¬p ∨ ¬q)</span> и <span class="formula-inline">¬(p ∨ q) ↔ (¬p ∧ ¬q)</span>.</li>
            <li><strong>Выражение импликации и двойное отрицание:</strong> <span class="formula-inline">(p → q) ↔ (¬p ∨ q)</span>; <span class="formula-inline">¬¬p ↔ p</span>.</li>
            <li><strong>Дистрибутивность и экспорт:</strong> <span class="formula-inline">p ∧ (q ∨ r) ↔ (p ∧ q) ∨ (p ∧ r)</span>; <span class="formula-inline">((p ∧ q) → r) ↔ (p → (q → r))</span>.</li>
            <li><strong><em>Modus ponens</em>:</strong> <span class="formula-inline">((p → q) ∧ p) → q</span> (схема вывода: <span class="formula-inline">p → q, p ⊢ q</span>).</li>
            <li><strong><em>Modus tollens</em>:</strong> <span class="formula-inline">((p → q) ∧ ¬q) → ¬p</span> (схема вывода: <span class="formula-inline">p → q, ¬q ⊢ ¬p</span>).</li>
            <li><strong>Дизъюнктивный силлогизм (<em>DS</em>):</strong> <span class="formula-inline">((p ∨ q) ∧ ¬p) → q</span> (схема вывода: <span class="formula-inline">p ∨ q, ¬p ⊢ q</span>).</li>
          </ul>
          Чтобы доказать, что рассуждение <strong>неправильное</strong>, достаточно найти одну строку таблицы (контрпример), где <em>все посылки истинны (1), а заключение ложно (0)</em>.
        </div>
        <div class="note-box">
          <strong>Интерактивный тренажёр В. В. Долгорукова:</strong> <a href="https://vdolgorukov.github.io/truth-tables/" target="_blank" rel="noopener">построение таблиц истинности</a>.
        </div>
      `
    },
    {
      id: 6,
      shortTitle: "6. Фитч",
      title: "Тема 6. Натуральный вывод в стиле Фитча",
      ref: "В. В. Долгоруков, гл. 6",
      html: `
        <p>В натуральном выводе в стиле Фитча каждая строка стоит либо в основном столбце (зависит только от посылок), либо правее вертикальной черты <strong>подвывода</strong> (зависит от допущения, с которого эта черта начинается). Как только подвывод <strong>закрыт</strong>, ссылаться на строки внутри него по отдельности <strong>строго запрещено</strong>!</p>
        <h3>Правила и формат ссылок (по В. В. Долгорукову)</h3>
        ${fitchRuleSchemasHtml}
        <h4 class="theory-subhead">Краткие пояснения словами</h4>
        <ul>
          <li><strong>Введение конъюнкции</strong> (<span class="formula-inline">∧в n, m</span>) — соединить две доступные формулы в конъюнкцию (<span class="formula-inline">A, B ⊢ A ∧ B</span>).</li>
          <li><strong>Исключение конъюнкции</strong> (<span class="formula-inline">∧и n</span>) — взять одну часть из конъюнкции (<span class="formula-inline">A ∧ B ⊢ A</span> или <span class="formula-inline">B</span>).</li>
          <li><strong>Введение дизъюнкции</strong> (<span class="formula-inline">∨в n</span>) — дописать к доступной формуле любую дизъюнкцию (<span class="formula-inline">A ⊢ A ∨ B</span>).</li>
          <li><strong>Исключение дизъюнкции</strong> (<span class="formula-inline">∨и n, m–l, i–j</span>) — чтобы из <span class="formula-inline">A ∨ B</span> получить <span class="formula-inline">C</span>, нужно построить <strong>два</strong> подвывода (из <span class="formula-inline">A</span> получить <span class="formula-inline">C</span>, и из <span class="formula-inline">B</span> получить <span class="formula-inline">C</span>). Вывести <span class="formula-inline">A</span> прямо из <span class="formula-inline">A ∨ B</span> <strong>нельзя</strong>!</li>
          <li><strong>Введение импликации</strong> (<span class="formula-inline">→в n–m</span>) — закрывает подвывод от допущения <span class="formula-inline">A</span> (строка <span class="formula-inline">n</span>) до вывода <span class="formula-inline">B</span> (строка <span class="formula-inline">m</span>) и даёт <span class="formula-inline">A → B</span>.</li>
          <li><strong>Исключение импликации</strong> (<span class="formula-inline">→и n, m</span>) — <em>modus ponens</em>: из <span class="formula-inline">A</span> и <span class="formula-inline">A → B</span> даёт <span class="formula-inline">B</span>.</li>
          <li><strong>Введение отрицания</strong> (<span class="formula-inline">¬в n–m</span>) — закрывает подвывод от допущения <span class="formula-inline">A</span> до противоречия <span class="formula-inline">⊥</span> и даёт <span class="formula-inline">¬A</span>.</li>
          <li><strong>Исключение отрицания</strong> (<span class="formula-inline">¬и n</span>) — снятие двойного отрицания: из <span class="formula-inline">¬¬A</span> даёт <span class="formula-inline">A</span>.</li>
          <li><strong>Введение эквивалентности</strong> (<span class="formula-inline">↔в n, m</span>) — из двух встречных импликаций <span class="formula-inline">A → B</span> и <span class="formula-inline">B → A</span> даёт <span class="formula-inline">A ↔ B</span>.</li>
          <li><strong>Исключение эквивалентности</strong> (<span class="formula-inline">↔и n, m</span>) — из <span class="formula-inline">A ↔ B</span> и одной из частей (<span class="formula-inline">A</span> или <span class="formula-inline">B</span>) выводит другую часть.</li>
          <li><strong>Введение противоречия</strong> (<span class="formula-inline">⊥в n, m</span>) — из <span class="formula-inline">A</span> и <span class="formula-inline">¬A</span> получаем противоречие <span class="formula-inline">⊥</span>.</li>
          <li><strong>Исключение противоречия</strong> (<span class="formula-inline">⊥и n</span>) — из противоречия <span class="formula-inline">⊥</span> можно вывести любую формулу.</li>
          <li><strong>Итерация</strong> (<span class="formula-inline">итер. n</span>) — переписывание доступной строки извне внутрь открытого подвывода.</li>
        </ul>
        <h3>Эвристики поиска вывода (по главной связке цели)</h3>
        <ul>
          <li><strong>0-я эвристика:</strong> если цель имеет вид <span class="formula-inline">A ∧ B</span>, доказываем отдельно <span class="formula-inline">A</span> и отдельно <span class="formula-inline">B</span>, затем соединяем по правилу введения конъюнкции (<span class="formula-inline">∧в</span>).</li>
          <li><strong>1-я эвристика:</strong> если цель имеет вид <span class="formula-inline">A → B</span>, делаем допущение <span class="formula-inline">A</span> и ставим новой целью <span class="formula-inline">B</span> (потом закроем подвывод по правилу введения импликации, <span class="formula-inline">→в</span>).</li>
          <li><strong>2-я эвристика (от противного):</strong> если 0-я и 1-я уже не подходят — допускаем отрицание цели <span class="formula-inline">¬C</span>, ищем противоречие <span class="formula-inline">⊥</span>, закрываем по правилу введения отрицания (<span class="formula-inline">¬в</span>, получим <span class="formula-inline">¬¬C</span>) и снимаем двойное отрицание по правилу исключения отрицания (<span class="formula-inline">¬и</span>).</li>
        </ul>
        <div class="note-box">
          <strong>Метатеория исчисления:</strong> <em>семантическая корректность</em> означает, что всё доказуемое действительно общезначимо (<span class="formula-inline">⊢ A ⇒ ⊨ A</span>). <em>Семантическая полнота</em> означает, что всё общезначимое действительно можно доказать (<span class="formula-inline">⊨ A ⇒ ⊢ A</span>).
        </div>
      `
    },
    {
      id: 7,
      shortTitle: "7. КЛП и таблицы",
      title: "Тема 7. Логика предикатов и аналитические таблицы",
      ref: "В. В. Долгоруков, гл. 7 и 9",
      html: `
        <p>В логике предикатов первого порядка кванторы <span class="formula-inline">∀</span> («для всех») и <span class="formula-inline">∃</span> («существует») связывают только <strong>индивидные переменные</strong> (<span class="formula-inline">x, y, z</span>). В логике <strong>второго порядка</strong> кванторы могут связывать и предикатные переменные (например, <span class="formula-inline">∀P</span>).</p>
        <h3>Интерпретация и перевод</h3>
        <ul>
          <li>Область интерпретации <span class="formula-inline">M</span> обязательно <strong>непустая</strong>. Для одноместного предиката <span class="formula-inline">P</span> интерпретация <span class="formula-inline">I(P) ⊆ M</span> — это просто подмножество объектов, обладающих свойством P.</li>
          <li>«Все S суть P» переводится через импликацию: <span class="formula-inline">∀x (Sx → Px)</span>.</li>
          <li>«Некоторые S суть P» переводится через конъюнкцию: <span class="formula-inline">∃x (Sx ∧ Px)</span>. <strong>Частая ловушка:</strong> запись <span class="formula-inline">∃x (Sx → Px)</span> неверна — она истинна даже тогда, когда нет ни одного S!</li>
          <li><strong>Порядок кванторов меняет смысл:</strong> <span class="formula-inline">∀x ∃y R(x, y)</span> («у каждого есть кто-то свой») слабее, чем <span class="formula-inline">∃y ∀x R(x, y)</span> («есть один общий для всех»).</li>
        </ul>
        <h3>Основные законы КЛП и ловушки</h3>
        <ul>
          <li><strong>Верные законы:</strong> <span class="formula-inline">¬∀x A ↔ ∃x ¬A</span>; <span class="formula-inline">¬∃x A ↔ ∀x ¬A</span>; <span class="formula-inline">∀x(A ∧ B) ↔ (∀x A ∧ ∀x B)</span>; <span class="formula-inline">∃x(A ∨ B) ↔ (∃x A ∨ ∃x B)</span>; <span class="formula-inline">∃y∀x R(x, y) → ∀x∃y R(x, y)</span>.</li>
          <li><strong>НЕ законы (легко опровергнуть моделью на M = {a, b}):</strong> обратный переход <span class="formula-inline">∀x∃y R(x, y) → ∃y∀x R(x, y)</span> неверен; <span class="formula-inline">∀x(A ∨ B) → (∀x A ∨ ∀x B)</span> неверен; <span class="formula-inline">(∃x A ∧ ∃x B) → ∃x(A ∧ B)</span> неверен.</li>
        </ul>
        <h3>Аналитические таблицы (формат Tree Proof Generator)</h3>
        <ul>
          <li><strong>Без ветвления (пишем друг под другом):</strong> <span class="formula-inline">A ∧ B</span>, <span class="formula-inline">¬(A ∨ B)</span>, <span class="formula-inline">¬(A → B)</span>, <span class="formula-inline">¬¬A</span>.</li>
          <li><strong>С ветвлением (делим ветвь надвое):</strong> <span class="formula-inline">A ∨ B</span>, <span class="formula-inline">¬(A ∧ B)</span>, <span class="formula-inline">A → B</span>, <span class="formula-inline">A ↔ B</span>.</li>
          <li><strong>Правила для кванторов:</strong>
            <ul>
              <li>Для <span class="formula-inline">∃x A(x)</span> и <span class="formula-inline">¬∀x A(x)</span> подставляется <strong>НОВАЯ константа</strong> <span class="formula-inline">c</span>, которой ещё не было выше на этой ветви (применяется 1 раз).</li>
              <li>Для <span class="formula-inline">∀x A(x)</span> и <span class="formula-inline">¬∃x A(x)</span> подставляется <strong>ЛЮБАЯ константа</strong> <span class="formula-inline">t</span>, уже имеющаяся на ветви (или новая, если констант ещё нет). Эти правила можно применять <em>многократно</em>.</li>
            </ul>
          </li>
          <li>Ветвь <strong>закрывается (×)</strong>, как только на ней одновременно встречаются формула и её точное отрицание (<span class="formula-inline">B</span> и <span class="formula-inline">¬B</span>).</li>
        </ul>
      `
    }
  ];
})();
