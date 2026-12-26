import Link from 'next/link';

import { Game, gameHref, hasOwnPage, hostOf } from '@/modules/games/api';

import style from '../style.module.scss';

/** Картка запісу каталога: гульня, лакалізацыя або студыя — аднолькава для ўсіх раздзелаў */
export const GameCard = ({
    game,
    tagHref,
}: {
    game: Game;
    tagHref: (tag: string) => string;
}) => {
    const internal = hasOwnPage(game);
    const href = gameHref(game);
    const external = internal
        ? {}
        : { target: '_blank', rel: 'noopener noreferrer' };
    const badge =
        game.kind === 'embed'
            ? '▶ Гуляць тут'
            : internal
            ? 'Падрабязней'
            : `↗ ${hostOf(game.url)}`;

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
                <span className={style.badge}>{badge}</span>
                {game.pinned ? <span className={style.pin}>📌</span> : null}
            </Link>
            <div className={style.body}>
                <Link href={href} className={style.title} {...external}>
                    {game.title}
                </Link>
                {game.description ? <p>{game.description}</p> : null}
                <div className={style.tags}>
                    {game.tags.map((tag) => (
                        <Link key={tag} href={tagHref(tag)}>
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
