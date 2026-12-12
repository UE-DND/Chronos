/** Recent pointer velocity, in px/ms; a held pointer has no release momentum. */
export function createGestureVelocity() {
	let samples: { position: number; time: number }[] = [];
	return {
		reset(position: number, time = performance.now()) {
			samples = [{ position, time }];
		},
		add(position: number, time = performance.now()) {
			const last = samples.at(-1);
			const prior = samples.at(-2);
			if (last && prior && (position - last.position) * (last.position - prior.position) < 0)
				samples = [last];
			if (last?.time === time) last.position = position;
			else samples.push({ position, time });
			while (samples.length > 1 && samples[0].time < time - 80) samples.shift();
		},
		velocity(time = performance.now()): number {
			const last = samples.at(-1);
			if (!last || time - last.time > 80 || last.time <= samples[0].time) return 0;
			return (last.position - samples[0].position) / (last.time - samples[0].time);
		},
		isReversing(direction: number, time = performance.now()): boolean {
			const last = samples.at(-1);
			if (!last) return false;
			const distance = last.position - samples[0].position;
			// Lift-off jitter must not veto an otherwise deliberate horizontal drag.
			return (
				Math.abs(distance) >= 8 &&
				Math.sign(distance) === -Math.sign(direction) &&
				Math.abs(this.velocity(time)) >= 0.1
			);
		}
	};
}

export function projectMomentum(velocity: number): number {
	return (velocity * 0.998) / (1 - 0.998);
}
