import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// GitHub Pages gibi alt yola yayınlanacaksa: BASE_PATH=/repo-adi npm run build
const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;
// Give each production build its own service-worker cache so old HTML and
// assets cannot survive a deployment. Pages provides the commit SHA at build time.
const buildVersion =
	process.env.CF_PAGES_COMMIT_SHA ??
	process.env.WORKERS_CI_COMMIT_SHA ??
	process.env.GITHUB_SHA ??
	`local-${Date.now()}`;

export default defineConfig({
	plugins: [
		sveltekit({
				version: { name: buildVersion },
			compilerOptions: {
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},
			adapter: adapter({ fallback: '404.html' }),
			paths: { base }
		})
	]
});
