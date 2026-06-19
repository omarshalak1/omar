// ===== SHARED THEME & UI HELPERS =====
// Centralizes dark-mode handling (previously duplicated inline on every page),
// injects the floating theme toggle + back-to-top button, and prevents the
// flash of light theme on load for users who prefer dark mode.
(function () {
    'use strict';

    var STORAGE_KEY = 'yellowDayDarkMode';
    var root = document.documentElement;

    // Apply the saved preference as early as possible to avoid a flash.
    if (localStorage.getItem(STORAGE_KEY) === 'on') {
        root.classList.add('dark-mode');
    }

    function isDark() {
        return root.classList.contains('dark-mode');
    }

    function refreshToggleButtons() {
        var dark = isDark();
        document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
            btn.textContent = dark ? '☀️' : '🌙';
            var label = dark ? 'تفعيل الوضع النهاري' : 'تفعيل الوضع الليلي';
            btn.setAttribute('aria-label', label);
            btn.title = label;
            btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
        });
    }

    // Exposed globally so existing onclick="toggleDarkMode()" handlers keep working.
    window.toggleDarkMode = function () {
        var dark = !isDark();
        root.classList.toggle('dark-mode', dark);
        if (document.body) document.body.classList.toggle('dark-mode', dark);
        localStorage.setItem(STORAGE_KEY, dark ? 'on' : 'off');
        refreshToggleButtons();
    };

    function buildFloatingControls() {
        if (document.querySelector('[data-theme-toggle]')) {
            // A page already provides its own toggle button — just wire it up.
            refreshToggleButtons();
        } else {
            var toggle = document.createElement('button');
            toggle.className = 'dark-mode-toggle-main';
            toggle.type = 'button';
            toggle.setAttribute('data-theme-toggle', '');
            toggle.addEventListener('click', window.toggleDarkMode);
            document.body.appendChild(toggle);
            refreshToggleButtons();
        }

        // Back-to-top button (injected once, available site-wide).
        var toTop = document.createElement('button');
        toTop.className = 'back-to-top';
        toTop.type = 'button';
        toTop.innerHTML = '↑';
        toTop.setAttribute('aria-label', 'العودة إلى الأعلى');
        toTop.title = 'العودة إلى الأعلى';
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        document.body.appendChild(toTop);

        var ticking = false;
        window.addEventListener('scroll', function () {
            if (ticking) return;
            ticking = true;
            window.requestAnimationFrame(function () {
                toTop.classList.toggle('show', window.scrollY > 400);
                ticking = false;
            });
        }, { passive: true });
    }

    function onReady() {
        document.body.classList.toggle('dark-mode', isDark());
        buildFloatingControls();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', onReady);
    } else {
        onReady();
    }
})();
