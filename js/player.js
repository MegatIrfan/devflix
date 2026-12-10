/**
 * CineStream TV - Seamless Netflix Video Player Controller
 * Plays movies and series automatically in background without exposing raw IDs
 */

// Cross-Browser Smart TV Fullscreen Helper (WebKit, Tizen, WebOS, Android TV, Standard)
window.devflixFullscreen = {
    getElement() {
        return (
            document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.webkitCurrentFullScreenElement ||
            document.mozFullScreenElement ||
            document.msFullscreenElement ||
            null
        );
    },
    isActive() {
        return Boolean(
            this.getElement() ||
            document.webkitIsFullScreen ||
            document.mozFullScreen
        );
    },
    lockLandscapeOnMobile() {
        try {
            const isPhone = window.matchMedia &&
                window.matchMedia('(pointer: coarse)').matches &&
                Math.min(window.innerWidth, window.innerHeight) < 768;
            if (isPhone && screen.orientation && typeof screen.orientation.lock === 'function') {
                screen.orientation.lock('landscape').catch(() => {});
            }
        } catch (e) {}
    },
    enter(targetEl, force = false) {
        const el = targetEl || document.documentElement;
        if (!el) return Promise.reject(new Error('No fullscreen target'));
        if (!force && this.getElement() === el) return Promise.resolve();
        try {
            if (el.requestFullscreen) {
                return el.requestFullscreen({ navigationUI: 'hide' })
                    .catch(() => el.requestFullscreen())
                    .then(() => { this.lockLandscapeOnMobile(); });
            } else if (el.webkitRequestFullscreen) {
                el.webkitRequestFullscreen();
                return new Promise((resolve, reject) => {
                    setTimeout(() => {
                        if (this.getElement() === el) {
                            this.lockLandscapeOnMobile();
                            resolve();
                        } else {
                            reject(new Error('webkitFullscreen blocked'));
                        }
                    }, 150);
                });
            } else if (el.mozRequestFullScreen) {
                el.mozRequestFullScreen();
                return Promise.resolve();
            } else if (el.msRequestFullscreen) {
                el.msRequestFullscreen();
                return Promise.resolve();
            }
            return Promise.reject(new Error('Fullscreen API unavailable'));
        } catch (e) {
            return Promise.reject(e);
        }
    },
    exit() {
        try {
            if (document.exitFullscreen) {
                const p = document.exitFullscreen();
                if (p && typeof p.catch === 'function') p.catch(() => {});
            } else if (document.webkitExitFullscreen) {
                document.webkitExitFullscreen();
            } else if (document.webkitCancelFullScreen) {
                document.webkitCancelFullScreen();
            } else if (document.mozCancelFullScreen) {
                document.mozCancelFullScreen();
            } else if (document.msExitFullscreen) {
                document.msExitFullscreen();
            }
        } catch (e) {}
        try {
            if (screen.orientation && typeof screen.orientation.unlock === 'function') {
                screen.orientation.unlock();
            }
        } catch (e) {}
    },
    toggle(targetEl) {
        const el = targetEl || document.documentElement;
        if (this.isActive()) {
            this.exit();
        } else {
            this.enter(el, true).catch(() => {});
        }
    }
};

class NetflixPlayer {
    constructor() {
        this.currentMedia = null;
        this.currentServerIndex = 0;
        this.servers = STREAM_SERVERS;
        this.historyKey = 'netflix_tv_history';
        this.progressKey = 'devflix_playback_progress_v2';
        this.lastKnownTime = 0;
        this.videoClockAnchor = 0;
        this.videoAnchorPerfNow = performance.now();
        this.isVideoPaused = true;
        this.waitingForFirstIframePlay = true;
        this.iframePlayStartTimer = null;
        this.hasLivePostMessageSync = false;
        this.subtitleDelay = 0; // +delay = later, -delay = earlier (VLC convention)
        this.fpsModeIndex = 0;  // 0: 1.0x, 1: 25/23.976, 2: 23.976/25
        this.fpsModes = [
            { label: 'FPS: Normal', ratio: 1.0 },
            { label: 'FPS: 25→24', ratio: 25 / 23.976 },
            { label: 'FPS: 24→25', ratio: 23.976 / 25 }
        ];
        this.activeSubtitle = null; // { url, label, lang }
        this.availableSubtitles = [];
        this.parsedCues = []; // In-player subtitle cues
        this.subtitleTimer = null;
        this.barHideTimer = null;
        this.wasFullscreenBeforePlay = false;
        this.pushedHistoryState = false;

        this.init();
    }

    init() {
        this.playerView = document.getElementById('tv-player');
        this.playerTopBar = document.getElementById('player-tv-bar');
        this.topWakeZone = document.getElementById('player-top-wake-zone');
        this.wakePill = document.getElementById('player-wake-pill');
        this.hideBarBtn = document.getElementById('player-hide-bar-btn');
        this.playerIframe = document.getElementById('player-screen-iframe');
        this.playerTitle = document.getElementById('player-title-display');
        this.playerSubtitle = document.getElementById('player-episode-display');
        this.backNav = document.getElementById('player-back-nav');
        this.serverSelect = document.getElementById('player-server-select');
        this.nextServerBtn = document.getElementById('player-next-server-btn');
        this.tvEpControls = document.getElementById('tv-ep-controls');
        this.seasonSelect = document.getElementById('player-season-select');
        this.episodeSelect = document.getElementById('player-episode-select');
        this.nextEpBtn = document.getElementById('player-next-ep-btn');
        this.fullscreenBtn = document.getElementById('player-fullscreen-btn');
        this.fullscreenLabel = document.getElementById('player-fs-label');
        this.adShieldBadge = document.getElementById('adshield-status');
        this.subSyncToggleBtn = document.getElementById('player-sub-sync-toggle-btn');
        this.subSyncBar = document.getElementById('player-sub-sync-bar');
        this.subFsPrompt = document.getElementById('player-sub-fs-prompt');
        this.subFsPromptTimer = null;
        this._upgradingFullscreen = false;
        this._wasDocFullscreen = false;
        this._exitingFullscreen = false;
        this._exitAttempts = 0;
        this._fsResetTimer = null;

        this.populateServerOptions();
        this.bindEvents();
        this.setupCrossDomainProgressTracker();
        this.setupSubtitleModal();
        this.setupSubtitleSyncControls();
    }

    showTopBar(autoHideMs = 4200) {
        if (this.playerTopBar) {
            this.playerTopBar.classList.remove('bar-hidden');
        }
        if (this.wakePill) {
            this.wakePill.classList.add('hidden');
        }
        this.scheduleTopBarHide(autoHideMs);
    }

    hideTopBar() {
        clearTimeout(this.barHideTimer);
        if (!this.isOpen()) return;
        const subModal = document.getElementById('player-subtitle-modal');
        if (subModal && !subModal.classList.contains('hidden')) return;

        if (this.playerTopBar) {
            this.playerTopBar.classList.add('bar-hidden');
        }
        if (this.wakePill) {
            this.wakePill.classList.remove('hidden');
        }
    }

    scheduleTopBarHide(delayMs = 4200) {
        clearTimeout(this.barHideTimer);
        if (!delayMs || delayMs <= 0) return;
        this.barHideTimer = setTimeout(() => {
            // Keep bar visible while user has a <select> dropdown focused/open
            const activeTag = document.activeElement ? document.activeElement.tagName : '';
            if (activeTag === 'SELECT') {
                this.scheduleTopBarHide(3500);
                return;
            }
            this.hideTopBar();
        }, delayMs);
    }

    syncFullscreenLabels() {
        const isFs = window.devflixFullscreen.isActive();
        if (this.fullscreenLabel) {
            this.fullscreenLabel.textContent = isFs ? 'Exit Full Screen' : 'Full Screen';
        }
        if (this.fullscreenBtn) {
            this.fullscreenBtn.classList.toggle('is-fs', isFs);
        }
        if (this.playerView) {
            this.playerView.classList.toggle('is-fullscreen', isFs);
        }
        const navFsText = document.getElementById('nav-fullscreen-text');
        const navFsBtn = document.getElementById('nav-fullscreen-btn');
        if (navFsText) {
            navFsText.textContent = isFs ? 'Exit Full' : 'Fullscreen';
        }
        if (navFsBtn) {
            navFsBtn.classList.toggle('active', isFs);
        }
    }

    setVideoClock(seconds, isPaused = this.isVideoPaused) {
        const clamped = Math.max(0, Number(seconds) || 0);
        this.videoClockAnchor = clamped;
        this.videoAnchorPerfNow = performance.now();
        this.lastKnownTime = clamped;
        this.isVideoPaused = Boolean(isPaused);
        this.refreshSyncBarReadout();
    }

