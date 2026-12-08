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

  // Measurements page: one data block drives the ruler, the labels, the big number and the table
  var data = document.getElementById('stats-data');
  if (data) drawMeasurements(JSON.parse(data.textContent));

  function fmtHeight(inches) {
    if (!inches) return 'TBC';
    return Math.floor(inches / 12) + '′' + (inches % 12) + '″';
  }

  function drawMeasurements(s) {
    var fig = document.querySelector('.scale');
    var head = parseFloat(fig.dataset.head), feet = parseFloat(fig.dataset.feet);
    var span = feet - head;
    var H = s.height_in || 72; // tick spacing until the real height is in
    function y(frac) { return (frac * 100).toFixed(3) + '%'; }

    // ruler ticks: every 3 inches, label each foot
    var ruler = fig.querySelector('.ruler'), html = '';
    for (var i = 0; i <= H; i += 3) {
      var pos = feet - (i / H) * span;
      var cls = i % 12 === 0 ? 'ft' : (i % 6 === 0 ? 'half' : '');
      html += '<i class="' + cls + '" style="top:' + y(pos) + ';width:' + (cls ? '' : '6px') + '"></i>';
      if (i % 12 === 0 && (s.height_in || i === 0)) html += '<em style="top:' + y(pos) + '">' + (i / 12) + '′</em>';
    }
    ruler.innerHTML = html;
    ruler.style.setProperty('--top', y(head));
    ruler.style.setProperty('--base', y(feet));
    fig.querySelector('.topline').style.top = y(head);

    // side labels at rough body landmarks (fraction of stature from the top)
    var marks = [
      ['Height', fmtHeight(s.height_in), 0],
      ['Chest', s.chest, 0.27],
      ['Waist', s.waist, 0.4],
      ['Inseam', s.inseam, 0.53],
      ['Shoe', s.shoe + ' US', 1]
    ];
    fig.querySelector('.marks').innerHTML = marks.map(function (m) {
      return '<span style="top:' + y(head + m[2] * span) + '">' + m[0] + ' <b>' + m[1] + '</b></span>';
    }).join('');

    // the giant number only shows once the real height is in
    var big = document.querySelector('.m-height');
    big.hidden = !s.height_in;
    if (s.height_in) {
      document.getElementById('big-height').textContent = fmtHeight(s.height_in);
      document.getElementById('big-height-cm').textContent = 'Height, ' + Math.round(s.height_in * 2.54) + ' cm';
    }

    var rows = [['Height', fmtHeight(s.height_in)], ['Chest', s.chest], ['Waist', s.waist], ['Inseam', s.inseam],
      ['Weight', s.weight], ['Suit', s.suit], ['Shoe', s.shoe + ' US / ' + s.shoe_eu + ' EU'], ['Hair', s.hair], ['Eyes', s.eyes]];
    rows = rows.filter(function (r) { return r[1] && r[1] !== 'TBC'; });
    document.getElementById('stats').innerHTML = rows.map(function (r) {
      return '<div><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>';
    }).join('');
  }

  // Lightbox: tap any photo, swipe or tap sides to move through
  var imgs = Array.prototype.slice.call(document.querySelectorAll('.plate img, .cards img'));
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
