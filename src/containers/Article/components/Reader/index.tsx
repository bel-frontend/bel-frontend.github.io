'use client';
import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

import { useTranslation } from '@/modules/i18next';
import { PixelIcon, Win, retro as r } from '@/components/Retro';

import style from './style.module.scss';

const SIZES = [16, 18, 20, 22];
const SIZE_KEY = 'reader-font-size';

interface TocItem {
    id: string;
    text: string;
    level: number;
}

/** id для загалоўка: кірыліца захоўваецца, усё астатняе — у злучкі */
const slugify = (text: string) =>
    text
        .toLowerCase()
        .trim()
        .replace(/[^\p{L}\p{N}]+/gu, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 80) || 'section';

/** Змест збіраем з DOM пасля рэндэру Markdown: так id заўсёды супадаюць з загалоўкамі */
const useToc = (ref: React.RefObject<HTMLElement>, deps: unknown) => {
    const [items, setItems] = React.useState<TocItem[]>([]);

    React.useEffect(() => {
        const root = ref.current;
        if (!root) {
            return;
        }
        const used = new Set<string>();
        const headings = Array.from(root.querySelectorAll<HTMLHeadingElement>('[data-doc] h2, [data-doc] h3'));
        setItems(
            headings.map((heading) => {
                let id = heading.id || slugify(heading.textContent || '');
                for (let n = 2; used.has(id); n += 1) {
                    id = `${slugify(heading.textContent || '')}-${n}`;
                }
                used.add(id);
                heading.id = id;
                return { id, text: heading.textContent || '', level: heading.tagName === 'H3' ? 3 : 2 };
            }),
        );
    }, [ref, deps]);

    return items;
};

/** Колькі працэнтаў тэксту прачытана (па пракрутцы) */
const useReadProgress = (ref: React.RefObject<HTMLElement>) => {
    const [progress, setProgress] = React.useState(0);

    React.useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const el = ref.current;
            if (!el) {
                return;
            }
            const rect = el.getBoundingClientRect();
            const total = rect.height - window.innerHeight;
            const value = total <= 0 ? 100 : (-rect.top / total) * 100;
            setProgress(Math.round(Math.min(100, Math.max(0, value))));
        };
        const onScroll = () => {
            if (!frame) {
                frame = window.requestAnimationFrame(update);
            }
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (frame) {
                window.cancelAnimationFrame(frame);
            }
        };
    }, [ref]);

    return progress;
};

interface ReaderProps {
    title: string;
    minutes: number;
    /** Ключ для перазбору зместу (напрыклад, тэкст артыкула) */
    contentKey?: string;
    toolbarExtra?: React.ReactNode;
    children: React.ReactNode;
    after?: React.ReactNode;
}

/** Акно «Чытанка»: змест злева, тэкст на «паперцы», прагрэс у радку стану */
export const Reader = ({ title, minutes, contentKey, toolbarExtra, children, after }: ReaderProps) => {
    const { t } = useTranslation();
    const router = useRouter();
    const docRef = React.useRef<HTMLDivElement>(null);
    const toc = useToc(docRef, contentKey);
    const progress = useReadProgress(docRef);
    const [size, setSize] = React.useState(18);

    React.useEffect(() => {
        const stored = Number(window.localStorage.getItem(SIZE_KEY));
        if (SIZES.includes(stored)) {
            setSize(stored);
        }
    }, []);

    const changeSize = (step: number) => {
        const next = SIZES[Math.min(SIZES.length - 1, Math.max(0, SIZES.indexOf(size) + step))];
        setSize(next);
        window.localStorage.setItem(SIZE_KEY, String(next));
    };

    return (
        <Win
            page
            as="article"
            titleAs="div"
            className={style.reader}
            icon="doc"
            title={`${title} — ${t('retro.reader')}`}
            closeLabel={t('retro.close_to_home')}
            onClose={() => router.push('/#articles')}
            toolbar={
                <>
                    <Link className={`${r.btn} ${r.btnSmall}`} href="/#articles">
                        ← {t('nav.articles')}
                    </Link>
                    <span className={r.sep} aria-hidden="true" />
                    <button
                        type="button"
                        className={`${r.btn} ${r.btnSmall}`}
                        onClick={() => changeSize(-1)}
                        disabled={size === SIZES[0]}
                        aria-label={t('retro.font_smaller')}
                    >
                        A−
                    </button>
                    <button
                        type="button"
                        className={`${r.btn} ${r.btnSmall}`}
                        onClick={() => changeSize(1)}
                        disabled={size === SIZES[SIZES.length - 1]}
                        aria-label={t('retro.font_bigger')}
                    >
                        A+
                    </button>
                    <button
                        type="button"
                        className={`${r.btn} ${r.btnSmall} ${style.hideM}`}
                        onClick={() => window.print()}
                    >
                        {t('retro.print')}
                    </button>
                    <a className={`${r.btn} ${r.btnSmall}`} href="#comments">
                        <PixelIcon name="chat" /> <span className={style.hideM}>{t('retro.guestbook')}</span>
                    </a>
                    {toolbarExtra ? <span className={style.extra}>{toolbarExtra}</span> : null}
                </>
            }
            body="face"
            bodyClassName={style.body}
            status={[
                t('retro.read_progress', { count: progress }),
                t('retro.read_time', { count: minutes }),
                `🌐 ${t('retro.internet')}`,
            ]}
        >
            {toc.length ? (
                <nav className={`${r.sunken} ${style.toc}`} aria-label={t('retro.toc')}>
                    <b>{t('retro.toc')}</b>
                    <ul>
                        {toc.map((item) => (
                            <li key={item.id} className={item.level === 3 ? style.sub : undefined}>
                                <a href={`#${item.id}`}>
                                    <PixelIcon name="doc" />
                                    <span>{item.text}</span>
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            ) : null}
            <div
                ref={docRef}
                className={`${r.sunken} ${style.paper} ${toc.length ? '' : style.wide}`}
                style={{ '--doc-size': `${size}px` } as React.CSSProperties}
            >
                <div className={style.doc} data-doc>
                    {children}
                </div>
                {after ? <div className={style.after}>{after}</div> : null}
            </div>
        </Win>
    );
};
