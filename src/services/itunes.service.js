async function getSongDetails(title, artist) {
    const query = encodeURIComponent(`${title} ${artist}`);
    const url = `https://itunes.apple.com/search?term=${query}&entity=song&limit=1`;

    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 5000);

    try {
        const response = await fetch(url, {
            signal: controller.signal
        });

        if (!response.ok) {
            throw new Error('iTunes API failed');
        }

        const data = await response.json();

        if (data.results.length === 0) {
            return null;
        }

        const song = data.results[0];

        return {
            album: song.collectionName,
            releaseDate: song.releaseDate,
            previewUrl: song.previewUrl
        };
    } finally {
        clearTimeout(timeout);
    }
}

module.exports = { getSongDetails };