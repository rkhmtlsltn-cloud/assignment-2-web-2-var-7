
const pool = require('../db');

const FIELDS = ['title', 'artist', 'genre', 'durationSec'];
const REQUIRED_FIELDS = ['title', 'artist'];

function validateSong(input, { partial = false } = {}) {
    const errors = [];
    const keys = Object.keys(input);

    for (const key of keys) {
        if (!FIELDS.includes(key)) {
            errors.push(`Unknown field: ${key}`);
        }
    }

    if (!partial) {
        for (const field of REQUIRED_FIELDS) {
            if (!Object.hasOwn(input, field)) {
                errors.push(`${field} is required`);
            }
        }
    } else if (keys.length === 0) {
        errors.push('At least one song field must be provided');
    }

    for (const field of keys) {
        if (!FIELDS.includes(field)) continue;

        if (field === 'durationSec') {
            if (!Number.isInteger(input[field]) || input[field] <= 0) {
                errors.push('durationSec must be a positive integer');
            }
        } else if (
            typeof input[field] !== 'string' ||
            input[field].trim().length === 0
        ) {
            errors.push(`${field} must be a non-empty string`);
        }
    }

    return errors;
}

function pickSongFields(input) {
    return Object.fromEntries(
        FIELDS
            .filter(field => Object.hasOwn(input, field))
            .map(field => [field, input[field]])
    );
}

function isValidId(id) {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
}

async function findAll({ artist } = {}) {
    let query = `
        SELECT
            id,
            title,
            artist,
            genre,
            duration_sec AS "durationSec",
            created_at AS "createdAt",
            updated_at AS "updatedAt"
        FROM songs
    `;

    const values = [];

    if (artist !== undefined) {
        query += ' WHERE LOWER(artist) = LOWER($1)';
        values.push(artist);
    }

    query += ' ORDER BY created_at';

    const result = await pool.query(query, values);
    return result.rows;
}

async function findById(id) {
    if (!isValidId(id)) return null;

    const songResult = await pool.query(
        `SELECT
            id,
            title,
            artist,
            genre,
            duration_sec AS "durationSec",
            created_at AS "createdAt",
            updated_at AS "updatedAt"
         FROM songs
         WHERE id = $1`,
        [id]
    );

    if (songResult.rows.length === 0) return null;

    const commentsResult = await pool.query(
        `SELECT
            id,
            song_id AS "songId",
            author,
            text,
            created_at AS "createdAt"
         FROM comments
         WHERE song_id = $1
         ORDER BY created_at`,
        [id]
    );

    return {
        ...songResult.rows[0],
        comments: commentsResult.rows
    };
}

async function create(input) {
    const song = pickSongFields(input);

    const result = await pool.query(
        `INSERT INTO songs (title, artist, genre, duration_sec)
         VALUES ($1, $2, $3, $4)
         RETURNING
            id,
            title,
            artist,
            genre,
            duration_sec AS "durationSec",
            created_at AS "createdAt",
            updated_at AS "updatedAt"`,
        [
            song.title,
            song.artist,
            song.genre ?? null,
            song.durationSec ?? null
        ]
    );

    return result.rows[0];
}

async function replace(id, input) {
    if (!isValidId(id)) return null;

    const song = pickSongFields(input);

    const result = await pool.query(
        `UPDATE songs
         SET title = $1,
             artist = $2,
             genre = $3,
             duration_sec = $4,
             updated_at = now()
         WHERE id = $5
         RETURNING
            id,
            title,
            artist,
            genre,
            duration_sec AS "durationSec",
            created_at AS "createdAt",
            updated_at AS "updatedAt"`,
        [
            song.title,
            song.artist,
            song.genre ?? null,
            song.durationSec ?? null,
            id
        ]
    );

    return result.rows[0] || null;
}

async function update(id, input) {
    if (!isValidId(id)) return null;

    const song = pickSongFields(input);
    const fields = Object.keys(song);

    if (fields.length === 0) return null;

    const values = [];
    const updates = [];

    for (const field of fields) {
        values.push(song[field]);

        if (field === 'durationSec') {
            updates.push(`duration_sec = $${values.length}`);
        } else {
            updates.push(`${field} = $${values.length}`);
        }
    }

    values.push(id);

    const result = await pool.query(
        `UPDATE songs
         SET ${updates.join(', ')},
             updated_at = now()
         WHERE id = $${values.length}
         RETURNING
            id,
            title,
            artist,
            genre,
            duration_sec AS "durationSec",
            created_at AS "createdAt",
            updated_at AS "updatedAt"`,
        values
    );

    return result.rows[0] || null;
}

async function remove(id) {
    if (!isValidId(id)) return false;

    const result = await pool.query(
        'DELETE FROM songs WHERE id = $1',
        [id]
    );

    return result.rowCount > 0;
}

module.exports = {
    validateSong,
    findAll,
    findById,
    create,
    replace,
    update,
    remove
};
