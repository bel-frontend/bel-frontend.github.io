import Link from 'next/link';

import { Game, fetchGames, hostOf } from '@/modules/games/api';
import news from '@/containers/News/style.module.scss';

import { SaperCard } from './components/SaperCard';
import style from './style.module.scss';

const GameCard = ({ game }: { game: Game }) => {
    const embed = game.kind === 'embed';
    const href = embed ? `/games/${game._id}` : game.url;
    const external = embed
        ? {}
        : { target: '_blank', rel: 'noopener noreferrer' };

    return (
        <article className={style.card}>
            <Link
                href={href}
                className={style.cover}
                tabIndex={-1}
                aria-hidden="true"
                {...external}
            >
                {game.cover ? (
                    <img src={game.cover} alt="" loading="lazy" />
                ) : (
                    <span className={style.coverEmpty}>🎮</span>
                )}
                <span className={style.badge}>
                    {embed ? '▶ Тут' : `↗ ${hostOf(game.url)}`}
                </span>
                {game.pinned ? <span className={style.pin}>📌</span> : null}
            </Link>
            <div className={style.body}>
                <Link href={href} className={style.title} {...external}>
                    {game.title}
                </Link>
                {game.description ? <p>{game.description}</p> : null}
                <div className={style.tags}>
                    {game.tags.map((tag) => (
                        <Link
                            key={tag}
                            href={`/games?tag=${encodeURIComponent(tag)}`}
                        >
                            {tag}
                        </Link>
                    ))}
                    {game.license ? (
                        <span className={style.license}>{game.license}</span>
                    ) : null}
                </div>
                {game.sourceUrl ? (
                    <a
                        className={style.source}
                        href={game.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Зыходны код ↗
                    </a>
                ) : null}
            </div>
        </article>
    );
};

/** /games: каталог гульняў, якія дадае адмін, + убудаваны «Сапёр» */
const GamesCatalog = async ({ tag }: { tag?: string }) => {
    const games = await fetchGames();
    const tags = Array.from(new Set(games.flatMap((game) => game.tags))).sort();
    const activeTag = tag && tags.includes(tag) ? tag : undefined;
    const shown = activeTag
        ? games.filter((game) => game.tags.includes(activeTag))
        : games;

    return (
        <div className={`${news.page} ${style.page}`}>
            <header className={news.pageHeader}>
                <p className={news.eyebrow}>
                    Супольнасць · Браўзерныя гульні · Open source
                </p>
                <h1 className={news.pageTitle}>
                    {activeTag ? `Гульні: ${activeTag}` : 'Гульні'}
                </h1>
                <p className={news.lead}>
                    Гульні, у якія можна гуляць проста тут, і спасылкі на
                    цікавыя праекты. Шмат з іх — з адкрытым зыходным кодам:
                    можна паглядзець, як яны зробленыя.
                </p>
            </header>

            {tags.length ? (
                <nav aria-label="Тэгі гульняў" className={news.categories}>
                    <Link
                        href="/games"
                        className={news.chipLarge}
                        aria-current={!activeTag ? 'page' : undefined}
                    >
                        Усе
                    </Link>
                    {tags.map((item) => (
                        <Link
                            key={item}
                            href={`/games?tag=${encodeURIComponent(item)}`}
                            className={news.chipLarge}
                            aria-current={
                                activeTag === item ? 'page' : undefined
                            }
                        >
                            {item}
                        </Link>
                    ))}
                </nav>
            ) : null}

            <div className={style.grid}>
                {activeTag ? null : <SaperCard />}
                {shown.map((game) => (
                    <GameCard key={game._id} game={game} />
                ))}
            </div>

            <p className={style.note}>
                Гульні належаць іх аўтарам і загружаюцца з іх сайтаў. Ведаеце
                цікавую гульню? Напішыце нам праз{' '}
                <Link href="/contacts">кантакты</Link>.
            </p>
        </div>
    );
};

export default GamesCatalog;
