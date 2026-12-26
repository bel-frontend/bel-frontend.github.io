// Bel-Geek — рэтра-макет: значкі, вокны, «Пуск», гадзіннік, загрузка.
(() => {
    const q = new URLSearchParams(location.search);
    const isStatic = q.has('static');
    const body = document.body;
    if (isStatic) body.classList.add('static');

    // ---------- Піксельныя значкі 16×16 (свае, намаляваныя ў ASCII) ----------
    const PAL = {
        k: '#000', w: '#fff', g: '#c0c0c0', d: '#808080', y: '#ffd84a', Y: '#c89b00', b: '#000080',
        B: '#1084d0', t: '#00a0a0', G: '#16a34a', r: '#d42020', o: '#f97316', p: '#f472b6', c: '#7c4a1e',
    };
    const ICONS = {
        folder: [
            '', ' kkkk', 'kyyyyk', 'kyyyyykkkkkkkk', 'kywwwwwwwwwwwyk', 'kyyyyyyyyyyyyYk', 'kyyyyyyyyyyyyYk',
            'kyyyyyyyyyyyyYk', 'kyyyyyyyyyyyyYk', 'kyyyyyyyyyyyyYk', 'kyyyyyyyyyyyyYk', 'kYYYYYYYYYYYYYk', 'kkkkkkkkkkkkkkk',
        ],
        doc: [
            ' kkkkkkkkk', ' kwwwwwwwkk', ' kwwwwwwwkwk', ' kwbbbbbwkkkk', ' kwwwwwwwwwwk', ' kwbbbbbbbbwk',
            ' kwwwwwwwwwwk', ' kwbbbbbbbbwk', ' kwwwwwwwwwwk', ' kwbbbbbwwwwk', ' kwwwwwwwwwwk', ' kwbbbbbbbbwk',
            ' kwwwwwwwwwwk', ' kkkkkkkkkkkk',
        ],
        computer: [
            ' kkkkkkkkkkkk', ' kggggggggggk', ' kgkkkkkkkkgk', ' kgkttttttkgk', ' kgkttwtttkgk', ' kgkttttttkgk',
            ' kgkttttttkgk', ' kgkkkkkkkkgk', ' kggggggggGgk', ' kkkkkkkkkkkk', '    kggggk', '  kkkkkkkkkk',
            '  kggggggggk', '  kkkkkkkkkk',
        ],
        globe: [
            '     kkkkk', '   kkBBGBBkk', '  kBBGGGBBBBk', '  kBGGGGGBBBk', ' kBBGGGGBBBBBk', ' kBBBGGBBBGGBk',
            ' kBBBBGBBGGGBk', ' kBBBBBBBGGGBk', ' kBBGBBBBBGBBk', '  kBGGBBBBBBk', '  kBBGGBBBBBk', '   kkBBBBBkk',
            '     kkkkk',
        ],
        dice: [
            ' kkkkkkkkkkkk', ' koooooooooodk', ' kowwooooooodk', ' kowwooooooodk', ' koooooooooodk',
            ' kooooowwooodk', ' kooooowwooodk', ' koooooooooodk', ' koooooooowwdk', ' koooooooowwdk',
            ' kddddddddddddk', ' kkkkkkkkkkkkkk',
        ],
        bottle: [
            '      kk', '     kppk', '     kppk', '    kkkkkk', '    kwwwwk', '   kkkkkkkk', '   kwwwwwwk',
            '   kwyyyywk', '   kwwwwwwk', '   kwyyyywk', '   kwwwwwwk', '   kwyyyywk', '   kwwwwwwk', '   kkkkkkkk',
        ],
        cap: [
            '', '', '       kk', '     kkbbkk', '   kkbbbbbbkk', ' kkbbbbbbbbbbkk', '   kkbbbbbbkk y',
            '     kkbbkk   y', '    kbkkkkbk  y', '    kbbbbbbk  yy', '     kkkkkk',
        ],
        news: [
            ' kkkkkkkkkkkk', ' kwwwwwwwwwwk', ' kwkkkkkkkkwk', ' kwwwwwwwwwwk', ' kwddwwbbbbwk', ' kwddwwwwwwwk',
            ' kwddwwbbbbwk', ' kwwwwwwwwwwk', ' kwbbbbbbbbwk', ' kwwwwwwwwwwk', ' kwbbbbbbbbwk', ' kkkkkkkkkkkk',
        ],
        video: [
            '', ' kkkkkkkkkkkkk', ' kdddddddddddk', ' kdkkkkkkkkkdk', ' kdkbbbbbbbkdk', ' kdkbbwbbbbkdk',
            ' kdkbbwwbbbkdk', ' kdkbbwwwbbkdk', ' kdkbbwwbbbkdk', ' kdkbbwbbbbkdk', ' kdkkkkkkkkkdk',
            ' kdddddddrrdk', ' kkkkkkkkkkkkk',
        ],
        mail: [
            '', '', '', ' kkkkkkkkkkkkkk', ' kwkwwwwwwwwkwk', ' kwwkwwwwwwkwwk', ' kwwwkwwwwkwwwk',
            ' kwwwwkkkkwwwwk', ' kwwwwwwwwwwwwk', ' kwwwwwwwwwwwwk', ' kkkkkkkkkkkkkk',
        ],
        pencil: [
            '            kk', '           kppk', '          kykkk', '         kyyyk', '        kyyyk', '       kyyyk',
            '      kyyyk', '     kyyyk', '    kyyyk', '   kwyyk', '   kwwkk', '   kkk',
        ],
        coffee: [
            '   d  d  d', '    d  d', '', '  kkkkkkkkk', '  kwwwwwwwkkk', '  kwccccccwk k', '  kwccccccwk k',
            '  kwwwwwwwkkk', '   kwwwwwk', '  kkkkkkkkkk',
        ],
        info: [
            '     kkkkk', '   kkBBBBBkk', '  kBBBwwwBBBk', '  kBBBwwwBBBk', ' kBBBBBBBBBBBk', ' kBBBwwwwBBBBk',
            ' kBBBBwwwBBBBk', ' kBBBBwwwBBBBk', ' kBBBBwwwBBBBk', '  kBBwwwwwBBk', '  kBBBBBBBBBk', '   kkBBBBBkk',
            '     kkkkk',
        ],
        user: [
            '     kkkk', '    kcccck', '    kyyyyk', '    kyyyyk', '     kyyk', '   kkkkkkkk', '  kBBBBBBBBk',
            ' kBBBBBBBBBBk', ' kBBBBBBBBBBk', ' kBBBBBBBBBBk', ' kkkkkkkkkkkk',
        ],
        star: [
            '       k', '      kyk', '      kyk', '     kyyyk', 'kkkkkkyyykkkkkk', ' kyyyyyyyyyyyk', '  kyyyyyyyyyk',
            '   kyyyyyyyk', '   kyyyyyyyk', '  kyyyykyyyyk', '  kyyk   kyyk', ' kkk       kkk',
        ],
        chat: [
            '', ' kkkkkkkkkkkk', ' kwwwwwwwwwwk', ' kwbbbbbbbbwk', ' kwwwwwwwwwwk', ' kwbbbbbbwwwk', ' kwwwwwwwwwwk',
            ' kkkkwwkkkkkk', '    kwk', '    kk',
        ],
        sad: [
            '', '  kkkkkkkkkkk', '  kwwwwwwwwwk', '  kwwkwwwkwwk', '  kwwwwwwwwwk', '  kwwwkkkwwwk', '  kwwkwwwkwwk',
            '  kwwwwwwwwwk', '  kkkkkkkkkkk',
        ],
    };
    const svgFor = (name) => {
        const rows = ICONS[name] || ICONS.doc;
        let rects = '';
        rows.forEach((row, y) => {
            [...row].forEach((ch, x) => {
                const fill = PAL[ch];
                if (fill) rects += `<rect x="${x}" y="${y + 1}" width="1" height="1" fill="${fill}"/>`;
            });
        });
        return `<svg class="ico" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${rects}</svg>`;
    };
    document.querySelectorAll('[data-ico]').forEach((el) => el.insertAdjacentHTML('afterbegin', svgFor(el.dataset.ico)));

    // ---------- Старонкі ----------
    const pages = [...document.querySelectorAll('.page')];
    const show = (id) => {
        const page = pages.find((p) => p.id === id) || document.getElementById('error');
        pages.forEach((p) => p.classList.toggle('active', p === page));
        document.title = `${page.dataset.title || 'Bel-Geek'} — Bel-Geek`;
        closeStart();
        if (!isStatic) scrollTo(0, 0);
        renderTasks();
    };
    const route = () => show((location.hash || `#${q.get('page') || 'home'}`).slice(1));
    addEventListener('hashchange', route);

    // ---------- Вокны ----------
    let z = 10;
    const activate = (win) => {
        document.querySelectorAll('.win.active').forEach((w) => w !== win && w.classList.remove('active'));
        win.classList.add('active');
        win.style.zIndex = ++z;
        renderTasks();
    };
    document.addEventListener('pointerdown', (e) => {
        const win = e.target.closest('.win');
        if (win) activate(win);
    });

    // Перацягванне за загаловак (толькі на шырокім экране)
    document.querySelectorAll('.win[data-drag] .title').forEach((bar) => {
        bar.addEventListener('pointerdown', (e) => {
            if (e.target.closest('button') || innerWidth < 760) return;
            const win = bar.closest('.win');
            const [ox, oy] = (win.dataset.pos || '0,0').split(',').map(Number);
            const sx = e.clientX, sy = e.clientY;
            const move = (ev) => {
                const x = ox + ev.clientX - sx, y = oy + ev.clientY - sy;
                win.dataset.pos = `${x},${y}`;
                win.style.transform = `translate(${x}px, ${y}px)`;
            };
            const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
            addEventListener('pointermove', move);
            addEventListener('pointerup', up);
        });
    });

    const winTitle = (win) => win.querySelector('.title span')?.textContent.trim() || '';
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.title-btns button');
        if (!btn) return;
        const win = btn.closest('.win');
        if (btn.hasAttribute('data-close')) win.classList.add('hidden'), (win.dataset.closed = '1');
        if (btn.hasAttribute('data-min')) win.classList.add('hidden');
        renderTasks();
    });

    // Значкі на працоўным стале адкрываюць вокны
    document.querySelectorAll('[data-open]').forEach((icon) => {
        icon.addEventListener('click', (e) => {
            const win = document.getElementById(icon.dataset.open);
            if (!win) return;
            e.preventDefault();
            win.classList.remove('hidden');
            delete win.dataset.closed;
            activate(win);
            win.scrollIntoView({ behavior: isStatic ? 'auto' : 'smooth', block: 'start' });
        });
    });

    // ---------- Панэль задач ----------
    const tasks = document.querySelector('.tasks');
    function renderTasks() {
        if (!tasks) return;
        const page = pages.find((p) => p.classList.contains('active'));
        const wins = page ? [...page.querySelectorAll('.win[data-task]')].filter((w) => !w.dataset.closed) : [];
        tasks.innerHTML = '';
        wins.forEach((win) => {
            const b = document.createElement('button');
            b.className = `btn${win.classList.contains('active') && !win.classList.contains('hidden') ? ' on' : ''}`;
            b.innerHTML = `${svgFor(win.dataset.task)}<span>${winTitle(win)}</span>`;
            b.title = winTitle(win);
            b.addEventListener('click', () => {
                const hidden = win.classList.contains('hidden');
                if (!hidden && win.classList.contains('active')) win.classList.add('hidden');
                else { win.classList.remove('hidden'); activate(win); }
                renderTasks();
            });
            tasks.append(b);
        });
    }

    // ---------- «Пуск» ----------
    const startBtn = document.querySelector('.start');
    const startMenu = document.querySelector('.startmenu');
    function closeStart() { startMenu?.classList.remove('open'); startBtn?.classList.remove('on'); }
    startBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = !startMenu.classList.contains('open');
        startMenu.classList.toggle('open', open);
        startBtn.classList.toggle('on', open);
    });
    document.addEventListener('click', (e) => { if (!e.target.closest('.startmenu')) closeStart(); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') closeStart(); });

    // ---------- Гадзіннік ----------
    const clock = document.querySelector('[data-clock]');
    const tick = () => { if (clock) clock.textContent = new Date().toLocaleTimeString('be-BY', { hour: '2-digit', minute: '2-digit' }); };
    tick();
    setInterval(tick, 15000);

    // ---------- Прагрэс чытання ў радку стану ----------
    const readStatus = document.querySelector('[data-read]');
    const doc = document.querySelector('.doc');
    addEventListener('scroll', () => {
        if (!readStatus || !doc || !document.getElementById('article').classList.contains('active')) return;
        const r = doc.getBoundingClientRect();
        const p = Math.min(100, Math.max(0, Math.round(((innerHeight - r.top) / r.height) * 100)));
        readStatus.textContent = `Прачытана ${p}%`;
    }, { passive: true });

    // ---------- Загрузка ----------
    const boot = document.querySelector('.boot');
    if (boot) {
        if (isStatic || sessionStorage.getItem('bg-booted')) boot.remove();
        else {
            const done = () => { boot.classList.add('gone'); sessionStorage.setItem('bg-booted', '1'); setTimeout(() => boot.remove(), 500); };
            boot.addEventListener('click', done);
            setTimeout(done, 1800);
        }
    }

    route();
    if (q.has('start')) { startMenu.classList.add('open'); startBtn.classList.add('on'); }
})();
