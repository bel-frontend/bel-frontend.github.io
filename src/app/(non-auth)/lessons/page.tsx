import type { Metadata } from 'next';
import Link from 'next/link';
import { PixelIcon, retro as r } from '@/components/Retro';
import styles from './style.module.scss';

export const metadata: Metadata = {
    title: 'Урокі | Bel Frontend',
    description: 'Навучальныя матэрыялы па-беларуску: тэорыя і практыка, падрыхтоўка да экзаменаў.',
};

export default function LessonsPage() {
    return (
        <div className={styles.main}>
            <h1>Урокі</h1>
            <p>Тэорыя і практыка па-беларуску для самастойнага навучання.</p>

            <article className={`${r.raised} ${styles.card}`}>
                <PixelIcon name="cap" size={48} />
                <div>
                    <span className={styles.label}>AWS · Падрыхтоўка да сертыфікацыі</span>
                    <h2>AWS Certified AI Practitioner</h2>
                    <p>
                        Падрыхтоўка да экзамену AIF-C01: асновы штучнага інтэлекту, генератыўныя мадэлі, сэрвісы
                        AWS, бяспека і адказны AI.
                    </p>
                    <ul>
                        <li>Тэорыя са схемамі і поўны гайд для друку</li>
                        <li>Трэнажор пытанняў з разборам адказаў</li>
                        <li>Сімуляцыя экзамену, карткі і слоўнік тэрмінаў</li>
                    </ul>
                    <p className={styles.note}>Без рэгістрацыі. Прагрэс захоўваецца ў гэтым браўзеры.</p>
                    <div className={styles.actions}>
                        <a className={`${r.btn} ${r.btnDefault}`} href="/lessons/aws/aif-c01">
                            Пачаць навучанне
                        </a>
                    </div>
                </div>
            </article>

            <p className={styles.soon}>Іншыя ўрокі дадамо пазней.</p>
            <Link className={r.btn} href="/">
                ← На галоўную
            </Link>
        </div>
    );
}
