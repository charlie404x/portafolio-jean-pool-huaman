/* ===================================================================
 * Portafolio de Jean Pool Huaman De La Cruz: animations.js
 *
 * Animaciones con GSAP 3 + ScrollTrigger + SplitText (autoalojados en
 * js/vendor). Todo vive dentro de gsap.matchMedia() con la condición
 * prefers-reduced-motion: no-preference, así que si el sistema pide
 * reducir movimiento no se ejecuta nada y el contenido queda estático.
 *
 * El motivo visual del sitio son las capas de software; las animaciones
 * lo refuerzan: el diagrama de cada proyecto se ensambla capa por capa
 * y las capas de habilidades se apilan al entrar en pantalla.
 * =================================================================== */

(function (html) {

    'use strict';

    // si GSAP no cargó, el failsafe del <head> muestra el contenido
    if (!window.gsap || !window.ScrollTrigger) {
        html.classList.remove('anim');
        return;
    }

    gsap.registerPlugin(ScrollTrigger);
    if (window.SplitText) gsap.registerPlugin(SplitText);

    const EASE = 'power3.out';
    const $ = (sel, ctx = document) => ctx.querySelector(sel);
    const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

    // reproduce una vez al entrar en pantalla y nunca se revierte ni se cancela
    // (once: true destruía la animación si se hacía scroll rápido)
    const onEnter = (trigger, start = 'top 82%') => ({
        trigger,
        start,
        toggleActions: 'play none none none',
    });

    // al terminar, se devuelve el control al CSS (filtros, hover, etc.)
    const CLEAR = 'transform,opacity,visibility';

    const fontsReady = () => Promise.race([
        document.fonts ? document.fonts.ready : Promise.resolve(),
        new Promise(resolve => setTimeout(resolve, 1200)),
    ]);


    /* entrada inicial del hero
     * ------------------------------------------------------ */
    const heroIntro = () => {
        const header = $('[data-header]');
        const plate = $('.hero__plate');
        const photo = $('.hero__plate img');
        const orbits = $('.hero__orbits');
        const tag = $('.hero__tag');

        const tl = gsap.timeline({
            defaults: { ease: EASE },
            onStart: () => html.classList.add('is-loaded'), // expansión tipográfica del nombre (CSS)
            onComplete: () => html.classList.remove('anim'),
        });

        tl.fromTo(header,
            { autoAlpha: 0, yPercent: -100 },
            { autoAlpha: 1, yPercent: 0, duration: 0.8, clearProps: 'transform' })

          .fromTo('.site-nav__list li',
            { autoAlpha: 0, y: -8 },
            { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.05 }, '<0.2')

          // la cápsula sube como una cortina y la foto se asienta dentro
          .fromTo(plate,
            { autoAlpha: 1, clipPath: 'inset(100% 0% 0% 0% round 240px 240px 32px 32px)' },
            { clipPath: 'inset(0% 0% 0% 0% round 240px 240px 32px 32px)', duration: 1.2, ease: 'power4.inOut' }, 0.25)
          .fromTo(photo,
            { yPercent: 18, scale: 1.06 },
            { yPercent: 0, scale: 1, duration: 1.4, ease: 'power4.out' }, '<0.25')
          // las tres líneas de la placa se dibujan de izquierda a derecha
          .fromTo(plate,
            { '--plate-line': 0 },
            { '--plate-line': 1, duration: 1, ease: 'power2.inOut' }, '<0.3')

          .fromTo(['.hero__role', '.hero__lead', '.hero__status', '.hero__actions', '.hero__body .social'],
            { autoAlpha: 0, y: 26 },
            { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.09 }, 0.55)

          // las órbitas se abren alrededor de la cápsula y aparece la etiqueta técnica
          .fromTo(orbits, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.6, ease: 'power2.out' }, 0.7)
          .fromTo(tag, { autoAlpha: 0, x: -20 }, { autoAlpha: 1, x: 0, duration: 0.8 }, 1.1);

        return tl;
    };


    /* barra de progreso de lectura
     * ------------------------------------------------------ */
    const scrollProgress = () => {
        const bar = $('[data-scroll-progress]');
        if (!bar) return;
        gsap.fromTo(bar, { scaleX: 0 }, {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
        });
    };


    /* cabecera: se oculta al bajar y reaparece al subir
     * ------------------------------------------------------ */
    const smartHeader = () => {
        const header = $('[data-header]');
        const nav = $('[data-nav]');
        if (!header) return;

        ScrollTrigger.create({
            start: 0,
            end: 'max',
            onUpdate: (self) => {
                const menuOpen = nav && nav.classList.contains('is-open');
                const focusInside = header.contains(document.activeElement);
                const hide = self.direction === 1 && self.scroll() > window.innerHeight * 0.6 && !menuOpen && !focusInside;
                header.classList.toggle('is-hidden', hide);
            },
        });

        // al tabular hacia la cabecera, siempre visible
        header.addEventListener('focusin', () => header.classList.remove('is-hidden'));
    };


    /* parallax suave de las fotos
     * ------------------------------------------------------ */
    const parallax = () => {
        // El parallax se aplica al <picture> que envuelve cada foto, no al <img>:
        // la entrada del hero ya anima el <img>, y si ambas animaciones controlan
        // el mismo elemento, la foto salta al empezar el scroll. Los valores de
        // inicio y fin son explícitos y solo hacia abajo, para que el borde
        // inferior de la cápsula siempre quede cubierto por la foto.
        const heroPic = $('.hero__plate picture');
        if (heroPic) {
            gsap.fromTo(heroPic, { yPercent: 0 }, {
                yPercent: 6,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.hero',
                    start: 'top top',
                    end: 'bottom top',
                    scrub: 0.6,               // suavizado: sin tirones
                    invalidateOnRefresh: true,
                },
            });
        }

        const aboutPic = $('.about__photo picture');
        if (aboutPic) {
            gsap.fromTo(aboutPic, { yPercent: 0 }, {
                yPercent: 5,
                ease: 'none',
                scrollTrigger: {
                    trigger: '.about',
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: 0.6,
                    invalidateOnRefresh: true,
                },
            });
        }
    };


    /* títulos: cada línea emerge desde una máscara
     * ------------------------------------------------------ */
    const splitTitles = () => {
        const titles = $$('.section__title, .project__name');

        titles.forEach(title => {
            if (!window.SplitText) {
                gsap.from(title, { autoAlpha: 0, clearProps: CLEAR, y: 40, duration: 0.9, ease: EASE, scrollTrigger: onEnter(title, 'top 88%') });
                return;
            }

            const isProject = title.classList.contains('project__name');

            SplitText.create(title, {
                type: isProject ? 'chars,words,lines' : 'words,lines',
                mask: 'lines',
                linesClass: 'split-line',
                autoSplit: true,
                // si cambia el ancho y se re-divide, la animación se recrea
                onSplit(self) {
                    return gsap.from(isProject ? self.chars : self.lines, {
                        yPercent: 110,
                        duration: isProject ? 0.9 : 1,
                        ease: 'power4.out',
                        stagger: isProject ? 0.025 : 0.08,
                        scrollTrigger: onEnter(title, 'top 88%'),
                    });
                },
            });
        });
    };


    /* revelados genéricos: aparecen y suben al entrar
     * ------------------------------------------------------ */
    const reveal = (targets, trigger, opts = {}) => {
        const els = typeof targets === 'string' ? $$(targets) : targets;
        if (!els.length) return;
        gsap.from(els, {
            autoAlpha: 0,
            clearProps: CLEAR,
            y: opts.y ?? 28,
            x: opts.x ?? 0,
            duration: opts.duration ?? 0.9,
            stagger: opts.stagger ?? 0.08,
            ease: EASE,
            delay: opts.delay ?? 0,
            scrollTrigger: onEnter(trigger || els[0], opts.start),
        });
    };


    /* sobre mí
     * ------------------------------------------------------ */
    const about = () => {
        const photo = $('.about__photo');
        if (photo) {
            gsap.fromTo(photo,
                { clipPath: 'inset(0% 0% 100% 0% round 32px)' },
                { clipPath: 'inset(0% 0% 0% 0% round 32px)', duration: 1.3, ease: 'power4.inOut', scrollTrigger: onEnter(photo) });
        }
        reveal('.about .prose p', '.about .prose', { stagger: 0.1 });

        // la tabla de datos se "escribe" fila por fila
        const rows = $$('.facts__row');
        gsap.from(rows, {
            autoAlpha: 0,
            clearProps: CLEAR, x: -20, duration: 0.7, stagger: 0.08, ease: EASE,
            scrollTrigger: onEnter('.facts'),
        });
        gsap.fromTo('.facts', { '--rule': 0 }, {
            '--rule': 1, duration: 1, ease: 'power2.inOut', scrollTrigger: onEnter('.facts'),
        });
    };


    /* habilidades: las capas se apilan
     * ------------------------------------------------------ */
    const skills = () => {
        reveal('.skills .section__intro', '.skills .section__head');
        reveal('.filter__btn', '.filter', { y: 12, stagger: 0.05, duration: 0.6 });

        const stack = $('.stack');
        if (!stack) return;

        const tl = gsap.timeline({ defaults: { ease: EASE }, scrollTrigger: onEnter(stack, 'top 80%') });

        // bordes superior e inferior del diagrama se dibujan
        tl.fromTo(stack, { '--stack-rule': 0 }, { '--stack-rule': 1, duration: 0.9, ease: 'power2.inOut' });

        $$('.stack__layer', stack).forEach((layer, i) => {
            tl.from(layer.querySelector('.stack__label'), { autoAlpha: 0, clearProps: CLEAR, x: -24, duration: 0.6 }, 0.25 + i * 0.12)
              .from(layer.querySelectorAll('li'), { autoAlpha: 0, clearProps: CLEAR, y: 22, duration: 0.6, stagger: 0.05 }, '<0.08');
        });

        // la columna de lenguajes cae a lo largo de todas las capas
        tl.from('.stack__cross', { '--cross-rule': 0, duration: 0.9, ease: 'power2.inOut' }, 0.3)
          .from('.stack__cross > *:not(ul), .stack__cross li', { autoAlpha: 0, clearProps: CLEAR, y: 16, duration: 0.5, stagger: 0.05 }, 0.55);

        $$('.skills__extra > div').forEach(group => {
            gsap.from([group.querySelector('.skills__extra-title'), ...group.querySelectorAll('li')], {
                autoAlpha: 0,
                clearProps: CLEAR, y: 14, duration: 0.5, stagger: 0.035, ease: EASE,
                scrollTrigger: onEnter(group, 'top 90%'),
            });
        });
    };


    /* proyectos: el diagrama de arquitectura se ensambla
     * ------------------------------------------------------ */
    const projects = () => {
        reveal('.projects .section__intro', '.projects .section__head');

        $$('.project').forEach(project => {
            const info = project.querySelector('.project__info');
            const arch = project.querySelector('.arch');
            const layers = arch ? arch.querySelectorAll('.arch__layer') : [];

            gsap.from(info.querySelectorAll('.project__kind, .project__desc, .project__role, .project__actions'), {
                autoAlpha: 0,
                clearProps: CLEAR, y: 24, duration: 0.8, stagger: 0.08, ease: EASE,
                scrollTrigger: onEnter(project, 'top 78%'),
            });

            if (!arch) return;

            const tl = gsap.timeline({ defaults: { ease: EASE }, scrollTrigger: onEnter(arch, 'top 82%') });

            // la línea de conexión crece de arriba hacia abajo...
            tl.fromTo(arch, { '--arch-line': 0 }, { '--arch-line': 1, duration: 1.1, ease: 'power2.inOut' });

            // ...y cada capa se encaja en su sitio cuando la línea la alcanza
            layers.forEach((layer, i) => {
                tl.from(layer, { autoAlpha: 0, clearProps: CLEAR, x: -36, duration: 0.7 }, 0.15 + i * 0.28)
                  .from(layer.querySelectorAll('.arch__label, .arch__tech'), { autoAlpha: 0, clearProps: CLEAR, y: 10, duration: 0.45, stagger: 0.06 }, '<0.2')
                  .fromTo(layer, { '--node': 0 }, { '--node': 1, duration: 0.35, ease: 'back.out(3)' }, '<');
            });
        });
    };


    /* formación
     * ------------------------------------------------------ */
    const education = () => {
        gsap.fromTo('.education__body', { '--rule': 0 }, {
            '--rule': 1, duration: 1, ease: 'power2.inOut', scrollTrigger: onEnter('.education__body'),
        });
        reveal('.education__school > *', '.education__school', { stagger: 0.08 });
        reveal('.course-list li', '.course-list', { y: 16, stagger: 0.06, duration: 0.6 });
    };


    /* certificaciones: filas de área en cascada
     * ------------------------------------------------------ */
    const certs = () => {
        reveal('.certs .section__intro', '.certs .section__head');

        const list = $('.area-list');
        if (!list) return;
        gsap.from(list.querySelectorAll('.area'), {
            autoAlpha: 0, clearProps: CLEAR, y: 30, duration: 0.8, stagger: 0.1, ease: EASE,
            scrollTrigger: onEnter(list, 'top 85%'),
        });
    };


    /* ventanas de detalle: su contenido aparece escalonado al abrir
     * ------------------------------------------------------ */
    const dialogs = () => {
        $$('dialog.dialog').forEach(dialog => {
            const observer = new MutationObserver(() => {
                if (!dialog.open) return;
                const parts = dialog.querySelectorAll('.dialog__grid > section, .cert');
                gsap.fromTo(parts, { autoAlpha: 0, y: 16 }, {
                    autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.04, ease: EASE,
                    delay: 0.1, clearProps: CLEAR, overwrite: true,
                });
            });
            observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
        });
    };


    /* contacto y pie
     * ------------------------------------------------------ */
    const contact = () => {
        reveal('.contact__intro .section__intro', '.contact__intro');
        reveal('.contact__item', '.contact__list', { x: -18, y: 0, stagger: 0.07, duration: 0.6 });
        reveal('.form', '.form', { y: 40, duration: 1 });
        reveal('.form__field, .form__submit', '.form', { y: 14, stagger: 0.07, duration: 0.6, delay: 0.25 });
        reveal('.site-footer__inner > *', '.site-footer', { y: 12, stagger: 0.06, duration: 0.6, start: 'top 98%' });
    };


    /* inicialización
     * ------------------------------------------------------ */
    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', (context) => {
        html.classList.add('motion-ok');

        fontsReady().then(context.add(() => {
            heroIntro();
            scrollProgress();
            smartHeader();
            parallax();
            splitTitles();
            about();
            skills();
            projects();
            education();
            certs();
            dialogs();
            contact();

            // recalcula posiciones cuando terminan de cargar imágenes
            window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
        }));

        return () => html.classList.remove('motion-ok');
    });

    mm.add('(prefers-reduced-motion: reduce)', () => {
        html.classList.remove('anim');
        html.classList.add('is-loaded');
    });

})(document.documentElement);
