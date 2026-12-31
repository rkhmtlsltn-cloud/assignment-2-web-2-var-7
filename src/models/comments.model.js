
const pool = require('../db');

function isValidId(id) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}

function validateComment(input) {
    const errors = [];

    if (!input.author || typeof input.author !== 'string' || !input.author.trim()) {
        errors.push('author is required');
    }

    if (!input.text || typeof input.text !== 'string' || !input.text.trim()) {
        errors.push('text is required');
    }

    for (const key of Object.keys(input)) {
        if (!['author', 'text'].includes(key)) {
            errors.push(`Unknown field: ${key}`);
        }
    }

    return errors;
}

async function findAll(songId) {
    const result = await pool.query(
        `SELECT
            id,
            song_id AS "songId",
            author,
            text,
            created_at AS "createdAt"
         FROM comments
         WHERE song_id = $1
         ORDER BY created_at`,
        [songId]
    );

    return result.rows;
}

async function create(songId, input) {
    const result = await pool.query(
        `INSERT INTO comments (song_id, author, text)
         VALUES ($1, $2, $3)
         RETURNING
            id,
            song_id AS "songId",
            author,
            text,
            created_at AS "createdAt"`,
        [songId, input.author.trim(), input.text.trim()]
    );

    return result.rows[0];
}

async function remove(songId, commentId) {
    const result = await pool.query(
        'DELETE FROM comments WHERE song_id = $1 AND id = $2',
        [songId, commentId]
    );

    return result.rowCount > 0;
}

module.exports = {
    isValidId,
    validateComment,
    findAll,
    create,
    remove
};
