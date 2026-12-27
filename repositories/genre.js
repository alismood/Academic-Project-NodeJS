import { pool } from '../config/db.js';

//–––––- Assignment 3 –––––––
export async function findGenres() { // Find only by genres
    const result = await pool.query('SELECT id, name FROM genres ORDER BY name');
    return result.rows;
}
