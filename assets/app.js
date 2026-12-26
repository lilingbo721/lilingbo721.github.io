(function () {
  var search = document.getElementById('post-search');
  var rows = Array.prototype.slice.call(document.querySelectorAll('[data-post-row]'));
  var tagButtons = Array.prototype.slice.call(document.querySelectorAll('[data-tag-filter]'));
  var activeTag = '';
  var empty = document.getElementById('filter-empty');

  function applyFilters() {
    var q = search ? search.value.trim().toLowerCase() : '';
    var visible = 0;
    rows.forEach(function (row) {
      var haystack = (row.getAttribute('data-search') || '').toLowerCase();
      var tags = (row.getAttribute('data-tags') || '').split('|');
      var okText = !q || haystack.indexOf(q) !== -1;
      var okTag = !activeTag || tags.indexOf(activeTag) !== -1;
      var show = okText && okTag;
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    if (empty) empty.style.display = visible ? 'none' : 'block';
  }

  if (search) search.addEventListener('input', applyFilters);
  tagButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tag = btn.getAttribute('data-tag-filter');
      activeTag = activeTag === tag ? '' : tag;
      tagButtons.forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-tag-filter') === activeTag);
      });
      applyFilters();
    });
  });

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

    function fillSelect(sel, allowTolerance) {
      colors.forEach(function (c, i) {
        if (!allowTolerance && (c.name === '金' || c.name === '银')) return;
        var opt = document.createElement('option');
        opt.value = i;
        opt.textContent = c.name;
        sel.appendChild(opt);
      });
    }
    selects.forEach(function (sel, idx) {
      fillSelect(sel, idx > 1);
      sel.value = ['3', '2', '2', '11'][idx];
      sel.addEventListener('change', calcResistor);
    });

    function formatOhm(v) {
      if (v >= 1000000) return (v / 1000000).toFixed(v % 1000000 === 0 ? 0 : 2) + ' MΩ';
      if (v >= 1000) return (v / 1000).toFixed(v % 1000 === 0 ? 0 : 2) + ' kΩ';
      return v.toFixed(2) + ' Ω';
    }

    function calcResistor() {
      var vals = selects.map(function (s) { return colors[Number(s.value)]; });
      var digits = vals.slice(0, 3).map(function (c) { return c.digit; }).join('');
      var base = parseInt(digits, 10);
      var ohm = base * vals[3].mult;
      var tol = vals[4] ? vals[4].tol : null;
      bandsEl.innerHTML = '';
      vals.forEach(function (c) {
        var d = document.createElement('div');
        d.className = 'band';
        d.style.background = c.color;
        d.title = c.name;
        bandsEl.appendChild(d);
      });
      resultEl.textContent = formatOhm(ohm) + (tol !== null ? '  ±' + tol + '%' : '');
      tolEl.textContent = tol !== null
        ? '最小 ' + formatOhm(ohm * (1 - tol / 100)) + '  ·  最大 ' + formatOhm(ohm * (1 + tol / 100))
        : '误差环未选金色或银色，按 ±20% 估算：' + formatOhm(ohm * 0.8) + '  ~  ' + formatOhm(ohm * 1.2);
    }
    calcResistor();
  }

  var rc = document.getElementById('rc-app');
  if (rc) {
    var rInput = document.getElementById('rc-r');
    var cInput = document.getElementById('rc-c');
    var out = document.getElementById('rc-out');
    var detail = document.getElementById('rc-detail');
    function calcRc() {
      var r = parseFloat(rInput.value);
      var c = parseFloat(cInput.value);
      if (!r || !c || r <= 0 || c <= 0) {
        out.textContent = '请输入大于 0 的数值';
        detail.textContent = '';
        return;
      }
      var fc = 1 / (2 * Math.PI * (r * 1000) * (c * 1e-6));
      out.textContent = fc >= 1000 ? (fc / 1000).toFixed(2) + ' kHz' : fc.toFixed(2) + ' Hz';
      detail.textContent = '时间常数 τ = RC = ' + (r * c).toFixed(2) + ' ms  ·  在截止频率处增益下降 3 dB（约 0.707）';
    }
    rInput.addEventListener('input', calcRc);
    cInput.addEventListener('input', calcRc);
    calcRc();
  }
})();
