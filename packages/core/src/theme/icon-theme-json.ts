import {
	type BottomTabIconOverride,
	type IconThemeContribution,
	isShellIconDescriptor,
	type ShellIconDescriptor
} from './icon-theme';

export interface IconThemeJson {
	id: string;
	name: Record<string, string> | string;
	description?: Record<string, string> | string;
	bottomTabIcons?: Record<string, BottomTabIconOverride>;
}

function validateDescriptor(descriptor: ShellIconDescriptor, path: string): ShellIconDescriptor {
	if (!isShellIconDescriptor(descriptor)) throw new Error(`Invalid icon descriptor at ${path}`);
	if (descriptor.type === 'svg' && descriptor.markup?.includes('<script'))
		throw new Error(`Invalid SVG at ${path}: script tags not allowed`);
	return descriptor;
}

export function parseIconThemeJson(raw: unknown): IconThemeJson {
	if (!raw || typeof raw !== 'object')
		throw new Error('Invalid icon theme JSON: root must be an object');
	const data = raw as Record<string, unknown>;
	if (typeof data.id !== 'string' || !data.id)
		throw new Error('Invalid icon theme JSON: missing id');
	return data as unknown as IconThemeJson;
}

export function createIconThemeFromJson(json: IconThemeJson): IconThemeContribution {
	const bottomTabIcons = json.bottomTabIcons
		? Object.fromEntries(
				Object.entries(json.bottomTabIcons).map(([tabId, override]) => [
					tabId,
					{
						...(override.icon && {
							icon: validateDescriptor(override.icon, `bottomTabIcons.${tabId}.icon`)
						}),
						...(override.iconFill && {
							iconFill: validateDescriptor(override.iconFill, `bottomTabIcons.${tabId}.iconFill`)
						})
					}
				])
			)
		: undefined;
	return { id: json.id, name: json.name, description: json.description, bottomTabIcons };
}
