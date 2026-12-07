// Copy the BibTeX entry.
document.querySelectorAll('button[data-copy]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    var el = document.getElementById(btn.getAttribute('data-copy'));
    if (!el || !navigator.clipboard) return;
    navigator.clipboard.writeText(el.innerText).then(function () {
      btn.textContent = 'Copied';
      setTimeout(function () { btn.textContent = 'Copy'; }, 1600);
    }).catch(function () {});
  });
});

// Side trace: a curved path through one dot per section; the part you have read turns solid
// and the glow moves to the section you are in.
(function () {
  var rail = document.querySelector('.rail');
  if (!rail) return;
  var NS = 'http://www.w3.org/2000/svg';
  var svg = rail.querySelector('.rail-svg');
  var glow = rail.querySelector('.rail-glow');
  var items = Array.prototype.slice.call(rail.querySelectorAll('li'));
  var links = items.map(function (li) { return li.querySelector('a'); });
  var targets = links.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var pts = [], segs = [], lens = [];

  function layout() {
    var h = rail.clientHeight, n = items.length;
    var top = h * 0.12, bot = h * 0.88;
    pts = items.map(function (li, i) {
      var y = top + (bot - top) * i / (n - 1);
      var x = i % 2 ? 58 : 34;
      li.style.top = y + 'px';
      li.querySelector('a').style.left = (x - 5) + 'px';
      return [x, y];
    });
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    segs = []; lens = [];
    for (var i = 0; i < n - 1; i++) {
      var a = pts[i], b = pts[i + 1], my = (a[1] + b[1]) / 2;
      var d = 'M ' + a[0] + ' ' + a[1] + ' C ' + a[0] + ' ' + my + ', ' + b[0] + ' ' + my + ', ' + b[0] + ' ' + b[1];
      var dim = document.createElementNS(NS, 'path'); dim.setAttribute('d', d); dim.setAttribute('class', 'todo'); svg.appendChild(dim);
      var on = document.createElementNS(NS, 'path'); on.setAttribute('d', d); on.setAttribute('class', 'past'); svg.appendChild(on);
      var L = on.getTotalLength(); on.style.strokeDasharray = L; on.style.strokeDashoffset = L;
      segs.push(on); lens.push(L);
    }
    update();
  }

  var ticking = false;
  function update() {
    ticking = false;
    var y = window.scrollY + window.innerHeight * 0.35;
    var tops = targets.map(function (t) { return t ? t.getBoundingClientRect().top + window.scrollY : Infinity; });
    var cur = -1;
    for (var i = 0; i < tops.length; i++) { if (tops[i] <= y) cur = i; }
    var frac = 0;
    if (cur >= 0 && cur < tops.length - 1) frac = Math.min(1, Math.max(0, (y - tops[cur]) / (tops[cur + 1] - tops[cur])));
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) { cur = tops.length - 1; frac = 0; }
    links.forEach(function (a, i) {
      a.classList.toggle('done', i < cur);
      a.classList.toggle('current', i === cur);
      if (i === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    segs.forEach(function (s, i) {
      var f = i < cur ? 1 : (i === cur ? frac : 0);
      s.style.strokeDashoffset = lens[i] * (1 - f);
    });
    var p = pts[Math.max(cur, 0)];
    if (p) glow.style.transform = 'translate(' + p[0] + 'px,' + p[1] + 'px)';
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  window.addEventListener('resize', layout);
  layout();
})();
