/** Kayıt günlüğü: IndexedDB (cihazda). */
export interface Rec {
	id: string;
	slug: string;
	/** null = tüm ders */
	ayah: number | null;
	createdAt: number;
	mime: string;
	duration: number;
	blob: Blob;
	/** öğrencinin/öğretmenin hatalı işaretlediği kelime indeksleri */
	marks: number[];
	note: string;
}

const STORE = 'rec';

function open(): Promise<IDBDatabase> {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open('tecvit-egitimi', 1);
		req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'id' });
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
	const db = await open();
	return new Promise((resolve, reject) => {
		const req = f(db.transaction(STORE, mode).objectStore(STORE));
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error);
	});
}

export const addRec = (r: Rec) => run('readwrite', (s) => s.put(r));
export const putRec = addRec;
export const delRec = (id: string) => run('readwrite', (s) => s.delete(id));
export async function listRecs(slug?: string): Promise<Rec[]> {
	const all = await run<Rec[]>('readonly', (s) => s.getAll());
	return all.filter((r) => !slug || r.slug === slug).sort((a, b) => b.createdAt - a.createdAt);
}
