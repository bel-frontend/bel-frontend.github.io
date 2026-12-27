/** Профіль аўтара (бэкэнд: bf_backend/src/modules/authors) */
export interface AuthorLink {
    kind: string;
    url: string;
}

export interface AuthorProfile {
    slug: string;
    displayName: string;
    avatar?: string;
    bio?: string;
    links: AuthorLink[];
    created_at?: string;
    updated_at?: string;
}

/** Публічны профіль: + колькасць апублікаваных артыкулаў */
export interface PublicAuthor extends AuthorProfile {
    articlesCount: number;
}

/** Кароткая картка ў `meta.authorProfile` артыкула */
export type AuthorByline = Pick<AuthorProfile, 'slug' | 'displayName' | 'avatar'>;

export type CabinetArticleStatus = 'published' | 'draft' | 'blocked';

export interface AuthorStatsArticle {
    id: string;
    title: string;
    status: CabinetArticleStatus;
    views: number;
    likes: number;
    comments: number;
    created_at?: string;
    updated_at?: string;
}

export interface AuthorStats {
    totals: {
        articles: number;
        published: number;
        drafts: number;
        blocked: number;
        views: number;
        likes: number;
        comments: number;
    };
    articles: AuthorStatsArticle[];
}

/** Правілы як на бэкэндзе (authors/types.ts) — для падказак у форме */
export const AUTHOR_SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,28})[a-z0-9]$/;
export const AUTHOR_LIMITS = { displayName: { min: 2, max: 60 }, bio: 500, links: 5 } as const;
