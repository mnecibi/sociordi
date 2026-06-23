/**
 * SOCIORDI — JavaScript (vanilla)
 * Charge config.js, anime les compteurs, envoie le formulaire par e-mail.
 */

(function () {
    'use strict';

    const STORAGE_KEY = 'sociordi_donations';

    // ---------- Appliquer la configuration (config.js) ----------
    function initConfig() {
        const cfg = window.SOCIORDI_CONFIG;
        if (!cfg) return;

        const progressPct = cfg.goal > 0
            ? Math.min(100, Math.round((cfg.collected / cfg.goal) * 100))
            : 0;

        // Header — objectif et progression
        setText('goal-value', cfg.goal);
        setText('goal-value-meta', cfg.goal);
        setText('collected-value', cfg.collected);

        const progressFill = document.getElementById('progress-fill');
        const progressTrack = document.getElementById('progress-track');
        if (progressFill) {
            progressFill.dataset.progress = progressPct;
            requestAnimationFrame(function () {
                progressFill.style.width = progressPct + '%';
            });
        }
        if (progressTrack) {
            progressTrack.setAttribute('aria-valuenow', progressPct);
        }

        // Donateurs
        initDonors(cfg.donors);

        // Compteurs
        setCounterTarget('counter-collected', cfg.collected);
        setCounterTarget('counter-reconditioned', cfg.reconditioned);
        setCounterTarget('counter-helped', cfg.helped);
    }

    function initDonors(donors) {
        var list = document.getElementById('donors-list');
        if (!list || !donors || !donors.length) return;

        donors.forEach(function (d) {
            var li = document.createElement('li');
            var a = document.createElement('a');
            a.className = 'donor-link';
            a.href = d.url;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            a.textContent = d.name;
            li.appendChild(a);
            list.appendChild(li);
        });
    }

    function setText(id, value) {
        const el = document.getElementById(id);
        if (el) el.textContent = value;
    }

    function setCounterTarget(id, value) {
        const el = document.getElementById(id);
        if (el) el.dataset.target = value;
    }

    // ---------- Animation des compteurs ----------
    function animateCounter(element, target, duration) {
        const start = performance.now();

        function easeOutQuart(t) {
            return 1 - Math.pow(1 - t, 4);
        }

        function tick(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const value = Math.round(target * easeOutQuart(progress));
            element.textContent = value;
            if (progress < 1) {
                requestAnimationFrame(tick);
            } else {
                element.textContent = target;
            }
        }

        requestAnimationFrame(tick);
    }

    function initCounters() {
        const counters = document.querySelectorAll('.counter-value[data-target]');
        if (!counters.length) return;

        const observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (!entry.isIntersecting) return;
                    const el = entry.target;
                    if (el.dataset.animated === 'true') return;
                    el.dataset.animated = 'true';
                    const target = parseInt(el.dataset.target, 10) || 0;
                    animateCounter(el, target, 1500);
                    observer.unobserve(el);
                });
            },
            { threshold: 0.3 }
        );

        counters.forEach(function (el) {
            observer.observe(el);
        });
    }

    // ---------- Révélation au scroll ----------
    function initReveal() {
        const reveals = document.querySelectorAll('.reveal');
        if (!reveals.length) return;

        const observer = new IntersectionObserver(
            function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                    }
                });
            },
            { threshold: 0.15, rootMargin: '0px 0px 0px 0px' }
        );

        reveals.forEach(function (el) {
            observer.observe(el);
        });

        // Afficher immédiatement les sections déjà visibles à l'écran
        reveals.forEach(function (el) {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight && rect.bottom > 0) {
                el.classList.add('is-visible');
            }
        });

        const hero = document.querySelector('.hero.reveal');
        if (hero) hero.classList.add('is-visible');
    }

    // ---------- Validation téléphone (8 chiffres) ----------
    function initPhoneInput() {
        const phone = document.getElementById('phone');
        const hint = document.getElementById('phone-hint');
        if (!phone) return;

        phone.addEventListener('input', function () {
            phone.value = phone.value.replace(/\D/g, '').slice(0, 8);
            if (!hint) return;
            if (phone.value.length === 8) {
                hint.textContent = 'Numéro valide ✓';
                hint.classList.add('is-valid');
                hint.classList.remove('is-invalid');
            } else {
                hint.textContent = '8 chiffres requis (' + phone.value.length + '/8)';
                hint.classList.remove('is-valid');
                hint.classList.add('is-invalid');
            }
        });
    }

    // ---------- Enregistrement local (remplace le CSV serveur) ----------
    function saveDonationLocally(entry) {
        try {
            const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
            list.push(entry);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
        } catch (err) {
            console.warn('Impossible de sauvegarder localement.', err);
        }
    }

    // ---------- Afficher succès ou erreur ----------
    function showSuccess() {
        const panel = document.getElementById('success-panel');
        const form = document.getElementById('don-form-el');
        const error = document.getElementById('error-panel');

        if (error) error.hidden = true;
        if (panel) {
            panel.hidden = false;
            panel.classList.add('is-visible');
        }
        if (form) form.hidden = true;

        document.getElementById('don-form').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function showError() {
        const error = document.getElementById('error-panel');
        if (error) {
            error.hidden = false;
            error.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    }

    // ---------- Envoi du formulaire via mailto: ----------
    function initForm() {
        const form = document.getElementById('don-form-el');
        if (!form) return;

        form.addEventListener('submit', function (e) {
            e.preventDefault();

            const cfg = window.SOCIORDI_CONFIG || { email: '', emailSubject: 'Nouveau don SOCIORDI' };
            const name = document.getElementById('name').value.trim();
            const phone = document.getElementById('phone').value.replace(/\D/g, '');
            const typeInput = form.querySelector('input[name="type"]:checked');
            const type = typeInput ? typeInput.value : '';
            const typeLabel = type === 'entreprise' ? 'Entreprise' : 'Particulier';

            if (!name || name.length > 100 || !/^\d{8}$/.test(phone) || !type) {
                showError();
                return;
            }

            const body = 'Nom: ' + name + '\n'
                + 'Téléphone: ' + phone + '\n'
                + 'Type: ' + typeLabel;

            const mailtoUrl = 'mailto:' + encodeURIComponent(cfg.email)
                + '?subject=' + encodeURIComponent(cfg.emailSubject)
                + '&body=' + encodeURIComponent(body);

            const now = new Date();
            const date = now.getFullYear() + '-'
                + String(now.getMonth() + 1).padStart(2, '0') + '-'
                + String(now.getDate()).padStart(2, '0') + ' '
                + String(now.getHours()).padStart(2, '0') + ':'
                + String(now.getMinutes()).padStart(2, '0') + ':'
                + String(now.getSeconds()).padStart(2, '0');

            saveDonationLocally({ date: date, name: name, phone: phone, type: type });

            window.location.href = mailtoUrl;
            showSuccess();
        });
    }

    // ---------- Succès via URL (?success=1) pour compatibilité ----------
    function initSuccessFromUrl() {
        const params = new URLSearchParams(window.location.search);
        if (params.get('success') === '1') {
            showSuccess();
        }
    }

    // ---------- Démarrage ----------
    document.documentElement.classList.add('js');

    document.addEventListener('DOMContentLoaded', function () {
        initConfig();
        initCounters();
        initReveal();
        initPhoneInput();
        initForm();
        initSuccessFromUrl();
    });
})();
