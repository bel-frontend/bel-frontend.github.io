// Прататып рэдызайну: роўтынг па hash, тэма і «жывыя» мікраўзаемадзеянні
(() => {
    const q = new URLSearchParams(location.search);
    const isStatic = q.has('static');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches || isStatic;
    const body = document.body;

    if (isStatic) body.classList.add('static');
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

    document.querySelector('[data-scroll="projects"]')?.addEventListener('click', (e) => {
        e.preventDefault();
        location.hash = '#home';
        setTimeout(() => document.getElementById('projects').scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
    });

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

    // ---------- Карусель праектаў ----------
    const slides = [...document.querySelectorAll('.proj')];
    const bars = [...document.querySelectorAll('.proj-bar button')];
    const tabs = [...document.querySelectorAll('.proj-tabs button')];
    let current = 0;
    let timer;
    const go = (i) => {
        current = (i + slides.length) % slides.length;
        slides.forEach((s, k) => s.classList.toggle('on', k === current));
        tabs.forEach((t, k) => t.classList.toggle('on', k === current));
        bars.forEach((b, k) => {
            b.classList.remove('on');
            b.classList.toggle('done', k < current);
        });
        void bars[current].offsetWidth; // перазапуск анімацыі запаўнення
        bars[current].classList.add('on');
        clearTimeout(timer);
        if (!reduced) timer = setTimeout(() => go(current + 1), 5000);
    };
    bars.forEach((b, i) => b.addEventListener('click', () => go(i)));
    tabs.forEach((t, i) => t.addEventListener('click', () => go(i)));
    const projects = document.getElementById('projects');
    projects.addEventListener('mouseenter', () => clearTimeout(timer));
    projects.addEventListener('mouseleave', () => go(current));
    go(0);

    // ---------- Змест на мабільных (bottom sheet) ----------
    const backdrop = document.createElement('div');
    backdrop.className = 'toc-backdrop';
    document.body.append(backdrop);
    const closeToc = () => document.body.classList.remove('toc-open');
    document.querySelector('[data-toc]')?.addEventListener('click', () => document.body.classList.toggle('toc-open'));
    backdrop.addEventListener('click', closeToc);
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
