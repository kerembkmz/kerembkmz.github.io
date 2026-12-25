(function () {
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- news ---------- */
  var NEWS = window.SITE_NEWS || [];
  function newsItem(n) {
    var row = el('div', 'nitem');
    row.appendChild(el('span', 'd', n.date));
    row.appendChild(el('span', null, n.text));
    return row;
  }
  var home = document.getElementById('news-list');
  if (home) NEWS.slice(0, 4).forEach(function (n) { home.appendChild(newsItem(n)); });
  var older = document.getElementById('older-news');
  if (older && NEWS.length <= 4) older.parentNode.removeChild(older);

  var all = document.getElementById('news-all');
  if (all) {
    var PER = 10;
    var total = Math.max(1, Math.ceil(NEWS.length / PER));
    var m = /[?&]page=(\d+)/.exec(location.search);
    var cur = Math.min(Math.max(parseInt(m ? m[1] : '1', 10) || 1, 1), total);
    var pager = document.getElementById('pager');
    var go = function (p) {
      cur = p;
      try { history.replaceState(null, '', p === 1 ? 'news.html' : 'news.html?page=' + p); } catch (e) {}
      draw();
      window.scrollTo(0, 0);
    };
    var draw = function () {
      all.textContent = '';
      NEWS.slice((cur - 1) * PER, cur * PER).forEach(function (n) { all.appendChild(newsItem(n)); });
      pager.textContent = '';
      if (total < 2) return;
      var prev = el('button', null, '\u2190 Newer'); prev.type = 'button'; prev.disabled = cur <= 1;
      prev.onclick = function () { go(cur - 1); };
      pager.appendChild(prev);
      for (var i = 1; i <= total; i++) {
        (function (i) {
          var b = el('button', i === cur ? 'cur' : null, String(i)); b.type = 'button';
          b.setAttribute('aria-label', 'Page ' + i);
          if (i === cur) b.setAttribute('aria-current', 'page'); else b.onclick = function () { go(i); };
          pager.appendChild(b);
        })(i);
      }
      var next = el('button', null, 'Older \u2192'); next.type = 'button'; next.disabled = cur >= total;
      next.onclick = function () { go(cur + 1); };
      pager.appendChild(next);
    };
    draw();
  }

  /* ---------- training load ---------- */
  var T = window.TRAINING;
  var chart = document.getElementById('chart');
  if (chart && T && T.weeks && T.weeks.length) {
    var weeks = T.weeks.slice(-10);
    var N = weeks.length;
    var order = [['swim', 'Swim'], ['bike', 'Bike'], ['run', 'Run'], ['str', 'Strength']];
    var hours = weeks.map(function (w) {
      return order.reduce(function (a, k) { return a + (w[k[0]] ? w[k[0]].h : 0); }, 0);
    });
    var max = Math.max.apply(null, hours) || 1;
    var sel = N - 1;
    var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var parts = function (iso) { var p = iso.split('-'); return { m: +p[1] - 1, d: +p[2] }; };
    var rangeFor = function (w) {
      var a = parts(w.start), b = parts(w.end);
      return a.m === b.m ? MONTHS[a.m] + ' ' + a.d + '\u2013' + b.d
                         : MONTHS[a.m] + ' ' + a.d + ' \u2013 ' + MONTHS[b.m] + ' ' + b.d;
    };
    var labelFor = function (i) {
      var w = weeks[i];
      if (w.start && w.end) return rangeFor(w);
      var ago = N - 1 - i;
      return ago === 0 ? 'This week' : ago === 1 ? '1 week ago' : ago + ' weeks ago';
    };
    var fmtHours = function (h) {
      var t = Math.round(h * 60), hh = Math.floor(t / 60), mm = t % 60;
      return hh === 0 ? (mm === 0 ? '0h' : mm + 'm') : (mm === 0 ? hh + 'h' : hh + 'h ' + mm + 'm');
    };
    var fmtDist = function (k, km) {
      return k === 'swim' ? Math.round(km * 1000).toLocaleString('en-US') + ' m' : Math.round(km) + ' km';
    };
    var cell = function (parent, text, cls) { parent.appendChild(el('span', cls || null, text)); };
    var head = function (parent) { ['Sport', 'Sessions', 'Hours', 'Distance'].forEach(function (h) { cell(parent, h, 'h'); }); };
    var buttons = [];
    var weekTable = document.getElementById('week-table');
    var drawWeek = function () {
      document.getElementById('week-label').textContent = labelFor(sel);
      weekTable.textContent = ''; head(weekTable);
      order.forEach(function (k) {
        var d = weeks[sel][k[0]] || { s: 0, h: 0, d: null };
        cell(weekTable, k[1]); cell(weekTable, String(d.s)); cell(weekTable, fmtHours(d.h));
        cell(weekTable, d.d != null && k[0] !== 'str' ? fmtDist(k[0], d.d) : '\u2013');
      });
      buttons.forEach(function (b, i) { b.setAttribute('aria-pressed', i === sel ? 'true' : 'false'); });
    };
    weeks.forEach(function (w, i) {
      var b = el('button'); b.type = 'button';
      b.style.height = Math.max(4, Math.round(hours[i] / max * 120)) + 'px';
      b.setAttribute('aria-label', labelFor(i) + ': ' + fmtHours(hours[i]));
      b.onclick = function () { sel = i; drawWeek(); };
      chart.appendChild(b); buttons.push(b);
    });
    drawWeek();
    var axL = document.getElementById('axis-l'), axR = document.getElementById('axis-r');
    if (axL && weeks[0].start) { var f = parts(weeks[0].start), l = parts(weeks[N - 1].end); axL.textContent = MONTHS[f.m] + ' ' + f.d; axR.textContent = MONTHS[l.m] + ' ' + l.d; }
    var mt = document.getElementById('month-table'); head(mt);
    var last4 = weeks.slice(-4);
    order.forEach(function (k) {
      var s = 0, h = 0, d = 0;
      last4.forEach(function (w) { var x = w[k[0]]; if (x) { s += x.s; h += x.h; d += x.d || 0; } });
      cell(mt, k[1]); cell(mt, String(s)); cell(mt, fmtHours(h));
      cell(mt, k[0] === 'str' ? '\u2013' : fmtDist(k[0], d));
    });
    var note = document.getElementById('train-note');
    if (note && T.sample) note.textContent += ' Sample data for now.';
    else if (note && T.updated) note.textContent += ' Updated ' + T.updated + '.';
  }
})();
