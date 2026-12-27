const filterForm = document.querySelector('#filter-form');
const bookForm = document.querySelector('#book-form');
const genreSelect = bookForm.elements.genreId;
const genreStatus = document.querySelector('#genre-status');
const externalForm = document.querySelector('#external-form');
const externalStatus = document.querySelector('#external-status');
const externalTable = document.querySelector('#external-results');
const list = document.querySelector('#book-list');
const listStatus = document.querySelector('#list-status');
const pageStatus = document.querySelector('#page-status');
const formStatus = document.querySelector('#form-status');
const formHeading = document.querySelector('#form-heading');
const saveButton = document.querySelector('#save-book');
const cancelEdit = document.querySelector('#cancel-edit');
const previousButton = document.querySelector('#previous');
const nextButton = document.querySelector('#next');
const details = document.querySelector('#book-details');

let filters = new URLSearchParams();
let page = 1;
let editingId = null;
let latestLoad = 0;
let latestEdit = 0;
let latestSearch = 0;

async function request(url, options) {
    const response = await fetch(url, options);
    if (response.status === 204) return;

    const data = await response.json();
    if (!response.ok) {
        const message = data.details?.map(detail => detail.message).join(' ');
        throw new Error(message || data.message || data.error);
    }
    return data;
}

function addCell(row, text) {
    const cell = row.insertCell();
    cell.textContent = text;
    return cell;
}

async function loadGenres() {
    try {
        const genres = await request('/api/genres');
        if (genres.length === 0) {
            genreStatus.textContent = 'No genres are available to select.';
            return;
        }
        for (const genre of genres) {
            genreSelect.add(new Option(genre.name, genre.id));
        }
        genreSelect.disabled = false;
        saveButton.disabled = false;
        genreStatus.textContent = '';
    } catch {
        genreStatus.textContent = 'Could not load genres. Reload the page to try again.';
    }
}

function addAction(cell, label, action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'text-button';
    button.textContent = label;
    button.addEventListener('click', action);
    cell.append(button);
}

function renderBooks(books) {
    list.replaceChildren();
    for (const book of books) {
        const row = list.insertRow();
        const name = addCell(row, book.title);
        const author = document.createElement('small');
        author.textContent = book.author;
        name.append(author);

        addCell(row, book.genre);
        addCell(row, book.pages);
        const status = addCell(row, book.available ? 'Available' : 'Unavailable');
        status.className = book.available ? 'available' : 'unavailable';

        const actions = addCell(row, '');
        actions.className = 'row-actions';
        const url = `/api/books/${encodeURIComponent(book.id)}`;
        addAction(actions, 'View', () => showDetails(url));
        addAction(actions, 'Edit', () => startEdit(url));
        addAction(actions, 'Delete', () => deleteBook(url, book));
    }
}

async function loadBooks() {
    const load = ++latestLoad;
    const query = new URLSearchParams(filters);
    query.set('page', page);
    previousButton.disabled = nextButton.disabled = true;
    listStatus.textContent = 'Loading books…';

    try {
        const { data, pagination } = await request(`/api/books?${query}`);
        if (load !== latestLoad) return;

        const lastPage = Math.max(1, pagination.totalPages);
        if (page > lastPage) {
            page = lastPage;
            return loadBooks();
        }

        renderBooks(data);
        const available = data.filter(book => book.available).length;
        listStatus.textContent = data.length
            ? `${pagination.totalItems} matching · ${available} available on this page`
            : 'No books found.';
        pageStatus.textContent = `Page ${page} of ${lastPage}`;
        previousButton.disabled = page <= 1;
        nextButton.disabled = page >= lastPage;
    } catch (error) {
        if (load !== latestLoad) return;
        list.replaceChildren();
        listStatus.textContent = `Could not load books. ${error.message}`;
    }
}

async function showDetails(url) {
    try {
        const book = await request(url);
        details.querySelector('#details-title').textContent = book.title;
        for (const field of ['author', 'genre', 'pages', 'id']) {
            details.querySelector(`#details-${field}`).textContent = book[field];
        }
        details.querySelector('#details-available').textContent = book.available ? 'Available' : 'Unavailable';
        details.showModal();
    } catch (error) {
        listStatus.textContent = error.message;
    }
}

