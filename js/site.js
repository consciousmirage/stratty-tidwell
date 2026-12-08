(function () {
  var body = document.body;

  // Mobile menu
  var sheet = document.getElementById('sheet'), openBtn = document.getElementById('menu-open');
  function setMenu(open) {
    sheet.hidden = !open; openBtn.setAttribute('aria-expanded', open);
    body.classList.toggle('locked', open);
  }
  if (sheet && openBtn) {
    openBtn.addEventListener('click', function () { setMenu(true); });
    document.getElementById('menu-close').addEventListener('click', function () { setMenu(false); });
    sheet.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  // Lightbox: tap any photo, swipe or tap sides to move through
  var imgs = Array.prototype.slice.call(document.querySelectorAll('.plate img'));
  var lb = document.getElementById('lightbox');
  if (!lb || !imgs.length) return;
  var lbImg = document.getElementById('lb-img'), lbCount = document.getElementById('lb-count');
  var i = 0;
  function full(img) { return img.dataset.full || img.currentSrc || img.src; }
  function show(n) {
    i = (n + imgs.length) % imgs.length;
    lbImg.src = full(imgs[i]); lbImg.alt = imgs[i].alt;
    lbCount.textContent = (i + 1) + ' / ' + imgs.length;
  }
  function openLb(n) { show(n); lb.hidden = false; body.classList.add('locked'); }
  function closeLb() { lb.hidden = true; body.classList.remove('locked'); }
  imgs.forEach(function (img, n) { img.parentElement.addEventListener('click', function () { openLb(n); }); });
  document.getElementById('lb-close').addEventListener('click', closeLb);
  document.getElementById('lb-prev').addEventListener('click', function () { show(i - 1); });
  document.getElementById('lb-next').addEventListener('click', function () { show(i + 1); });
  document.addEventListener('keydown', function (e) {
    if (sheet && !sheet.hidden && e.key === 'Escape') setMenu(false);
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(i - 1);
    if (e.key === 'ArrowRight') show(i + 1);
  });
  var x0 = null;
  lb.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0; x0 = null;
    if (Math.abs(dx) > 40) show(dx < 0 ? i + 1 : i - 1);
  });
})();
