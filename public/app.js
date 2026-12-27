const filterForm = document.querySelector('#filter-form');
const bookForm = document.querySelector('#book-form');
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
    formStatus.textContent = 'Loading book…';
    try {
        const book = await request(url);
        editingId = book.id;
        for (const field of ['title', 'author', 'genre', 'pages']) {
            bookForm.elements[field].value = book[field];
        }
        bookForm.elements.available.checked = book.available;
        formHeading.textContent = 'Edit book';
        saveButton.textContent = 'Save changes';
        cancelEdit.hidden = false;
        formStatus.textContent = '';
        bookForm.elements.title.focus();
    } catch (error) {
        formStatus.textContent = error.message;
    }
}

function resetEditor() {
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
    saveButton.disabled = true;
    formStatus.textContent = 'Saving book…';

    const fields = new FormData(bookForm);
    const book = {
        title: fields.get('title'),
        author: fields.get('author'),
        genre: fields.get('genre'),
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

loadBooks();
