import Link from 'next/link';

import { fetchGames } from '@/modules/games/api';
import { GameSection, gameSectionHref } from '@/modules/games/sections';
import news from '@/containers/News/style.module.scss';

import { GameCard } from '../components/GameCard';
import { BUILTIN_CARDS } from '../components/builtins';
import style from '../style.module.scss';
import type { SectionProps } from './types';

/** Каталог раздзела: запісы з адмінкі (section === id) + убудаваныя праграмы з рэестра */
export const CatalogSection = async ({ section, tag }: SectionProps) => {
    const games = await fetchGames({ section: section.id });
    const tags = Array.from(new Set(games.flatMap((game) => game.tags))).sort();
    const activeTag = tag && tags.includes(tag) ? tag : undefined;
    const shown = activeTag
        ? games.filter((game) => game.tags.includes(activeTag))
        : games;
    const base = gameSectionHref(section);
    const tagHref = (value: string) =>
        `${base}?tag=${encodeURIComponent(value)}`;
    const builtins = activeTag ? [] : section.builtins ?? [];

    return (
        <>
            {tags.length > 1 ? (
                <nav aria-label="Тэгі" className={news.categories}>
                    <Link
                        href={base}
                        className={news.chipLarge}
                        aria-current={!activeTag ? 'page' : undefined}
                    >
                        Усе
                    </Link>
                    {tags.map((item) => (
                        <Link
                            key={item}
                            href={tagHref(item)}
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

            {shown.length || builtins.length ? (
                <div className={style.grid}>
                    {builtins.map((id) => {
                        const Card = BUILTIN_CARDS[id];
                        return <Card key={id} />;
                    })}
                    {shown.map((game) => (
                        <GameCard
                            key={game._id}
                            game={game}
                            tagHref={tagHref}
                        />
                    ))}
                </div>
            ) : (
                <EmptyNote text={section.empty} />
            )}
        </>
    );
};

export const EmptyNote = ({ text }: { text: string }) => (
    <p className={news.empty}>{text}</p>
);

export type { GameSection };