async function startEdit(url) {
    const edit = ++latestEdit;
    formStatus.textContent = 'Loading book…';
    try {
        const [book] = await Promise.all([request(url), genresReady]);
        if (edit !== latestEdit) return;
        editingId = book.id;
        for (const field of ['title', 'author', 'pages']) {
            bookForm.elements[field].value = book[field];
        }
        genreSelect.value = book.genreId ?? '';
        bookForm.elements.available.checked = book.available;
        formHeading.textContent = 'Edit book';
        saveButton.textContent = 'Save changes';
        cancelEdit.hidden = false;
        formStatus.textContent = '';
        bookForm.elements.title.focus();
    } catch (error) {
        if (edit === latestEdit) formStatus.textContent = error.message;
    }
}

function resetEditor() {
    latestEdit += 1;
    editingId = null;
    bookForm.reset();
    formHeading.textContent = 'Add a book';
    saveButton.textContent = 'Add book';
    cancelEdit.hidden = true;
    formStatus.textContent = '';
}

async function deleteBook(url, book) {
    if (!window.confirm(`Delete “${book.title}”?`)) return;

    try {
        await request(url, { method: 'DELETE' });
        if (editingId === book.id) resetEditor();
        formStatus.textContent = `Deleted ${book.title}.`;
        await loadBooks();
    } catch (error) {
        formStatus.textContent = error.message;
    }
}

filterForm.addEventListener('submit', event => {
    event.preventDefault();
    filters = new URLSearchParams();
    for (const [field, value] of new FormData(filterForm)) {
        if (value.trim() && (field !== 'order' || filterForm.elements.sort.value)) {
            filters.set(field, value.trim());
        }
    }
    page = 1;
    loadBooks();
});

filterForm.addEventListener('reset', () => {
    filters = new URLSearchParams();
    page = 1;
    loadBooks();
});

previousButton.addEventListener('click', () => {
    page -= 1;
    loadBooks();
});
nextButton.addEventListener('click', () => {
    page += 1;
    loadBooks();
});
cancelEdit.addEventListener('click', resetEditor);

bookForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (saveButton.disabled) return;
    saveButton.disabled = true;
    formStatus.textContent = 'Saving book…';

    const fields = new FormData(bookForm);
    const book = {
        title: fields.get('title'),
        author: fields.get('author'),
        genreId: Number(fields.get('genreId')),
        pages: Number(fields.get('pages')),
        available: fields.has('available')
    };
    const updating = editingId !== null;
    const url = updating ? `/api/books/${encodeURIComponent(editingId)}` : '/api/books';

    try {
        const saved = await request(url, {
            method: updating ? 'PUT' : 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(book)
        });
        resetEditor();
        formStatus.textContent = `${updating ? 'Updated' : 'Added'} ${saved.title}.`;
        await loadBooks();
    } catch (error) {
        formStatus.textContent = error.message;
    } finally {
        saveButton.disabled = false;
    }
});

externalForm.addEventListener('submit', async event => {
    event.preventDefault();
    const search = ++latestSearch;
    const query = externalForm.elements.query.value.trim();
    const rows = externalTable.tBodies[0];
    rows.replaceChildren();
    externalTable.hidden = true;
    if (!query) {
        externalStatus.textContent = 'Enter a title or author to search.';
        return;
    }

    externalStatus.textContent = 'Searching Open Library…';
    try {
        const params = new URLSearchParams({ query });
        const response = await fetch(`/api/external?${params}`);
        if (!response.ok && response.status !== 404) throw new Error();
        const data = await response.json();
        if (search !== latestSearch) return;

        if (response.status === 404 || data.length === 0) {
            externalStatus.textContent = data.message || 'No matching books found.';
            return;
        }
        for (const book of data) {
            const row = rows.insertRow();
            addCell(row, book.title);
            addCell(row, book.author);
            addCell(row, book.firstPublishYear ?? 'Unknown');
        }
        externalTable.hidden = false;
        externalStatus.textContent = `${data.length} ${data.length === 1 ? 'book' : 'books'} found.`;
    } catch {
        if (search === latestSearch) externalStatus.textContent = 'External book search failed. Please try again.';
    }
});

const genresReady = loadGenres();
loadBooks();
