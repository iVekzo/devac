import { defineConfig, presetIcons, presetWind4, transformerDirectives, transformerVariantGroup } from 'unocss';
import { preflights } from './src/lib/styles/uno/preflights';
import { rules } from './src/lib/styles/uno/rules';
import { shortcuts } from './src/lib/styles/uno/shortcuts';
import { theme } from './src/lib/styles/uno/theme';

export default defineConfig({
	presets: [presetWind4(), presetIcons({ extraProperties: { display: 'inline-block', 'flex-shrink': '0' } })],
	transformers: [transformerDirectives(), transformerVariantGroup()],
	theme,
	rules,
	shortcuts,
	preflights,
	configDeps: [
		'./src/lib/app/config/fonts.ts',
		'./src/lib/styles/uno/preflights.ts',
		'./src/lib/styles/uno/preflights/base.ts',
		'./src/lib/styles/uno/preflights/components.ts',
		'./src/lib/styles/uno/preflights/motion.ts',
		'./src/lib/styles/uno/preflights/tokens.ts',
		'./src/lib/styles/uno/rules.ts',
		'./src/lib/styles/uno/shortcuts.ts',
		'./src/lib/styles/uno/shortcuts/base.ts',
		'./src/lib/styles/uno/shortcuts/surfaces.ts',
		'./src/lib/styles/uno/theme.ts'
	],
	content: {
		pipeline: {
			include: [/\.(svelte|ts)($|\?)/],
			exclude: [/node_modules/, /\.svelte-kit/, /styles\/uno\//]
		}
	}
});
