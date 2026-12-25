const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const DATA_FILE = path.join(__dirname, '..', '..', 'data', 'songs.json');
const FIELDS = ['title', 'artist', 'genre', 'durationSec'];
const REQUIRED_FIELDS = ['title', 'artist'];

async function readAll() {
  let content;
  try {
    content = await fs.readFile(DATA_FILE, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(DATA_FILE, '[]\n', 'utf8');
    return [];
  }
  const records = JSON.parse(content);
  if (!Array.isArray(records)) throw new Error('Data file must contain a JSON array');
  return records;
}

async function writeAll(records) {
  await fs.writeFile(DATA_FILE, `${JSON.stringify(records, null, 2)}\n`, 'utf8');
}

function validateSong(input, { partial = false } = {}) {
  const errors = [];
  const keys = Object.keys(input);
  for (const key of keys) {
    if (!FIELDS.includes(key)) errors.push(`Unknown field: ${key}`);
  }

  const fieldsToCheck = partial ? keys.filter((key) => FIELDS.includes(key)) : FIELDS;
  if (!partial) {
    for (const field of REQUIRED_FIELDS) {
      if (!Object.hasOwn(input, field)) errors.push(`${field} is required`);
    }
  } else if (fieldsToCheck.length === 0) {
    errors.push('At least one song field must be provided');
  }

  for (const field of fieldsToCheck) {
    if (field === 'durationSec') {
      if (!Number.isInteger(input[field]) || input[field] <= 0) {
        errors.push('durationSec must be a positive integer');
      }
    } else if (typeof input[field] !== 'string' || input[field].trim().length === 0) {
      errors.push(`${field} must be a non-empty string`);
    }
  }
  return errors;
}

function pickSongFields(input) {
  return Object.fromEntries(FIELDS
    .filter((field) => Object.hasOwn(input, field))
    .map((field) => [field, input[field]]));
}

async function findAll({ artist } = {}) {
  const songs = await readAll();
  if (artist === undefined) return songs;
  return songs.filter((song) => String(song.artist).toLowerCase() === String(artist).toLowerCase());
}

async function findById(id) {
  return (await readAll()).find((song) => song.id === id) || null;
}

async function create(input) {
  const songs = await readAll();
  const now = new Date().toISOString();
  const song = { ...pickSongFields(input), id: randomUUID(), createdAt: now, updatedAt: now };
  songs.push(song);
  await writeAll(songs);
  return song;
}

async function replace(id, input) {
  const songs = await readAll();
  const index = songs.findIndex((song) => song.id === id);
  if (index < 0) return null;
  const updated = {
    ...songs[index],
    ...pickSongFields(input),
    genre: input.genre,
    durationSec: input.durationSec,
    updatedAt: new Date().toISOString()
  };
  songs[index] = updated;
  await writeAll(songs);
  return updated;
}

async function update(id, input) {
  const songs = await readAll();
  const index = songs.findIndex((song) => song.id === id);
  if (index < 0) return null;
  const updated = { ...songs[index], ...pickSongFields(input), updatedAt: new Date().toISOString() };
  songs[index] = updated;
  await writeAll(songs);
  return updated;
}

async function remove(id) {
  const songs = await readAll();
  const index = songs.findIndex((song) => song.id === id);
  if (index < 0) return false;
  songs.splice(index, 1);
  await writeAll(songs);
  return true;
}

module.exports = { validateSong, findAll, findById, create, replace, update, remove };
