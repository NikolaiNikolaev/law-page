/* ==========================================================================
   Движения и подобрения (декември 2026)
   1. Броячи – числата с class="count-up" data-count="N" се „изкачват“ до N,
      когато се появят на екрана. Ако скриптът не се зареди, се вижда самото число.
   2. Стъпки – списъци с class="steps-list" и редове с class="steps-row"
      се появяват последователно, бързо и само веднъж.
   3. Линия за напредъка в статиите – птичка, която от врабче става бухалче.
   4. Пренасяне на думи по срички на телефон (Hyphenopoly), за да няма дупки
      в двустранно подравнения текст.
   При „Намали движенията“ в устройството анимациите 1–3 се пропускат.
   ========================================================================== */
(function () {
    'use strict';
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function onVisible(el, cb, threshold) {
        if (!('IntersectionObserver' in window)) { cb(); return; }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (e.isIntersecting) { io.unobserve(e.target); cb(); }
            });
        }, { threshold: threshold || 0.4 });
        io.observe(el);
    }

    /* ---------- 1. Броячи ---------- */
    function counters() {
        if (reduce) return;
        Array.prototype.forEach.call(document.querySelectorAll('.count-up[data-count]'), function (el) {
            var target = parseFloat(el.getAttribute('data-count'));
            if (!isFinite(target) || target <= 0) return;
            var finalText = el.textContent;
            el.style.display = 'inline-block';
            el.style.minWidth = el.getBoundingClientRect().width + 'px';
            el.style.textAlign = 'center';
            el.textContent = '0';
            onVisible(el, function () {
                var t0 = null, dur = 1300 + Math.min(target, 50) * 12;
                function step(ts) {
                    if (t0 === null) t0 = ts;
                    var p = Math.min(1, (ts - t0) / dur);
                    var eased = 1 - Math.pow(1 - p, 3);
                    el.textContent = String(Math.round(target * eased));
                    if (p < 1) window.requestAnimationFrame(step); else el.textContent = finalText;
                }
                window.requestAnimationFrame(step);
            }, 0.6);
        });
    }

    /* ---------- 2. Стъпки ---------- */
    function steps() {
        Array.prototype.forEach.call(document.querySelectorAll('.steps-list'), function (ul) {
            if (reduce) return;
            ul.classList.add('steps-armed');
            onVisible(ul, function () { ul.classList.add('steps-in'); }, 0.25);
        });
        Array.prototype.forEach.call(document.querySelectorAll('.steps-row'), function (row) {
            onVisible(row, function () { row.classList.add('steps-in'); }, 0.3);
        });
    }

    /* ---------- 3. Линия за напредъка ---------- */
    function reading() {
        var rp = document.querySelector('.reading-progress');
        var body = document.querySelector('.article-body');
        if (!rp || !body) return;
        var nav = document.querySelector('.main-nav-outer');
        if (nav) nav.appendChild(rp); else { rp.style.position = 'fixed'; rp.style.top = '0'; }
        var bar = rp.querySelector('.rp-bar');
        var bird = rp.querySelector('.rp-bird');
        var sparrow = rp.querySelector('.rp-sparrow');
        var owl = rp.querySelector('.rp-owl');
        var col = body.parentNode;
        var endEl = col.querySelector('.legal-note') || col.querySelector('#faq') || body;
        var ticking = false, flapTimer = null, done = false;

        function smooth(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
        function update() {
            ticking = false;
            var y = window.pageYOffset || document.documentElement.scrollTop;
            var navH = nav ? nav.offsetHeight : 0;
            var start = body.getBoundingClientRect().top + y - navH - 20;
            var end = endEl.getBoundingClientRect().bottom + y - window.innerHeight;
            var p = end <= start ? 1 : (y - start) / (end - start);
            p = Math.max(0, Math.min(1, p));
            bar.style.width = (p * 100) + '%';
            bird.style.left = 'clamp(16px, ' + (p * 100) + '%, calc(100% - 16px))';
            var m = smooth((p - 0.8) / 0.16);            /* 0 → врабче, 1 → бухалче */
            var grow = 0.85 + 0.3 * Math.min(p / 0.8, 1);  /* врабчето „пораства“ */
            sparrow.style.opacity = String(1 - m);
            sparrow.style.transform = 'scale(' + (grow * (1 - 0.35 * m)) + ')';
            owl.style.opacity = String(m);
            owl.style.transform = 'scale(' + (0.6 + 0.45 * m) + ')';
            var isDone = p >= 0.995;
            if (isDone !== done) { done = isDone; rp.classList.toggle('rp-done', done); }
        }
        function request() { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } }
        window.addEventListener('scroll', function () {
            request();
            if (reduce) return;
            rp.classList.add('rp-flap');
            clearTimeout(flapTimer);
            flapTimer = setTimeout(function () { rp.classList.remove('rp-flap'); }, 260);
        }, { passive: true });
        window.addEventListener('resize', request);
        window.addEventListener('load', request);
        update();
    }

    /* ---------- 4. Пренасяне на думи на телефон ---------- */
    function hyphenation() {
        if (!window.matchMedia || !window.matchMedia('(max-width: 767px)').matches) return;
        var me = document.querySelector('script[src*="interactions.js"]');
        if (!me || !window.fetch || !window.WebAssembly) return;
        var base = me.src.replace(/interactions\.js.*$/, 'hyphenopoly/');
        var s = document.createElement('script');
        s.src = base + 'Hyphenopoly_Loader.js';
        s.onload = function () {
            if (!window.Hyphenopoly || !window.Hyphenopoly.config) return;
            window.Hyphenopoly.config({
                require: { 'bg': 'неприкосновеност', 'en': 'Supercalifragilisticexpialidocious' },
                fallbacks: { 'en': 'en-gb' },
                setup: {
                    hide: 'none',
                    selectors: { '#main-content p, #main-content li': { minWordLength: 7, leftmin: 3, rightmin: 3 } }
                }
            });
        };
        document.head.appendChild(s);
    }

    function init() { counters(); steps(); reading(); hyphenation(); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
