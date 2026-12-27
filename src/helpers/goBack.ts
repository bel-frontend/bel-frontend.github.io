import type { useRouter } from 'next/navigation';

type Router = ReturnType<typeof useRouter>;

interface HistoryEntry {
    index: number;
    url: string | null;
}

/** Navigation API: бачыць толькі старонкі нашага сайта. Ёсць не ва ўсіх браўзерах і не ў тыпах TS */
interface NavigationApi {
    currentEntry: HistoryEntry | null;
    entries: () => HistoryEntry[];
}

/**
 * Вяртае на папярэднюю старонку сайта, а калі яе няма (адкрылі па прамой спасылцы) — на галоўную.
 * Проста router.back() у такім выпадку вядзе ў пустую ўкладку або на чужы сайт.
 * skip — шляхі, на якія вяртацца не трэба.
 */
export const goBackOrHome = (router: Router, skip: string[] = []) => {
    const navigation = (window as unknown as { navigation?: NavigationApi }).navigation;
    const index = navigation?.currentEntry?.index ?? 0;
    const previous = index > 0 ? navigation?.entries()[index - 1]?.url : null;

    if (previous && !skip.includes(new URL(previous).pathname)) {
        router.back();
    } else {
        router.replace('/');
    }
};

/** Пасля ўваходу і рэгістрацыі: не вяртаць на саміх сябе */
export const AUTH_PATHS = ['/login', '/register'];
