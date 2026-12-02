(function () {
  var WA_NUMBER = '628113892881';

  function waLink(text) {
    return 'https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(text);
  }

  function productMessage(name) {
    return 'Halo SewaPro, saya mau tanya ketersediaan *' + name + '*.\n\n' +
      'Lokasi proyek: \n' +
      'Mulai tanggal: \n' +
      'Lama sewa: \n\n' +
      'Mohon info stok & penawarannya. Terima kasih.';
  }

  document.querySelectorAll('[data-wa]').forEach(function (el) {
    el.href = waLink(el.getAttribute('data-wa'));
  });

  var products = [];
  document.querySelectorAll('[data-product]').forEach(function (el) {
    var name = el.getAttribute('data-product');
    products.push(name);
    el.href = waLink(productMessage(name));
  });

  var chips = document.getElementById('tool-chips');
  if (chips) {
    products.forEach(function (name) {
      var label = document.createElement('label');
      label.className = 'chip';
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.name = 'alat';
      input.value = name;
      var span = document.createElement('span');
      span.textContent = name.replace(/^Sewa\s+/, '').replace(/\s*\(.*\)$/, '');
      label.appendChild(input);
      label.appendChild(span);
      chips.appendChild(label);
    });
  }

  var form = document.getElementById('quick-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var nama = form.nama.value.trim();
      var lokasi = form.lokasi.value.trim();
      var alat = Array.prototype.map.call(form.querySelectorAll('input[name="alat"]:checked'), function (i) { return i.value; });
      var err = document.getElementById('form-err');

      if (!nama || !lokasi || alat.length === 0) {
        err.hidden = false;
        return;
      }
      err.hidden = true;

      var tanggal = form.tanggal.value
        ? new Date(form.tanggal.value + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
        : 'Belum ditentukan';

      var msg = 'Halo SewaPro, saya mau sewa alat proyek.\n\n' +
        '*Nama:* ' + nama + '\n' +
        '*Lokasi proyek:* ' + lokasi + '\n' +
        '*Alat:*\n' + alat.map(function (a) { return '- ' + a; }).join('\n') + '\n' +
        '*Mulai sewa:* ' + tanggal + '\n' +
        '*Lama sewa:* ' + form.durasi.value + '\n' +
        (form.catatan.value.trim() ? '*Catatan:* ' + form.catatan.value.trim() + '\n' : '') +
        '\nMohon info stok & penawarannya. Terima kasih.';

      window.open(waLink(msg), '_blank', 'noopener');
    });
  }

  var sticky = document.querySelector('.sticky-cta');
  var hero = document.querySelector('.hero');
  if (sticky && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      sticky.classList.toggle('is-visible', !entries[0].isIntersecting);
    }, { rootMargin: '-120px 0px 0px 0px' }).observe(hero);
  } else if (sticky) {
    sticky.classList.add('is-visible');
  }

  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  var homeArticles = document.getElementById('home-articles');
  if (homeArticles) {
    fetch('/api/articles').then(function (r) { return r.ok ? r.json() : null; }).then(function (data) {
      if (!data || !data.articles || !data.articles.length) return;
      var esc = function (s) { return String(s || '').replace(/[&<>"']/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]; }); };
      homeArticles.innerHTML = data.articles.slice(0, 3).map(function (a) {
        var url = '/' + encodeURIComponent(a.slug);
        var cover = esc(a.cover_url || '/img/jack-hammer.webp');
        return '<article class="blog-card">' +
          '<a href="' + url + '" class="blog-card__img"><img src="' + cover + '" alt="' + esc(a.cover_alt || a.title) + '" loading="lazy"></a>' +
          '<div class="blog-card__body">' +
          '<small>' + esc(a.category || 'Panduan') + ' · ' + esc(a.author_name || 'Pak Edi') + '</small>' +
          '<h3><a href="' + url + '">' + esc(a.title) + '</a></h3>' +
          '<p>' + esc(a.excerpt || '') + '</p>' +
          '<a class="blog-card__more" href="' + url + '">Baca Artikel →</a>' +
          '</div></article>';
      }).join('');
    }).catch(function () {});
  }

})();
