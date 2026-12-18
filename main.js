// Portfolio page: sticky nav, copy email, the video sheet, the tool ring's pause button and scroll reveals.
// Every video opens in one <dialog>; its details come from the JSON block at the end of index.html.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var nav = document.querySelector('.nav');
  var onScroll = function () { nav.classList.toggle('scrolled', window.scrollY > 8); };
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });

  document.querySelectorAll('[data-copy]').forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      var done = function () { btn.textContent = 'Copied ✓'; setTimeout(function () { btn.textContent = label; }, 1800); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy this email:', text); });
      else window.prompt('Copy this email:', text);
    });
  });

  // Video sheet
  var data = JSON.parse(document.getElementById('projects').textContent);
  var dlg = document.getElementById('case');
  var player = dlg.querySelector('.player');
  var frame = player.querySelector('iframe');
  var parts = dlg.querySelector('.parts');
  var facts = dlg.querySelector('.facts');
  var link = dlg.querySelector('.case-link');
  var lastFocus = null;

  var showPart = function (p, i) {
    var id = p.parts[i].drive;
    frame.src = 'https://drive.google.com/file/d/' + id + '/preview';
    link.href = 'https://drive.google.com/file/d/' + id + '/view';
    Array.prototype.forEach.call(parts.children, function (b, k) { b.setAttribute('aria-pressed', String(k === i)); });
  };

  var open = function (key) {
    var p = data[key];
    if (!p || !dlg.showModal) return;
    lastFocus = document.activeElement;
    player.className = 'player ' + p.ratio;
    dlg.querySelector('[data-f="kind"]').textContent = p.kind;
    dlg.querySelector('[data-f="title"]').textContent = p.title;
    dlg.querySelector('[data-f="text"]').textContent = p.text;
    frame.title = p.title + ' video';
    facts.innerHTML = '';
    Object.keys(p.facts).forEach(function (k) {
      var row = document.createElement('div');
      var dt = document.createElement('dt'); dt.textContent = k;
      var dd = document.createElement('dd'); dd.textContent = p.facts[k];
      row.appendChild(dt); row.appendChild(dd); facts.appendChild(row);
    });
    parts.innerHTML = '';
    parts.hidden = p.parts.length < 2;
    p.parts.forEach(function (part, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = part.label || 'Part ' + (i + 1);
      b.addEventListener('click', function () { showPart(p, i); });
      parts.appendChild(b);
    });
    showPart(p, 0);
    dlg.showModal();
    dlg.querySelector('.case-scroll').scrollTop = 0;
  };

  dlg.querySelector('[data-close]').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); // click on the dimmed backdrop
  dlg.addEventListener('close', function () {
    frame.removeAttribute('src'); // stops playback
    if (lastFocus) lastFocus.focus();
  });

  document.querySelectorAll('button[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(btn.getAttribute('data-open')); });
  });
  document.querySelectorAll('.card[data-open]').forEach(function (card) {
    card.addEventListener('click', function (e) {
      if (e.target.closest('a, button')) return;
      open(card.getAttribute('data-open'));
    });
  });

  // Tool ring: a pause button (touch screens can't hover), and no spinning while it's off screen
  var ringBox = document.querySelector('.icons-r');
  var ringBtn = document.querySelector('.ring-toggle');
  if (ringBox && ringBtn && !reduce) {
    var userPaused = false, offscreen = false;
    var syncRing = function () {
      ringBox.classList.toggle('paused', userPaused || offscreen);
      ringBtn.setAttribute('aria-pressed', String(userPaused));
      ringBtn.setAttribute('aria-label', userPaused ? 'Play the moving tools' : 'Pause the moving tools');
    };
    ringBtn.hidden = false;
    ringBtn.addEventListener('click', function () { userPaused = !userPaused; syncRing(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) { offscreen = !entries[0].isIntersecting; syncRing(); }).observe(ringBox);
    }
  }

  if (reduce || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
})();
