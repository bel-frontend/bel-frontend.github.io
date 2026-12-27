export interface MetaDataInterface {
    title: string;
    dateArticle: string;
    tags: string[];
    user_id: string;
    isActive: boolean;
    author: string;
    description: string;
    artickle_id: string;
    created_at: string;
    isPinned: boolean;
    isBlocked: boolean;
    moderation?: ArticleModeration;
    lang?: string;
    image?: string;
    previewImage?: string;
    cover?: string;
    images?: string[];
    /** Профіль аўтара — толькі ў GET /artickles/:id (bf_backend AR-11) */
    authorProfile?: { slug: string; displayName: string; avatar?: string };
}

export interface ArticleFile {
    id: string;
    filename: string;
    url: string;
}

export interface ArticleModeration {
    status: 'approved' | 'rejected' | 'pending';
    categories?: string[];
    reason?: string;
}

export interface ArticleInterface {
    _id: string;
    moderation?: ArticleModeration;
    title: string;
    dateArticle: string;
    tags: string[];
    user_id: string;
    isActive: boolean;
    author: string;
    description: string;
    artickle_id: string;
    created_at: string;
    updated_at?: string;
    likes: number;
    isPinned: boolean;
    isBlocked: boolean;
    content: string;
    id: string;
    meta: MetaDataInterface;
    loaded?: boolean;
    lang?: string;
    files?: ArticleFile[];
}

export interface AutoSaveArticleInterface {
    title: string;
    description: string;
    dateArticle: string;
    author: string;
    tags: string;
    content: string;
    isActive: boolean;
    isPinned: boolean;
    isAdd: boolean;
    id: string;
    updated_at?: number;
    lang?: string;
}

export interface TagCloudItem {
    tag: string;
    count: number;
}

export interface TagsCloudResponse {
    tags: TagCloudItem[];
}
