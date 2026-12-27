import { pool } from '../config/db.js';

//–––––- Assignment 3 –––––––
export async function findGenres() { // Find only by genres
    const result = await pool.query('SELECT id, name FROM genres ORDER BY name');
    return result.rows;
}

export async function findGenreId(name, id) {
    const result = await pool.query(
        'SELECT id FROM genres WHERE id = $1 OR ($1 IS NULL AND name = $2)',
        [id, name]
    );

    return result.rows[0]?.id ?? null;
}
