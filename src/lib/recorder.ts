/** Tarayıcı mikrofonuyla kayıt (MediaRecorder). Kayıtlar cihazda kalır, sunucuya gitmez. */

export interface ActiveRecording {
	stop(): Promise<{ blob: Blob; mime: string; duration: number }>;
	cancel(): void;
}

function pickMime(): string | undefined {
	const list = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'];
	return list.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m));
}

export function micSupported(): boolean {
	return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined';
}

export async function startRecording(): Promise<ActiveRecording> {
	const stream = await navigator.mediaDevices.getUserMedia({
		audio: { echoCancellation: true, noiseSuppression: true }
	});
	const mime = pickMime();
	const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
	const chunks: Blob[] = [];
	const t0 = performance.now();
	rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
	rec.start(250);
	const release = () => stream.getTracks().forEach((t) => t.stop());
	return {
		stop: () =>
			new Promise((resolve) => {
				rec.onstop = () => {
					release();
					const type = rec.mimeType || mime || 'audio/webm';
					resolve({ blob: new Blob(chunks, { type }), mime: type, duration: (performance.now() - t0) / 1000 });
				};
				if (rec.state !== 'inactive') rec.stop();
				else rec.onstop?.(new Event('stop'));
			}),
		cancel: () => {
			rec.onstop = null;
			if (rec.state !== 'inactive') rec.stop();
			release();
		}
	};
}
