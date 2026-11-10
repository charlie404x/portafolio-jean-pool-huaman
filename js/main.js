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

    const desktopMQ = window.matchMedia('(min-width: 1024px)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');


    /* cabecera: vidrio al hacer scroll, se oculta al bajar y vuelve al subir,
     * y barra de progreso de lectura
     * ------------------------------------------------------ */
    const ssHeader = function () {
        const header = document.querySelector('[data-header]');
        const progress = document.querySelector('[data-scroll-progress]');
        if (!header) return;

        let lastY = window.scrollY;
        let ticking = false;

        const update = () => {
            const y = window.scrollY;
            const max = document.documentElement.scrollHeight - window.innerHeight;

            header.classList.toggle('is-scrolled', y > 24);

            // solo se oculta tras pasar el hero y si no hay foco dentro
            const goingDown = y > lastY + 4;
            const goingUp = y < lastY - 4;
            if (goingDown && y > window.innerHeight * 0.6 && !header.contains(document.activeElement)) {
                header.classList.add('is-hidden');
            } else if (goingUp || y < 120) {
                header.classList.remove('is-hidden');
            }
            lastY = y;

            if (progress && max > 0) progress.style.setProperty('--progress', (y / max).toFixed(4));
            ticking = false;
        };

        update();
        window.addEventListener('scroll', () => {
            if (!ticking) { requestAnimationFrame(update); ticking = true; }
        }, { passive: true });

        header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
    };


    /* menú móvil: hoja a pantalla completa con foco contenido
     * ------------------------------------------------------ */
    const ssMobileMenu = function () {
        const toggle = document.querySelector('[data-menu-toggle]');
        const nav = document.querySelector('[data-nav]');
        const header = document.querySelector('[data-header]');
        const main = document.getElementById('main');
        const footer = document.querySelector('.site-footer');
        if (!toggle || !nav) return;

        const label = toggle.querySelector('[data-menu-label]');
        const isOpen = () => toggle.getAttribute('aria-expanded') === 'true';

        const setOpen = (open, { returnFocus = false } = {}) => {
            toggle.setAttribute('aria-expanded', String(open));
            nav.classList.toggle('is-open', open);
            header.classList.toggle('menu-open', open);
            html.style.overflow = open ? 'hidden' : '';
            [main, footer].forEach(el => { if (el) el.inert = open; });
            if (label) label.textContent = open ? 'Cerrar menú' : 'Abrir menú';
            if (open) {
                const first = nav.querySelector('a');
                if (first) setTimeout(() => first.focus(), 60);
            } else if (returnFocus) {
                toggle.focus();
            }
        };

        // en escritorio la navegación siempre es visible
        const syncMode = () => {
            if (desktopMQ.matches) {
                setOpen(false);
                nav.removeAttribute('aria-hidden');
            }
        };

        toggle.addEventListener('click', () => setOpen(!isOpen()));

        nav.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => { if (isOpen()) setOpen(false); });
        });

        document.addEventListener('keydown', (e) => {
            if (!isOpen()) return;
            if (e.key === 'Escape') {
                setOpen(false, { returnFocus: true });
                return;
            }
            // mantiene el foco entre la cabecera y el menú
            if (e.key === 'Tab') {
                const focusables = [...header.querySelectorAll('a[href], button:not([disabled])')]
                    .filter(el => el.offsetParent !== null);
                const first = focusables[0];
                const last = focusables[focusables.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });

        desktopMQ.addEventListener('change', syncMode);
        syncMode();
    };


    /* navegación activa: resalta la sección visible y mueve el indicador
     * ------------------------------------------------------ */
    const ssScrollSpy = function () {
        const list = document.querySelector('[data-nav-list]');
        const indicator = document.querySelector('[data-nav-indicator]');
        if (!list) return;

        const links = [...list.querySelectorAll('a[href^="#"]')];
        const byId = new Map(links.map(link => [link.getAttribute('href').slice(1), link]));
        let current = null;

        const moveIndicator = () => {
            if (!indicator) return;
            if (!current || !desktopMQ.matches) {
                indicator.style.setProperty('--ind-o', '0');
                return;
            }
            const navBox = indicator.parentElement.getBoundingClientRect();
            const box = current.getBoundingClientRect();
            indicator.style.setProperty('--ind-x', `${box.left - navBox.left}px`);
            indicator.style.setProperty('--ind-w', `${box.width}px`);
            indicator.style.setProperty('--ind-o', '1');
        };

        const setActive = (id) => {
            const link = byId.get(id) || null;
            if (link === current) return;
            links.forEach(l => l.removeAttribute('aria-current'));
            if (link) link.setAttribute('aria-current', 'true');
            current = link;
            moveIndicator();
        };

        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) setActive(entry.target.id);
                });
            }, { rootMargin: '-45% 0px -50% 0px' });
            document.querySelectorAll('[data-section]').forEach(section => observer.observe(section));
        }

        window.addEventListener('resize', moveIndicator, { passive: true });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(moveIndicator);
    };


    /* filtro de tecnologías por proyecto
     * ------------------------------------------------------ */
    const ssStackFilter = function () {
        const group = document.querySelector('[data-stack-filter]');
        const scope = document.getElementById('habilidades');
        if (!group || !scope) return;

        const buttons = group.querySelectorAll('[data-filter]');
        const items = scope.querySelectorAll('.tech, .tags li');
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


    /* detalle de proyectos y certificaciones con <dialog> nativo
     * ------------------------------------------------------ */
    const ssDialogs = function () {
        document.querySelectorAll('[data-dialog-open]').forEach(btn => {
            const dialog = document.getElementById(btn.dataset.dialogOpen);
            if (!dialog || typeof dialog.showModal !== 'function') return;

            btn.addEventListener('click', () => {
                dialog.showModal();
                html.style.overflow = 'hidden';
                const body = dialog.querySelector('.dialog__body');
                if (body) body.scrollTop = 0;
                document.dispatchEvent(new CustomEvent('dialog:open', { detail: dialog }));
            });
        });

        document.querySelectorAll('dialog.dialog').forEach(dialog => {
            dialog.querySelectorAll('[data-dialog-close]').forEach(close => {
                close.addEventListener('click', () => dialog.close());
            });

            // clic en el fondo (fuera del contenido) cierra el diálogo
            dialog.addEventListener('click', (e) => {
                if (e.target === dialog) dialog.close();
            });

            // el foco vuelve de forma nativa al botón que lo abrió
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
            const label = btn.querySelector('span');
            const original = label ? label.textContent : '';
            btn.addEventListener('click', () => {
                const value = btn.dataset.copy;
                copyText(value)
                    .then(() => {
                        showToast('Correo copiado');
                        if (label) {
                            label.textContent = 'Copiado';
                            setTimeout(() => { label.textContent = original; }, 1800);
                        }
                    })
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
        const submitLabel = form.querySelector('[data-submit-label]');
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

        const setSending = (sending) => {
            submit.disabled = sending;
            if (submitLabel) submitLabel.textContent = sending ? 'Enviando…' : 'Enviar mensaje';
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

            setSending(true);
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
                setSending(false);
            }
        });
    };


    /* brillo que sigue al cursor en tarjetas
     * ------------------------------------------------------ */
    const ssGlow = function () {
        if (!finePointer.matches) return; // en pantallas táctiles no aporta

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


    /* inclinación sutil del retrato con el cursor
     * ------------------------------------------------------ */
    const ssTilt = function () {
        if (!finePointer.matches || reducedMotion.matches) return;
        const el = document.querySelector('[data-tilt]');
        if (!el) return;

        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            el.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
        });
        el.addEventListener('pointerleave', () => { el.style.transform = ''; });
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
        ssHeader();
        ssMobileMenu();
        ssScrollSpy();
        ssStackFilter();
        ssDialogs();
        ssCopy();
        ssContactForm();
        ssGlow();
        ssTilt();
        ssYear();
    })();

})(document.documentElement);