    getCurrentVideoTime() {
        if (this.isVideoPaused) {
            return Math.max(0, this.videoClockAnchor);
        }
        const elapsedSec = (performance.now() - this.videoAnchorPerfNow) / 1000;
        // When locked to live postMessage updates (Server 1, Server 4 Videasy, Server 5 VidFast),
        // cap interpolation between ticks to 2.5s so pauses/buffering stalls never drift ahead!
        const safeElapsed = this.hasLivePostMessageSync ? Math.min(elapsedSec, 2.5) : elapsedSec;
        return Math.max(0, this.videoClockAnchor + safeElapsed);
    }

    getSubtitleLookupTime(rawVideoTime = this.getCurrentVideoTime()) {
        const fpsRatio = this.fpsModes[this.fpsModeIndex] ? this.fpsModes[this.fpsModeIndex].ratio : 1.0;
        return (rawVideoTime * fpsRatio) - this.subtitleDelay;
    }

    formatClockMMSS(totalSeconds) {
        const sec = Math.max(0, Math.floor(totalSeconds || 0));
        const hrs = Math.floor(sec / 3600);
        const mins = Math.floor((sec % 3600) / 60);
        const rem = sec % 60;
        if (hrs > 0) {
            return `${hrs}:${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
        }
        return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
    }

    extractTimeFromMediaData(mediaDataObj) {
        if (!mediaDataObj || typeof mediaDataObj !== 'object') return null;
        const entries = Object.values(mediaDataObj).filter(v => v && typeof v === 'object');
        if (entries.length === 0) return null;

        // Match current TMDB ID if known, otherwise pick most recently updated entry
        let target = null;
        if (this.currentMedia && this.currentMedia.tmdbId) {
            target = mediaDataObj[String(this.currentMedia.tmdbId)] ||
                     entries.find(item => String(item.id) === String(this.currentMedia.tmdbId));
        }
        if (!target) {
            entries.sort((a, b) => (Number(b.last_updated) || 0) - (Number(a.last_updated) || 0));
            target = entries[0];
        }
        if (!target) return null;

        if (this.currentMedia && this.currentMedia.type === 'series' && target.show_progress) {
            const epKey = `s${this.currentMedia.season || 1}e${this.currentMedia.episode || 1}`;
            const epData = target.show_progress[epKey];
            if (epData && epData.progress && typeof epData.progress.watched === 'number') {
                return epData.progress.watched;
            }
        }
        if (target.progress && typeof target.progress.watched === 'number') {
            return target.progress.watched;
        }
        return null;
    }

    toValidPlaybackSeconds(val) {
        if (val === null || val === undefined || val === '') return null;
        const num = typeof val === 'number' ? val : (typeof val === 'string' ? Number(val.trim()) : NaN);
        // Valid movie/episode timestamp is 0s .. 43200s (12 hours); rejects Unix epoch ms timestamps (> 1e9)
        if (typeof num === 'number' && !isNaN(num) && num >= 0 && num < 43200) {
            return num;
        }
        return null;
    }

    setupCrossDomainProgressTracker() {
        // Detect when user clicks Play inside cross-origin iframe on legacy non-postMessage servers (e.g. Server 8)
        window.addEventListener('blur', () => {
            if (!this.isOpen() || this.hasLivePostMessageSync) return;
            if (this.waitingForFirstIframePlay && document.activeElement === this.playerIframe) {
                this.waitingForFirstIframePlay = false;
                clearTimeout(this.iframePlayStartTimer);
                const server = this.servers[this.currentServerIndex] || {};
                const bufferDelayMs = ((typeof server.startupBufferSec === 'number' ? server.startupBufferSec : 3.0) * 1000);
                this.iframePlayStartTimer = setTimeout(() => {
                    if (!this.hasLivePostMessageSync && this.isOpen()) {
                        this.setVideoClock(0, false);
                        this.updateSubtitleOverlay(0);
                    }
                }, bufferDelayMs);
                this.refreshSyncBarReadout();
            }
        });

        // Track live playback time & play/pause state via embed postMessage APIs (Videasy, VidFast, VidLink, VidSrc, JWPlayer)
        window.addEventListener('message', (e) => {
            if (!this.isOpen()) return;
            try {
                let data = e.data;
                if (typeof data === 'string') {
                    const trimmed = data.trim();
                    if (trimmed === 'pause' || trimmed === 'paused') {
                        this.waitingForFirstIframePlay = false;
                        this.setVideoClock(this.getCurrentVideoTime(), true);
                        return;
                    }
                    if (trimmed === 'play' || trimmed === 'playing') {
                        this.waitingForFirstIframePlay = false;
                        this.setVideoClock(this.getCurrentVideoTime(), false);
                        return;
                    }
                    if (trimmed.startsWith('{')) {
                        try { data = JSON.parse(trimmed); } catch (err) { return; }
                    } else {
                        return;
                    }
                }
                if (!data || typeof data !== 'object') return;

                // 1. Handle VidSrc / VidLink / VidFast MEDIA_DATA progress broadcasts
                if ((data.type === 'MEDIA_DATA' || data.event === 'MEDIA_DATA') && data.data) {
                    const watchedTime = this.toValidPlaybackSeconds(this.extractTimeFromMediaData(data.data));
                    if (watchedTime !== null && watchedTime > 0) {
                        clearTimeout(this.iframePlayStartTimer);
                        this.hasLivePostMessageSync = true;
                        this.waitingForFirstIframePlay = false;
                        this.setVideoClock(watchedTime, false);
                        if (this.currentMedia && this.currentMedia.id && watchedTime > 3) {
                            this.savePlaybackProgress(this.currentMedia.id, Math.floor(watchedTime));
                        }
                        this.updateSubtitleOverlay(watchedTime);
                        return;
                    }
                }

                // 2. Handle PLAYER_EVENT / Videasy timestamp / VidFast / VidLink / JWPlayer
                const rawEvt = String(
                    data.event ||
                    (data.data && (data.data.event || data.data.player_status)) ||
                    data.player_status ||
                    ''
                ).toLowerCase();

                if (rawEvt === 'pause' || rawEvt === 'paused') {
                    this.waitingForFirstIframePlay = false;
                    this.setVideoClock(this.getCurrentVideoTime(), true);
                } else if (rawEvt === 'play' || rawEvt === 'playing') {
                    clearTimeout(this.iframePlayStartTimer);
                    this.waitingForFirstIframePlay = false;
                    this.setVideoClock(this.getCurrentVideoTime(), false);
                }

                const candidates = [
                    data.currentTime,
                    data.timestamp,
                    data.time,
                    data.position,
                    data.data && data.data.currentTime,
                    data.data && data.data.timestamp,
                    data.data && data.data.time,
                    data.data && data.data.data && data.data.data.currentTime,
                    data.info && data.info.currentTime,
                    data.detail && data.detail.currentTime
                ];

                let validTime = null;
                for (const c of candidates) {
                    const parsed = this.toValidPlaybackSeconds(c);
                    if (parsed !== null) {
                        validTime = parsed;
                        break;
                    }
                }

                if (validTime !== null && (validTime > 0 || rawEvt === 'timeupdate' || rawEvt === 'seeked')) {
                    clearTimeout(this.iframePlayStartTimer);
                    this.hasLivePostMessageSync = true;
                    this.waitingForFirstIframePlay = false;

                    let pausedState = false;
                    if (rawEvt === 'pause' || rawEvt === 'paused') {
                        pausedState = true;
                    } else if (!rawEvt && this.lastRawPostMsgTime !== undefined && Math.abs(validTime - this.lastRawPostMsgTime) < 0.02) {
                        // Identical consecutive timestamp from flat progress broadcast indicates paused/buffering state
                        pausedState = true;
                    }
                    this.lastRawPostMsgTime = validTime;

                    this.setVideoClock(validTime, pausedState);

                    if (this.currentMedia && this.currentMedia.id && validTime > 3) {
                        this.savePlaybackProgress(this.currentMedia.id, Math.floor(validTime));
                    }
                    this.updateSubtitleOverlay(validTime);
                }
            } catch (err) {}
        });
    }

    updateSubtitleOverlay(rawVideoTime = this.getCurrentVideoTime()) {
        if (!this.parsedCues || this.parsedCues.length === 0) return;
        const overlay = document.getElementById('player-subtitle-overlay');
        const textElem = document.getElementById('player-subtitle-text');
        if (!overlay || !textElem) return;

        const lookupTime = this.getSubtitleLookupTime(rawVideoTime);
        const currentCue = this.parsedCues.find(c => lookupTime >= c.start && lookupTime <= c.end);
        if (currentCue) {
            if (textElem.innerHTML !== currentCue.text) {
                textElem.innerHTML = currentCue.text;
            }
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.add('hidden');
        }
    }

    startLocalSubtitleTimer() {
        if (this.subtitleTimer) clearInterval(this.subtitleTimer);
        // Zero-drift 200ms high-precision wall-clock ticker (never falls behind on 1GB RAM TV!)
        this.subtitleTimer = setInterval(() => {
            if (this.parsedCues && this.parsedCues.length > 0 && this.isOpen()) {
                const nowSec = this.getCurrentVideoTime();
                this.lastKnownTime = nowSec;
                this.updateSubtitleOverlay(nowSec);
                this.refreshSyncBarReadout(nowSec);
            }
        }, 200);
    }

    stopLocalSubtitleTimer() {
        if (this.subtitleTimer) {
            clearInterval(this.subtitleTimer);
            this.subtitleTimer = null;
        }
    }

    setupSubtitleSyncControls() {
        const bind = (id, fn) => {
            const el = document.getElementById(id);
            if (el) {
                el.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    fn();
                };
            }
        };

        if (this.subSyncToggleBtn) {
            this.subSyncToggleBtn.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                if (this.subSyncBar) {
                    this.subSyncBar.classList.toggle('hidden');
                    this.refreshSyncBarReadout();
                }
            };
        }

        bind('sub-sync-close-btn', () => this.subSyncBar?.classList.add('hidden'));
        bind('sub-reset-zero-btn', () => {
            clearTimeout(this.iframePlayStartTimer);
            this.waitingForFirstIframePlay = false;
            this.subtitleDelay = 0;
            this.setVideoClock(0, false);
            this.updateSubtitleOverlay(0);
        });
        bind('sub-offset-minus5', () => this.adjustSubtitleDelay(-5.0));
        bind('sub-offset-minus05', () => this.adjustSubtitleDelay(-0.5));
        bind('sub-offset-plus05', () => this.adjustSubtitleDelay(0.5));
        bind('sub-offset-plus5', () => this.adjustSubtitleDelay(5.0));
        bind('sub-prev-cue-btn', () => this.snapToAdjacentCue(-1));
        bind('sub-next-cue-btn', () => this.snapToAdjacentCue(1));

        // Instant 1-Click Dialogue Picker: select the exact sentence spoken right now to lock 100% sync!
        const cuePicker = document.getElementById('sub-cue-picker');
        if (cuePicker) {
            const highlightNearestCue = () => {
                if (!this.parsedCues || this.parsedCues.length === 0) return;
                const lookup = this.getSubtitleLookupTime();
                let idx = this.parsedCues.findIndex(c => c.end >= lookup);
                if (idx === -1) idx = this.parsedCues.length - 1;
                cuePicker.value = String(idx);
            };
            cuePicker.addEventListener('mousedown', highlightNearestCue);
            cuePicker.addEventListener('focus', highlightNearestCue);
            cuePicker.addEventListener('change', (e) => {
                const idx = parseInt(e.target.value, 10);
                if (isNaN(idx) || !this.parsedCues[idx]) return;
                clearTimeout(this.iframePlayStartTimer);
                this.waitingForFirstIframePlay = false;
                const targetCue = this.parsedCues[idx];
                if (this.hasLivePostMessageSync) {
                    const curVideo = this.getCurrentVideoTime();
                    const fpsRatio = this.fpsModes[this.fpsModeIndex] ? this.fpsModes[this.fpsModeIndex].ratio : 1.0;
                    this.subtitleDelay = Math.round(((curVideo * fpsRatio) - (targetCue.start + 0.1)) * 10) / 10;
                } else {
                    // On non-postMessage servers like Server 4, jump clock directly to that dialogue line!
                    this.subtitleDelay = 0;
                    this.setVideoClock(targetCue.start + 0.1, false);
                }
                this.refreshSyncBarReadout();
                this.updateSubtitleOverlay();
            });
        }

        bind('sub-pause-clock-btn', () => {
            clearTimeout(this.iframePlayStartTimer);
            this.waitingForFirstIframePlay = false;
            this.setVideoClock(this.getCurrentVideoTime(), !this.isVideoPaused);
            this.updateSubtitleOverlay();
        });

        bind('sub-jump-time-btn', () => {
            const curFormatted = this.formatClockMMSS(this.getCurrentVideoTime());
            const input = window.prompt('Masukkan masa video sekarang pada player (contoh: 14:30 atau 1:05:20):', curFormatted);
            if (!input) return;
            const parts = input.trim().split(':').map(n => parseFloat(n) || 0);
            let totalSec = 0;
            if (parts.length === 3) {
                totalSec = parts[0] * 3600 + parts[1] * 60 + parts[2];
            } else if (parts.length === 2) {
                totalSec = parts[0] * 60 + parts[1];
            } else if (parts.length === 1) {
                totalSec = parts[0];
            }
            clearTimeout(this.iframePlayStartTimer);
            this.waitingForFirstIframePlay = false;
            this.subtitleDelay = 0;
            this.setVideoClock(totalSec, false);
            this.updateSubtitleOverlay();
        });

        bind('sub-fps-fix-btn', () => {
            const curVideo = this.getCurrentVideoTime();
            const curLookup = this.getSubtitleLookupTime(curVideo);
            this.fpsModeIndex = (this.fpsModeIndex + 1) % this.fpsModes.length;
            const newRatio = this.fpsModes[this.fpsModeIndex].ratio;
            // Preserve current subtitle position while changing FPS rate so it doesn't jump
            this.subtitleDelay = (curVideo * newRatio) - curLookup;
            this.refreshSyncBarReadout(curVideo);
            this.updateSubtitleOverlay(curVideo);
        });

        // Keyboard shortcuts '[' (-0.5s) and ']' (+0.5s) when focus is outside iframe
        window.addEventListener('keydown', (e) => {
            if (!this.isOpen() || !this.parsedCues || this.parsedCues.length === 0) return;
            if (document.activeElement && ['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;
            if (e.key === '[') {
                e.preventDefault();
                this.adjustSubtitleDelay(-0.5);
                this.subSyncBar?.classList.remove('hidden');
            } else if (e.key === ']') {
                e.preventDefault();
                this.adjustSubtitleDelay(0.5);
                this.subSyncBar?.classList.remove('hidden');
            }
        });
    }

    adjustSubtitleDelay(deltaSec) {
        this.subtitleDelay = Math.round((this.subtitleDelay + deltaSec) * 10) / 10;
        this.refreshSyncBarReadout();
        this.updateSubtitleOverlay();
    }

    snapToAdjacentCue(direction) {
        if (!this.parsedCues || this.parsedCues.length === 0) return;
        clearTimeout(this.iframePlayStartTimer);
        this.waitingForFirstIframePlay = false;

        const curVideo = this.getCurrentVideoTime();
        const lookup = this.getSubtitleLookupTime(curVideo);
        const fpsRatio = this.fpsModes[this.fpsModeIndex] ? this.fpsModes[this.fpsModeIndex].ratio : 1.0;

        let idx = this.parsedCues.findIndex(c => lookup >= c.start && lookup <= c.end);
        if (idx === -1) {
            idx = this.parsedCues.findIndex(c => c.start > lookup);
            if (idx === -1) idx = this.parsedCues.length - 1;
            else if (direction < 0) idx = Math.max(0, idx - 1);
        } else {
            idx = Math.max(0, Math.min(this.parsedCues.length - 1, idx + direction));
        }

        const targetCue = this.parsedCues[idx];
        if (!targetCue) return;

        if (this.hasLivePostMessageSync) {
            this.subtitleDelay = Math.round(((curVideo * fpsRatio) - (targetCue.start + 0.1)) * 10) / 10;
            this.isVideoPaused = false;
        } else {
            this.subtitleDelay = 0;
            this.setVideoClock(targetCue.start + 0.1, false);
        }

        const cuePicker = document.getElementById('sub-cue-picker');
        if (cuePicker) cuePicker.value = String(idx);

        this.refreshSyncBarReadout();
        this.updateSubtitleOverlay();
    }

    refreshSyncBarReadout(rawVideoTime = this.getCurrentVideoTime()) {
        const statusBadge = document.getElementById('sub-sync-status-badge');
        if (statusBadge) {
            if (this.hasLivePostMessageSync) {
                statusBadge.textContent = '🟢 Auto-Sync:';
                statusBadge.style.color = '#46d369';
            } else if (this.waitingForFirstIframePlay) {
                statusBadge.textContent = '⏸ Klik Play Video:';
                statusBadge.style.color = '#fde047';
            } else {
                statusBadge.textContent = '⏱️ Sync:';
                statusBadge.style.color = '#46d369';
            }
        }
        const offsetEl = document.getElementById('sub-offset-display');
        if (offsetEl) {
            const sign = this.subtitleDelay > 0 ? '+' : '';
            offsetEl.textContent = `${sign}${this.subtitleDelay.toFixed(1)}s`;
        }
        const clockEl = document.getElementById('sub-jump-time-btn');
        if (clockEl) {
            clockEl.textContent = this.formatClockMMSS(rawVideoTime);
        }
        const pauseEl = document.getElementById('sub-pause-clock-btn');
        if (pauseEl) {
            pauseEl.textContent = this.isVideoPaused ? '▶ Play Sub' : '⏸ Pause';
        }
        const fpsEl = document.getElementById('sub-fps-fix-btn');
        if (fpsEl && this.fpsModes[this.fpsModeIndex]) {
            fpsEl.textContent = this.fpsModes[this.fpsModeIndex].label;
        }
    }

    disableCustomSubtitle() {
        this.stopLocalSubtitleTimer();
        this.parsedCues = [];
        this.activeSubtitle = null;
        this.subtitleDelay = 0;
        this.fpsModeIndex = 0;
        const subOverlay = document.getElementById('player-subtitle-overlay');
        if (subOverlay) subOverlay.classList.add('hidden');
        if (this.subSyncBar) this.subSyncBar.classList.add('hidden');
        if (this.subSyncToggleBtn) this.subSyncToggleBtn.classList.add('hidden');
        const disableBtn = document.getElementById('sub-disable-btn');
        if (disableBtn) disableBtn.classList.add('hidden');
        this.setSubtitleButtonState(null);
    }

    setSubtitleButtonState(lang) {
        const subBtn = document.getElementById('player-subtitle-search-btn');
        if (!subBtn) return;
        const label = document.getElementById('player-sub-btn-label');
        if (label) label.textContent = lang ? `Sub: ${String(lang).toUpperCase()}` : 'Subtitles';
        subBtn.classList.toggle('is-active', Boolean(lang));
        subBtn.style.background = '';
        subBtn.style.color = '';
        subBtn.style.fontWeight = '';
    }

    savePlaybackProgress(id, seconds) {
        if (!id || seconds <= 0) return;
        try {
            const raw = localStorage.getItem(this.progressKey);
            const map = raw ? JSON.parse(raw) : {};
            map[id] = { time: Math.floor(seconds), updatedAt: Date.now() };
            localStorage.setItem(this.progressKey, JSON.stringify(map));
        } catch (e) {}
    }

    getPlaybackProgress(id) {
        if (!id) return 0;
        try {
            const raw = localStorage.getItem(this.progressKey);
            if (!raw) return 0;
            const map = JSON.parse(raw);
            return map[id] ? (map[id].time || 0) : 0;
        } catch (e) {
            return 0;
        }
    }

    populateServerOptions() {
        if (!this.serverSelect) return;
        this.serverSelect.innerHTML = '';
        this.servers.forEach((server, index) => {
            const opt = document.createElement('option');
            opt.value = index;
            opt.textContent = `${server.name} (${server.badge})`;
            if (index === this.currentServerIndex) opt.selected = true;
            this.serverSelect.appendChild(opt);
        });
    }

    bindEvents() {
        // Back navigation button (click or Enter on TV remote)
        if (this.backNav) {
            this.backNav.onclick = () => this.close();
            this.backNav.onkeydown = (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.close();
                }
            };
        }

        // Hide bar button for instant 100% pure cinema screen
        if (this.hideBarBtn) {
            this.hideBarBtn.onclick = (e) => {
                e.stopPropagation();
                this.hideTopBar();
            };
        }

        // Wake top bar via subtle corner pill or top-edge cursor hover on Smart TV
        if (this.wakePill) {
            this.wakePill.onclick = (e) => {
                e.stopPropagation();
                this.showTopBar(5000);
                this.nextServerBtn?.focus();
            };
        }
        if (this.topWakeZone) {
            this.topWakeZone.onmouseenter = () => this.showTopBar(4500);
            this.topWakeZone.onclick = () => this.showTopBar(5000);
        }
        if (this.playerTopBar) {
            this.playerTopBar.onmousemove = () => this.scheduleTopBarHide(4500);
            this.playerTopBar.onfocusin = () => this.scheduleTopBarHide(5500);
        }

        // Smart TV Remote Back / Escape / Tizen Return / WebOS Back handling
        window.addEventListener('keydown', (e) => {
            if (!this.isOpen()) return;
            const isBackKey = (
                e.key === 'Escape' ||
                e.key === 'GoBack' ||
                e.key === 'BrowserBack' ||
                e.keyCode === 4 ||
                e.keyCode === 10009 ||
                e.keyCode === 461
            );

            if (isBackKey) {
                const subModal = document.getElementById('player-subtitle-modal');
                if (subModal && !subModal.classList.contains('hidden')) {
                    e.preventDefault();
                    subModal.classList.add('hidden');
                    return;
                }
                if (e.key === 'Escape' && window.devflixFullscreen.isActive()) {
                    e.preventDefault();
                    window.devflixFullscreen.exit();
                    return;
                }
                e.preventDefault();
                this.close();
            } else if (this.playerTopBar && this.playerTopBar.classList.contains('bar-hidden')) {
                // Any D-Pad key outside iframe wakes the control bar
                if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter'].includes(e.key)) {
                    this.showTopBar(5000);
                }
            }
        });

        // Intercept browser Back button (Smart TV remote hardware Back button) so it closes player instead of exiting DevFlix
        window.addEventListener('popstate', () => {
            if (this.isOpen()) {
                this.pushedHistoryState = false;
                this.close(true);
            }
        });

        // Server switcher dropdown
        if (this.serverSelect) {
            this.serverSelect.addEventListener('change', (e) => {
                this.currentServerIndex = parseInt(e.target.value, 10);
                this.loadIframe();
                this.scheduleTopBarHide(3500);
            });
        }

        // Quick Next Server button
        if (this.nextServerBtn) {
            this.nextServerBtn.onclick = () => {
                this.currentServerIndex = (this.currentServerIndex + 1) % this.servers.length;
                if (this.serverSelect) this.serverSelect.value = this.currentServerIndex;
                this.loadIframe();
                this.scheduleTopBarHide(3500);
            };
        }

        // Season change
        if (this.seasonSelect) {
            this.seasonSelect.addEventListener('change', (e) => {
                const season = parseInt(e.target.value, 10);
                this.updateEpisodesDropdown(season);
                this.playEpisode(season, 1);
                this.scheduleTopBarHide(3500);
            });
        }

        // Episode change
        if (this.episodeSelect) {
            this.episodeSelect.addEventListener('change', (e) => {
                const ep = parseInt(e.target.value, 10);
                const season = parseInt(this.seasonSelect.value, 10) || 1;
                this.playEpisode(season, ep);
                this.scheduleTopBarHide(3500);
            });
        }

        // Next Episode Button
        if (this.nextEpBtn) {
            this.nextEpBtn.onclick = () => {
                const curEp = this.currentMedia.episode || 1;
                const curSeason = this.currentMedia.season || 1;
                this.playEpisode(curSeason, curEp + 1);
                this.scheduleTopBarHide(3500);
            };
        }

        // Cross-Browser Fullscreen Toggle (uses documentElement so Smart TV WebViews never fail on div/iframe)
        if (this.fullscreenBtn) {
            this.fullscreenBtn.onclick = (e) => {
                e.stopPropagation();
                this.hideSubFullscreenPrompt();
                this._upgradingFullscreen = false;
                if (window.devflixFullscreen.isActive()) {
                    this.startFullscreenExit();
                } else {
                    this._exitingFullscreen = false;
                    window.devflixFullscreen.enter(document.documentElement, true).catch(() => {});
                }
                this.hideTopBar();
            };
        }

        // 1-tap Fullscreen + Subtitle prompt buttons
        const subFsBtn = document.getElementById('sub-fs-prompt-btn');
        const subFsClose = document.getElementById('sub-fs-prompt-close');
        if (subFsBtn) {
            subFsBtn.onclick = (e) => {
                e.stopPropagation();
                this.hideSubFullscreenPrompt();
                this._exitingFullscreen = false;
                this._upgradingFullscreen = false;
                window.devflixFullscreen.enter(document.documentElement, true).catch(() => {});
                this.hideTopBar();
            };
        }
        if (subFsClose) {
            subFsClose.onclick = (e) => {
                e.stopPropagation();
                this.hideSubFullscreenPrompt();
            };
        }

        // Register only ONE fullscreenchange event so Chromium doesn't fire both standard + webkit twice
        if ('onfullscreenchange' in document) {
            document.addEventListener('fullscreenchange', () => this.handleFullscreenChange());
        } else if ('onwebkitfullscreenchange' in document) {
            document.addEventListener('webkitfullscreenchange', () => this.handleFullscreenChange());
        } else if ('onmozfullscreenchange' in document) {
            document.addEventListener('mozfullscreenchange', () => this.handleFullscreenChange());
        }
    }

    startFullscreenExit() {
        clearTimeout(this._fsResetTimer);
        this._exitingFullscreen = true;
        this._exitAttempts = 1;
        this._wasDocFullscreen = false;
        this._upgradingFullscreen = false;
        window.devflixFullscreen.exit();
        // Safety reset so stale flags can never block future fullscreen entries
        this._fsResetTimer = setTimeout(() => {
            this._exitingFullscreen = false;
            this._upgradingFullscreen = false;
            this._exitAttempts = 0;
        }, 600);
    }

    handleFullscreenChange() {
        this.syncFullscreenLabels();
        const fsEl = window.devflixFullscreen.getElement();

        // If we are draining a nested fullscreen stack (e.g. [html, iframe] -> [html] -> []),
        // keep exiting until completely out of fullscreen (max 3 pops).
        if (this._exitingFullscreen) {
            if (fsEl && this._exitAttempts < 3) {
                this._exitAttempts++;
                window.devflixFullscreen.exit();
            } else {
                clearTimeout(this._fsResetTimer);
                this._exitingFullscreen = false;
                this._exitAttempts = 0;
                this._wasDocFullscreen = Boolean(fsEl && fsEl !== this.playerIframe);
                this._upgradingFullscreen = false;
            }
            return;
        }

        // If user was ALREADY in DevFlix document fullscreen and clicked the video iframe's
        // fullscreen button expecting to exit, drain the entire fullscreen stack cleanly!
        if (fsEl && this.playerIframe && fsEl === this.playerIframe && this._wasDocFullscreen) {
            this.hideSubFullscreenPrompt();
            this.startFullscreenExit();
            return;
        }

        // When user clicks fullscreen inside the video iframe while custom subtitles are active,
        // the browser hides all parent overlays. Automatically upgrade to document fullscreen so
        // subtitles stay visible; if blocked by browser gesture policy, show a 1-tap prompt.
        if (
            fsEl &&
            this.playerIframe &&
            fsEl === this.playerIframe &&
            this.isOpen() &&
            this.parsedCues &&
            this.parsedCues.length > 0 &&
            !this._upgradingFullscreen
        ) {
            this._upgradingFullscreen = true;
            window.devflixFullscreen.enter(document.documentElement, true)
                .then(() => {
                    this._upgradingFullscreen = false;
                    this._wasDocFullscreen = true;
                    this.hideSubFullscreenPrompt();
                    this.hideTopBar();
                })
                .catch(() => {
                    this._upgradingFullscreen = false;
                    this.startFullscreenExit();
                    this.showSubFullscreenPrompt();
                });
            return;
        }

        this._wasDocFullscreen = Boolean(fsEl && fsEl !== this.playerIframe);

        if (fsEl && fsEl !== this.playerIframe) {
            this.hideSubFullscreenPrompt();
        }

        if (!fsEl) {
            clearTimeout(this._fsResetTimer);
            this._exitingFullscreen = false;
            this._upgradingFullscreen = false;
            this._exitAttempts = 0;
            try {
                if (screen.orientation && typeof screen.orientation.unlock === 'function') {
                    screen.orientation.unlock();
                }
            } catch (e) {}
        }
    }

    showSubFullscreenPrompt() {
        if (!this.subFsPrompt) return;
        clearTimeout(this.subFsPromptTimer);
        this.subFsPrompt.classList.remove('hidden');
        this.showTopBar(6000);
        this.subFsPromptTimer = setTimeout(() => {
            this.hideSubFullscreenPrompt();
        }, 10000);
    }

    hideSubFullscreenPrompt() {
        clearTimeout(this.subFsPromptTimer);
        if (this.subFsPrompt) {
            this.subFsPrompt.classList.add('hidden');
        }
    }

    isOpen() {
        return this.playerView && !this.playerView.classList.contains('hidden');
    }

    /**
     * Start playing selected movie or show
     */
    play(media) {
        if (!media) return;

        // Free background YouTube iframes & modals immediately to save RAM
        if (window.netflixApp) {
            if (typeof window.netflixApp.stopBackgroundVideo === 'function') {
                window.netflixApp.stopBackgroundVideo();
            }
            if (typeof window.netflixApp.closeTrailerModal === 'function') {
                window.netflixApp.closeTrailerModal();
            }
        }
        const infoModal = document.getElementById('info-modal');
        if (infoModal) infoModal.classList.add('hidden');

        // Reset subtitle button state for newly opened media
        this.disableCustomSubtitle();

        this.currentMedia = {
            id: media.id,
            tmdbId: media.moviedb_id || media.tmdbId || null,
            type: media.type === 'series' || media.type === 'tv' ? 'series' : 'movie',
            title: media.title,
            poster: media.poster,
            year: media.year,
            season: media.season || 1,
            episode: media.episode || 1,
            seriesInfo: media.seriesInfo || null
        };

        // Resume from saved playback timestamp
        const savedTime = this.getPlaybackProgress(this.currentMedia.id);
        this.lastKnownTime = savedTime || 0;

        if (this.playerTitle) {
            this.playerTitle.textContent = this.currentMedia.title;
        }

        // Setup TV series controls if show
        if (this.currentMedia.type === 'series') {
            if (this.tvEpControls) this.tvEpControls.classList.remove('hidden');
            this.setupTvControls();
        } else {
            if (this.tvEpControls) this.tvEpControls.classList.add('hidden');
            if (this.playerSubtitle) {
                this.playerSubtitle.textContent = `${this.currentMedia.year || ''} • Ultra HD 4K`;
            }
        }

        // Show fullscreen player view synchronously first so Smart TV auto-fullscreen stays inside user click gesture!
        if (this.playerView) {
            this.wasFullscreenBeforePlay = window.devflixFullscreen.isActive();
            this.playerView.classList.remove('hidden');
            document.body.classList.add('player-active');
            document.body.style.overflow = 'hidden';

            if (!this.pushedHistoryState) {
                try {
                    history.pushState({ devflixPlayer: true }, '');
                    this.pushedHistoryState = true;
                } catch (e) {}
            }

            if (!this.wasFullscreenBeforePlay && window.netflixApp && (window.netflixApp.isTVDevice || window.netflixApp.isLiteMode)) {
                window.devflixFullscreen.enter(document.documentElement);
            }

            this.syncFullscreenLabels();
            this.showTopBar(3800);
        }

        this.tmdbResolveAttempted = false;
        this.loadIframe();
        this.saveToHistory();
    }

    async resolveTmdbIdIfNeeded(reloadAfter = false) {
        if (!this.currentMedia || this.currentMedia.tmdbId || !this.currentMedia.id) return;
        this.tmdbResolveAttempted = true;
        const rawId = String(this.currentMedia.id).trim();

        // If ID is already numeric, it is already a TMDB ID
        if (/^\d+$/.test(rawId)) {
            this.currentMedia.tmdbId = rawId;
            return;
        }

        const type = this.currentMedia.type === 'series' ? 'series' : 'movie';
        try {
            // 1. Primary: Cinemeta metadata (returns moviedb_id for almost all titles)
            const res = await fetch(`https://v3-cinemeta.strem.io/meta/${type}/${encodeURIComponent(rawId)}.json`);
            if (res.ok) {
                const data = await res.json();
                if (data && data.meta && (data.meta.moviedb_id || data.meta.tmdbId)) {
                    this.currentMedia.tmdbId = data.meta.moviedb_id || data.meta.tmdbId;
                }
            }
        } catch (e) {
            console.warn('Cinemeta TMDB resolution notice:', e);
        }

        // 2. Fallback: Wikidata SPARQL (maps IMDb P345 -> TMDB Movie P4947 / TV P4985 with zero API key)
        if (!this.currentMedia.tmdbId && /^tt\d+$/i.test(rawId)) {
            try {
                const prop = type === 'series' ? 'wdt:P4985' : 'wdt:P4947';
                const sparql = `SELECT ?tmdb WHERE { ?item wdt:P345 "${rawId}" ; ${prop} ?tmdb . } LIMIT 1`;
                const wdRes = await fetch(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`, {
                    headers: { 'Accept': 'application/sparql-results+json' }
                });
                if (wdRes.ok) {
                    const wdData = await wdRes.json();
                    const bindings = wdData && wdData.results && wdData.results.bindings;
                    if (bindings && bindings[0] && bindings[0].tmdb && bindings[0].tmdb.value) {
                        this.currentMedia.tmdbId = bindings[0].tmdb.value;
                    }
                }
            } catch (e) {
                console.warn('Wikidata TMDB resolution notice:', e);
            }
        }

        if (reloadAfter && this.currentMedia.tmdbId) {
            const activeServer = this.servers[this.currentServerIndex];
            if (activeServer && activeServer.usesTmdb) {
                this.loadIframe();
            }
        }
    }

    async setupTvControls() {
        const id = this.currentMedia.id;

        // Render initial basic fallback seasons
        this.renderSeasonOptions([1, 2, 3, 4]);
        this.updateEpisodesDropdown(this.currentMedia.season);
        this.updateSubtitleText();

        try {
            // Fetch live Cinemeta episode index for accurate seasons and playable episodes
            const res = await fetch(`https://v3-cinemeta.strem.io/meta/series/${encodeURIComponent(id)}.json`);
            if (res.ok) {
                const data = await res.json();
                if (data && data.meta && Array.isArray(data.meta.videos) && data.meta.videos.length > 0) {
                    const validVideos = data.meta.videos.filter(v => typeof v.season === 'number' && v.season > 0);
                    const seasonsSet = new Set(validVideos.map(v => v.season));
                    const seasons = Array.from(seasonsSet).sort((a, b) => a - b);

                    this.currentMedia.seriesInfo = {
                        videos: validVideos,
                        seasons: seasons
                    };

                    this.renderSeasonOptions(seasons.length > 0 ? seasons : [1]);
                    this.updateEpisodesDropdown(this.currentMedia.season);
                    this.updateSubtitleText();
                }
            }
        } catch (e) {
            console.warn('Cinemeta series episodes fetch notice:', e);
        }
    }

    renderSeasonOptions(seasons) {
        if (!this.seasonSelect) return;
        this.seasonSelect.innerHTML = '';
        seasons.forEach(s => {
            const opt = document.createElement('option');
            opt.value = s;
            opt.textContent = `Season ${s}`;
            if (s === this.currentMedia.season) opt.selected = true;
            this.seasonSelect.appendChild(opt);
        });
    }

    updateEpisodesDropdown(season) {
        if (!this.episodeSelect) return;
        this.episodeSelect.innerHTML = '';

        if (this.currentMedia.seriesInfo && this.currentMedia.seriesInfo.videos) {
            const epList = this.currentMedia.seriesInfo.videos
                .filter(v => v.season === season)
                .sort((a, b) => a.episode - b.episode);

            if (epList.length > 0) {
                epList.forEach(ep => {
                    const opt = document.createElement('option');
                    opt.value = ep.episode;
                    const cleanTitle = ep.title && !ep.title.toLowerCase().includes('undefined') ? ep.title : `Episode ${ep.episode}`;
                    opt.textContent = `Ep ${ep.episode}: ${cleanTitle}`;
                    if (ep.episode === this.currentMedia.episode) opt.selected = true;
                    this.episodeSelect.appendChild(opt);
                });
                return;
            }
        }

        // Default conservative fallback
        const maxEpisodes = 10;
        for (let ep = 1; ep <= maxEpisodes; ep++) {
            const opt = document.createElement('option');
            opt.value = ep;
            opt.textContent = `Episode ${ep}`;
            if (ep === this.currentMedia.episode) opt.selected = true;
            this.episodeSelect.appendChild(opt);
        }
    }

    updateSubtitleText() {
        if (!this.playerSubtitle) return;
        if (this.currentMedia.type === 'series') {
            this.playerSubtitle.textContent = `Season ${this.currentMedia.season} : Episode ${this.currentMedia.episode}`;
        }
    }

    playEpisode(season, episode) {
        this.currentMedia.season = season;
        this.currentMedia.episode = episode;
        this.lastKnownTime = 0;
        if (this.seasonSelect) this.seasonSelect.value = season;
        if (this.episodeSelect) this.episodeSelect.value = episode;
        this.updateSubtitleText();
        this.loadIframe();
        this.saveToHistory();
    }

    async loadIframe(injectedSub = null) {
        if (!this.playerIframe || !this.currentMedia) return;
        const server = this.servers[this.currentServerIndex];

        // If server requires TMDB ID (e.g. Server 4 Videasy 1080p/4K), resolve TMDB ID BEFORE loading iframe so it loads cleanly once!
        if (server.requiresTmdb && !this.currentMedia.tmdbId && !this.tmdbResolveAttempted) {
            await this.resolveTmdbIdIfNeeded(false);
        } else if (!this.currentMedia.tmdbId && !this.tmdbResolveAttempted) {
            this.resolveTmdbIdIfNeeded(true);
        }

        let streamUrl = '';
        const savedProgress = this.lastKnownTime > 5 ? Math.floor(this.lastKnownTime) : (this.getPlaybackProgress(this.currentMedia.id) || 0);
        const startAt = server.supportsStartAt ? savedProgress : 0;
        const tmdbId = this.currentMedia.tmdbId || null;

        if (this.currentMedia.type === 'series') {
            streamUrl = server.getTvUrl(this.currentMedia.id, this.currentMedia.season, this.currentMedia.episode, startAt, tmdbId, injectedSub);
        } else {
            streamUrl = server.getMovieUrl(this.currentMedia.id, startAt, tmdbId, injectedSub);
        }

        clearTimeout(this.iframePlayStartTimer);
        this.hasLivePostMessageSync = false;
        this.lastRawPostMsgTime = undefined;
        if (server.supportsStartAt) {
            this.waitingForFirstIframePlay = false;
            this.videoClockAnchor = Math.max(0, startAt);
            this.videoAnchorPerfNow = performance.now();
            this.lastKnownTime = Math.max(0, startAt);
            this.isVideoPaused = true; // Waits automatically for live postMessage timestamp tick!
        } else {
            this.waitingForFirstIframePlay = true;
            this.videoClockAnchor = 0;
            this.videoAnchorPerfNow = performance.now();
            this.lastKnownTime = 0;
            this.isVideoPaused = true;
        }
        this.refreshSyncBarReadout();

        // Completely remove any sandbox attribute so video embeds never throw "sandboxed frame" error
        this.playerIframe.removeAttribute('sandbox');

        this.playerIframe.src = streamUrl;
    }

    setupSubtitleModal() {
        const subBtn = document.getElementById('player-subtitle-search-btn');
        const modal = document.getElementById('player-subtitle-modal');
        const closeBtn = document.getElementById('close-sub-modal-btn');
        const langFilter = document.getElementById('sub-lang-filter');
        const searchInput = document.getElementById('sub-search-input');
        const externalBtn = document.getElementById('sub-open-external-btn');
        const localFileInput = document.getElementById('sub-local-file-input');
        const disableBtn = document.getElementById('sub-disable-btn');

        if (subBtn) {
            subBtn.onclick = (e) => {
                e.preventDefault();
                this.openSubtitleModal();
            };
        }

        if (closeBtn && modal) {
            closeBtn.onclick = () => modal.classList.add('hidden');
        }

        if (modal) {
            modal.onclick = (e) => {
                if (e.target === modal) modal.classList.add('hidden');
            };
        }

        if (langFilter) {
            langFilter.onchange = () => this.filterAndRenderSubtitles();
        }

        if (searchInput) {
            let timer = null;
            searchInput.oninput = () => {
                clearTimeout(timer);
                timer = setTimeout(() => this.filterAndRenderSubtitles(), 150);
            };
        }

        if (externalBtn) {
            externalBtn.onclick = () => {
                if (this.currentMedia && this.currentMedia.title) {
                    externalBtn.href = `https://subdl.com/search/${encodeURIComponent(this.currentMedia.title)}`;
                }
            };
        }

        if (localFileInput) {
            localFileInput.onchange = (e) => {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    const text = String(reader.result || '');
                    this.activateParsedSubtitles(text, { url: 'local:' + file.name, label: file.name, lang: 'SRT' });
                    if (modal) modal.classList.add('hidden');
                };
                reader.readAsText(file);
                localFileInput.value = '';
            };
        }

        if (disableBtn) {
            disableBtn.onclick = (e) => {
                e.preventDefault();
                this.disableCustomSubtitle();
                if (modal) modal.classList.add('hidden');
            };
        }
    }

    matchesLangCode(subLang, filterCode) {
        if (!filterCode || filterCode === 'all') return true;
        const raw = String(subLang || '').toLowerCase().trim();
        const aliases = {
            may: ['may', 'msa', 'ms', 'zsm', 'malay', 'melayu'],
            ind: ['ind', 'id', 'indonesian'],
            eng: ['eng', 'en', 'english'],
            zho: ['zho', 'chi', 'zh', 'zht', 'zhs', 'zt', 'zs'],
            jpn: ['jpn', 'ja'],
            kor: ['kor', 'ko'],
            spa: ['spa', 'es'],
            ara: ['ara', 'ar']
        };
        const group = aliases[filterCode] || [filterCode];
        return group.includes(raw);
    }

    async openSubtitleModal() {
        const modal = document.getElementById('player-subtitle-modal');
        const titleDisplay = document.getElementById('sub-modal-media-title');
        const listContainer = document.getElementById('sub-results-list');
        const externalBtn = document.getElementById('sub-open-external-btn');

        if (!modal || !this.currentMedia) return;
        modal.classList.remove('hidden');

        const epContext = this.currentMedia.type === 'series' 
            ? ` (S${this.currentMedia.season}:E${this.currentMedia.episode})` 
            : '';
        if (titleDisplay) {
            titleDisplay.textContent = `${this.currentMedia.title}${epContext}`;
        }
        if (externalBtn) {
            externalBtn.href = `https://subdl.com/search/${encodeURIComponent(this.currentMedia.title)}`;
        }

        if (listContainer) {
            listContainer.innerHTML = `
                <div style="text-align:center;color:var(--text-muted,#aaa);padding:2.5rem 1rem;">
                    <div style="display:inline-block;width:30px;height:30px;border:3px solid rgba(255,255,255,0.2);border-top-color:var(--accent-red,#e50914);border-radius:50%;animation:spin 1s linear infinite;margin-bottom:0.75rem;"></div>
                    <div>Mencari subtitle dari OpenSubtitles untuk <b>${this.currentMedia.title}</b>...</div>
                </div>
            `;
        }

        try {
            const s = this.currentMedia.season || 1;
            const ep = this.currentMedia.episode || 1;
            const mediaPath = this.currentMedia.type === 'series'
                ? `series/${encodeURIComponent(this.currentMedia.id)}:${s}:${ep}.json`
                : `movie/${encodeURIComponent(this.currentMedia.id)}.json`;

            const endpoints = [
                `https://opensubtitles-v3.strem.io/subtitles/${mediaPath}`,
                `https://opensubtitles.strem.io/stremio/v1/subtitles/${mediaPath}`
            ];

            let merged = [];
            const results = await Promise.allSettled(endpoints.map(url => fetch(url).then(r => r.ok ? r.json() : null)));
            results.forEach(r => {
                if (r.status === 'fulfilled' && r.value && Array.isArray(r.value.subtitles)) {
                    merged.push(...r.value.subtitles);
                }
            });

            // Deduplicate by URL
            const seenUrls = new Set();
            this.availableSubtitles = merged.filter(sub => {
                if (!sub || !sub.url || seenUrls.has(sub.url)) return false;
                seenUrls.add(sub.url);
                return true;
            });

            // Smart language auto-fallback: if default 'may' has 0 results, fall back to 'ind', 'eng', or 'all'
            const langFilter = document.getElementById('sub-lang-filter');
            if (langFilter && this.availableSubtitles.length > 0) {
                const currentVal = langFilter.value;
                if (currentVal !== 'all' && !this.availableSubtitles.some(s => this.matchesLangCode(s.lang, currentVal))) {
                    if (this.availableSubtitles.some(s => this.matchesLangCode(s.lang, 'may'))) langFilter.value = 'may';
                    else if (this.availableSubtitles.some(s => this.matchesLangCode(s.lang, 'ind'))) langFilter.value = 'ind';
                    else if (this.availableSubtitles.some(s => this.matchesLangCode(s.lang, 'eng'))) langFilter.value = 'eng';
                    else langFilter.value = 'all';
                }
            }

            this.filterAndRenderSubtitles();
        } catch (err) {
            if (listContainer) {
                listContainer.innerHTML = `
                    <div style="text-align:center;color:#ff8888;padding:2rem;">
                        <p>⚠️ Gagal berhubung dengan OpenSubtitles secara terus.</p>
                        <p style="font-size:0.85rem;color:var(--text-muted,#aaa);margin-top:0.5rem;">
                            Anda boleh klik ikon <b>CC</b> di dalam player video atau muat naik fail <b>📂 Upload .SRT</b>.
                        </p>
                    </div>
                `;
            }
        }
    }

    filterAndRenderSubtitles() {
        const listContainer = document.getElementById('sub-results-list');
        const langFilter = document.getElementById('sub-lang-filter');
        const searchInput = document.getElementById('sub-search-input');
        if (!listContainer) return;

        const targetLang = langFilter ? langFilter.value : 'all';
        const q = searchInput ? searchInput.value.toLowerCase().trim() : '';

        const langNameMap = {
            may: 'Malay (Bahasa Melayu)',
            msa: 'Malay (Bahasa Melayu)',
            ms: 'Malay (Bahasa Melayu)',
            zsm: 'Malay (Bahasa Melayu)',
            ind: 'Indonesian',
            id: 'Indonesian',
            eng: 'English',
            en: 'English',
            zho: 'Chinese',
            chi: 'Chinese',
            zh: 'Chinese',
            jpn: 'Japanese',
            kor: 'Korean',
            spa: 'Spanish',
            ara: 'Arabic',
            rus: 'Russian',
            fre: 'French',
            ger: 'German',
            ita: 'Italian',
            por: 'Portuguese',
            tur: 'Turkish',
            vie: 'Vietnamese',
            tha: 'Thai'
        };

        let matches = [...(this.availableSubtitles || [])];

        if (targetLang !== 'all') {
            matches = matches.filter(s => this.matchesLangCode(s.lang, targetLang));
        }

        if (q) {
            matches = matches.filter(s => {
                const langName = (langNameMap[s.lang] || s.lang || '').toLowerCase();
                const fn = (s.subtitleFileName || '').toLowerCase();
                const rn = (s.movieReleaseName || '').toLowerCase();
                return langName.includes(q) || fn.includes(q) || rn.includes(q);
            });
        }

        if (matches.length === 0) {
            listContainer.innerHTML = `
                <div style="text-align:center;color:var(--text-muted,#aaa);padding:2rem;">
                    Tiada fail subtitle dijumpai bagi bahasa ini.<br>
                    <small style="opacity:0.7;">Cuba tukar ke "Semua Bahasa" atau muat naik fail <b>📂 Upload .SRT</b>.</small>
                </div>
            `;
            return;
        }

        // Score & sort subtitles so WEB-DL / WEBRip + 23.976/24 FPS (matching Server 4 vidsrc.su) appear FIRST!
        const scoreSubtitleForStream = (sub) => {
            const name = `${sub.subtitleFileName || ''} ${sub.movieReleaseName || ''}`.toLowerCase();
            let score = 0;
            if (/web-dl|webdl|webrip|web\.dl|web\.rip|amzn|nf\.|netflix|atvp|dsnp|hmax/.test(name)) score += 30;
            else if (/\bweb\b/.test(name)) score += 20;
            if (/bluray|brrip|bdrip/.test(name)) score += 5;
            if (/cam|hdcam|ts|telesync|hdts|workprint/.test(name)) score -= 40;
            if (/extended|director.?s.?cut|unrated/.test(name)) score -= 18;

            const fps = Number(sub.fpsMilli) || 0;
            if (fps >= 23900 && fps <= 24100) score += 15; // Exact 23.976 / 24.0 FPS stream match
            else if (fps >= 24900 && fps <= 25100) score -= 15; // PAL 25 FPS often drifts on WEB streams

            return score;
        };

        matches.sort((a, b) => scoreSubtitleForStream(b) - scoreSubtitleForStream(a));

        listContainer.innerHTML = '';

        matches.slice(0, 50).forEach((sub, idx) => {
            const item = document.createElement('div');
            const subScore = scoreSubtitleForStream(sub);
            const isWebBestMatch = subScore >= 20;

            item.style.cssText = `
                display: flex;
                align-items: center;
                justify-content: space-between;
                background: ${isWebBestMatch ? 'rgba(70, 211, 105, 0.08)' : 'rgba(255, 255, 255, 0.05)'};
                border: 1px solid ${isWebBestMatch ? 'rgba(70, 211, 105, 0.35)' : 'rgba(255, 255, 255, 0.1)'};
                border-radius: 12px;
                padding: 0.75rem 1rem;
                gap: 0.75rem;
            `;

            const langTitle = langNameMap[String(sub.lang || '').toLowerCase()] || (sub.lang || 'SUB').toUpperCase();
            const fileName = sub.subtitleFileName || sub.movieReleaseName || sub.SubFileName || sub.file_name || `${this.currentMedia.title} (${langTitle}) #${idx + 1}`;
            const isCurrent = this.activeSubtitle && this.activeSubtitle.url === sub.url;
            const activeServer = this.servers[this.currentServerIndex] || {};

            item.innerHTML = `
                <div style="flex:1;overflow:hidden;">
                    <div style="display:flex;align-items:center;flex-wrap:wrap;gap:0.45rem;margin-bottom:0.25rem;">
                        <span style="font-size:0.73rem;font-weight:700;padding:2px 8px;border-radius:6px;background:${isCurrent ? '#46d369' : '#e50914'};color:#fff;text-transform:uppercase;">
                            ${sub.lang}
                        </span>
                        <span style="font-size:0.88rem;font-weight:600;color:#fff;">${langTitle}</span>
                        ${isWebBestMatch ? `<span style="font-size:0.7rem;font-weight:800;padding:2px 7px;border-radius:6px;background:rgba(70,211,105,0.2);color:#86efac;">⭐ Best Sync (WEB)</span>` : ''}
                        ${sub.fpsMilli ? `<span style="font-size:0.73rem;color:var(--text-muted,#888);">${(sub.fpsMilli/1000).toFixed(3).replace(/\.?0+$/,'')} FPS</span>` : ''}
                    </div>
                    <div style="font-size:0.78rem;color:var(--text-muted,#aaa);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">
                        ${fileName}
                    </div>
                </div>
                <div style="display:flex;gap:0.4rem;align-items:center;flex-wrap:wrap;justify-content:flex-end;">
                    ${activeServer.supportsSubInject ? `<button class="inject-sub-btn" title="Masukkan terus ke dalam menu CC Media Player" style="background:rgba(59,130,246,0.22);border:1px solid rgba(59,130,246,0.5);color:#93c5fd;font-weight:600;padding:0.45rem 0.7rem;border-radius:8px;font-size:0.78rem;cursor:pointer;">🎬 Ke Player</button>` : ''}
                    <button class="apply-sub-btn" style="background:${isCurrent ? '#46d369' : 'var(--accent-red,#e50914)'};border:none;color:#fff;font-weight:600;padding:0.45rem 0.9rem;border-radius:8px;font-size:0.8rem;cursor:pointer;">
                        ${isCurrent ? '✓ Digunakan' : 'Gunakan'}
                    </button>
                </div>
            `;

            const injectBtn = item.querySelector('.inject-sub-btn');
            if (injectBtn) {
                injectBtn.onclick = (e) => {
                    e.preventDefault();
                    this.disableCustomSubtitle();
                    const modal = document.getElementById('player-subtitle-modal');
                    if (modal) modal.classList.add('hidden');
                    this.loadIframe({ url: sub.url, label: langTitle });
                    if (window.netflixApp && typeof window.netflixApp.showToast === 'function') {
                        window.netflixApp.showToast(`🎬 Subtitle "${langTitle}" dimasukkan terus ke dalam Media Player!`);
                    }
                };
            }

            const applyBtn = item.querySelector('.apply-sub-btn');
            if (applyBtn) {
                applyBtn.onclick = (e) => {
                    e.preventDefault();
                    this.applyCustomSubtitle(sub, langTitle);
                };
            }

            listContainer.appendChild(item);
        });
    }

    populateCuePicker(cues) {
        const cuePicker = document.getElementById('sub-cue-picker');
        if (!cuePicker) return;
        cuePicker.innerHTML = '';
        const frag = document.createDocumentFragment();
        const placeholder = document.createElement('option');
        placeholder.value = '';
        placeholder.textContent = '🎯 Pilih Ayat Sekarang...';
        frag.appendChild(placeholder);

        cues.forEach((cue, idx) => {
            const opt = document.createElement('option');
            opt.value = String(idx);
            const cleanLine = cue.text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
            const shortText = cleanLine.length > 42 ? cleanLine.slice(0, 42) + '…' : cleanLine;
            opt.textContent = `[${this.formatClockMMSS(cue.start)}] ${shortText}`;
            frag.appendChild(opt);
        });
        cuePicker.appendChild(frag);
    }

    activateParsedSubtitles(rawText, metaInfo) {
        const cues = this.parseSRT(rawText);
        if (!cues || cues.length === 0) return;

        this.activeSubtitle = metaInfo;
        this.parsedCues = cues;
        this.subtitleDelay = 0;
        this.fpsModeIndex = 0;
        this.populateCuePicker(cues);

        this.setSubtitleButtonState(metaInfo.lang || 'ON');

        if (this.subSyncToggleBtn) this.subSyncToggleBtn.classList.remove('hidden');
        const disableBtn = document.getElementById('sub-disable-btn');
        if (disableBtn) disableBtn.classList.remove('hidden');

        // Only auto-open manual sync bar if server doesn't have automatic postMessage sync!
        if (this.hasLivePostMessageSync) {
            if (this.subSyncBar) this.subSyncBar.classList.add('hidden');
            if (window.netflixApp && typeof window.netflixApp.showToast === 'function') {
                window.netflixApp.showToast('🟢 Subtitle Auto-Sync Aktif!');
            }
        } else if (this.subSyncBar) {
            this.subSyncBar.classList.remove('hidden');
            this.refreshSyncBarReadout();
        }

        this.startLocalSubtitleTimer();
        this.updateSubtitleOverlay();
    }

    async applyCustomSubtitle(sub, langTitle) {
        // Close modal without resetting/black screening the video iframe
        const modal = document.getElementById('player-subtitle-modal');
        if (modal) modal.classList.add('hidden');

        // Fetch and parse subtitle cues for client-side overlay engine
        try {
            const resp = await fetch(sub.url);
            if (resp.ok) {
                const srtContent = await resp.text();
                this.activateParsedSubtitles(srtContent, {
                    url: sub.url,
                    label: langTitle,
                    lang: sub.lang
                });
            }
        } catch (e) {
            console.warn('Could not load SRT for live overlay:', e);
        }
    }

    parseSRT(data) {
        const cues = [];
        if (!data) return cues;
        const normalized = data
            .replace(/^\uFEFF/, '')
            .replace(/\r\n/g, '\n')
            .replace(/\r/g, '\n')
            .replace(/^WEBVTT[^\n]*\n+/i, '');
        const blocks = normalized.split(/\n\s*\n/);

        const parseTime = (timeStr) => {
            if (!timeStr) return 0;
            const clean = timeStr.trim().split(/\s+/)[0];
            const parts = clean.split(':');
            if (parts.length === 3) {
                const hrs = parseFloat(parts[0]) || 0;
                const mins = parseFloat(parts[1]) || 0;
                const secParts = parts[2].split(/[,.]/);
                const secs = parseFloat(secParts[0]) || 0;
                const millis = parseFloat((secParts[1] || '0').padEnd(3, '0').slice(0, 3)) / 1000;
                return (hrs * 3600) + (mins * 60) + secs + millis;
            } else if (parts.length === 2) {
                const mins = parseFloat(parts[0]) || 0;
                const secParts = parts[1].split(/[,.]/);
                const secs = parseFloat(secParts[0]) || 0;
                const millis = parseFloat((secParts[1] || '0').padEnd(3, '0').slice(0, 3)) / 1000;
                return (mins * 60) + secs + millis;
            }
            return 0;
        };

        for (const block of blocks) {
            const lines = block.trim().split('\n');
            if (lines.length >= 2) {
                const timeLineIndex = lines.findIndex(l => l.includes('-->'));
                if (timeLineIndex !== -1) {
                    const [startStr, endStr] = lines[timeLineIndex].split('-->');
                    const textLines = lines
                        .slice(timeLineIndex + 1)
                        .join('<br>')
                        .replace(/\{\\[^}]*\}/g, '') // Strip ASS override tags like {\an8}
                        .trim();
                    if (textLines) {
                        cues.push({
                            start: parseTime(startStr),
                            end: parseTime(endStr),
                            text: textLines
                        });
                    }
                }
            }
        }
        return cues;
    }

