/**
 * DevFlix Video Streaming Server Providers
 * Supports playing by IMDb ID (e.g. tt1375666) or TMDB ID
 */

/**
 * DevFlix Video Streaming Server Providers
 * Supports playing by IMDb ID (e.g. tt1375666) or TMDB ID
 * Features JWPlayer & VidSrc with seamless subtitle switching without resetting playback
 */

/**
 * DevFlix Video Streaming Server Providers
 * Supports playing by IMDb ID (e.g. tt1375666) or TMDB ID
 * Verified working servers with seamless subtitle switching & TV series episode playback
 */

const STREAM_SERVERS = [
    {
        id: 'vidlink-jw',
        name: 'Server 1 (VidLink Pro - Multi-Sub & TMDB Auto-Match)',
        badge: 'Best Subtitles & Regional Asian',
        supportsTv: true,
        supportsStartAt: true,
        supportsSubInject: true,
        usesTmdb: true,
        getMovieUrl: (id, startAt = 0, tmdbId = null, customSub = null) => {
            const playId = tmdbId || id;
            let url = `https://vidlink.pro/movie/${playId}?player=jw&primaryColor=e50914&autoplay=true`;
            if (startAt > 5) url += `&startAt=${startAt}`;
            if (customSub && customSub.url) {
                url += `&sub_file=${encodeURIComponent(customSub.url)}&sub_label=${encodeURIComponent(customSub.label || 'Custom')}`;
            }
            return url;
        },
        getTvUrl: (id, season, episode, startAt = 0, tmdbId = null, customSub = null) => {
            const playId = tmdbId || id;
            let url = `https://vidlink.pro/tv/${playId}/${season}/${episode}?player=jw&primaryColor=e50914&autoplay=true`;
            if (startAt > 5) url += `&startAt=${startAt}`;
            if (customSub && customSub.url) {
                url += `&sub_file=${encodeURIComponent(customSub.url)}&sub_label=${encodeURIComponent(customSub.label || 'Custom')}`;
            }
            return url;
        }
    },
    {
        id: 'multiembed',
        name: 'Server 2 (MultiEmbed - High Asian Compatibility)',
        badge: 'TMDB & Regional Streaming',
        supportsTv: true,
        supportsStartAt: false,
        usesTmdb: true,
        getMovieUrl: (id, startAt = 0, tmdbId = null) => {
            if (tmdbId) return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1`;
            return `https://multiembed.mov/?video_id=${id}`;
        },
        getTvUrl: (id, season, episode, startAt = 0, tmdbId = null) => {
            if (tmdbId) return `https://multiembed.mov/?video_id=${tmdbId}&tmdb=1&s=${season}&e=${episode}`;
            return `https://multiembed.mov/?video_id=${id}&s=${season}&e=${episode}`;
        }
    },
    {
        id: 'embedsu',
        name: 'Server 3 (EmbedSU - Fast Cloud)',
        badge: 'Zero Ads / TMDB Ready',
        supportsTv: true,
        supportsStartAt: false,
        usesTmdb: true,
        getMovieUrl: (id, startAt = 0, tmdbId = null) => {
            const playId = tmdbId || id;
            return `https://embed.su/embed/movie/${playId}`;
        },
        getTvUrl: (id, season, episode, startAt = 0, tmdbId = null) => {
            const playId = tmdbId || id;
            return `https://embed.su/embed/tv/${playId}/${season}/${episode}`;
        }
    },
    {
        id: 'videasy-ultra',
        name: 'Server 4 (Videasy 1080p/4K Ultra - Auto-Sync Sub)',
        badge: '1080p/4K • Auto-Sync',
        supportsTv: true,
        supportsStartAt: true,
        supportsSubInject: false,
        usesTmdb: true,
        requiresTmdb: true,
        getMovieUrl: (id, startAt = 0, tmdbId = null) => {
            if (tmdbId) {
                let url = `https://player.videasy.net/movie/${tmdbId}?color=e50914`;
                if (startAt > 5) url += `&progress=${Math.floor(startAt)}`;
                return url;
            }
            // Fallback to VidFast 1080p Auto-Sync if only IMDb ID is available
            let fb = `https://vidfast.pro/movie/${id}?autoPlay=true&theme=e50914`;
            if (startAt > 5) fb += `&startAt=${Math.floor(startAt)}`;
            return fb;
        },
        getTvUrl: (id, season, episode, startAt = 0, tmdbId = null) => {
            if (tmdbId) {
                let url = `https://player.videasy.net/tv/${tmdbId}/${season}/${episode}?color=e50914&nextEpisode=true&autoplayEpisode=true`;
                if (startAt > 5) url += `&progress=${Math.floor(startAt)}`;
                return url;
            }
            let fb = `https://vidfast.pro/tv/${id}/${season}/${episode}?autoPlay=true&theme=e50914`;
            if (startAt > 5) fb += `&startAt=${Math.floor(startAt)}`;
            return fb;
        }
    },
    {
        id: 'vidfast-pro',
        name: 'Server 5 (VidFast 1080p Pro - Auto-Sync Sub)',
        badge: '1080p • Auto-Sync',
        supportsTv: true,
        supportsStartAt: true,
        supportsSubInject: true,
        usesTmdb: true,
        getMovieUrl: (id, startAt = 0, tmdbId = null, customSub = null) => {
            const playId = tmdbId || id;
            let url = `https://vidfast.pro/movie/${playId}?autoPlay=true&theme=e50914`;
            if (startAt > 5) url += `&startAt=${Math.floor(startAt)}`;
            if (customSub && customSub.url) {
                url += `&sub_file=${encodeURIComponent(customSub.url)}&sub_label=${encodeURIComponent(customSub.label || 'Malay')}`;
            }
            return url;
        },
        getTvUrl: (id, season, episode, startAt = 0, tmdbId = null, customSub = null) => {
            const playId = tmdbId || id;
            let url = `https://vidfast.pro/tv/${playId}/${season}/${episode}?autoPlay=true&theme=e50914&nextButton=true`;
            if (startAt > 5) url += `&startAt=${Math.floor(startAt)}`;
            if (customSub && customSub.url) {
                url += `&sub_file=${encodeURIComponent(customSub.url)}&sub_label=${encodeURIComponent(customSub.label || 'Malay')}`;
            }
            return url;
        }
    },
    {
        id: 'vidsrc-cc',
        name: 'Server 6 (VidSrc CC - Auto Subtitles)',
        badge: 'Auto Subtitles',
        supportsTv: true,
        supportsStartAt: false,
        usesTmdb: true,
        getMovieUrl: (id, startAt = 0, tmdbId = null) => {
            const playId = tmdbId || id;
            return `https://vidsrc.cc/v2/embed/movie/${playId}?autoPlay=true`;
        },
        getTvUrl: (id, season, episode, startAt = 0, tmdbId = null) => {
            const playId = tmdbId || id;
            return `https://vidsrc.cc/v2/embed/tv/${playId}/${season}/${episode}?autoPlay=true`;
        }
    },
    {
        id: '2embed',
        name: 'Server 7 (2Embed Ultra - TV Series Ready)',
        badge: 'High Reliability',
        supportsTv: true,
        supportsStartAt: false,
        usesTmdb: true,
        getMovieUrl: (id, startAt = 0, tmdbId = null) => {
            const playId = tmdbId || id;
            return `https://2embed.skin/embed/${playId}`;
        },
        getTvUrl: (id, season, episode, startAt = 0, tmdbId = null) => {
            const playId = tmdbId || id;
            return `https://2embed.skin/embedtv/${playId}&s=${season}&e=${episode}`;
        }
    },
    {
        id: 'vidsrc-su',
        name: 'Server 8 (VidSrc SU - Backup 1080p)',
        badge: 'Backup 1080p',
        supportsTv: true,
        supportsStartAt: false,
        supportsSubInject: true,
        usesTmdb: false,
        startupBufferSec: 2.5,
        getMovieUrl: (id, startAt = 0, tmdbId = null, customSub = null) => {
            let url = `https://vidsrc.su/embed/movie/${id}`;
            if (customSub && customSub.url) {
                url += `?sub_file=${encodeURIComponent(customSub.url)}&sub_label=${encodeURIComponent(customSub.label || 'Malay')}`;
            }
            return url;
        },
        getTvUrl: (id, season, episode, startAt = 0, tmdbId = null, customSub = null) => {
            let url = `https://vidsrc.su/embed/tv/${id}/${season}/${episode}`;
            if (customSub && customSub.url) {
                url += `?sub_file=${encodeURIComponent(customSub.url)}&sub_label=${encodeURIComponent(customSub.label || 'Malay')}`;
            }
            return url;
        }
    },
    {
        id: 'smashystream',
        name: 'Server 8 (SmashyStream)',
        badge: 'High Speed',
        supportsTv: true,
        supportsStartAt: false,
        usesTmdb: true,
        getMovieUrl: (id, startAt = 0, tmdbId = null) => {
            const playId = tmdbId || id;
            return `https://player.smashy.stream/movie/${playId}`;
        },
        getTvUrl: (id, season, episode, startAt = 0, tmdbId = null) => {
            const playId = tmdbId || id;
            return `https://player.smashy.stream/tv/${playId}?s=${season}&e=${episode}`;
        }
    },
    {
        id: 'vidsrc-in',
        name: 'Server 9 (VidSrc In)',
        badge: 'Alternative',
        supportsTv: true,
        getMovieUrl: (id) => `https://vidsrc.in/embed/movie?imdb=${id}`,
        getTvUrl: (id, season, episode) => `https://vidsrc.in/embed/tv?imdb=${id}&season=${season}&episode=${episode}`
    }
];

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { STREAM_SERVERS };
}
