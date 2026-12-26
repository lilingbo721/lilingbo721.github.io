/* lilingbo 的个人空间 · 全站交互与本地计算（零第三方依赖） */
(function () {
  'use strict';
  var params = new URLSearchParams(window.location.search);

  /* ---------- 首页大类筛选 ---------- */
  function applyHomeFilter() {
    var btns = document.querySelectorAll('.home-cat-btn');
    var rows = document.querySelectorAll('[data-home-list] [data-post-row]');
    var empty = document.getElementById('home-empty');
    var active = '';
    btns.forEach(function (b) {
      var on = b.classList.contains('active');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      if (on) active = b.getAttribute('data-home-category') || '';
    });
    var visible = 0;
    rows.forEach(function (row) {
      var ok = !active || row.getAttribute('data-category') === active;
      row.style.display = ok ? '' : 'none';
      if (ok) visible++;
    });
    if (empty) empty.style.display = visible ? 'none' : 'block';
  }
  document.querySelectorAll('.home-cat-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.querySelectorAll('.home-cat-btn').forEach(function (b) { b.classList.remove('active'); });
      btn.classList.add('active');
      applyHomeFilter();
    });
  });
  if (document.querySelectorAll('.home-cat-btn').length) applyHomeFilter();

  /* ---------- 文章列表联动筛选 ---------- */
  var search = document.getElementById('post-search');
  var rows = Array.prototype.slice.call(document.querySelectorAll('#all-post-list [data-post-row]'));
  var catBtns = Array.prototype.slice.call(document.querySelectorAll('#cat-tabs .cat-tab'));
  var sectionBtns = Array.prototype.slice.call(document.querySelectorAll('#section-tabs .section-btn'));
  var tagButtons = Array.prototype.slice.call(document.querySelectorAll('.tag-filters .tag-btn'));
  var empty = document.getElementById('filter-empty');
  var summary = document.getElementById('posts-summary');
  var state = {
    category: params.get('category') || '',
    section: params.get('section') || '',
    series: params.get('series') || '',
    tag: params.get('tag') || '',
    query: ''
  };

  function syncButtons() {
    catBtns.forEach(function (b) {
      var on = (b.getAttribute('data-category') || '') === state.category;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    sectionBtns.forEach(function (b) {
      var parent = b.getAttribute('data-parent') || '';
      var show = !state.category || !parent || parent === state.category;
      var on = (b.getAttribute('data-section') || '') === state.section;
      b.style.display = show ? '' : 'none';
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    tagButtons.forEach(function (b) {
      var on = (b.getAttribute('data-tag-filter') || '') === state.tag;
      b.classList.toggle('active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function applyFilters() {
    var q = state.query.trim().toLowerCase();
    var visible = 0;
    rows.forEach(function (row) {
      var haystack = (row.getAttribute('data-search') || '').toLowerCase();
      var tags = (row.getAttribute('data-tags') || '').split('|');
      var okCat = !state.category || row.getAttribute('data-category') === state.category;
      var okSec = !state.section || row.getAttribute('data-section') === state.section;
      var okSeries = !state.series || row.getAttribute('data-series') === state.series;
      var okTag = !state.tag || tags.indexOf(state.tag) !== -1;
      var okText = !q || haystack.indexOf(q) !== -1;
      var show = okCat && okSec && okSeries && okTag && okText;
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (empty) empty.style.display = visible ? 'none' : 'block';
    if (summary) {
      var label = state.series ? '系列「' + state.series + '」· ' : '';
      summary.textContent = label + '显示 ' + visible + ' / ' + rows.length + ' 篇 · 按大类、栏目、标签或关键词筛选';
    }
  }

  if (rows.length) {
    syncButtons();
    applyFilters();
    catBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.category = btn.getAttribute('data-category') || '';
        if (state.section) {
          var secBtn = sectionBtns.filter(function (b) { return b.getAttribute('data-section') === state.section; })[0];
          if (!secBtn || (state.category && secBtn.getAttribute('data-parent') !== state.category)) state.section = '';
        }
        syncButtons();
        applyFilters();
      });
    });
    sectionBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var sec = btn.getAttribute('data-section') || '';
        state.section = state.section === sec ? '' : sec;
        syncButtons();
        applyFilters();
      });
    });
    if (search) search.addEventListener('input', function () {
      state.query = search.value;
      applyFilters();
    });
    tagButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var tag = btn.getAttribute('data-tag-filter') || '';
        state.tag = state.tag === tag ? '' : tag;
        syncButtons();
        applyFilters();
      });
    });
  }

  /* ---------- 代码块复制 ---------- */
  document.addEventListener('click', function (e) {
    var btn = e.target.closest && e.target.closest('.copy-btn');
    if (!btn) return;
    var block = btn.closest('.code-block');
    var code = block && block.querySelector('pre code');
    if (!code) return;
    var text = code.textContent;
    function done() {
      var old = btn.getAttribute('data-label') || '复制';
      btn.textContent = '已复制';
      setTimeout(function () { btn.textContent = old; }, 1500);
    }
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (err) {}
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else fallback();
  });

  /* ---------- 通用数值校验 ---------- */
  var NUM_RE = /^[+]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/;
  function readPositive(input, max) {
    var raw = String(input.value === undefined ? '' : input.value).trim();
    if (raw === '') return { ok: false, error: '请输入大于 0 的数值' };
    if (/^-\s*(\d|\.)/.test(raw)) return { ok: false, error: '请输入大于 0 的数值' };
    if (!NUM_RE.test(raw)) return { ok: false, error: '输入含非法字符，请检查' };
    var num = Number(raw);
    if (!Number.isFinite(num)) return { ok: false, error: '数值过大，无法计算' };
    if (num <= 0) return { ok: false, error: '请输入大于 0 的数值' };
    if (num > (max || 1e12)) return { ok: false, error: '数值过大，无法计算' };
    return { ok: true, value: num };
  }
  function setResult(out, detail, value, note, isError) {
    if (!out) return;
    out.textContent = value;
    out.classList.toggle('error', !!isError);
    if (detail) detail.textContent = note || '';
  }
  function fmt(n, digits) {
    if (!Number.isFinite(n)) return '数值过大，无法计算';
    return Number(n.toFixed(digits === undefined ? 2 : digits)).toString();
  }
  function formatOhm(v) {
    if (!Number.isFinite(v)) return '数值过大，无法计算';
    if (v >= 1000000) return fmt(v / 1000000, 2) + ' MΩ';
    if (v >= 1000) return fmt(v / 1000, 2) + ' kΩ';
    return fmt(v, 2) + ' Ω';
  }

  /* ---------- 工具 1：电阻色环 ---------- */
  var colors = [
    { name: '黑', color: '#1a1a1a', digit: 0, mult: 1, tol: null },
    { name: '棕', color: '#7b4a21', digit: 1, mult: 10, tol: 1 },
    { name: '红', color: '#c92a2a', digit: 2, mult: 100, tol: 2 },
    { name: '橙', color: '#e67700', digit: 3, mult: 1000, tol: null },
    { name: '黄', color: '#e5c100', digit: 4, mult: 10000, tol: null },
    { name: '绿', color: '#2b8a3e', digit: 5, mult: 100000, tol: 0.5 },
    { name: '蓝', color: '#1c7ed6', digit: 6, mult: 1000000, tol: 0.25 },
    { name: '紫', color: '#7048e8', digit: 7, mult: 10000000, tol: 0.1 },
    { name: '灰', color: '#868e96', digit: 8, mult: 100000000, tol: 0.05 },
    { name: '白', color: '#f1f1f1', digit: 9, mult: 1000000000, tol: null },
    { name: '金', color: '#d4a72c', digit: null, mult: 0.1, tol: 5 },
    { name: '银', color: '#b5b9bd', digit: null, mult: 0.01, tol: 10 }
  ];
  var resistor = document.getElementById('resistor-app');
  if (resistor) {
    var selects = Array.prototype.slice.call(resistor.querySelectorAll('select[data-band]'));
    var bandsEl = document.getElementById('resistor-bands');
    var resultEl = document.getElementById('resistor-result');
    var tolEl = document.getElementById('resistor-tolerance');

    function fillSelect(sel, kind) {
      colors.forEach(function (c, i) {
        if (kind === 'digit' && c.digit === null) return;
        if (kind === 'tol' && c.tol === null) return;
        var opt = document.createElement('option');
        opt.value = i;
        opt.textContent = c.name;
        sel.appendChild(opt);
      });
    }
    var modeSel = document.getElementById('resistor-mode');
    var thirdField = selects[2] && (selects[2].closest('label') || selects[2].parentNode);
    // 棕 黑 黑 黑 棕 = 100 × 1 Ω ±1%，与文章 01 手算用例一致
    var defaults = ['1', '0', '0', '0', '1'];
    selects.forEach(function (sel, idx) {
      var kind = idx < 3 ? 'digit' : (idx === 3 ? 'mult' : 'tol');
      fillSelect(sel, kind);
      sel.value = defaults[idx];
      sel.addEventListener('change', calcResistor);
    });

    function calcResistor() {
      var isFour = modeSel && modeSel.value === '4';
      var active = isFour ? selects.filter(function (_, i) { return i !== 2; }) : selects;
      var digitCount = isFour ? 2 : 3;
      var vals = active.map(function (s) { return colors[Number(s.value)]; });
      var digits = vals.slice(0, digitCount).map(function (c) { return c.digit; }).join('');
      var ohm = parseInt(digits, 10) * vals[digitCount].mult;
      var tol = vals[digitCount + 1].tol;
      bandsEl.className = 'bands' + (isFour ? ' bands-4' : '');
      bandsEl.innerHTML = '';
      vals.forEach(function (c) {
        var d = document.createElement('div');
        d.className = 'band';
        d.style.background = c.color;
        d.title = c.name;
        bandsEl.appendChild(d);
      });
      resultEl.textContent = formatOhm(ohm) + '  ±' + tol + '%';
      resultEl.classList.remove('error');
      tolEl.textContent = '最小 ' + formatOhm(ohm * (1 - tol / 100)) + '  ·  最大 ' + formatOhm(ohm * (1 + tol / 100));
    }

    function applyMode() {
      var isFour = modeSel && modeSel.value === '4';
      if (thirdField) thirdField.style.display = isFour ? 'none' : '';
      calcResistor();
    }
    if (modeSel) modeSel.addEventListener('change', applyMode);
    applyMode();
  }

  /* ---------- 工具 2：RC 截止频率 ---------- */
  var rc = document.getElementById('rc-app');
  if (rc) {
    var rInput = document.getElementById('rc-r');
    var cInput = document.getElementById('rc-c');
    var out = document.getElementById('rc-out');
    var detail = document.getElementById('rc-detail');
    function calcRc() {
      var r = readPositive(rInput, 1e9);
      var c = readPositive(cInput, 1e9);
      if (!r.ok) { setResult(out, detail, r.error, '', true); return; }
      if (!c.ok) { setResult(out, detail, c.error, '', true); return; }
      var rOhm = r.value * 1000;
      var cFarad = c.value * 1e-6;
      var fc = 1 / (2 * Math.PI * rOhm * cFarad);
      if (!Number.isFinite(fc)) { setResult(out, detail, '数值过大，无法计算', '', true); return; }
      setResult(out, detail, fmt(fc, 2) + ' Hz',
        'τ = RC = ' + fmt(r.value * c.value, 2) + ' ms  ·  截止频率处增益约 0.707（−3.01 dB），相位 −45°');
    }
    rInput.addEventListener('input', calcRc);
    cInput.addEventListener('input', calcRc);
    calcRc();
  }

  /* ---------- 工具 3：分压电阻 ---------- */
  var vd = document.getElementById('voltage-divider-app');
  if (vd) {
    var vin = document.getElementById('vd-vin');
    var r1 = document.getElementById('vd-r1');
    var r2 = document.getElementById('vd-r2');
    function calcVd() {
      var a = readPositive(vin); var b = readPositive(r1); var c = readPositive(r2);
      if (!a.ok) { setResult(vd.querySelector('.result'), document.getElementById('vd-detail'), a.error, '', true); return; }
      if (!b.ok) { setResult(vd.querySelector('.result'), document.getElementById('vd-detail'), b.error, '', true); return; }
      if (!c.ok) { setResult(vd.querySelector('.result'), document.getElementById('vd-detail'), c.error, '', true); return; }
      var ratio = c.value / (b.value + c.value);
      var vout = a.value * ratio;
      var current = a.value / ((b.value + c.value) * 1000) * 1000;
      var p2 = current * current * c.value;
      setResult(vd.querySelector('.result'), document.getElementById('vd-detail'), fmt(vout, 2) + ' V',
        '分压比 R2/(R1+R2) = ' + fmt(ratio * 100, 2) + '%  ·  串联电流约 ' + fmt(current, 3) + ' mA  ·  R2 耗散功率约 ' + fmt(p2, 3) + ' mW（忽略负载）');
    }
    [vin, r1, r2].forEach(function (el) { el.addEventListener('input', calcVd); });
    calcVd();
  }

  /* ---------- 工具 4：LED 限流电阻 ---------- */
  var led = document.getElementById('led-resistor-app');
  if (led) {
    var vs = document.getElementById('led-vs');
    var vf = document.getElementById('led-vf');
    var li = document.getElementById('led-i');
    function calcLed() {
      var outEl = led.querySelector('.result');
      var detail = document.getElementById('led-detail');
      var a = readPositive(vs); var b = readPositive(vf); var c = readPositive(li);
      if (!a.ok) { setResult(outEl, detail, a.error, '', true); return; }
      if (!b.ok) { setResult(outEl, detail, b.error, '', true); return; }
      if (!c.ok) { setResult(outEl, detail, c.error, '', true); return; }
      if (a.value <= b.value) {
        setResult(outEl, detail, '供电电压必须高于 LED 正向压降', '请检查 Vs 与 Vf 的取值（单位 V）', true);
        return;
      }
      var drop = a.value - b.value;
      var ohm = drop / (c.value / 1000);
      var power = drop * c.value;
      setResult(outEl, detail, fmt(ohm, 2) + ' Ω',
        '电阻耗散功率 = (Vs − Vf) × I = ' + fmt(power, 2) + ' mW  ·  实际选型请留足功率余量并取标准阻值');
    }
    [vs, vf, li].forEach(function (el) { el.addEventListener('input', calcLed); });
    calcLed();
  }

  /* ---------- 工具 5：欧姆定律与功率 ---------- */
  var ohm = document.getElementById('ohm-law-app');
  if (ohm) {
    var mode = document.getElementById('ohm-mode');
    var ov = document.getElementById('ohm-v');
    var oi = document.getElementById('ohm-i');
    var or = document.getElementById('ohm-r');
    var ohmVisible = { vi: ['v', 'i'], vr: ['v', 'r'], ir: ['i', 'r'] };
    function syncOhmFields() {
      var show = ohmVisible[mode.value] || [];
      ohm.querySelectorAll('[data-ohm-field]').forEach(function (wrap) {
        wrap.style.display = show.indexOf(wrap.getAttribute('data-ohm-field')) !== -1 ? '' : 'none';
      });
    }
    function calcOhm() {
      var outEl = ohm.querySelector('.result');
      var detail = document.getElementById('ohm-detail');
      var m = mode.value;
      var v, i, r, p;
      if (m === 'vi') {
        v = readPositive(ov); i = readPositive(oi);
        if (!v.ok) { setResult(outEl, detail, v.error, '', true); return; }
        if (!i.ok) { setResult(outEl, detail, i.error, '', true); return; }
        r = v.value / (i.value / 1000);
        p = v.value * i.value;
        setResult(outEl, detail, 'R = ' + formatOhm(r),
          'P = V × I = ' + fmt(p, 2) + ' mW  ·  I = ' + fmt(i.value, 3) + ' mA，R = ' + formatOhm(r));
      } else if (m === 'vr') {
        v = readPositive(ov); r = readPositive(or);
        if (!v.ok) { setResult(outEl, detail, v.error, '', true); return; }
        if (!r.ok) { setResult(outEl, detail, r.error, '', true); return; }
        i = v.value / r.value;
        p = v.value * i;
        setResult(outEl, detail, 'I = ' + fmt(i, 3) + ' mA',
          'P = V² / R = ' + fmt(p, 2) + ' mW  ·  R = ' + formatOhm(r.value * 1000));
      } else {
        i = readPositive(oi); r = readPositive(or);
        if (!i.ok) { setResult(outEl, detail, i.error, '', true); return; }
        if (!r.ok) { setResult(outEl, detail, r.error, '', true); return; }
        v = i.value * r.value;
        p = i.value * i.value * r.value;
        setResult(outEl, detail, 'V = ' + fmt(v, 2) + ' V',
          'P = I² × R = ' + fmt(p, 2) + ' mW  ·  R = ' + formatOhm(r.value * 1000));
      }
    }
    mode.addEventListener('change', function () { syncOhmFields(); calcOhm(); });
    [ov, oi, or].forEach(function (el) { el.addEventListener('input', calcOhm); });
    syncOhmFields();
    calcOhm();
  }

  /* ---------- 工具 6：电容标称读数（IEC 60062 常见三位数字码） ---------- */
  var cap = document.getElementById('capacitor-code-app');
  if (cap) {
    var codeInput = document.getElementById('cap-code');
    var tolSelect = document.getElementById('cap-tol');
    var tolMap = { F: 1, G: 2, J: 5, K: 10, M: 20, N: 30 };
    function formatCap(pf) {
      if (pf >= 1e6) return fmt(pf / 1e6, 3) + ' µF';
      if (pf >= 1000) return fmt(pf / 1000, 3) + ' nF';
      return fmt(pf, 2) + ' pF';
    }
    function otherCap(pf) {
      if (pf >= 1e6) return fmt(pf / 1000, 3) + ' nF';
      if (pf >= 1000) return fmt(pf / 1000000, 3) + ' µF';
      return '';
    }
    function calcCap() {
      var outEl = cap.querySelector('.result');
      var detail = document.getElementById('cap-detail');
      var raw = codeInput.value.trim();
      if (raw === '') { setResult(outEl, detail, '请输入大于 0 的数值', '', true); return; }
      if (!/^\d{3}$/.test(raw)) { setResult(outEl, detail, '输入含非法字符，请检查：请输入 3 位数字码', '', true); return; }
      if (!tolMap[tolSelect.value]) { setResult(outEl, detail, '请选择标准误差字母', '', true); return; }
      var d1 = Number(raw.charAt(0));
      var d2 = Number(raw.charAt(1));
      var d3 = Number(raw.charAt(2));
      var mult = d3 === 9 ? 0.1 : Math.pow(10, d3);
      var pf = (d1 * 10 + d2) * mult;
      if (!Number.isFinite(pf) || pf <= 0) { setResult(outEl, detail, '数值过大，无法计算', '', true); return; }
      var tol = tolMap[tolSelect.value];
      var alt = otherCap(pf);
      setResult(outEl, detail, formatCap(pf) + (alt ? ' (' + alt + ')' : '') + '  ±' + tol + '%',
        '标称 ' + fmt(pf, 2) + ' pF  ·  允许范围 ' + formatCap(pf * (1 - tol / 100)) + ' ~ ' + formatCap(pf * (1 + tol / 100)));
    }
    codeInput.addEventListener('input', calcCap);
    tolSelect.addEventListener('change', calcCap);
    calcCap();
  }

  /* ---------- 文章阅读进度 ---------- */
  var progressBar = document.getElementById('read-progress-bar');
  if (progressBar) {
    function updateProgress() {
      var doc = document.documentElement;
      var max = doc.scrollHeight - doc.clientHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
      progressBar.style.width = pct.toFixed(1) + '%';
    }
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }
})();
