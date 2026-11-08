/* ===================================================================
 * Portafolio de Jean Pool Huaman De La Cruz: main.js
 * Mantiene el patrón de módulos de la plantilla Hudson (StyleShout):
 * cada funcionalidad es una función ss* independiente que se inicializa
 * al final. Sin dependencias externas.
 * =================================================================== */

(function (html) {

    'use strict';

    /* configuración
     * ------------------------------------------------------ */
    const CONFIG = {
        email: 'jeanpool192021@gmail.com',
        // FormSubmit reenvía el formulario al correo sin servidor propio.
        // El primer envío llega como correo de activación (ver README).
        formEndpoint: 'https://formsubmit.co/ajax/jeanpool192021@gmail.com',
    };

    const PROJECT_NAMES = {
        petcare: 'PetCare',
        neurozen: 'NeuroZen',
        agrosmart: 'AgroSMART',
    };


    /* animación inicial del nombre
     * ------------------------------------------------------ */
    const ssIntro = function () {
        const start = () => html.classList.add('is-loaded');

        if (document.fonts && document.fonts.ready) {
            // espera a la tipografía para que la expansión ocurra con Archivo
            Promise.race([
                document.fonts.ready,
                new Promise(resolve => setTimeout(resolve, 1200)),
            ]).then(start);
        } else {
            start();
        }
    };


    /* cabecera: fondo al hacer scroll
     * ------------------------------------------------------ */
    const ssHeader = function () {
        const header = document.querySelector('[data-header]');
        if (!header) return;

        const update = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
        update();
        window.addEventListener('scroll', update, { passive: true });
    };


    /* menú móvil
     * ------------------------------------------------------ */
    const ssMobileMenu = function () {
        const toggle = document.querySelector('[data-menu-toggle]');
        const nav = document.querySelector('[data-nav]');
        const header = document.querySelector('[data-header]');
        if (!toggle || !nav) return;

        const label = toggle.querySelector('.u-sr-only');

        const setOpen = (open) => {
            toggle.setAttribute('aria-expanded', String(open));
            nav.classList.toggle('is-open', open);
            header.classList.toggle('menu-open', open);
            if (label) label.textContent = open ? 'Cerrar menú' : 'Abrir menú';
        };

        toggle.addEventListener('click', () => {
            setOpen(toggle.getAttribute('aria-expanded') !== 'true');
        });

        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => setOpen(false));
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && nav.classList.contains('is-open')) {
                setOpen(false);
                toggle.focus();
            }
        });

        window.matchMedia('(min-width: 1001px)').addEventListener('change', (e) => {
            if (e.matches) setOpen(false);
        });
    };


    /* resalta en el menú la sección visible
     * ------------------------------------------------------ */
    const ssScrollSpy = function () {
        const links = document.querySelectorAll('.site-nav a[href^="#"]');
        if (!links.length || !('IntersectionObserver' in window)) return;

        const byId = new Map();
        links.forEach(link => byId.set(link.getAttribute('href').slice(1), link));

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                links.forEach(l => l.removeAttribute('aria-current'));
                const active = byId.get(entry.target.id);
                if (active) active.setAttribute('aria-current', 'true');
            });
        }, { rootMargin: '-45% 0px -50% 0px' });

        document.querySelectorAll('[data-section]').forEach(section => observer.observe(section));
    };


    /* filtro de tecnologías por proyecto
     * ------------------------------------------------------ */
    const ssStackFilter = function () {
        const group = document.querySelector('[data-stack-filter]');
        const scope = document.getElementById('habilidades');
        if (!group || !scope) return;

        const buttons = group.querySelectorAll('[data-filter]');
        const items = scope.querySelectorAll('.stack li, .skills__extra li');
        const status = scope.querySelector('[data-stack-status]');

        const apply = (key) => {
            buttons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.filter === key)));

            if (key === 'all') {
                scope.classList.remove('is-filtering');
                items.forEach(li => li.classList.remove('is-match'));
                if (status) status.textContent = 'Mostrando todas las tecnologías.';
                return;
            }

            const matches = [];
            items.forEach(li => {
                const used = (li.dataset.used || '').split(' ');
                const isMatch = used.includes(key);
                li.classList.toggle('is-match', isMatch);
                if (isMatch) matches.push(li.textContent.trim());
            });
            scope.classList.add('is-filtering');
            if (status) status.textContent = `Tecnologías usadas en ${PROJECT_NAMES[key]}: ${matches.join(', ')}.`;
        };

        buttons.forEach(btn => btn.addEventListener('click', () => apply(btn.dataset.filter)));
    };


    /* detalle de proyectos con <dialog> nativo
     * ------------------------------------------------------ */
    const ssProjectDialogs = function () {
        const openers = document.querySelectorAll('[data-dialog-open]');

        openers.forEach(btn => {
            const dialog = document.getElementById(btn.dataset.dialogOpen);
            if (!dialog || typeof dialog.showModal !== 'function') return;

            btn.addEventListener('click', () => {
                dialog.showModal();
                html.style.overflow = 'hidden';
            });
        });

        document.querySelectorAll('dialog.dialog').forEach(dialog => {
            dialog.querySelectorAll('[data-dialog-close]').forEach(close => {
                close.addEventListener('click', () => dialog.close());
            });

            // clic fuera del contenido (en el fondo) cierra el diálogo
            dialog.addEventListener('click', (e) => {
                if (e.target === dialog) dialog.close();
            });

            // el foco vuelve al botón que lo abrió de forma nativa
            dialog.addEventListener('close', () => { html.style.overflow = ''; });
        });
    };


    /* toast reutilizable
     * ------------------------------------------------------ */
    const toastEl = document.querySelector('[data-toast]');
    let toastTimer;
    const showToast = function (message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2600);
    };


    /* copiar correo
     * ------------------------------------------------------ */
    const ssCopy = function () {
        const copyText = (text) => {
            if (navigator.clipboard && window.isSecureContext) {
                return navigator.clipboard.writeText(text);
            }
            // respaldo para file:// o contextos no seguros
            return new Promise((resolve, reject) => {
                const ta = document.createElement('textarea');
                ta.value = text;
                ta.setAttribute('readonly', '');
                ta.style.position = 'fixed';
                ta.style.opacity = '0';
                document.body.appendChild(ta);
                ta.select();
                const ok = document.execCommand('copy');
                document.body.removeChild(ta);
                ok ? resolve() : reject(new Error('copy failed'));
            });
        };

        document.querySelectorAll('[data-copy]').forEach(btn => {
            btn.addEventListener('click', () => {
                const value = btn.dataset.copy;
                copyText(value)
                    .then(() => showToast('Correo copiado'))
                    .catch(() => showToast(`No se pudo copiar. El correo es ${value}`));
            });
        });
    };


    /* formulario de contacto
     * ------------------------------------------------------ */
    const ssContactForm = function () {
        const form = document.querySelector('[data-contact-form]');
        if (!form) return;

        const submit = form.querySelector('[data-submit]');
        const status = form.querySelector('[data-form-status]');
        const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        const rules = {
            'f-name': v => v.trim().length >= 2 || 'Escribe tu nombre.',
            'f-email': v => emailRe.test(v.trim()) || 'Escribe un correo válido, por ejemplo nombre@dominio.com.',
            'f-message': v => v.trim().length >= 10 || 'El mensaje debe tener al menos 10 caracteres.',
        };

        const validateField = (input) => {
            const rule = rules[input.id];
            if (!rule) return true;
            const result = rule(input.value);
            const errorEl = form.querySelector(`[data-error-for="${input.id}"]`);
            const ok = result === true;
            input.setAttribute('aria-invalid', String(!ok));
            if (errorEl) errorEl.textContent = ok ? '' : result;
            return ok;
        };

        Object.keys(rules).forEach(id => {
            const input = form.querySelector('#' + id);
            input.addEventListener('blur', () => { if (input.value) validateField(input); });
            input.addEventListener('input', () => {
                if (input.getAttribute('aria-invalid') === 'true') validateField(input);
            });
        });

        const setStatus = (type, message) => {
            status.className = 'form__status' + (type ? ' is-' + type : '');
            status.innerHTML = '';
            if (typeof message === 'string') status.textContent = message;
            else if (message) status.appendChild(message);
        };

        const mailtoFallback = (data) => {
            const body = `${data.get('mensaje')}\n\n${data.get('nombre')} (${data.get('email')})`;
            const href = `mailto:${CONFIG.email}?subject=${encodeURIComponent('Contacto desde el portafolio')}&body=${encodeURIComponent(body)}`;
            const frag = document.createDocumentFragment();
            frag.append('No se pudo enviar el mensaje. ');
            const a = document.createElement('a');
            a.href = href;
            a.textContent = 'Envíalo desde tu correo';
            frag.append(a, ` o escribe a ${CONFIG.email}.`);
            return frag;
        };

        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const inputs = Object.keys(rules).map(id => form.querySelector('#' + id));
            const results = inputs.map(validateField);
            const firstInvalid = inputs[results.indexOf(false)];
            if (firstInvalid) {
                firstInvalid.focus();
                setStatus('error', 'Revisa los campos marcados.');
                return;
            }

            const data = new FormData(form);
            if (data.get('_honey')) return; // bot

            submit.disabled = true;
            submit.textContent = 'Enviando…';
            setStatus('', '');

            try {
                const res = await fetch(CONFIG.formEndpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify(Object.fromEntries(data)),
                });
                const json = await res.json().catch(() => ({}));
                if (!res.ok || String(json.success) === 'false') throw new Error(json.message || res.status);

                form.reset();
                inputs.forEach(i => i.removeAttribute('aria-invalid'));
                setStatus('success', 'Mensaje enviado. Te responderé a tu correo.');
            } catch (err) {
                setStatus('error', mailtoFallback(data));
            } finally {
                submit.disabled = false;
                submit.textContent = 'Enviar mensaje';
            }
        });
    };


    /* brillo que sigue al cursor en los paneles de vidrio
     * ------------------------------------------------------ */
    const ssGlow = function () {
        // solo con ratón o trackpad; en pantallas táctiles no aporta
        if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

        document.querySelectorAll('[data-glow]').forEach(panel => {
            panel.addEventListener('pointermove', (e) => {
                const r = panel.getBoundingClientRect();
                panel.style.setProperty('--mx', `${e.clientX - r.left}px`);
                panel.style.setProperty('--my', `${e.clientY - r.top}px`);
                panel.style.setProperty('--spot', '1');
            });
            panel.addEventListener('pointerleave', () => panel.style.setProperty('--spot', '0'));
        });
    };


    /* año del pie de página
     * ------------------------------------------------------ */
    const ssYear = function () {
        const el = document.querySelector('[data-year]');
        if (el) el.textContent = String(new Date().getFullYear());
    };


    /* inicialización
     * ------------------------------------------------------ */
    (function ssInit() {
        ssIntro();
        ssHeader();
        ssMobileMenu();
        ssScrollSpy();
        ssStackFilter();
        ssProjectDialogs();
        ssCopy();
        ssContactForm();
        ssGlow();
        ssYear();
    })();

})(document.documentElement);
