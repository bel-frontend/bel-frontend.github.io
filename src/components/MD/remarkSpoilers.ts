import type { Parent, Root } from 'mdast';
import { SPOILER_MARKER } from '@/utils/spoiler';

export function remarkSpoilers({ label }: { label: string }) {
    function transform(parent: Parent) {
        for (const node of parent.children) {
            if (!('children' in node)) continue;

            if (node.type === 'blockquote' && node.children.length > 1) {
                const [heading] = node.children;
                if (
                    heading.type === 'paragraph' &&
                    heading.children.length === 1
                ) {
                    const [marker] = heading.children;
                    if (
                        marker.type === 'text' &&
                        marker.value === SPOILER_MARKER
                    ) {
                        node.data = { ...node.data, hName: 'details' };
                        heading.data = { ...heading.data, hName: 'summary' };
                        marker.value = label;
                    }
                }
            }

            transform(node);
        }
    }

    return (tree: Root) => transform(tree);
}
