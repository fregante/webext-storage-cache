import {defineConfig} from 'vite';
import dts from 'unplugin-dts/vite';
import pkg from './package.json' with {type: 'json'};

const only = (name, plugin) => ({...plugin, applyToEnvironment: environment => environment.name === name});

// A single `vite build` produces everything:
// - client: the library in `distribution/module` (plus d.ts files)
// - demo: the demo extension in `distribution/demo`
export default defineConfig({
	// The HTML entries are emitted relative to the root, so use the `demo` folder to avoid nesting
	root: 'demo',
	// Extension pages must reference their assets relative to the HTML file
	base: './',
	// Static files of the demo extension, copied as-is by the `demo` environment only
	publicDir: 'public',
	resolve: {
		alias: [
			// The demo imports the package by name, but `distribution/module` doesn't exist yet when it's built
			{find: /^webext-storage-cache$/v, replacement: '../source/index.ts'},
		],
	},
	plugins: [
		only('client', dts({include: ['../source'], exclude: ['../source/**/*.test.ts', '../source/**/*.test-d.ts']})),
	],
	build: {
		modulePreload: false,
		outDir: '../distribution/module',
		emptyOutDir: true,
		minify: false,
		copyPublicDir: false,
		lib: {
			entry: '../source/index.ts',
			formats: ['es'],
			fileName: 'index',
		},
	},
	environments: {
		client: {
			build: {
				rollupOptions: {
					// Only the library keeps its dependencies external; the demo must bundle them
					external: Object.keys(pkg.dependencies).map(name => new RegExp(`^${name}(/|$)`, 'v')),
				},
			},
		},
		demo: {
			consumer: 'client',
			build: {
				outDir: '../distribution/demo',
				copyPublicDir: true,
				sourcemap: 'inline',
				rollupOptions: {
					input: {
						background: 'background.js',
						options: 'options.html',
					},
					output: {
						entryFileNames: '[name].js',
					},
				},
			},
		},
	},
	builder: {},
});
