# Assignment 2 — Songs API

Variant 7 for Web Technologies 2. This project rebuilds the Assignment 1 Songs API with Express 5 and an MVC-style structure.

## Student information

- Full name: Rakhmetolla Sultan-Ali
- Group: SE-2534
- Last digit of student ID: 7
- Variant: Songs

## Install and run

Requires Node.js 22 or newer.

```bash
npm install
npm start
```

For development with automatic restart:

```bash
npm run dev
```

The API listens on `http://localhost:3000` by default. Set `PORT` to use another port.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/` | API information |
| GET | `/api/songs` | List songs; optional exact, case-insensitive `?artist=` filter |
| GET | `/api/songs/:id` | Get one song |
| POST | `/api/songs` | Create a song |
| PUT | `/api/songs/:id` | Replace a song |
| PATCH | `/api/songs/:id` | Update selected fields |
| DELETE | `/api/songs/:id` | Delete a song |

`title` and `artist` are required non-empty strings. `genre` is an optional non-empty string. `durationSec` is an optional positive integer. The server generates `id`, `createdAt`, and `updatedAt`. Records are stored in `data/songs.json`.

## Architecture

Request ID and logger middleware run first, followed by `express.json()` and the API routes. The routes select validation middleware and a controller without reading or writing data. Controllers read request parameters, call the songs model, choose status codes, and send JSON. The model owns validation rules and uses `fs/promises` to read and write `data/songs.json`; not-found and centralized error middleware handle requests that do not complete in a controller.

## What Express replaced from Assignment 1

- `http.createServer()` and manual server request dispatch are replaced by the Express application and router.
- Reading request streams and parsing JSON by hand are replaced by `express.json()`.
- Manual status, headers, and JSON serialization are replaced by `res.status()`, `res.set()`, `res.location()`, and `res.json()`.
- Hand-written URL and query parsing are replaced by `req.params` and `req.query`.
- The centralized Express error flow handles errors from async route handlers and middleware.

## Defense preparation

1. **How does a request travel through this project?** `app.js` registers the request ID, logger, and JSON parser before mounting the router. A route in `songs.routes.js` selects validation and a controller; the controller calls `songs.model.js`, then returns the JSON response.
2. **What is the difference between PUT and PATCH here?** PUT validates the full song input and replaces the editable fields. PATCH validates only the fields sent and merges them into the current record. Both update `updatedAt` in the model.
3. **Why are data operations in the model?** `songs.model.js` owns validation rules and file access through `fs/promises`. Controllers do not know where the JSON file is stored, so request handling and persistence stay separate.

For the demo, show `GET /`, the artist filter, one create or update request, a validation error, and an unsupported method response with its `Allow` header.

## Git workflow

Create a new GitHub repository for Assignment 2. Make at least five meaningful commits over the work period, then submit a link to that repository and a ZIP of the same final code without `node_modules`. The ZIP filename should be `A2_<Group>_<Surname>.zip`.

## AI usage

AI usage: OpenAI Codex was used to help interpret the assignment and prepare the Express project structure and implementation.
