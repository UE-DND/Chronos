export async function deflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
	const input = new ReadableStream<Uint8Array>({
		start(controller) {
			controller.enqueue(bytes);
			controller.close();
		}
	});
	const output = input.pipeThrough(
		new CompressionStream('deflate-raw') as unknown as ReadableWritablePair<Uint8Array, Uint8Array>
	);
	return new Uint8Array(await new Response(output).arrayBuffer());
}

export async function inflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
	const input = new ReadableStream<Uint8Array>({
		start(controller) {
			controller.enqueue(bytes);
			controller.close();
		}
	});
	const output = input.pipeThrough(
		new DecompressionStream('deflate-raw') as unknown as ReadableWritablePair<
			Uint8Array,
			Uint8Array
		>
	);
	return new Uint8Array(await new Response(output).arrayBuffer());
}

export async function deflate(bytes: Uint8Array): Promise<Uint8Array> {
	const input = new ReadableStream<Uint8Array>({
		start(controller) {
			controller.enqueue(bytes);
			controller.close();
		}
	});
	const output = input.pipeThrough(
		new CompressionStream('deflate') as unknown as ReadableWritablePair<Uint8Array, Uint8Array>
	);
	return new Uint8Array(await new Response(output).arrayBuffer());
}

export async function inflate(bytes: Uint8Array): Promise<Uint8Array> {
	const input = new ReadableStream<Uint8Array>({
		start(controller) {
			controller.enqueue(bytes);
			controller.close();
		}
	});
	const output = input.pipeThrough(
		new DecompressionStream('deflate') as unknown as ReadableWritablePair<Uint8Array, Uint8Array>
	);
	return new Uint8Array(await new Response(output).arrayBuffer());
}
