// Прататып рэдызайну: роўтынг па hash, тэма і «жывыя» мікраўзаемадзеянні
(() => {
    const q = new URLSearchParams(location.search);
    const isStatic = q.has('static');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || isStatic;
    const body = document.body;

    if (isStatic) body.classList.add('static');

    // Мініінтэрфейсы праектаў з <template id="mock-…">
    document.querySelectorAll('[data-mock]').forEach((slot) => {
        const tpl = document.getElementById(`mock-${slot.dataset.mock}`);
        if (tpl) slot.replaceWith(tpl.content.cloneNode(true));
    });
    if (q.get('theme') === 'dark' || (!q.has('theme') && matchMedia('(prefers-color-scheme: dark)').matches)) body.classList.add('dark');

    // ---------- Старонкі ----------
    const pages = [...document.querySelectorAll('.page')].map((p) => p.id);
    const show = (id) => {
        if (!pages.includes(id)) id = 'home';
        document.querySelectorAll('.page').forEach((p) => p.classList.toggle('active', p.id === id));
        document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === id));
        document.querySelectorAll('.proto a').forEach((a) => a.classList.toggle('on', a.getAttribute('href') === `#${id}`));
        document.querySelector('.footer').style.display = id === 'login' || id === 'editor' ? 'none' : '';
        if (!isStatic) scrollTo({ top: 0, behavior: 'instant' });
        observeReveals();
    };
    const route = () => show((location.hash || `#${q.get('page') || 'home'}`).slice(1).split('?')[0]);
    addEventListener('hashchange', route);

    // ---------- Тэма з View Transitions ----------
    document.querySelector('[data-theme]').addEventListener('click', (e) => {
        const toggle = () => body.classList.toggle('dark');
        if (!document.startViewTransition || reduced) return toggle();
        const { clientX: x, clientY: y } = e;
        const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        document.startViewTransition(toggle).ready.then(() => {
            document.documentElement.animate(
                { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
                { duration: 550, easing: 'cubic-bezier(.2,.8,.2,1)', pseudoElement: '::view-transition-new(root)' },
            );
        });
    });

    // ---------- З'яўленне пры скроле + лічыльнікі ----------
    let io;
    const countUp = (el) => {
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const fmt = (n) => n.toLocaleString('be').replace(/ /g, ' ') + suffix;
        if (reduced) return (el.textContent = fmt(target));
        const start = performance.now();
        const step = (t) => {
            const k = Math.min(1, (t - start) / 1400);
            el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - k, 3))));
            if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    function observeReveals() {
        const items = document.querySelectorAll('.page.active .reveal:not(.in), .page.active .progress:not(.in)');
        if (reduced) return items.forEach((el) => el.classList.add('in'));
        io ??= new IntersectionObserver(
            (entries) =>
                entries.forEach((en) => {
                    if (!en.isIntersecting) return;
                    en.target.classList.add('in');
                    en.target.querySelectorAll('[data-count]').forEach(countUp);
                    io.unobserve(en.target);
                }),
            { threshold: 0.12 },
        );
        items.forEach((el) => io.observe(el));
    }

    // ---------- Спот-святло за курсорам ----------
    document.addEventListener('pointermove', (e) => {
        const tile = e.target.closest?.('.spot');
        if (!tile) return;
        const r = tile.getBoundingClientRect();
        tile.style.setProperty('--mx', `${e.clientX - r.left}px`);
        tile.style.setProperty('--my', `${e.clientY - r.top}px`);
    });

    // ---------- Праекты: жывыя мініінтэрфейсы ----------
    const every = (ms, fn) => { if (!reduced) setInterval(fn, ms); };

    // Goman: пераключаем мовы лакалізацыі
    const GM = {
        BE: ['Аплаціць', 'Кошык пусты', 'Захаваць'],
        EN: ['Pay now', 'Your cart is empty', 'Save'],
        PL: ['Zapłać', 'Koszyk jest pusty', 'Zapisz'],
        DE: ['Bezahlen', 'Warenkorb ist leer', 'Speichern'],
        UK: ['Оплатити', 'Кошик порожній', 'Зберегти'],
    };
    const gmLangs = Object.keys(GM);
    let gmIdx = 0;
    every(2200, () => {
        gmIdx = (gmIdx + 1) % gmLangs.length;
        const lang = gmLangs[gmIdx];
        document.querySelectorAll('.gm').forEach((m) => {
            m.querySelector('.gm-file').textContent = `locales/${lang.toLowerCase()}.json`;
            m.querySelectorAll('.gm-langs span').forEach((c) => c.classList.toggle('on', c.textContent === lang));
            m.querySelectorAll('.ln .v').forEach((v, i) => {
                v.classList.remove('typed');
                void v.offsetWidth;
                v.textContent = `"${GM[lang][i]}"`;
                v.style.setProperty('--d', `${i * 120}ms`);
                v.classList.add('typed');
            });
        });
    });

    // DnD: кідаем d20
    every(3200, () => {
        const n = 1 + Math.floor(Math.random() * 20);
        const total = n + 4;
        const verdict = n === 20 ? 'Крытычны поспех!' : n === 1 ? 'Крытычны правал' : total >= 15 ? 'Поспех!' : 'Не атрымалася';
        document.querySelectorAll('.dd').forEach((m) => {
            const die = m.querySelector('.d20');
            die.classList.remove('rolling');
            void die.offsetWidth;
            die.classList.add('rolling');
            setTimeout(() => {
                die.querySelector('b').textContent = n;
                m.querySelector('.dd-res').textContent = `${n} + 4 = ${total}`;
                const ok = m.querySelector('.dd-ok');
                ok.textContent = verdict;
                ok.className = `dd-ok${total < 15 || n === 1 ? ' fail' : ''}${n === 20 ? ' crit' : ''}`;
            }, 550);
        });
    });

    // Zaspa: зваротны адлік да кармлення
    let left = 4325;
    const fmt = (t) => `${Math.floor(t / 3600)}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
    every(1000, () => {
        left = left > 0 ? left - 1 : 10800;
        document.querySelectorAll('[data-countdown]').forEach((el) => (el.textContent = fmt(left)));
    });

    // Пераход да праекта на старонцы «Праекты»
    document.querySelectorAll('[data-jump]').forEach((b) =>
        b.addEventListener('click', () => document.getElementById(b.dataset.jump)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' })),
    );

    // ---------- Відэа і стрымы ----------
    // колькасць гледачоў «жыве»
    every(2600, () => document.querySelectorAll('[data-viewers]').forEach((el) => {
        const base = Number(el.dataset.viewers);
        const cur = Number(el.textContent) || base;
        const next = Math.max(1, Math.round(cur + (Math.random() - 0.45) * Math.max(3, base * 0.04)));
        el.textContent = next;
    }));
    document.querySelectorAll('[data-remind]').forEach((b) => b.addEventListener('click', (e) => {
        e.preventDefault();
        b.classList.toggle('on');
        const label = b.querySelector('span');
        if (label) label.textContent = b.classList.contains('on') ? 'Нагадаем' : 'Нагадаць';
    }));
    document.querySelectorAll('[data-vtab]').forEach((t) => t.addEventListener('click', () => {
        document.querySelectorAll('[data-vtab]').forEach((x) => x.classList.toggle('on', x === t));
        document.querySelectorAll('.vgrid .vcard').forEach((c) => c.classList.toggle('hide', t.dataset.vtab !== 'all' && c.dataset.cat !== t.dataset.vtab));
    }));
    document.querySelector('[data-player]')?.addEventListener('click', (e) => {
        const p = e.currentTarget;
        if (e.target.closest('a')) return;
        p.classList.add('clicked');
        p.querySelector('.player-note').textContent = 'Тут загрузіцца плэер Twitch (player.twitch.tv?parent=bel-geek.com)';
    });

    // ---------- Мабільнае меню раздзелаў ----------
    document.querySelector('[data-menu]')?.addEventListener('click', () => body.classList.toggle('menu-open'));
    document.querySelectorAll('.menu-sheet a').forEach((a) => a.addEventListener('click', () => body.classList.remove('menu-open')));
    if (q.has('menu')) body.classList.add('menu-open');

    // ---------- Змест на мабільных (bottom sheet) ----------
    const backdrop = document.createElement('div');
    backdrop.className = 'toc-backdrop';
    document.body.append(backdrop);
    const closeToc = () => document.body.classList.remove('toc-open');
    document.querySelector('[data-toc]')?.addEventListener('click', () => document.body.classList.toggle('toc-open'));
    backdrop.addEventListener('click', () => { closeToc(); body.classList.remove('menu-open'); });
    document.querySelectorAll('.toc a').forEach((a) => a.addEventListener('click', closeToc));
    if (new URLSearchParams(location.search).has('toc')) document.body.classList.add('toc-open');

    // ---------- Лайк з анімацыяй ----------
    document.querySelectorAll('[data-like]').forEach((btn) =>
        btn.addEventListener('click', () => {
            const liked = !btn.classList.contains('liked');
            document.querySelectorAll('[data-like]').forEach((b) => {
                b.classList.toggle('liked', liked);
                b.classList.remove('pop');
                void b.offsetWidth;
                if (liked) b.classList.add('pop');
                b.querySelector('.n').textContent = liked ? 129 : 128;
            });
        }),
    );

    // ---------- Капіяванне кода ----------
    document.querySelectorAll('[data-copy]').forEach((b) =>
        b.addEventListener('click', () => {
            b.textContent = 'Скапіявана ✓';
            setTimeout(() => (b.textContent = 'Капіяваць'), 1600);
        }),
    );

    // ---------- Прагрэс чытання + актыўны пункт зместу ----------
    const read = document.querySelector('.read-progress');
    const tocLinks = [...document.querySelectorAll('.toc a')];
    addEventListener(
        'scroll',
        () => {
            if (!document.getElementById('article').classList.contains('active')) return;
            const h = document.documentElement;
            read.style.setProperty('--read', `${(h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100}%`);
            let active = tocLinks[0];
            tocLinks.forEach((a) => {
                const sec = document.querySelector(a.getAttribute('href'));
                if (sec && sec.getBoundingClientRect().top < 140) active = a;
            });
            tocLinks.forEach((a) => a.classList.toggle('on', a === active));
        },
        { passive: true },
    );

    document.querySelector('[data-cookies]').addEventListener('click', () => document.querySelector('.cookies').remove());

    route();
    if (isStatic) document.querySelectorAll('[data-count]').forEach(countUp);
})();
