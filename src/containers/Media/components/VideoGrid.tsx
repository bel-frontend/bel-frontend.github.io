import type { MediaVideo } from '@/modules/media/api';

import style from '../style.module.scss';
import { VideoCard } from './VideoCard';

/** Сетка відэа: таб «Відэа і стрымы», тэматычныя стужкі, старонка аўтара */
export const VideoGrid = ({ videos }: { videos: MediaVideo[] }) => (
    <div className={style.grid}>
        {videos.map((video) => (
            <VideoCard key={video._id} video={video} />
        ))}
    </div>
);
