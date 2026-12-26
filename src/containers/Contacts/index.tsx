import React from 'react';
import { PixelIcon, PixelIconName } from '@/components/Retro';
import style from './style.module.scss';

const contacts: { name: string; note?: string; href: string; address: string; icon: PixelIconName }[] = [
    { name: 'Email', href: 'mailto:goman.live.service@gmail.com', address: 'goman.live.service@gmail.com', icon: 'mail' },
    { name: 'RSS', href: 'https://api.bel-geek.com/rss', address: 'api.bel-geek.com/rss', icon: 'news' },
    { name: 'Тэлеграм', href: 'https://t.me/bel_frontend', address: 't.me/bel_frontend', icon: 'chat' },
    { name: 'LinkedIn', href: 'https://www.linkedin.com/groups/14273255/', address: 'linkedin.com/groups/14273255', icon: 'user' },
    {
        name: 'GitHub',
        note: 'сюды дасылайце тэхнічныя памылкі і заўвагі',
        href: 'https://github.com/bel-frontend/bel-frontend.github.io/issues',
        address: 'github.com/bel-frontend/…/issues',
        icon: 'computer',
    },
];

/** Кантакты — «адрасная кніга» ў выглядзе табліцы */
const Contacts = () => (
    <div className={style.contacts}>
        <h1>Нашы кантакты</h1>
        <p>Пішыце, калі хочаце стаць аўтарам, знайшлі памылку або маеце ідэю.</p>
        <table className={style.book}>
            <thead>
                <tr>
                    <th scope="col">Назва</th>
                    <th scope="col">Адрас</th>
                </tr>
            </thead>
            <tbody>
                {contacts.map(({ name, note, href, address, icon }) => (
                    <tr key={name}>
                        <td>
                            <a href={href} target="_blank" rel="noopener noreferrer">
                                <PixelIcon name={icon} />
                                {name}
                            </a>
                            {note ? <small>{note}</small> : null}
                        </td>
                        <td className={style.address}>{address}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);
export default Contacts;
