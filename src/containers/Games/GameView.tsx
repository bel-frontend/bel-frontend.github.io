import Link from 'next/link';

import { Game, hostOf } from '@/modules/games/api';
import { GameSection, gameSectionHref } from '@/modules/games/sections';
import { MD } from '@/components/MD';
import news from '@/containers/News/style.module.scss';

import { GamePlayer } from './components/GamePlayer';
import style from './style.module.scss';

/** Звесткі запісу: аднолькавыя для гульні, лакалізацыі і студыі */
const Facts = ({ game }: { game: Game }) => {
    const rows: [string, React.ReactNode][] = [
        ['Аўтар', game.author],
        ['Ліцэнзія', game.license],
        [
            'Зыходны код',
            game.sourceUrl ? (
                <a
                    href={game.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    {game.sourceUrl.replace(/^https:\/\//, '')} ↗
                </a>
            ) : null,
        ],
    ];
    const visible = rows.filter(([, value]) => value);
    if (!visible.length && !game.tags.length) {
        return null;
    }
    return (
        <dl className={style.facts}>
            {visible.map(([label, value]) => (
                <div key={label} className={style.fact}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                </div>
            ))}
            {game.tags.length ? (
                <div className={style.fact}>
                    <dt>Тэгі</dt>
                    <dd className={style.tags}>
                        {game.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                        ))}
                    </dd>
                </div>
            ) : null}
        </dl>
    );
};

/** /games/<раздзел>/<id>: гульня ў акне (embed) або старонка пра праект (body) */
export const GameView = ({
    game,
    section,
}: {
    game: Game;
    section: GameSection;
}) => (
    <div className={`${news.page} ${style.page}`}>
        <nav className={style.back}>
            <Link href={gameSectionHref(section)}>← {section.label}</Link>
        </nav>
        <header className={news.pageHeader}>
            <h1 className={news.pageTitle}>{game.title}</h1>
            {game.description ? (
                <p className={news.lead}>{game.description}</p>
            ) : null}
        </header>

        {game.kind === 'embed' ? (
            <GamePlayer game={game} />
        ) : (
            <div className={style.visit}>
                {game.cover ? (
                    <img className={style.visitCover} src={game.cover} alt="" />
                ) : null}
                <a
                    className={style.visitButton}
                    href={game.url}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Перайсці на {hostOf(game.url)} ↗
                </a>
            </div>
        )}

        {game.body?.trim() ? (
            <div className={style.article}>
                <MD>{game.body}</MD>
            </div>
        ) : null}

        <Facts game={game} />
    </div>
);
