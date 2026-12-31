import {defineConfig} from 'vitest/config';

// Vite only builds the demo extension, the library itself is built by `tsc`
export default defineConfig({
	// The HTML entries are emitted relative to the root, so use the `demo` folder to avoid nesting
	root: 'demo',
	// Extension pages must reference their assets relative to the HTML file
	base: './',
	build: {
		modulePreload: false,
		outDir: '../distribution/demo',
		emptyOutDir: true,
		minify: false,
		sourcemap: 'inline',
		rolldownOptions: {
			input: {
				background: 'background.ts',
				options: 'options.html',
			},
			output: {
				entryFileNames: '[name].js',
			},
		},
	},
	test: {
		// Tests are about the library, not the demo
		root: '.',
		setupFiles: [
			'./vitest.setup.js',
		],
		include: [
			'source/**/*.test.ts',
		],
		typecheck: {
			enabled: true,
			include: [
				'source/**/*.test-d.ts',
			],
		},
	},
});
