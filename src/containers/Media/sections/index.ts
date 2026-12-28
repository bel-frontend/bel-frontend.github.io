import type { ComponentType } from 'react';

import type { MediaSectionId } from '@/modules/media/sections';
import { TranslationsSection } from '@/containers/Translations';

import type { MediaSectionProps } from './types';
import { VideosSection } from './VideosSection';

/** Як малюецца кожны таб. Новы таб = новы кампанент + радок тут; старонка пры гэтым не змяняецца */
export const SECTION_RENDERERS: Record<
    MediaSectionId,
    ComponentType<MediaSectionProps>
> = {
    videos: VideosSection as unknown as ComponentType<MediaSectionProps>,
    translations:
        TranslationsSection as unknown as ComponentType<MediaSectionProps>,
};
