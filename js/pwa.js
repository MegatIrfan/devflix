/**
 * DevFlix PWA helper
 * - Registers the service worker (offline shell + installability)
 * - Shows an "Install App" button when the browser allows installing (Android/Chrome/Edge/desktop)
 * - Shows "Add to Home Screen" instructions on iPhone / iPad Safari
 * - Opens the view requested by manifest shortcuts (?view=movies|series|watchlist)
 */
(function () {
    'use strict';

    let deferredPrompt = null;

    const isStandalone = () =>
        (window.matchMedia && (window.matchMedia('(display-mode: standalone)').matches ||
                               window.matchMedia('(display-mode: fullscreen)').matches)) ||
        window.navigator.standalone === true;

    const isIOS = () => {
        const ua = navigator.userAgent || '';
        // iPadOS 13+ reports as Mac with touch support
        return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    };

    // 1. Service worker
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js', { scope: './' }).catch((err) => {
                console.warn('[DevFlix PWA] Service worker registration failed:', err);
            });
        });
    }

    // 2. Install UI
    function toast(msg) {
        if (window.netflixApp && typeof window.netflixApp.showToast === 'function') {
            window.netflixApp.showToast(msg);
        }
    }

    function getInstallButtons() {
        return document.querySelectorAll('[data-pwa-install]');
    }

    function setInstallVisible(visible) {
        getInstallButtons().forEach((btn) => btn.classList.toggle('hidden', !visible));
    }

    function showIOSHint() {
        if (document.getElementById('pwa-ios-hint')) return;
        const hint = document.createElement('div');
        hint.id = 'pwa-ios-hint';
        hint.className = 'pwa-ios-hint';
        hint.setAttribute('role', 'dialog');
        hint.innerHTML = `
            <div>
                <b>Install DevFlix di iPhone / iPad</b><br>
                Tekan butang <b>Share</b>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
                di Safari, kemudian pilih <b>"Add to Home Screen"</b>.
            </div>
            <button class="pwa-ios-hint-close" aria-label="Tutup">✕</button>`;
        hint.querySelector('.pwa-ios-hint-close').onclick = () => hint.remove();
        document.body.appendChild(hint);
        setTimeout(() => hint.remove(), 15000);
    }

    async function handleInstallClick(e) {
        if (e) { e.preventDefault(); e.stopPropagation(); }
        if (deferredPrompt) {
            deferredPrompt.prompt();
            try {
                const choice = await deferredPrompt.userChoice;
                if (choice && choice.outcome === 'accepted') {
                    setInstallVisible(false);
                }
            } catch (err) {}
            deferredPrompt = null;
            return;
        }
        if (isIOS()) {
            showIOSHint();
            return;
        }
        toast('Guna menu browser → "Install app" / "Add to Home screen"');
    }

    function injectInstallButtons() {
        const navActions = document.querySelector('.nav-right-actions');
        if (navActions && !navActions.querySelector('[data-pwa-install]')) {
            const btn = document.createElement('button');
            btn.className = 'nav-action-pill pwa-install-btn hidden';
            btn.id = 'pwa-install-btn';
            btn.title = 'Install DevFlix App';
            btn.setAttribute('data-pwa-install', '');
            btn.innerHTML = `
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                <span class="nav-action-label">Install App</span>`;
            btn.addEventListener('click', handleInstallClick);
            navActions.insertBefore(btn, navActions.firstChild);
        }

        const dropdown = document.getElementById('nav-profile-dropdown');
        if (dropdown && !dropdown.querySelector('[data-pwa-install]')) {
            const item = document.createElement('button');
            item.className = 'profile-menu-item hidden';
            item.setAttribute('data-pwa-install', '');
            item.innerHTML = '<span>📲 Install DevFlix App</span>';
            item.addEventListener('click', handleInstallClick);
            dropdown.appendChild(item);
        }
    }

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        if (!isStandalone()) setInstallVisible(true);
    });

    window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        setInstallVisible(false);
        toast('✓ DevFlix berjaya di-install!');
    });

    // 3. Manifest shortcut deep links (?view=...)
    function openShortcutView() {
        try {
            const view = new URLSearchParams(location.search).get('view');
            if (!view) return;
            const allowed = ['home', 'movies', 'series', 'watchlist', 'atoz', 'malaysia'];
            if (allowed.indexOf(view) === -1) return;
            let tries = 0;
            const timer = setInterval(() => {
                tries++;
                if (window.netflixApp && typeof window.netflixApp.navigateToView === 'function') {
                    clearInterval(timer);
                    window.netflixApp.navigateToView(view);
                } else if (tries > 40) {
                    clearInterval(timer);
                }
            }, 150);
        } catch (e) {}
    }

    document.addEventListener('DOMContentLoaded', () => {
        injectInstallButtons();
        if (!isStandalone()) {
            if (deferredPrompt || isIOS()) setInstallVisible(true);
        }
        if (isStandalone()) document.documentElement.classList.add('is-pwa');
        openShortcutView();
    });
})();
