export class DecompressionTooLargeError extends Error {
	constructor() {
		super('decompressed payload exceeds limit');
	}
}

async function transformBytes(
	bytes: Uint8Array,
	stream: CompressionStream | DecompressionStream,
	maxBytes?: number
): Promise<Uint8Array> {
	const output = new ReadableStream<Uint8Array>({
		start(controller) {
			controller.enqueue(bytes);
			controller.close();
		}
	}).pipeThrough(stream as unknown as ReadableWritablePair<Uint8Array, Uint8Array>);
	if (maxBytes === undefined) {
		return new Uint8Array(await new Response(output).arrayBuffer());
	}
	const reader = output.getReader();
	const chunks: Uint8Array[] = [];
	let total = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) break;
		total += value.byteLength;
		if (total > maxBytes) {
			await reader.cancel().catch(() => {});
			throw new DecompressionTooLargeError();
		}
		chunks.push(value);
	}
	const result = new Uint8Array(total);
	let offset = 0;
	for (const chunk of chunks) {
		result.set(chunk, offset);
		offset += chunk.byteLength;
	}
	return result;
}

export const deflateRaw = (bytes: Uint8Array): Promise<Uint8Array> =>
	transformBytes(bytes, new CompressionStream('deflate-raw'));

export const inflateRaw = (bytes: Uint8Array, maxBytes?: number): Promise<Uint8Array> =>
	transformBytes(bytes, new DecompressionStream('deflate-raw'), maxBytes);

export const deflate = (bytes: Uint8Array): Promise<Uint8Array> =>
	transformBytes(bytes, new CompressionStream('deflate'));

export const inflate = (bytes: Uint8Array, maxBytes?: number): Promise<Uint8Array> =>
	transformBytes(bytes, new DecompressionStream('deflate'), maxBytes);
