const BUILDING_ROOM_PATTERN = /^(.+?[楼馆])([A-Za-z]?\d[\w]*)$/;
export const ROOM_BYTE_LENGTH = 5;
export const NO_BUILDING = 0xff;

export type ParsedLocation =
	| { kind: 'split'; building: string; room: string }
	| { kind: 'full'; value: string };

export function parseLocation(address: string): ParsedLocation {
	const trimmed = address.trim();
	const match = trimmed ? BUILDING_ROOM_PATTERN.exec(trimmed) : null;
	return match?.[1] && match[2]
		? { kind: 'split', building: match[1], room: match[2].slice(0, ROOM_BYTE_LENGTH) }
		: { kind: 'full', value: trimmed };
}

export function writeRoomBytes(room: string, target: number[]): void {
	const normalized = room.trim().slice(0, ROOM_BYTE_LENGTH);
	for (let i = 0; i < ROOM_BYTE_LENGTH; i += 1) {
		const code = normalized.charCodeAt(i);
		target.push(i < normalized.length && code > 0 ? code : 0x20);
	}
}

export function readRoomBytes(bytes: Uint8Array, offset: number): string {
	let room = '';
	for (let i = 0; i < ROOM_BYTE_LENGTH; i += 1) {
		const code = bytes[offset + i];
		if (code && code !== 0x20) room += String.fromCharCode(code);
	}
	return room.trim();
}
