import { error } from '@sveltejs/kit';
import { getLesson, lessons } from '#lib/lessons';
import type { PageLoad, EntryGenerator } from './$types';

export const entries: EntryGenerator = () => lessons.map((l) => ({ slug: l.slug }));

export const load: PageLoad = ({ params }) => {
	const lesson = getLesson(params.slug);
	if (!lesson) error(404, 'Ders bulunamadı');
	return { lesson };
};
