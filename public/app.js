console.log('Book library script loaded');

const list = document.querySelector('#book-list');
const listStatus = document.querySelector('#list-status');
const filterForm = document.querySelector('#filter-form');
const genreFilter = document.querySelector('#genre-filter');
const bookForm = document.querySelector('#book-form');
const formStatus = document.querySelector('#form-status');
const addButton = bookForm.querySelector('button');
let latestLoad = 0;

async function loadBooks() {
    const load = ++latestLoad;
    const genre = genreFilter.value.trim();
    const query = genre ? `?${new URLSearchParams({ genre })}` : '';
    list.replaceChildren();
    listStatus.textContent = 'Loading books…';

    try {
        const response = await fetch(`/api/books${query}`);
        if (!response.ok) throw new Error('Could not load books.');
        const books = await response.json();
        if (load !== latestLoad) return;

        for (const book of books) {
            const item = document.createElement('li');
            const title = document.createElement('strong');
            const details = document.createElement('span');
            title.textContent = `${book.title} — ${book.author}`;
            details.textContent = `${book.genre} · ${book.pages} pages · ${book.available ? 'Available' : 'Unavailable'}`;
            item.append(title, details);
            list.appendChild(item);
        }

        listStatus.textContent = books.length ? '' : 'No books found.';
    } catch (error) {
        if (load === latestLoad) listStatus.textContent = 'Could not load books.';
    }
}

filterForm.addEventListener('submit', event => {
    event.preventDefault();
    loadBooks();
});

bookForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (addButton.disabled) return;
    addButton.disabled = true;
    formStatus.textContent = 'Saving book…';

    const fields = new FormData(bookForm);
    const book = {
        title: fields.get('title'),
        author: fields.get('author'),
        genre: fields.get('genre'),
        pages: Number(fields.get('pages')),
        available: fields.has('available')
    };

    try {
        const response = await fetch('/api/books', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(book)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error || 'Could not save the book.');

        bookForm.reset();
        filterForm.reset();
        formStatus.textContent = `Added ${result.title}.`;
        await loadBooks();
    } catch (error) {
        formStatus.textContent = error.message;
    } finally {
        addButton.disabled = false;
    }
});

loadBooks();
