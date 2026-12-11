import MdEditor, { type PluginProps } from 'react-markdown-editor-lite';
import { useTranslation } from '@/modules/i18next';
import { SPOILER_MARKER } from '@/utils/spoiler';
import style from '../style.module.scss';

function SpoilerButton({ editor }: PluginProps) {
    const { t } = useTranslation();

    function insertSpoiler() {
        const { start, end, text } = editor.getSelection();
        const markdown = editor.getMdValue();
        const before = markdown.slice(0, start);
        const after = markdown.slice(end);
        const prefix = before ? (before.endsWith('\n') ? '\n' : '\n\n') : '';
        const suffix = after ? (after.startsWith('\n') ? '\n' : '\n\n') : '';
        const heading = `${prefix}> ${SPOILER_MARKER}\n>\n> `;
        const body = (text || t('editor.spoiler_placeholder')).replace(
            /\r?\n/g,
            '\n> ',
        );

        editor.insertText(heading + body + suffix, true, {
            start: heading.length,
            end: heading.length + body.length,
        });
    }

    return (
        <button
            type="button"
            className={`button ${style.spoilerButton}`}
            title={t('editor.insert_spoiler')}
            onClick={insertSpoiler}
        >
            {t('article.spoiler')}
        </button>
    );
}

MdEditor.use(
    Object.assign(SpoilerButton, {
        pluginName: 'spoiler',
        align: 'left',
    }),
);