    close(fromPopState = false) {
        clearTimeout(this.barHideTimer);
        this.hideSubFullscreenPrompt();
        this.disableCustomSubtitle();
        if (this.wakePill) this.wakePill.classList.add('hidden');
        if (this.playerTopBar) this.playerTopBar.classList.remove('bar-hidden');

        if (this.playerIframe) {
            this.playerIframe.src = 'about:blank';
        }
        if (this.playerView) {
            this.playerView.classList.add('hidden');
            document.body.classList.remove('player-active');
            document.body.style.overflow = '';
        }

        // Only exit fullscreen if player auto-entered it AND not on a dedicated Smart TV where full-app mode is preferred
        if (!this.wasFullscreenBeforePlay && window.devflixFullscreen.isActive() && !(window.netflixApp && window.netflixApp.isTVDevice)) {
            window.devflixFullscreen.exit();
        }

        if (this.pushedHistoryState && !fromPopState) {
            this.pushedHistoryState = false;
            try { history.back(); } catch (e) {}
        }
    }

    saveToHistory() {
        if (!this.currentMedia) return;
        try {
            let history = JSON.parse(localStorage.getItem(this.historyKey) || '[]');
            history = history.filter(item => item.id !== this.currentMedia.id);
            history.unshift({
                id: this.currentMedia.id,
                type: this.currentMedia.type,
                title: this.currentMedia.title,
                poster: this.currentMedia.poster,
                year: this.currentMedia.year,
                season: this.currentMedia.season,
                episode: this.currentMedia.episode,
                timestamp: Date.now()
            });
            if (history.length > 20) history = history.slice(0, 20);
            localStorage.setItem(this.historyKey, JSON.stringify(history));
            window.dispatchEvent(new CustomEvent('netflix_history_changed'));
        } catch (e) {}
    }

    getHistory() {
        try {
            return JSON.parse(localStorage.getItem(this.historyKey) || '[]');
        } catch (e) {
            return [];
        }
    }
}

// Global player instance
window.netflixPlayer = null;
document.addEventListener('DOMContentLoaded', () => {
    window.netflixPlayer = new NetflixPlayer();
});
