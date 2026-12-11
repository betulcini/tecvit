import { error } from '@sveltejs/kit';
import type { EntryGenerator, PageLoad } from './$types';
import { relatedRuleIds, tecvidModules, tecvidQuizzes } from '#lib/tecvid';
import { layout, lessons, plain } from '#lib/lessons';

export const entries: EntryGenerator = () => tecvidModules.map((module) => ({ slug: module.slug }));

export const load: PageLoad = ({ params }) => {
	const module = tecvidModules.find((item) => item.slug === params.slug);
	if (!module) error(404, 'Tecvit modülü bulunamadı');
	const ruleIds = relatedRuleIds[module.slug] ?? [];
	const related = lessons.map((lesson) => {
		const lay = layout(lesson);
		const examples = lay.words.flatMap((entry) => {
			const rule = entry.word.runs.find((run) => run.r && ruleIds.includes(run.r))?.r;
			return rule ? [{ index: entry.i, text: plain(entry.word), rule }] : [];
		}).slice(0, 5);
		return { slug: lesson.slug, title: lesson.title, examples };
	}).filter((lesson) => lesson.examples.length > 0);
	return { module, quiz: tecvidQuizzes[module.slug] ?? [], related };
}
