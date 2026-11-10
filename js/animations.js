/* ===================================================================
 * Portafolio de Jean Pool Huaman De La Cruz: animations.js
 * Animaciones con GSAP 3.13 (ScrollTrigger y SplitText), autoalojado.
 *
 * Reglas:
 *  - Solo corre si <html> tiene la clase .anim (el sistema no pide
 *    reducir movimiento) y GSAP cargó. Si no, el contenido queda visible.
 *  - Entradas cortas (0.5–1.1 s), una sola vez, sin bucles permanentes.
 *  - Solo se animan transform, opacity y clip-path.
 * =================================================================== */

(function (html) {

    'use strict';

    if (!html.classList.contains('anim') || !window.gsap) {
        html.classList.remove('anim');
        return;
    }

    const gsap = window.gsap;
    const hasST = !!window.ScrollTrigger;
    const hasSplit = !!window.SplitText;
    if (hasST) gsap.registerPlugin(window.ScrollTrigger);
    if (hasSplit) gsap.registerPlugin(window.SplitText);

    gsap.defaults({ ease: 'power3.out', duration: 0.8 });


    /* entrada explícita (fromTo) que convive con las transiciones CSS:
     * las desactiva durante el tween y limpia los estilos al terminar
     * ------------------------------------------------------ */
    const enter = function (targets, from, vars, trigger) {
        const els = gsap.utils.toArray(targets);
        if (!els.length) return null;
        gsap.set(els, Object.assign({ opacity: 0 }, from));
        const play = () => gsap.to(els, Object.assign({
            opacity: 1, x: 0, y: 0, scale: 1,
            onStart: () => els.forEach(el => { el.style.transition = 'none'; }),
            onComplete: () => gsap.set(els, { clearProps: 'opacity,transform,transition' }),
        }, vars));
        if (!trigger || !hasST) return play();
        return window.ScrollTrigger.create(Object.assign({ once: true, onEnter: play }, trigger));
    };


    /* entrada: cabecera, nombre, texto y retrato
     * ------------------------------------------------------ */
    const intro = function () {
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });

        tl.from('.site-header__bar', { y: -18, opacity: 0, duration: 0.9 }, 0)
          .to('.hero__line-inner', { y: 0, duration: 1.15, stagger: 0.09 }, 0.1)
          .to('[data-hero-visual]', { opacity: 1, duration: 0.01 }, 0.2)
          .fromTo('.portrait',
              { clipPath: 'inset(100% 0% 0% 0% round 32px)' },
              { clipPath: 'inset(0% 0% 0% 0% round 32px)', duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath' }, 0.2)
          .from('.portrait__img', { scale: 1.12, yPercent: 6, duration: 1.6 }, 0.25)
          .fromTo('[data-hero-item]',
              { opacity: 0, y: 18 },
              { opacity: 1, y: 0, duration: 0.9, stagger: 0.07, ease: 'power3.out', clearProps: 'transform' }, 0.45)
          .from('.portrait__chip, .portrait__status', {
              opacity: 0, y: 12, scale: 0.94, duration: 0.7, stagger: 0.1, ease: 'back.out(1.6)',
          }, 1.0);

        return tl;
    };


    /* títulos: emergen línea por línea
     * ------------------------------------------------------ */
    const splitTitles = function () {
        if (!hasST) return;

        document.querySelectorAll('[data-split]').forEach(title => {
            if (!hasSplit) {
                gsap.from(title, { opacity: 0, y: 24, scrollTrigger: { trigger: title, start: 'top 88%', once: true } });
                return;
            }
            window.SplitText.create(title, {
                type: 'lines',
                mask: 'lines',
                autoSplit: true,
                onSplit(self) {
                    return gsap.from(self.lines, {
                        yPercent: 105,
                        duration: 1,
                        stagger: 0.08,
                        ease: 'expo.out',
                        scrollTrigger: { trigger: title, start: 'top 88%', once: true },
                    });
                },
            });
        });

        gsap.utils.toArray('.section-head .eyebrow, .section-intro, .contact__intro .eyebrow').forEach(el => {
            gsap.from(el, {
                opacity: 0, y: 14, duration: 0.7,
                scrollTrigger: { trigger: el, start: 'top 90%', once: true },
            });
        });
    };


    /* tarjetas y bloques: aparecen en cascada al entrar en pantalla
     * ------------------------------------------------------ */
    const reveals = function () {
        if (!hasST) return;
        const items = gsap.utils.toArray('[data-reveal]');
        gsap.set(items, { opacity: 0, y: 32 });

        window.ScrollTrigger.batch(items, {
            start: 'top 90%',
            once: true,
            onEnter: batch => gsap.to(batch, {
                opacity: 1, y: 0, duration: 0.85, stagger: 0.08, ease: 'power3.out',
                onStart: () => batch.forEach(el => { el.style.transition = 'none'; }),
                onComplete: () => gsap.set(batch, { clearProps: 'opacity,transform,transition' }),
            }),
        });

        // tecnologías dentro de cada tarjeta
        gsap.utils.toArray('.skill').forEach(card => {
            const techs = card.querySelectorAll('.tech, .tags li');
            if (!techs.length) return;
            enter(techs, { y: 10, scale: 0.96 }, { duration: 0.5, stagger: 0.035, ease: 'power2.out' },
                { trigger: card, start: 'top 85%' });
        });

        // diagramas de arquitectura: las capas se ensamblan
        gsap.utils.toArray('.schema').forEach(schema => {
            enter(schema.children, { y: -14 }, { duration: 0.6, stagger: 0.09 },
                { trigger: schema, start: 'top 85%' });
        });

        // capas de "Cómo trabajo" y cursos
        ['.layers', '.courses'].forEach(sel => {
            gsap.utils.toArray(sel).forEach(list => {
                enter(list.children, { x: -14 }, { duration: 0.6, stagger: 0.07 },
                    { trigger: list, start: 'top 88%' });
            });
        });
    };


    /* detalles con scroll: parallax suave del retrato y del pie
     * ------------------------------------------------------ */
    const parallax = function () {
        if (!hasST) return;
        const mm = gsap.matchMedia();

        mm.add('(min-width: 1024px)', () => {
            gsap.to('.portrait__img', {
                yPercent: 6,
                ease: 'none',
                scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 },
            });
            gsap.to('.backdrop__glow', {
                yPercent: -18,
                ease: 'none',
                scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1 },
            });
        });

        gsap.from('.site-footer__big', {
            yPercent: 30,
            opacity: 0,
            ease: 'none',
            scrollTrigger: { trigger: '.site-footer', start: 'top bottom', end: 'bottom bottom', scrub: 0.8 },
        });
    };


    /* diálogos: el contenido aparece escalonado
     * ------------------------------------------------------ */
    const dialogs = function () {
        document.addEventListener('dialog:open', (e) => {
            const blocks = e.detail.querySelectorAll('.dialog__block, .cert');
            gsap.fromTo(blocks,
                { opacity: 0, y: 14 },
                { opacity: 1, y: 0, duration: 0.5, stagger: 0.045, ease: 'power2.out', delay: 0.08, clearProps: 'all' });
        });
    };


    /* inicialización: espera a las tipografías para medir bien las líneas
     * ------------------------------------------------------ */
    const start = function () {
        intro();
        splitTitles();
        reveals();
        parallax();
        dialogs();
        if (!hasST) return;
        if (document.readyState === 'complete') window.ScrollTrigger.refresh();
        else window.addEventListener('load', () => window.ScrollTrigger.refresh());
    };

    if (document.fonts && document.fonts.ready) {
        Promise.race([
            document.fonts.ready,
            new Promise(resolve => setTimeout(resolve, 1200)),
        ]).then(start);
    } else {
        start();
    }

})(document.documentElement);
