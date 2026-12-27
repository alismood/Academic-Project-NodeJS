import 'dotenv/config';
import { AppError } from '../app-error.js';

const timeoutMs = 10000;
const resultLimit = 5;

export async function searchBooks(query) {
    if (typeof query !== 'string' || !query.trim()) {
        throw new AppError(400, 'Enter a nonempty query.');
    }

    const url = new URL(process.env.OPEN_LIBRARY_URL);
    url.searchParams.set('q', query.trim());
    url.searchParams.set('fields', 'title,author_name,first_publish_year');
    url.searchParams.set('limit', resultLimit);

    let docs;
    try {
        const response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) });
        if (!response.ok) throw new Error(`Open Library returned status ${response.status}.`);

        ({ docs } = await response.json());
        if (!Array.isArray(docs)) throw new Error('Open Library returned an unexpected response.');
    } catch (error) {
        console.error('Open Library request failed:', error);
        throw new AppError(502, 'Could not get data from Open Library.');
    }

    if (docs.length === 0) throw new AppError(404, 'No books found for this query.');

    return docs.map(doc => ({
        title: doc.title,
        author: doc.author_name?.[0] ?? null,
        firstPublishYear: doc.first_publish_year ?? null
    }));
}
//all logic