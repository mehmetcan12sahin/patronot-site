/* PatroNot tanıtım sitesi.
   Bağımlılık yok. DOM'a yalnız sınıf ve öznitelik yazar; HTML eklemez, metinden kod çalıştırmaz. CSP 'self' ile çalışır.
   JS yoksa ya da hareket azaltılmışsa duvar tam şema olarak, “Claude ne görür?” iki satır olarak görünür. */
(function () {
  'use strict';

  var kok = document.documentElement;
  kok.classList.add('js');

  var azHareket = window.matchMedia('(prefers-reduced-motion: reduce)');
  var genis = window.matchMedia('(min-width: 60rem) and (min-height: 44rem)');

  function dinle(sorgu, fn) {
    if (sorgu.addEventListener) sorgu.addEventListener('change', fn);
    else if (sorgu.addListener) sorgu.addListener(fn);
  }

  /* ---------- Duvar: kaydırdıkça 1 → 4 ---------- */
  function duvarKur() {
    var iz = document.querySelector('[data-duvar]');
    if (!iz) return;
    var parcalar = Array.prototype.slice.call(iz.querySelectorAll('[data-k]'));
    var gozcu = null;
    var kaydirmaDinleniyor = false;
    var sonAdim = -1;

    function adimaGetir(n) {
      if (n === sonAdim) return;
      sonAdim = n;
      parcalar.forEach(function (p) {
        var k = Number(p.getAttribute('data-k'));
        p.classList.toggle('acik', k <= n);
        p.classList.toggle('simdi', k === n);
      });
    }

    // Kaydırma olayı tarayıcıda zaten kare başına bir kez gelir; iş tek ölçüm ve
    // yalnız adım değişince sınıf yazmak, bu yüzden ayrıca kare beklenmez.
    function kaydirinca() {
      var r = iz.getBoundingClientRect();
      var yol = r.height - window.innerHeight;
      var ilerleme = yol > 0 ? Math.min(Math.max(-r.top / yol, 0), 1) : 1;
      adimaGetir(ilerleme < 0.18 ? 1 : ilerleme < 0.42 ? 2 : ilerleme < 0.66 ? 3 : 4);
    }

    function temizle() {
      if (gozcu) { gozcu.disconnect(); gozcu = null; }
      if (kaydirmaDinleniyor) {
        window.removeEventListener('scroll', kaydirinca);
        window.removeEventListener('resize', kaydirinca);
        kaydirmaDinleniyor = false;
      }
      sonAdim = -1;
    }

    function kur() {
      temizle();
      if (azHareket.matches) {
        kok.classList.remove('hareket');
        iz.classList.remove('yapiskan');
        adimaGetir(4);
        return;
      }
      kok.classList.add('hareket');
      if (genis.matches) {
        // Masaüstü: sahne sabit, adım kaydırma oranından gelir (geri kaydırınca geri döner).
        iz.classList.add('yapiskan');
        window.addEventListener('scroll', kaydirinca, { passive: true });
        window.addEventListener('resize', kaydirinca, { passive: true });
        kaydirmaDinleniyor = true;
        kaydirinca();
      } else if ('IntersectionObserver' in window) {
        // Telefon ve tablet: parçalar alt alta; her parça ekrana girince açılır.
        iz.classList.remove('yapiskan');
        adimaGetir(0);
        gozcu = new IntersectionObserver(function (girdiler) {
          girdiler.forEach(function (g) {
            if (!g.isIntersecting) return;
            g.target.classList.add('acik');
            parcalar.forEach(function (p) { p.classList.remove('simdi'); });
            g.target.classList.add('simdi');
            gozcu.unobserve(g.target);
          });
        }, { rootMargin: '0px 0px -25% 0px' });
        parcalar.forEach(function (p) { gozcu.observe(p); });
      } else {
        kok.classList.remove('hareket');
        adimaGetir(4);
      }
    }

    kur();
    dinle(azHareket, kur);
    dinle(genis, kur);
  }

  /* ---------- “Claude ne görür?” ---------- */
  function goruKur() {
    var kutu = document.querySelector('[data-goru]');
    if (!kutu) return;
    var dugme = kutu.querySelector('button');
    if (!dugme) return;
    dugme.hidden = false;
    dugme.addEventListener('click', function () {
      var acik = dugme.getAttribute('aria-pressed') === 'true';
      dugme.setAttribute('aria-pressed', acik ? 'false' : 'true');
      kutu.classList.toggle('claude', !acik);
    });
  }

  function basla() {
    duvarKur();
    goruKur();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla);
  else basla();
})();
