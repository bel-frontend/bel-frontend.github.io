import Link from 'next/link';

import { Game } from '@/modules/games/api';
import news from '@/containers/News/style.module.scss';

import { GamePlayer } from './components/GamePlayer';
import style from './style.module.scss';

/** /games/[id]: убудаваная гульня і звесткі пра яе */
export const GameView = ({ game }: { game: Game }) => (
    <div className={`${news.page} ${style.page}`}>
        <nav className={style.back}>
            <Link href="/games">← Усе гульні</Link>
        </nav>
        <header className={news.pageHeader}>
            <h1 className={news.pageTitle}>{game.title}</h1>
            {game.description ? (
                <p className={news.lead}>{game.description}</p>
            ) : null}
        </header>

        <GamePlayer game={game} />

        <dl className={style.facts}>
            {game.author ? (
                <>
                    <dt>Аўтар</dt>
                    <dd>{game.author}</dd>
                </>
            ) : null}
            {game.license ? (
                <>
                    <dt>Ліцэнзія</dt>
                    <dd>{game.license}</dd>
                </>
            ) : null}
            {game.sourceUrl ? (
                <>
                    <dt>Зыходны код</dt>
                    <dd>
                        <a
                            href={game.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {game.sourceUrl.replace(/^https:\/\//, '')} ↗
                        </a>
                    </dd>
                </>
            ) : null}
            {game.tags.length ? (
                <>
                    <dt>Тэгі</dt>
                    <dd className={style.tags}>
                        {game.tags.map((tag) => (
                            <Link
                                key={tag}
                                href={`/games?tag=${encodeURIComponent(tag)}`}
                            >
                                {tag}
                            </Link>
                        ))}
                    </dd>
                </>
            ) : null}
        </dl>
    </div>
);
