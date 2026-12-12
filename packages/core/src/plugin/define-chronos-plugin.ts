import type {
	ChronosContext,
	ChronosPlugin,
	PluginCapability,
	PluginCategory
} from '../types/context';
import type { ToolGroup } from '../types/official-plugins';
import type { ConfigSchema } from '../schema/schema';
import type { PluginMessageCatalog } from '../i18n/i18n-catalog';
import type { ChronosMountable } from '../types/mountable';
import type { MineItemSlotContribution, ShellIconRef } from '../types/slots';

export type PluginTranslate = (key: string, params?: Record<string, unknown>) => string;

export interface RegisterPluginScreenOptions {
	readonly id: string;
	readonly titleKey: string;
	readonly component?: ChronosMountable;
	readonly landscapeRail?: ChronosMountable;
	readonly mineItem?: {
		readonly id?: string;
		readonly sectionId: string;
		readonly titleKey?: string;
		readonly supportingKey?: string;
		readonly icon?: ShellIconRef;
		readonly iconTone?: MineItemSlotContribution['iconTone'];
		readonly order?: number;
		readonly href: string;
	};
}

export function registerPluginScreen<Config extends object>(
	ctx: ChronosContext<Config>,
	t: PluginTranslate,
	options: RegisterPluginScreenOptions
): void {
	ctx.registerSlot('shell.route.screen', {
		id: options.id,
		title: () => t(options.titleKey),
		...(options.component ? { component: options.component } : {}),
		...(options.landscapeRail ? { landscapeRail: options.landscapeRail } : {})
	});
	if (options.mineItem) {
		const m = options.mineItem;
		ctx.registerSlot('mine.item', {
			id: m.id ?? options.id,
			sectionId: m.sectionId,
			title: () => t(m.titleKey ?? options.titleKey),
			...(m.supportingKey ? { supporting: () => t(m.supportingKey!) } : {}),
			...(m.icon !== undefined ? { icon: m.icon } : {}),
			...(m.iconTone !== undefined ? { iconTone: m.iconTone } : {}),
			...(m.order !== undefined ? { order: m.order } : {}),
			href: m.href
		});
	}
}

export interface DefineChronosPluginOptions<Config extends object = Record<string, unknown>> {
	readonly id: string;
	readonly messages: PluginMessageCatalog;
	readonly nameKey: string;
	readonly descriptionKey?: string;
	readonly version?: string;
	readonly category?: PluginCategory;
	readonly toolGroup?: ToolGroup;
	readonly order?: number;
	readonly author?: string;
	readonly homepage?: string;
	readonly configSchema?: ConfigSchema<Config>;
	readonly defaultConfig?: Config;
	readonly allowedDomains?: string[];
	readonly capabilities?: readonly PluginCapability[];
	readonly apply: (ctx: ChronosContext<Config>, t: PluginTranslate) => void | Promise<void>;
	readonly dispose?: () => void | Promise<void>;
}

function resolveMessageFallback(
	messages: PluginMessageCatalog,
	key: string,
	locale = 'zh-cn'
): string {
	return messages[locale]?.[key] ?? messages.en?.[key] ?? key;
}

declare const __CHRONOS_PLUGIN_VERSION__: string | undefined;

export function readBundledPluginVersion(): string {
	if (typeof __CHRONOS_PLUGIN_VERSION__ === 'string' && __CHRONOS_PLUGIN_VERSION__) {
		return __CHRONOS_PLUGIN_VERSION__;
	}
	return '1.0.0';
}

export function defineChronosPlugin<Config extends object = Record<string, unknown>>(
	options: DefineChronosPluginOptions<Config>
): ChronosPlugin<Config> {
	let translate: PluginTranslate | undefined;

	return {
		id: options.id,
		name: () =>
			translate?.(options.nameKey) ?? resolveMessageFallback(options.messages, options.nameKey),
		version: options.version ?? readBundledPluginVersion(),
		description: options.descriptionKey
			? () =>
					translate?.(options.descriptionKey!) ??
					resolveMessageFallback(options.messages, options.descriptionKey!)
			: undefined,
		category: options.category,
		toolGroup: options.toolGroup,
		order: options.order,
		author: options.author,
		homepage: options.homepage,
		configSchema: options.configSchema,
		defaultConfig: options.defaultConfig,
		allowedDomains: options.allowedDomains,
		capabilities: options.capabilities,
		async apply(ctx) {
			ctx.i18n.registerMessages(options.messages);
			const t: PluginTranslate = (key, params) => ctx.i18n.t(key, params);
			translate = t;
			await options.apply(ctx, t);
		},
		dispose: options.dispose
	};
}
