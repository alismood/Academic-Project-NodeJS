import { readFile, writeFile } from 'node:fs/promises';

const file  = 'notes.json';

async function addNotes(text) {
    let notes = [];
    try {
        notes = JSON.parse(await readFile(file, 'utf8'));
    } catch(error) {
        if (error.code !== 'ENOENT') {
            throw error;
        }
    }
    notes.push({id: notes.length + 1, text});
    await writeFile(file, JSON.stringify(notes, null, 2));
    console.log('Saved. Total  notes: ${notes.length}');
}

addNotes(process.argv[2] ?? 'empty note');