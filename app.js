/* ==========================================================================
   INTERACTIVE LOGIC & MULTILINGUAL CONVERSION FLOW - PARAÍSO LAGUNA
   Supports: Español (Default), English (EN), Français (FR)
   ========================================================================== */

function getCurrentLang() {
    const htmlLang = (document.documentElement.lang || 'es').toLowerCase();
    if (htmlLang.startsWith('en')) return 'en';
    if (htmlLang.startsWith('fr')) return 'fr';
    return 'es';
}

// A source is evidence of an entry, never of a sale. No user IDs, prompts or form values.
const plAttribution = (() => {
    const hosts = new Map([
        ['chatgpt.com','chatgpt'], ['chat.openai.com','chatgpt'],
        ['gemini.google.com','gemini'], ['perplexity.ai','perplexity']
    ]);
    const codes = {chatgpt:'GPT', gemini:'GEM', perplexity:'PPLX'};
    const clean = host => host.toLowerCase().replace(/^www\./,'');
    const params = new URLSearchParams(location.search);
    const utm = clean(params.get('utm_source') || '');
    const tagged = hosts.get(utm) || (Object.prototype.hasOwnProperty.call(codes,utm) ? utm : '');
    let ref = '';
    try { ref = clean(new URL(document.referrer).hostname); } catch {}
    const reload = performance.getEntriesByType?.('navigation')?.[0]?.type === 'reload';
    const inside = ref === clean(location.hostname);
    const incoming = hosts.get(ref) || tagged;
    const key = 'pl_origin_v1';
    let source = incoming, method = hosts.has(ref) ? 'referrer' : 'utm';
    const now = Date.now();
    try {
        const old = JSON.parse(sessionStorage.getItem(key) || 'null');
        if (!source && (inside || reload) && !utm && old && Object.prototype.hasOwnProperty.call(codes,old.source)
            && ['referrer','utm'].includes(old.method) && now < old.until) {
            source = old.source;
            method = old.method;
        }
        if (source) sessionStorage.setItem(key, JSON.stringify({source,method,until:now+1800000}));
        else sessionStorage.removeItem(key);
    } catch {} // Storage may be blocked. Current-page attribution still works.
    function track(action) {
        if (!source || typeof window.gtag !== 'function') return;
        const path = location.pathname;
        const area = /delfines|dolphin|dauphins/.test(path) ? 'delfines' :
            /biolumin/.test(path) ? 'bioluminiscencia' : 'otra';
        try {
            window.gtag('event', 'pl_' + action + '_' + source, {
                pl_method: method, pl_page: area, language: getCurrentLang()
            });
        } catch {} // Analytics must never block contacting the operator.
    }
    if (incoming && !inside && !reload) track('entrada');
    return {label:source ? ' · PL-' + codes[source] + (method === 'utm' ? '-U' : '-R') : '',
        click:() => track('wa')};
})();

(function initHeroBioParticles() {
    const canvas = document.getElementById('hero-bio-canvas');
    const hero = document.getElementById('inicio');
    if (!canvas || !hero) return;

    const ctx = canvas.getContext('2d');
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let particles = [];
    let running = false;
    let rafId = null;
    let glowSprite = null;

    function buildGlowSprite() {
        const size = 48;
        const off = document.createElement('canvas');
        off.width = size;
        off.height = size;
        const octx = off.getContext('2d');
        const grad = octx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        grad.addColorStop(0, 'rgba(160, 235, 255, 0.95)');
        grad.addColorStop(0.4, 'rgba(90, 205, 230, 0.5)');
        grad.addColorStop(1, 'rgba(70, 180, 220, 0)');
        octx.fillStyle = grad;
        octx.fillRect(0, 0, size, size);
        return off;
    }

    function resizeCanvas() {
        const rect = hero.getBoundingClientRect();
        canvas.width = Math.max(1, Math.round(rect.width));
        canvas.height = Math.max(1, Math.round(rect.height));
    }

    function moonGlowFactor() {
        const SYNODIC = 29.53058867;
        const age = ((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % SYNODIC;
        const illum = (1 - Math.cos((age / SYNODIC) * 2 * Math.PI)) / 2;
        return 1 - illum;
    }

    function createParticles() {
        const glowFactor = moonGlowFactor();
        const isMobile = window.innerWidth < 768;
        const baseCount = isMobile ? 14 : 32;
        const count = Math.round(baseCount * (0.55 + glowFactor * 0.45));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            r: (isMobile ? 5 : 7) + Math.random() * (isMobile ? 6 : 9),
            baseAlpha: (0.22 + Math.random() * 0.4) * (0.6 + glowFactor * 0.4),
            phase: Math.random() * Math.PI * 2,
            speed: 0.12 + Math.random() * 0.22,
            drift: (Math.random() - 0.5) * 0.12
        }));
    }

    function draw(time) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const p of particles) {
            p.y -= p.speed;
            p.x += p.drift;
            if (p.y < -20) { p.y = canvas.height + 20; p.x = Math.random() * canvas.width; }
            if (p.x < -20) p.x = canvas.width + 20;
            if (p.x > canvas.width + 20) p.x = -20;

            const twinkle = 0.75 + Math.sin(time / 900 + p.phase) * 0.25;
            ctx.globalAlpha = p.baseAlpha * twinkle;
            const s = p.r * 2;
            ctx.drawImage(glowSprite, p.x - p.r, p.y - p.r, s, s);
        }
        ctx.globalAlpha = 1;
        if (running) rafId = requestAnimationFrame(draw);
    }

    function start() {
        if (running || prefersReducedMotion) return;
        running = true;
        rafId = requestAnimationFrame(draw);
    }

    function stop() {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
    }

    glowSprite = buildGlowSprite();
    resizeCanvas();
    createParticles();

    if (prefersReducedMotion) {
        draw(0);
        return;
    }

    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => (entry.isIntersecting ? start() : stop()));
    }, { threshold: 0.05 });
    io.observe(hero);

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stop();
        } else if (hero.getBoundingClientRect().bottom > 0) {
            start();
        }
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            resizeCanvas();
            createParticles();
        }, 200);
    });
})();

const MOON_PHASES_I18N = {
    es: [
        [1.85, 'Luna nueva'], [5.54, 'Luna creciente'], [9.23, 'Cuarto creciente'],
        [12.92, 'Gibosa creciente'], [16.61, 'Luna llena'], [20.30, 'Gibosa menguante'],
        [23.99, 'Cuarto menguante'], [27.68, 'Luna menguante'], [999, 'Luna nueva']
    ],
    en: [
        [1.85, 'New Moon'], [5.54, 'Waxing Crescent'], [9.23, 'First Quarter'],
        [12.92, 'Waxing Gibbous'], [16.61, 'Full Moon'], [20.30, 'Waning Gibbous'],
        [23.99, 'Last Quarter'], [27.68, 'Waning Crescent'], [999, 'New Moon']
    ],
    fr: [
        [1.85, 'Nouvelle lune'], [5.54, 'Premier croissant'], [9.23, 'Premier quartier'],
        [12.92, 'Gibbeuse croissante'], [16.61, 'Pleine lune'], [20.30, 'Gibbeuse décroissante'],
        [23.99, 'Dernier quartier'], [27.68, 'Dernier croissant'], [999, 'Nouvelle lune']
    ]
};

const GLOW_POTENTIAL_I18N = {
    es: { high: 'Alto', medium: 'Medio', low: 'Bajo — luna brillante' },
    en: { high: 'High', medium: 'Moderate', low: 'Low — bright moon' },
    fr: { high: 'Élevé', medium: 'Moyen', low: 'Faible — lune brillante' }
};

/* ==========================================================================
   PREDICTOR LUNAR POR FECHA DE VIAJE
   app.js invocaba calculateMoonData() sin que la funcion existiera en ningun
   archivo: al elegir una fecha se lanzaba "ReferenceError: calculateMoonData
   is not defined" y la prevision nunca aparecia. Aqui queda implementada
   reutilizando el mismo ciclo sinodico que ya usa el widget del hero, para
   que ambos datos coincidan siempre.
   ========================================================================== */
const MOON_TIPS_I18N = {
    es: {
        high: 'Noche oscura: es cuando mejor se ve el brillo del agua.',
        medium: 'Se ve bien si salimos antes de que suba la luna. Lo confirmamos por WhatsApp.',
        low: 'La luna estará muy brillante y opaca el destello. Te proponemos fechas cercanas mejores.',
        other: 'Esta fecha funciona para esta experiencia. La luna solo condiciona la bioluminiscencia.'
    },
    en: {
        high: 'Dark night: this is when the glow shows best.',
        medium: 'Good if we head out before moonrise. We confirm the time over WhatsApp.',
        low: 'A bright moon will wash out the glow. We can suggest better dates close by.',
        other: 'This date works for this experience. The moon only affects bioluminescence.'
    },
    fr: {
        high: 'Nuit noire : c’est la meilleure condition pour voir la lueur.',
        medium: 'Bien si nous partons avant le lever de la lune. Nous confirmons par WhatsApp.',
        low: 'Une lune brillante atténue la lueur. Nous pouvons proposer de meilleures dates proches.',
        other: 'Cette date convient à cette expérience. La lune ne concerne que la bioluminescence.'
    }
};

const SYNODIC_MONTH = 29.53058867;
const MOON_EPOCH = Date.UTC(2000, 0, 6, 18, 14);

function moonAgeFor(timestamp) {
    let age = ((timestamp - MOON_EPOCH) / 86400000) % SYNODIC_MONTH;
    if (age < 0) age += SYNODIC_MONTH;
    return age;
}

function moonPhaseName(age, lang) {
    const list = MOON_PHASES_I18N[lang] || MOON_PHASES_I18N.es;
    const matched = list.find(([limit]) => age <= limit);
    return matched ? matched[1] : list[0][1];
}

/**
 * Devuelve la prevision lunar de una fecha concreta.
 * @param {string} dateStr  Fecha ISO, p. ej. "2027-01-15T12:00:00".
 * @param {string} lang     "es" | "en" | "fr".
 * @param {boolean} moonSensitive  true si la experiencia depende de la luna.
 */
function calculateMoonData(dateStr, lang, moonSensitive) {
    const currentLang = (lang && MOON_PHASES_I18N[lang]) ? lang : 'es';
    const parsed = new Date(dateStr);
    const safeDate = isNaN(parsed.getTime()) ? new Date() : parsed;

    const age = moonAgeFor(safeDate.getTime());
    const illumination = (1 - Math.cos((age / SYNODIC_MONTH) * 2 * Math.PI)) / 2;
    const glowTexts = GLOW_POTENTIAL_I18N[currentLang] || GLOW_POTENTIAL_I18N.es;
    const tips = MOON_TIPS_I18N[currentLang] || MOON_TIPS_I18N.es;

    let level = 'medium';
    if (illumination < 0.35) level = 'high';
    else if (illumination >= 0.7) level = 'low';

    const relevant = moonSensitive !== false;

    return {
        phaseName: moonPhaseName(age, currentLang),
        illumination: Math.round(illumination * 100),
        glowLabel: glowTexts[level],
        level: level,
        previewClass: 'glow-' + (level === 'medium' ? 'med' : level),
        badgeClass: 'badge-' + (level === 'medium' ? 'med' : level),
        tip: relevant ? tips[level] : tips.other
    };
}

/* Experiencias cuya calidad depende de la fase lunar */
const MOON_SENSITIVE_TOURS = [
    'Tour Bioluminiscencia',
    'Atardecer en la Laguna',
    'Expedición Noche Lumínica',
    'Expedición Oaxaca Total'
];

const I18N_FORM = {
    es: {
        alertMsg: "Por favor completa los campos principales (Experiencia, Personas y Fecha)",
        locale: "es-MX",
        soon: "pronto",
        person: "persona",
        people: "personas",
        buildMessage: function(name, exp, guests, formattedDate, notes) {
            let msg = "¡Hola, Paraíso Laguna! 🌴✨\n\n";
            if (name) {
                msg += "Mi nombre es *" + name + "* y me he enamorado de sus tours en la web. 😍\n\n";
            } else {
                msg += "Me he enamorado de sus tours en la web y me encantaría vivir la experiencia. 😍\n\n";
            }
            msg += "Quiero solicitar una *cotización y reservar* una fecha:\n";
            msg += "🔹 *Aventura:* " + exp + "\n";
            msg += "🔹 *Integrantes:* " + guests + " " + (guests == 1 ? "persona" : "personas") + "\n";
            msg += "🔹 *Fecha deseada:* " + formattedDate + "\n";
            if (notes) {
                msg += "🔹 *Detalles adicionales:* \"" + notes + "\"\n";
            }
            msg += "\n¿Me podrían dar disponibilidad, confirmar precios y detalles para amarrar la reserva? ¡Muchas gracias! 🛶🐊🌌";
            return msg;
        },
        buildModalMessage: function(tour) {
            let msg = "¡Hola, Paraíso Laguna! 🌴✨\n\n";
            msg += "Quiero solicitar información y *reservar* la siguiente aventura:\n";
            msg += "🔹 *Aventura:* " + tour.title + "\n";
            msg += "🔹 *Duración:* " + tour.duration + "\n";
            msg += "🔹 *Horario:* " + tour.time + "\n\n";
            msg += "¿Me podrían dar disponibilidad y el precio especial para nuestro grupo? ¡Muchas gracias! 🛶🐊🌌";
            return msg;
        }
    },
    en: {
        alertMsg: "Please complete the main fields (Experience, Guests, and Date)",
        locale: "en-US",
        soon: "soon",
        person: "guest",
        people: "guests",
        buildMessage: function(name, exp, guests, formattedDate, notes) {
            let msg = "Hello, Paraíso Laguna! 🌴✨\n\n";
            if (name) {
                msg += "My name is *" + name + "* and I would love to book one of your tours from your website. 😍\n\n";
            } else {
                msg += "I saw your tours on your website and would love to experience one. 😍\n\n";
            }
            msg += "I would like to request a *quote and reserve* a date:\n";
            msg += "🔹 *Adventure:* " + exp + "\n";
            msg += "🔹 *Guests:* " + guests + " " + (guests == 1 ? "guest" : "guests") + "\n";
            msg += "🔹 *Desired Date:* " + formattedDate + "\n";
            if (notes) {
                msg += "🔹 *Additional details:* \"" + notes + "\"\n";
            }
            msg += "\nCould you please confirm availability and provide details for our group? Thank you so much! 🛶🐊🌌";
            return msg;
        },
        buildModalMessage: function(tour) {
            let msg = "Hello, Paraíso Laguna! 🌴✨\n\n";
            msg += "I would like to request information and *book* the following adventure:\n";
            msg += "🔹 *Adventure:* " + tour.title + "\n";
            msg += "🔹 *Duration:* " + tour.duration + "\n";
            msg += "🔹 *Schedule:* " + tour.time + "\n\n";
            msg += "Could you please share availability and the best quote for our group? Thank you so much! 🛶🐊🌌";
            return msg;
        }
    },
    fr: {
        alertMsg: "Veuillez remplir les champs principaux (Expérience, Personnes et Date)",
        locale: "fr-FR",
        soon: "bientôt",
        person: "personne",
        people: "personnes",
        buildMessage: function(name, exp, guests, formattedDate, notes) {
            let msg = "Bonjour Paraíso Laguna ! 🌴✨\n\n";
            if (name) {
                msg += "Je m'appelle *" + name + "* et j'aimerais réserver une expérience découverte sur votre site. 😍\n\n";
            } else {
                msg += "J'ai découvert vos excursions sur votre site et j'aimerais vivre l'expérience. 😍\n\n";
            }
            msg += "Je souhaite demander un *devis et réserver* une date :\n";
            msg += "🔹 *Aventure :* " + exp + "\n";
            msg += "🔹 *Nombre de personnes :* " + guests + " " + (guests == 1 ? "personne" : "personnes") + "\n";
            msg += "🔹 *Date souhaitée :* " + formattedDate + "\n";
            if (notes) {
                msg += "🔹 *Détails supplémentaires :* \"" + notes + "\"\n";
            }
            msg += "\nPourriez-vous m'indiquer la disponibilité et le tarif pour notre groupe ? Merci beaucoup ! 🛶🐊🌌";
            return msg;
        },
        buildModalMessage: function(tour) {
            let msg = "Bonjour Paraíso Laguna ! 🌴✨\n\n";
            msg += "Je souhaite me renseigner et *réserver* l'excursion suivante :\n";
            msg += "🔹 *Aventure :* " + tour.title + "\n";
            msg += "🔹 *Durée :* " + tour.duration + "\n";
            msg += "🔹 *Horaire :* " + tour.time + "\n\n";
            msg += "Pourriez-vous me confirmer la disponibilité et le tarif pour notre groupe ? Merci beaucoup ! 🛶🐊🌌";
            return msg;
        }
    }
};

const TOURS_DATA_I18N = {
    es: {
        biolum: {
            title: "Bioluminiscencia Mágica",
            tag: "Experiencia Nocturna",
            desc: "Experiencia nocturna en la Laguna de Manialtepec, a solo 14 km de Puerto Escondido. Se visita la comunidad del Aguaje del Zapote, donde se aborda una embarcación para observar y nadar en aguas bioluminiscentes. El fenómeno se produce gracias a microorganismos llamados dinoflagelados (Pyrodinium bahamense) que emiten luz azul-verdosa al ser perturbados.",
            duration: "3 Horas",
            time: "7:00 PM (Nocturno)",
            includes: "Salida nocturna en lancha. Confirma traslado, chaleco, seguro y condiciones para nadar.",
            bring: "Traje de baño, toalla, ropa cómoda que se pueda mojar. MUY IMPORTANTE: no usar repelentes ni protectores químicos para proteger el ecosistema lagunar.",
            whatsappName: "Tour Bioluminiscencia"
        },
        tortugas: {
            title: "Integración de Tortugas",
            tag: "Ecológico & Conciencia",
            desc: "Conocerás el campamento tortuguero La Escobilla o Vive Mar, donde recibirás información sobre el cuidado e importancia de las tortugas marinas. A cada participante se le proporcionará una tortuga bebé para ayudarla a integrarse al océano. Las tortugas golfina (Lepidochelys olivacea) regresan cada año a las mismas playas de Oaxaca para desovar.",
            duration: "2 Horas",
            time: "5:00 PM (Atardecer)",
            includes: "✅ Botella de agua\n✅ Seguro de viajero\n✅ Guía certificado\n✅ Transporte viaje redondo",
            bring: "Ropa ligera, cámara, lentes de sol y gorra. Respeta todas las indicaciones para el manejo responsable de las tortugas.",
            whatsappName: "Integración de Tortugas"
        },
        delfines: {
            title: "Avistamiento de Delfines y Ballenas",
            tag: "Aventura Marina",
            desc: "Navega en las aguas del Océano Pacífico y descubre nuestra fauna marina rodeado de hermosos delfines, mantarrayas, tortugas y ballenas. Navegaremos aproximadamente dos horas y media para observar el espectáculo de hermosos ejemplares marinos, también disfrutarás de un cálido amanecer y conocerás las diferentes playas que nos rodean.",
            duration: "3–4 Horas",
            time: "7:00 AM",
            includes: "Salida desde Bahía Principal. Confirma cupo, chaleco, seguro y traslado.",
            bring: "Bloqueador biodegradable, gorra, lentes de sol y ropa ligera que se pueda mojar.",
            whatsappName: "Avistamiento de Delfines"
        },
        cabalgata: {
            title: "Atardecer a Caballo",
            tag: "Experiencia Única",
            desc: "Conocerás y disfrutarás de hermosos paisajes cabalgando en la naturaleza. Observarás la flora y fauna del lugar, apreciarás uno de los espectáculos jamás vistos: los caballos nadadores en el río de Manialtepec. Disfrutarás de una bebida refrescante en la palapa Mangle Rojo y un hermoso atardecer en tu caballo.",
            duration: "3 Horas",
            time: "4:00 PM (Atardecer)",
            includes: "✅ Caballo propio\n✅ Seguro de viajero\n✅ Guía certificado\n✅ Transporte viaje redondo",
            bring: "Pantalón largo cómodo para montar, tenis cerrados, repelente biodegradable y cámara.",
            whatsappName: "Atardecer a Caballo"
        },
        kayak: {
            title: "Paseo en Kayak",
            tag: "Aventura de Día",
            desc: "Recorre la laguna en kayak acompañado por un guía que te mostrará canales, manglares y puntos de observación de aves. Es una actividad ideal para quienes disfrutan remar, estar en contacto directo con el agua y explorar la naturaleza a un ritmo relajado.",
            duration: "1:30 Hora",
            time: "8:00 AM / 4:30 PM",
            includes: "✅ Chaleco salvavidas\n✅ Seguro de viajero\n✅ Guía certificado\n✅ Transporte viaje redondo",
            bring: "Ropa que se pueda mojar, calzado cerrado para el agua, gorra, protector solar biodegradable y agua.",
            whatsappName: "Paseo en Kayak"
        },
        chacahua: {
            title: "Tour de Chacahua",
            tag: "Tour Completo",
            desc: "Esta actividad toma 1 hora en transporte hasta el pueblo de Zapotal donde se encuentra la primera laguna. Ahí abordaremos una embarcación para un recorrido de aproximadamente 2 horas por toda la laguna, donde conocerás los Laberintos de Manglares, especies de aves migratorias, iguanas y más. Llegaremos a la laguna de Chacahua donde podrás nadar, descansar o disfrutar de mariscos.",
            duration: "Por confirmar",
            time: "12:30 PM (Medio día)",
            includes: "✅ Chaleco salvavidas\n✅ Seguro de viajero\n✅ Guía certificado\n✅ Transporte viaje redondo",
            bring: "Traje de baño, toalla, ropa de cambio cómoda, lentes de sol y efectivo para consumo de alimentos locales.",
            whatsappName: "Tour Chacahua"
        },
        cascadas: {
            title: "Cascadas Mágicas de Copalita",
            tag: "Naturaleza & Selva",
            desc: "Disfrutarás de un viaje de tres horas y media al sur de Puerto Escondido, con hermosas vistas de las montañas. Ubicadas en la comunidad de San Juan la Chao, las Cascadas Mágicas de Copalita son un lugar mágico e icónico, con aguas cristalinas que fluyen a través de las rocas y una vegetación exuberante.",
            duration: "7 Horas",
            time: "9:00 AM (Diurno)",
            includes: "✅ Entrada a las cascadas\n✅ Seguro de viajero\n✅ Guía certificado\n✅ Transporte viaje redondo",
            bring: "Traje de baño, toalla, calzado antideslizante para caminar en agua, ropa de cambio ligera y dinero para comida.",
            whatsappName: "Cascadas Mágicas"
        },
        tirolesa: {
            title: "Tirolesa Extrema",
            tag: "Adrenalina Pura",
            desc: "¿Buscas emociones fuertes? Vive un tour lleno de emociones en San Juan Lachao, ubicado a 90 minutos al norte de Puerto Escondido. Desde un pintoresco pueblo chatino, te adentrarás en la naturaleza en una caminata fascinante que culmina en una refrescante cascada. Sumérgete en sus aguas cristalinas antes de deslizarte por cinco tirolesas.",
            duration: "7 Horas",
            time: "9:00 AM (Diurno)",
            includes: "✅ Botella de agua\n✅ Seguro de viajero\n✅ Guía certificado\n✅ Transporte viaje redondo",
            bring: "Ropa deportiva cómoda, tenis cerrados obligatorios, gorra o cabello recogido y lentes de sol.",
            whatsappName: "Tirolesa"
        },
        termales: {
            title: "Aguas Termales de Atotonilco",
            tag: "Bienestar & Aventura",
            desc: "Adéntrate en la vegetación para descubrir las pozas termales de Atotonilco, un rincón natural a las afueras de Puerto Escondido. Estas aguas de origen mineral se caracterizan por sus propiedades relajantes, ideales para descansar el cuerpo y desconectar del estrés diario. Es como un spa al aire libre, rodeado de sonidos de la naturaleza.",
            duration: "7 Horas",
            time: "9:00 AM (Diurno)",
            includes: "✅ Paseo en caballo\n✅ Seguro de viajero\n✅ Guía certificado\n✅ Transporte viaje redondo",
            bring: "Traje de baño, toalla, calzado cerrado cómodo para montar y mojar, repelente biodegradable y gorra.",
            whatsappName: "Aguas Termales"
        },
        mazunte: {
            title: "Tour Mazunte Costa Oaxaqueña",
            tag: "Costa & Cultura",
            desc: "Descubre Mazunte, Zipolite, Ventanilla y Punta Cometa en un día diseñado para conectarte con la naturaleza. Salimos desde Puerto Escondido hacia la costa sureste, a aproximadamente una hora de camino, para recorrer playas aún poco urbanizadas y pequeños pueblos costeros con vibra relajada. Cierra el día viendo cómo el sol se esconde tras los acantilados de Punta Cometa.",
            duration: "9 Horas",
            time: "9:00 AM (Día Completo)",
            includes: "✅ Visita a Mazunte, Zipolite, Ventanilla y Punta Cometa\n✅ Seguro de viajero\n✅ Guía certificado\n✅ Transporte viaje redondo",
            bring: "Calzado cómodo para caminar, lentes de sol, gorra, protector solar y dinero en efectivo para suvenires y comida.",
            whatsappName: "Tour de Mazunte"
        },
        "laguna-sunset": {
            title: "Atardecer en la Laguna de Manialtepec",
            tag: "Naturaleza & Paz",
            desc: "Disfruta de un atardecer inolvidable en la laguna Manialtepec con un recorrido de aproximadamente 5 horas. Recorremos 13 km de manglar, donde podrás observar distintas especies de aves en su hábitat natural. Llegamos a Playa Puerto Suelo, una playa semivirgen ideal para relajarse. Encendemos una fogata, asamos bombones y concluimos con bioluminiscencia.",
            duration: "5 Horas",
            time: "3:00 PM (Vespertino)",
            includes: "✅ Chaleco Salvavidas\n✅ Seguro de viajero\n✅ Guía certificado\n✅ Transporte viaje redondo",
            bring: "Cámara o celular, ropa cómoda ligera, lentes de sol, repelente biodegradable y sombrero.",
            whatsappName: "Atardecer en la Laguna"
        }
    },
    en: {
        biolum: {
            title: "Magic Bioluminescence",
            tag: "Night Experience",
            desc: "Night adventure in Manialtepec Lagoon, only 14 km from Puerto Escondido. Visit the community of El Aguaje del Zapote and board a boat to admire and swim in glowing bioluminescent waters caused by dinoflagellates.",
            duration: "3 Hours",
            time: "7:00 PM (Night tour)",
            includes: "Night boat trip. Confirm pickup, life jacket, insurance and swimming conditions.",
            bring: "Swimsuit, towel, comfortable clothes. IMPORTANT: Avoid chemical sunscreens and bug sprays to protect the lagoon ecosystem.",
            whatsappName: "Bioluminescence Tour"
        },
        tortugas: {
            title: "Sea Turtle Release",
            tag: "Eco & Conservation",
            desc: "Visit the certified sea turtle sanctuary at La Escobilla or Vive Mar. Learn about marine turtle preservation and gently release baby olive ridley turtles into the Pacific Ocean at sunset.",
            duration: "2 Hours",
            time: "5:00 PM (Sunset)",
            includes: "✅ Bottled water\n✅ Travel insurance\n✅ Certified guide\n✅ Roundtrip transportation",
            bring: "Light clothing, camera, sunglasses, and cap. Please follow all conservation guidelines.",
            whatsappName: "Turtle Release"
        },
        delfines: {
            title: "Dolphin & Whale Watching",
            tag: "Ocean Wildlife",
            desc: "Sail the open Pacific Ocean at sunrise to encounter wild spinner dolphins, spotted dolphins, rays, sea turtles, and migrating humpback whales.",
            duration: "3–4 Hours",
            time: "7:00 AM (Daily departure)",
            includes: "Departure from Bahía Principal. Confirm capacity, life jacket, insurance and pickup.",
            bring: "Biodegradable sunscreen, cap, sunglasses, and light clothes that can get wet.",
            whatsappName: "Dolphin Watching"
        },
        cabalgata: {
            title: "Sunset Horseback Riding",
            tag: "Unique Adventure",
            desc: "Ride well-cared horses along the scenic riverbanks of Manialtepec and pristine beaches. Witness swimming horses crossing the river and enjoy a refreshing drink at sunset.",
            duration: "3 Hours",
            time: "4:00 PM (Sunset)",
            includes: "✅ Personal horse & equipment\n✅ Travel insurance\n✅ Certified guide\n✅ Roundtrip transportation",
            bring: "Comfortable long pants for riding, closed shoes/sneakers, and camera.",
            whatsappName: "Horseback Riding"
        },
        kayak: {
            title: "Mangrove Kayak Tour",
            tag: "Nature & Birdwatching",
            desc: "Paddle through tranquil mangrove canals in Manialtepec Lagoon with an expert naturalist guide. Perfect for birdwatching and peaceful nature immersion.",
            duration: "1:30 Hour",
            time: "8:00 AM / 4:30 PM",
            includes: "✅ Kayak & paddle gear\n✅ Life jacket\n✅ Certified guide\n✅ Roundtrip transportation",
            bring: "Water shoes, clothes that can get wet, cap, biodegradable sunscreen, and water.",
            whatsappName: "Mangrove Kayak"
        },
        chacahua: {
            title: "Chacahua National Park Tour",
            tag: "Full Day Adventure",
            desc: "Discover the breathtaking mangrove channels of Chacahua National Park, encounter exotic birds and iguanas, and relax on untouched Pacific beaches with delicious local seafood.",
            duration: "Check with us",
            time: "12:30 PM (Midday)",
            includes: "✅ Boat excursion through canals\n✅ Life jacket & insurance\n✅ Certified guide\n✅ Roundtrip transportation",
            bring: "Swimsuit, towel, change of clothes, sunglasses, and cash for fresh local meals.",
            whatsappName: "Chacahua Tour"
        },
        cascadas: {
            title: "Copalita Magic Waterfalls",
            tag: "Jungle & Nature",
            desc: "Scenic journey through the mountains of San Juan Lachao to swim in crystalline jungle waterfalls surrounded by lush tropical vegetation.",
            duration: "7 Hours",
            time: "9:00 AM (Day trip)",
            includes: "✅ Waterfall entrance fees\n✅ Travel insurance\n✅ Certified guide\n✅ Roundtrip transportation",
            bring: "Swimsuit, towel, water shoes/grip footwear, dry change of clothes.",
            whatsappName: "Copalita Waterfalls"
        },
        tirolesa: {
            title: "Extreme Zipline Adventure",
            tag: "Pure Adrenaline",
            desc: "High-flying zipline circuit soaring over deep canyons in San Juan Lachao, followed by an invigorating hike and a refreshing dip in mountain pools.",
            duration: "7 Hours",
            time: "9:00 AM (Day trip)",
            includes: "✅ Safety gear & harness\n✅ Travel insurance\n✅ Certified instructor\n✅ Roundtrip transportation",
            bring: "Sport clothing, mandatory closed sneakers/hiking shoes, sunglasses.",
            whatsappName: "Zipline Adventure"
        },
        termales: {
            title: "Atotonilco Hot Springs",
            tag: "Wellness & Nature",
            desc: "Relax in secluded natural mineral hot springs tucked deep inside the jungle near Puerto Escondido. An open-air natural spa experience.",
            duration: "7 Hours",
            time: "9:00 AM (Day trip)",
            includes: "✅ Horseback ride portion\n✅ Travel insurance\n✅ Certified guide\n✅ Roundtrip transportation",
            bring: "Swimsuit, towel, comfortable footwear that can get wet, cap.",
            whatsappName: "Hot Springs"
        },
        mazunte: {
            title: "Mazunte & Coast Discovery",
            tag: "Coastal Culture",
            desc: "Explore Mazunte, Zipolite, La Ventanilla wildlife sanctuary, and watch the legendary Pacific sunset from the cliffs of Punta Cometa.",
            duration: "9 Hours",
            time: "9:00 AM (Full Day)",
            includes: "✅ Visits to Mazunte, Zipolite, Ventanilla & Punta Cometa\n✅ Certified guide\n✅ Roundtrip transportation",
            bring: "Comfortable walking shoes, sunglasses, cap, cash for souvenirs and food.",
            whatsappName: "Mazunte Tour"
        },
        "laguna-sunset": {
            title: "Sunset & Bonfire at the Lagoon",
            tag: "Peace & Nature",
            desc: "Cruise the 13 km mangrove labyrinth of Manialtepec, spot coastal bird species, relax at Puerto Suelo beach with a sunset bonfire, and conclude with glowing bioluminescence.",
            duration: "5 Hours",
            time: "3:00 PM (Afternoon)",
            includes: "✅ Life jacket\n✅ Travel insurance\n✅ Certified guide\n✅ Roundtrip transportation",
            bring: "Camera, light jacket/clothes, sunglasses, biodegradable bug spray.",
            whatsappName: "Lagoon Sunset & Bio"
        }
    },
    fr: {
        biolum: {
            title: "Bioluminescence Magique",
            tag: "Expérience Nocturne",
            desc: "Aventure nocturne sur la lagune de Manialtepec, à seulement 14 km de Puerto Escondido. Embarquez à bord d'un bateau pour observer et nager dans des eaux bioluminescentes étincelantes sous l'effet des dinoflagellés.",
            duration: "3 Heures",
            time: "19h00 (Nocturne)",
            includes: "Sortie nocturne en bateau. Confirmez transfert, gilet, assurance et baignade.",
            bring: "Maillot de bain, serviette, vêtements confortables. IMPORTANT : Pas de répulsif chimique afin de préserver l'écosystème.",
            whatsappName: "Tour Bioluminescence"
        },
        tortugas: {
            title: "Libération des Tortues Marines",
            tag: "Écologie & Protection",
            desc: "Visitez un sanctuaire de conservation à La Escobilla ou Vive Mar. Découvrez le cycle de vie des tortues marines et participez à la libération de bébés tortues au coucher du soleil.",
            duration: "2 Heures",
            time: "17h00 (Coucher du soleil)",
            includes: "✅ Bouteille d'eau\n✅ Assurance voyageur\n✅ Guide certifié\n✅ Transport aller-retour",
            bring: "Vêtements légers, appareil photo, lunettes de soleil et casquette.",
            whatsappName: "Libération des Tortues"
        },
        delfines: {
            title: "Observation des Dauphins et Baleines",
            tag: "Aventure Marine",
            desc: "Naviguez sur l'Océan Pacifique à l'aube pour observer des groupes de dauphins sauvages, raies mantas, tortues et baleines à bosse en saison.",
            duration: "3–4 Heures",
            time: "07h00",
            includes: "Départ de Bahía Principal. Confirmez capacité, gilet, assurance et transfert.",
            bring: "Crème solaire biodégradable, casquette, lunettes de soleil et vêtements pouvant être mouillés.",
            whatsappName: "Observation des Dauphins"
        },
        cabalgata: {
            title: "Balade à Cheval au Coucher du Soleil",
            tag: "Aventure Unique",
            desc: "Chevauchez le long de la rivière de Manialtepec et sur des plages sauvages. Admirez les chevaux nageurs traversant le cours d'eau et profitez d'un coucher de soleil inoubliable.",
            duration: "3 Heures",
            time: "16h00 (Après-midi)",
            includes: "✅ Cheval et équipement\n✅ Assurance voyageur\n✅ Guide certifié\n✅ Transport aller-retour",
            bring: "Pantalon long confortable pour monter, chaussures fermées et appareil photo.",
            whatsappName: "Balade à Cheval"
        },
        kayak: {
            title: "Kayak dans les Mangroves",
            tag: "Nature & Oiseaux",
            desc: "Parcourez les canaux calmes de la lagune de Manialtepec en kayak avec un guide naturaliste. Idéal pour observer les oiseaux exotiques et s'immerger dans la nature.",
            duration: "1h30",
            time: "08h00 / 16h30",
            includes: "✅ Kayak et pagaie\n✅ Gilet de sauvetage\n✅ Guide certifié\n✅ Transport aller-retour",
            bring: "Chaussures d'eau, vêtements légers pouvant être mouillés, casquette et eau.",
            whatsappName: "Kayak Mangroves"
        },
        chacahua: {
            title: "Excursion à Chacahua",
            tag: "Journée Complète",
            desc: "Explorez les lagunes et labyrinthes de mangroves du Parc National de Chacahua, observez iguanes et oiseaux rares, puis détendez-vous sur les plages de l'océan.",
            duration: "À confirmer",
            time: "12h30 (Midi)",
            includes: "✅ Traversée en bateau dans les mangroves\n✅ Gilet de sauvetage et assurance\n✅ Guide certifié\n✅ Transport aller-retour",
            bring: "Maillot de bain, serviette, vêtements de rechange et espèces pour le déjeuner.",
            whatsappName: "Excursion Chacahua"
        },
        cascadas: {
            title: "Cascades Magiques de Copalita",
            tag: "Nature & Forêt",
            desc: "Voyage au cœur de la jungle à San Juan Lachao pour vous baigner dans des piscines naturelles d'eau douce cristalline entourées de végétation tropicale.",
            duration: "7 Heures",
            time: "09h00 (Journée)",
            includes: "✅ Entrées aux cascades\n✅ Assurance voyageur\n✅ Guide certifié\n✅ Transport aller-retour",
            bring: "Maillot de bain, serviette, chaussures antidérapantes pour marcher dans l'eau.",
            whatsappName: "Cascades Copalita"
        },
        tirolesa: {
            title: "Tyroliennes Extrêmes",
            tag: "Sensations Fortes",
            desc: "Circuit de tyroliennes survolant des canyons spectaculaires à San Juan Lachao, combiné avec une randonnée en forêt et une baignade rafraîchissante.",
            duration: "7 Heures",
            time: "09h00 (Journée)",
            includes: "✅ Équipement de sécurité complet\n✅ Assurance voyageur\n✅ Moniteur certifié\n✅ Transport aller-retour",
            bring: "Tenue de sport, baskets fermées obligatoires, lunettes de soleil.",
            whatsappName: "Tyroliennes"
        },
        termales: {
            title: "Sources Thermales d'Atotonilco",
            tag: "Bien-être & Nature",
            desc: "Détendez-vous dans des bassins thermaux naturels aux propriétés minérales apaisantes au milieu de la forêt tropicale.",
            duration: "7 Heures",
            time: "09h00 (Journée)",
            includes: "✅ Balade à cheval\n✅ Assurance voyageur\n✅ Guide certifié\n✅ Transport aller-retour",
            bring: "Maillot de bain, serviette, chaussures confortables pouvant être mouillées.",
            whatsappName: "Sources Thermales"
        },
        mazunte: {
            title: "Excursion Mazunte & Côte Sauvage",
            tag: "Culture & Océan",
            desc: "Découvrez Mazunte, Zipolite, le sanctuaire de La Ventanilla et admirez le coucher de soleil depuis les falaises majestueuses de Punta Cometa.",
            duration: "9 Heures",
            time: "09h00 (Journée complète)",
            includes: "✅ Visites de Mazunte, Zipolite, Ventanilla et Punta Cometa\n✅ Guide certifié\n✅ Transport aller-retour",
            bring: "Chaussures de marche confortables, lunettes de soleil, casquette et argent liquide.",
            whatsappName: "Tour Mazunte"
        },
        "laguna-sunset": {
            title: "Coucher de Soleil & Feu de Camp",
            tag: "Nature & Détente",
            desc: "Parcourez les mangroves de Manialtepec, observez les oiseaux au crépuscule, profitez d'un feu de camp à la plage Puerto Suelo et terminez par la bioluminescence.",
            duration: "5 Heures",
            time: "15h00 (Après-midi)",
            includes: "✅ Gilet de sauvetage\n✅ Assurance voyageur\n✅ Guide certifié\n✅ Transport aller-retour",
            bring: "Appareil photo, vêtements légers, lunettes de soleil et antimoustique biodégradable.",
            whatsappName: "Coucher de Soleil & Bio"
        }
    }
};

const TOURS_DATA = TOURS_DATA_I18N.es;
let activeTourKey = null;

const GALLERY_PHOTOS = [
    {
        src: "tours/bioluminiscencia/estela-bioluminiscente-manialtepec.webp",
        w: 1200, h: 1200,
        tag: "biolum",
        tagTitle: "Bioluminiscencia",
        title: "La estela de la lancha, encendida",
        en: { tagTitle: "Bioluminescence", title: "The boat's wake, lit up" },
        fr: { tagTitle: "Bioluminescence", title: "Le sillage du bateau illuminé" }
    },
    {
        src: "tours/kayak/kayak-silueta-amanecer.webp",
        w: 900, h: 1200,
        tag: "adventures",
        tagTitle: "Aventura",
        title: "Kayak al amanecer, en silencio",
        en: { tagTitle: "Adventure", title: "Sunrise kayaking in total serenity" },
        fr: { tagTitle: "Aventure", title: "Kayak au lever du soleil, en silence" }
    },
    {
        src: "tours/delfines-ballenas/delfines-junto-lancha.webp",
        w: 1024, h: 1024,
        tag: "turtles",
        tagTitle: "Vida Marina",
        title: "Mar abierto, 06:50 — Delfines junto a la lancha",
        en: { tagTitle: "Marine Life", title: "Open Pacific, 06:50 — Wild dolphins beside the boat" },
        fr: { tagTitle: "Vie Marine", title: "Pleine mer, 06h50 — Dauphins près du bateau" }
    },
    {
        src: "tours/atardecer-caballo/cabalgata-el-aguaje.webp",
        w: 1200, h: 1200,
        tag: "adventures",
        tagTitle: "Aventura",
        title: "El Aguaje, 17:10 — Cabalgata rumbo al río",
        en: { tagTitle: "Adventure", title: "El Aguaje, 17:10 — Riding toward the river mouth" },
        fr: { tagTitle: "Aventure", title: "El Aguaje, 17h10 — Chevauchée vers la rivière" }
    },
    {
        src: "tours/tortugas/crias-caminando-amanecer.webp",
        w: 768, h: 1024,
        tag: "turtles",
        tagTitle: "Ecológico",
        title: "Rumbo al mar, solas",
        en: { tagTitle: "Conservation", title: "Heading to the sea on their own" },
        fr: { tagTitle: "Écologie", title: "En route vers l'océan, seules" }
    },
    {
        src: "tours/atardecer-laguna/atardecer-embarcadero-manialtepec.webp",
        w: 1200, h: 1200,
        tag: "landscapes",
        tagTitle: "Paisaje",
        title: "Manialtepec, 19:05 — El embarcadero al caer el sol",
        en: { tagTitle: "Landscape", title: "Manialtepec, 19:05 — Dusk over the lagoon pier" },
        fr: { tagTitle: "Paysage", title: "Manialtepec, 19h05 — L'embarcadère au crépuscule" }
    },
    {
        src: "tours/chacahua/chacahua-canal-manglar.webp",
        w: 1200, h: 1200,
        tag: "landscapes",
        tagTitle: "Paisaje",
        title: "Chacahua — Laberintos de manglar",
        en: { tagTitle: "Landscape", title: "Chacahua — Emerald mangrove labyrinths" },
        fr: { tagTitle: "Paysage", title: "Chacahua — Labyrinthes de mangroves" }
    },
    {
        src: "tours/bioluminiscencia/bioluminiscencia-laguna-manialtepec.webp",
        w: 1200, h: 1200,
        tag: "biolum",
        tagTitle: "Bioluminiscencia",
        title: "Nadar rodeada de luz",
        en: { tagTitle: "Bioluminescence", title: "Swimming in light" },
        fr: { tagTitle: "Bioluminescence", title: "Nager dans la lumière" }
    },
    {
        src: "tours/bioluminiscencia/mano-brillo-real-1.webp",
        w: 768, h: 1024,
        tag: "biolum",
        tagTitle: "Bioluminiscencia",
        title: "El agua responde con luz",
        en: { tagTitle: "Bioluminescence", title: "The water answers with light" },
        fr: { tagTitle: "Bioluminescence", title: "L'eau répond par la lumière" }
    },
    {
        src: "tours/bioluminiscencia/mano-agua-encendida.webp",
        w: 540, h: 960,
        tag: "biolum",
        tagTitle: "Bioluminiscencia",
        title: "Nadie sale igual de esta noche",
        en: { tagTitle: "Bioluminescence", title: "Nobody leaves this night unchanged" },
        fr: { tagTitle: "Bioluminescence", title: "Personne ne ressort inchangé de cette nuit" }
    },
    {
        src: "tours/tortugas/cria-en-concha-coco.webp",
        w: 768, h: 1024,
        tag: "turtles",
        tagTitle: "Ecológico",
        title: "Una cría, en la palma de la mano",
        en: { tagTitle: "Conservation", title: "A hatchling cradled in a coconut shell" },
        fr: { tagTitle: "Écologie", title: "Un bébé tortue dans une coque de coco" }
    },
    {
        src: "tours/tortugas/crias-en-cubeta.webp",
        w: 768, h: 1024,
        tag: "turtles",
        tagTitle: "Ecológico",
        title: "Listas para su primera nadada",
        en: { tagTitle: "Conservation", title: "Ready for their very first swim" },
        fr: { tagTitle: "Écologie", title: "Prêtes pour leur première baignade" }
    },
    {
        src: "tours/tortugas/visitantes-con-crias.webp",
        w: 1200, h: 1200,
        tag: "turtles",
        tagTitle: "Ecológico",
        title: "Con las crías, antes de soltarlas",
        en: { tagTitle: "Conservation", title: "With the hatchlings, just before release" },
        fr: { tagTitle: "Écologie", title: "Avec les bébés tortues, juste avant le lâcher" }
    },
    {
        src: "tours/tortugas/crias-laud-canasta-1.webp",
        w: 768, h: 1024,
        tag: "turtles",
        tagTitle: "Ecológico",
        title: "Tortugas laúd recién nacidas",
        en: { tagTitle: "Conservation", title: "Newly hatched leatherback sea turtles" },
        fr: { tagTitle: "Écologie", title: "Bébés tortues luth nouveau-nées" }
    },
    {
        src: "tours/delfines-ballenas/ballenas-aereo-1.webp",
        w: 784, h: 1200,
        tag: "turtles",
        tagTitle: "Vida Marina",
        title: "Dos ballenas, vistas desde arriba",
        en: { tagTitle: "Marine Life", title: "Two humpback whales seen from above" },
        fr: { tagTitle: "Vie Marine", title: "Deux baleines vues d'en haut" }
    },
    {
        src: "tours/delfines-ballenas/ballenas-aereo-soplo.webp",
        w: 799, h: 1200,
        tag: "turtles",
        tagTitle: "Vida Marina",
        title: "El soplo antes de sumergirse",
        en: { tagTitle: "Marine Life", title: "The spout just before diving deep" },
        fr: { tagTitle: "Vie Marine", title: "Le souffle juste avant de plonger" }
    },
    {
        src: "tours/atardecer-caballo/cruzando-rio-dos-jinetes.webp",
        w: 675, h: 1200,
        tag: "adventures",
        tagTitle: "Aventura",
        title: "Cruzando el río a caballo",
        en: { tagTitle: "Adventure", title: "Crossing the river on horseback" },
        fr: { tagTitle: "Aventure", title: "Traversée de la rivière à cheval" }
    },
    {
        src: "tours/atardecer-caballo/jinete-playa-rio-montanas.webp",
        w: 768, h: 1024,
        tag: "landscapes",
        tagTitle: "Paisaje",
        title: "Donde el río se junta con la playa",
        en: { tagTitle: "Landscape", title: "Where the river meets the ocean beach" },
        fr: { tagTitle: "Paysage", title: "Là où la rivière rejoint la plage" }
    },
    {
        src: "tours/atardecer-caballo/dos-mujeres-a-caballo.webp",
        w: 768, h: 1024,
        tag: "adventures",
        tagTitle: "Aventura",
        title: "Cabalgando entre palmeras",
        en: { tagTitle: "Adventure", title: "Horseback riding among palm groves" },
        fr: { tagTitle: "Aventure", title: "Balade à cheval parmi les palmiers" }
    },
    {
        src: "tours/kayak/kayak-entrando-tunel-manglar.webp",
        w: 768, h: 1024,
        tag: "adventures",
        tagTitle: "Aventura",
        title: "Entrando al túnel de manglar",
        en: { tagTitle: "Adventure", title: "Entering the red mangrove tunnel" },
        fr: { tagTitle: "Aventure", title: "Entrée dans le tunnel de mangroves" }
    },
    {
        src: "tours/kayak/kayak-resplandor-sol.webp",
        w: 768, h: 1024,
        tag: "adventures",
        tagTitle: "Aventura",
        title: "De frente al sol",
        en: { tagTitle: "Adventure", title: "Paddling straight into golden light" },
        fr: { tagTitle: "Aventure", title: "Face au soleil doré sur la lagune" }
    },
    {
        src: "tours/kayak/observacion-aves-laguna.webp",
        w: 768, h: 1024,
        tag: "adventures",
        tagTitle: "Aventura",
        title: "Observando aves desde la lancha",
        en: { tagTitle: "Adventure", title: "Birdwatching from the boat" },
        fr: { tagTitle: "Aventure", title: "Observation des oiseaux depuis le bateau" }
    },
    {
        src: "tours/kayak/kayak-canales-manialtepec.webp",
        w: 1200, h: 1200,
        tag: "adventures",
        tagTitle: "Aventura",
        title: "Manialtepec, 09:45 — Kayak entre canales",
        en: { tagTitle: "Adventure", title: "Manialtepec, 09:45 — Paddling the lagoon channels" },
        fr: { tagTitle: "Aventure", title: "Manialtepec, 09h45 — Kayak dans les canaux" }
    },
    {
        src: "tours/aguas-termales/poza-corazon-atotonilco.webp",
        w: 768, h: 768,
        tag: "landscapes",
        tagTitle: "Bienestar",
        title: "Una poza en forma de corazón",
        en: { tagTitle: "Wellness", title: "A heart-shaped pool" },
        fr: { tagTitle: "Bien-être", title: "Un bassin en forme de cœur" }
    },
    {
        src: "tours/aguas-termales/poza-redonda.webp",
        w: 552, h: 740,
        tag: "landscapes",
        tagTitle: "Bienestar",
        title: "Aguas termales, entre la selva",
        en: { tagTitle: "Wellness", title: "Volcanic hot springs hidden in the jungle" },
        fr: { tagTitle: "Bien-être", title: "Sources thermales volcaniques en pleine jungle" }
    },
    {
        src: "tours/chacahua/cocodrilo-pasto.webp",
        w: 720, h: 480,
        tag: "landscapes",
        tagTitle: "Paisaje",
        title: "Un cocodrilo tomando el sol",
        en: { tagTitle: "Landscape", title: "Wild crocodile basking in the sun" },
        fr: { tagTitle: "Paysage", title: "Crocodile sauvage se réchauffant au soleil" }
    },
    {
        src: "tours/chacahua/dos-cocodrilos-manglar.webp",
        w: 702, h: 468,
        tag: "landscapes",
        tagTitle: "Paisaje",
        title: "Chacahua, entre los manglares",
        en: { tagTitle: "Landscape", title: "Chacahua National Park among the mangroves" },
        fr: { tagTitle: "Paysage", title: "Parc de Chacahua, au cœur des mangroves" }
    },
    {
        src: "tours/mazunte/letrero-punta-cometa.webp",
        w: 768, h: 614,
        tag: "landscapes",
        tagTitle: "Costa",
        title: "Llegando a Punta Cometa",
        en: { tagTitle: "Coast", title: "Arriving at Punta Cometa cliffs" },
        fr: { tagTitle: "Côte", title: "Arrivée aux falaises de Punta Cometa" }
    },
    {
        src: "tours/mazunte/visitantes-con-venado.webp",
        w: 768, h: 1024,
        tag: "turtles",
        tagTitle: "Vida Silvestre",
        title: "La hora de comer de los venados",
        en: { tagTitle: "Wildlife", title: "Feeding time for the deer" },
        fr: { tagTitle: "Faune Sauvage", title: "L'heure du repas des cerfs" }
    },
    {
        src: "tours/mazunte/alimentando-venado-1.webp",
        w: 768, h: 1024,
        tag: "turtles",
        tagTitle: "Vida Silvestre",
        title: "Cara a cara con un venado cola blanca",
        en: { tagTitle: "Wildlife", title: "Up close with a white-tailed deer" },
        fr: { tagTitle: "Faune Sauvage", title: "Face à face avec un cerf de Virginie" }
    },
    {
        src: "tours/mazunte/degustacion-mezcal-visitantes.webp",
        w: 900, h: 1200,
        tag: "landscapes",
        tagTitle: "Costa",
        title: "Degustación de mezcal de la región",
        en: { tagTitle: "Coast", title: "Tasting local mezcal" },
        fr: { tagTitle: "Côte", title: "Dégustation de mezcal local" }
    },
    {
        src: "tours/atardecer-laguna/fogata-playa-grupo.webp",
        w: 720, h: 960,
        tag: "landscapes",
        tagTitle: "Paisaje",
        title: "Fogata en la Playa",
        en: { tagTitle: "Landscape", title: "Beach campfire at sunset" },
        fr: { tagTitle: "Paysage", title: "Feu de camp sur la plage" }
    }
];

function getGalleryPhotoText(photo) {
    const lang = getCurrentLang();
    if (lang === 'en' && photo.en) return photo.en;
    if (lang === 'fr' && photo.fr) return photo.fr;
    return { tagTitle: photo.tagTitle, title: photo.title };
}

let activeFilter = 'todos';
let isGalleryExpanded = false;
let currentFilteredPhotos = [...GALLERY_PHOTOS];
let currentLightboxIndex = 0;

function getAssetPrefix() {
    const styleLink = document.querySelector('link[href*="styles.css"]');
    if (styleLink) {
        const href = styleLink.getAttribute('href');
        return href.substring(0, href.indexOf('styles.css'));
    }
    return '';
}

function renderGalleryGrid() {
    const gridWrapper = document.getElementById('photos-grid-wrapper');
    if (!gridWrapper) return;
    
    gridWrapper.innerHTML = '';
    const prefix = getAssetPrefix();
    const itemsToShow = isGalleryExpanded ? currentFilteredPhotos.length : Math.min(8, currentFilteredPhotos.length);
    
    for (let i = 0; i < itemsToShow; i++) {
        const photo = currentFilteredPhotos[i];
        const localized = getGalleryPhotoText(photo);
        const itemDiv = document.createElement('div');
        itemDiv.className = 'gallery-item';
        
        /* Mosaico sin huecos: cada bloque de 8 llena 4x3 (o 2x6 en movil);
         * en el bloque incompleto, la ultima foto se estira hasta cerrar la fila. */
        const blockStart = i - (i % 8);
        if (itemsToShow - blockStart >= 8) {
            if (i % 8 === 0) itemDiv.classList.add('mosaic-lead');
            else if (i % 8 === 1) itemDiv.classList.add('mosaic-tall');
        } else if (i === itemsToShow - 1) {
            const rest = itemsToShow - blockStart;
            itemDiv.style.setProperty('--fill', 1 + (4 - rest % 4) % 4);
            itemDiv.style.setProperty('--fill-m', 1 + rest % 2);
        }
        
        itemDiv.setAttribute('onclick', 'openLightbox(' + i + ')');

        const imgEl = document.createElement('img');
        imgEl.src = prefix + 'assets/images/' + photo.src;
        imgEl.alt = localized.title;
        if (photo.w && photo.h) {
            imgEl.width = photo.w;
            imgEl.height = photo.h;
        }
        imgEl.loading = 'lazy';
        imgEl.decoding = 'async';

        const overlayEl = document.createElement('div');
        overlayEl.className = 'gallery-overlay';
        const tagSpan = document.createElement('span');
        tagSpan.className = 'photo-tag';
        tagSpan.textContent = localized.tagTitle;
        const capP = document.createElement('p');
        capP.textContent = localized.title;

        overlayEl.appendChild(tagSpan);
        overlayEl.appendChild(capP);
        itemDiv.appendChild(imgEl);
        itemDiv.appendChild(overlayEl);
        gridWrapper.appendChild(itemDiv);
    }
    
    const loadMoreContainer = document.getElementById('gallery-load-more-container');
    if (loadMoreContainer) {
        loadMoreContainer.style.display = (isGalleryExpanded || currentFilteredPhotos.length <= 8) ? 'none' : 'flex';
    }

    /* Las fotos son <div onclick>: se rehabilitan para teclado en cada pintado. */
    if (typeof enhanceGalleryKeyboard === 'function') enhanceGalleryKeyboard();
}

function filterGallery(tag) {
    activeFilter = tag;
    const filterButtons = document.querySelectorAll('#gallery-category-filters .filter-btn');
    filterButtons.forEach(btn => {
        btn.classList.remove('active');
        const onclickAttr = btn.getAttribute('onclick') || '';
        if (onclickAttr.includes("'" + tag + "'")) {
            btn.classList.add('active');
        }
    });
    
    if (tag === 'todos' || tag === 'all') {
        currentFilteredPhotos = [...GALLERY_PHOTOS];
    } else {
        currentFilteredPhotos = GALLERY_PHOTOS.filter(p => p.tag === tag);
    }
    renderGalleryGrid();
}

function expandGallery() {
    isGalleryExpanded = true;
    renderGalleryGrid();
}

function openLightbox(index) {
    currentLightboxIndex = index;
    const modal = document.getElementById('lightbox-modal');
    if (!modal) return;
    dialogReturnFocus = document.activeElement;
    updateLightboxContent();
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';
    const closeBtn = modal.querySelector('.lightbox-close');
    if (closeBtn) setTimeout(() => closeBtn.focus(), 30);
}

function closeLightbox() {
    const modal = document.getElementById('lightbox-modal');
    if (modal) {
        modal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }
    if (dialogReturnFocus && typeof dialogReturnFocus.focus === 'function') {
        dialogReturnFocus.focus();
    }
    dialogReturnFocus = null;
}

function changeLightboxImage(direction) {
    currentLightboxIndex += direction;
    if (currentLightboxIndex < 0) {
        currentLightboxIndex = currentFilteredPhotos.length - 1;
    } else if (currentLightboxIndex >= currentFilteredPhotos.length) {
        currentLightboxIndex = 0;
    }
    updateLightboxContent();
}

function updateLightboxContent() {
    const photo = currentFilteredPhotos[currentLightboxIndex];
    if (!photo) return;
    
    const localized = getGalleryPhotoText(photo);
    const prefix = getAssetPrefix();
    const imgEl = document.getElementById('lightbox-current-img');
    const captionEl = document.getElementById('lightbox-current-caption');
    const counterEl = document.getElementById('lightbox-current-counter');
    
    if (imgEl) {
        imgEl.style.opacity = '0';
        imgEl.src = prefix + 'assets/images/' + photo.src;
        imgEl.alt = localized.title;
        imgEl.onload = () => { imgEl.style.opacity = '1'; };
    }
    
    if (captionEl) captionEl.innerText = localized.title;
    if (counterEl) counterEl.innerText = (currentLightboxIndex + 1) + ' / ' + currentFilteredPhotos.length;
}

const TOUR_GUIDE_URLS = {
    es: {
        biolum: '/bioluminiscencia-oaxaca/',
        'laguna-sunset': '/atardecer-laguna-manialtepec/',
        tortugas: '/liberacion-tortugas-oaxaca/',
        delfines: '/avistamiento-delfines-oaxaca/',
        cabalgata: '/paseo-caballo-puerto-escondido/',
        kayak: '/kayak-manglares-manialtepec/',
        cascadas: '/cascadas-copalita-oaxaca/',
        tirolesa: '/tirolesa-puerto-escondido/',
        termales: '/aguas-termales-atotonilco-oaxaca/',
        chacahua: '/tour-chacahua/',
        mazunte: '/tour-mazunte-punta-cometa/'
    },
    en: {
        biolum: '/en/bioluminescence-tour-oaxaca/',
        'laguna-sunset': '/en/manialtepec-lagoon-sunset-tour/',
        tortugas: '/en/turtle-release-puerto-escondido/',
        delfines: '/en/dolphin-whale-watching-puerto-escondido/',
        cabalgata: '/en/sunset-horseback-riding-puerto-escondido/',
        kayak: '/en/kayak-manialtepec-lagoon/',
        cascadas: '/en/copalita-waterfalls-oaxaca/',
        tirolesa: '/en/zipline-puerto-escondido/',
        termales: '/en/atotonilco-hot-springs-oaxaca/',
        chacahua: '/en/chacahua-national-park-tour/',
        mazunte: '/en/mazunte-punta-cometa-tour/'
    },
    fr: {
        biolum: '/fr/bioluminescence-oaxaca/',
        'laguna-sunset': '/fr/coucher-soleil-lagune-manialtepec/',
        tortugas: '/fr/liberation-tortues-puerto-escondido/',
        delfines: '/fr/dauphins-baleines-puerto-escondido/',
        cabalgata: '/fr/balade-cheval-coucher-soleil/',
        kayak: '/fr/kayak-lagune-manialtepec/',
        cascadas: '/fr/cascades-copalita-oaxaca/',
        tirolesa: '/fr/tyrolienne-puerto-escondido/',
        termales: '/fr/sources-thermales-atotonilco/',
        chacahua: '/fr/parc-national-chacahua-tour/',
        mazunte: '/fr/excursion-mazunte-punta-cometa/'
    }
};

const TOUR_GUIDE_LINK_LABELS = {
    es: 'Ver guía completa del tour →',
    en: 'Read full tour guide →',
    fr: 'Voir le guide complet →'
};

function openTourModal(tourKey) {
    const lang = getCurrentLang();
    const langTours = TOURS_DATA_I18N[lang] || TOURS_DATA_I18N.es;
    const tour = langTours[tourKey] || TOURS_DATA_I18N.es[tourKey];
    if (!tour) return;
    
    activeTourKey = tourKey;
    
    const tagEl = document.getElementById('modal-tour-tag');
    if (tagEl) {
        tagEl.textContent = tour.tag;
        tagEl.className = 'exp-tag';
        if (tour.tag.includes('Nocturna') || tour.tag.includes('Única') || tour.tag.includes('Night') || tour.tag.includes('Nocturne')) {
            tagEl.classList.add('sunset');
        } else if (tour.tag.includes('Marina') || tour.tag.includes('Día') || tour.tag.includes('Wildlife') || tour.tag.includes('Nature')) {
            tagEl.classList.add('green');
        }
    }
    
    const titleEl = document.getElementById('modal-tour-title');
    if (titleEl) titleEl.textContent = tour.title;

    const descEl = document.getElementById('modal-tour-desc');
    if (descEl) descEl.textContent = tour.desc;

    const durEl = document.getElementById('modal-tour-duration');
    if (durEl) durEl.textContent = tour.duration;

    const timeEl = document.getElementById('modal-tour-time');
    if (timeEl) timeEl.textContent = tour.time;

    const incEl = document.getElementById('modal-tour-includes');
    if (incEl) incEl.textContent = tour.includes;

    const bringEl = document.getElementById('modal-tour-bring');
    if (bringEl) bringEl.textContent = tour.bring;

    const guideLinkEl = document.getElementById('modal-guide-link');
    if (guideLinkEl) {
        const langGuides = TOUR_GUIDE_URLS[lang] || TOUR_GUIDE_URLS.es;
        const guideUrl = langGuides[tourKey];
        if (guideUrl) {
            guideLinkEl.href = guideUrl;
            guideLinkEl.textContent = TOUR_GUIDE_LINK_LABELS[lang] || TOUR_GUIDE_LINK_LABELS.es;
            guideLinkEl.style.display = 'inline-flex';
        } else {
            guideLinkEl.style.display = 'none';
            guideLinkEl.href = '#';
        }
    }
    
    const modal = document.getElementById('tour-modal');
    if (modal) {
        dialogReturnFocus = document.activeElement;
        modal.style.display = 'flex';
        setTimeout(() => {
            modal.classList.add('active');
            /* El foco entraba y se quedaba en <body>: se lleva al cerrar del dialogo. */
            const firstStop = document.getElementById('modal-close');
            /* La transicion tambien anima visibility: los primeros cuadros el boton
               sigue oculto y rechaza el foco, asi que se reintenta hasta 30 cuadros. */
            const enfocar = (intentos) => {
                if (!firstStop || !modal.classList.contains('active')) return;
                firstStop.focus();
                if (document.activeElement !== firstStop && intentos > 0) {
                    requestAnimationFrame(() => enfocar(intentos - 1));
                }
            };
            enfocar(30);
        }, 10);
    }

    document.body.style.overflow = 'hidden';
}

function closeTourModal() {
    const modal = document.getElementById('tour-modal');
    if (modal) {
        modal.classList.remove('active');
        setTimeout(() => {
            modal.style.display = 'none';
        }, 300);
    }
    document.body.style.overflow = 'auto';
    activeTourKey = null;
    /* Devuelve el foco al control que abrio el dialogo. */
    if (dialogReturnFocus && typeof dialogReturnFocus.focus === 'function') {
        dialogReturnFocus.focus();
    }
    dialogReturnFocus = null;
}

window.openTourModal = openTourModal;
window.closeTourModal = closeTourModal;

function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

/* Normaliza para comparar: sin emoji, sin acentos, sin dobles espacios. */
function normalizeTourName(value) {
    return (value || '')
        .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{2190}-\u{21FF}]/gu, ' ')
        .normalize('NFD').replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/* Palabras sin valor distintivo en los tres idiomas del sitio. */
const TOUR_STOPWORDS = new Set([
    'tour', 'tours', 'de', 'del', 'la', 'las', 'el', 'los', 'en', 'y', 'a', 'al',
    'the', 'of', 'in', 'and', 'at', 'des', 'du', 'les', 'le', 'au', 'aux', 'et',
    'experiencia', 'experience', 'excursion', 'journee', 'day', 'magica', 'magic',
    'magique', 'paseo', 'completo', 'complete'
]);

function tourTokens(value) {
    return normalizeTourName(value)
        .split(' ')
        .filter(w => w.length >= 4 && !TOUR_STOPWORDS.has(w));
}

/* Puntua cuantas palabras distintivas comparten dos nombres de experiencia. */
function tourMatchScore(candidateTokens, wantedTokens) {
    if (!candidateTokens.length || !wantedTokens.length) return 0;
    let score = 0;
    for (const w of wantedTokens) {
        if (candidateTokens.indexOf(w) !== -1) score += 2;
        else if (candidateTokens.some(c => c.startsWith(w) || w.startsWith(c))) score += 1;
    }
    return score;
}

/**
 * Preselecciona la experiencia en el formulario y baja a la seccion de reserva.
 * Antes asignaba el texto tal cual: los 5 chips del asistente de WhatsApp
 * llegaban con emoji ("🌌 Bioluminiscencia Magica") y no coincidian con
 * ninguna opcion, asi que el <select> quedaba VACIO y el visitante perdia la
 * intencion que acababa de expresar. Ahora se busca coincidencia tolerante y,
 * si aun asi no hay ninguna, se respeta lo que el usuario ya tenia elegido.
 */
const WHATSAPP_NUMBER = '529541611334';

const CONTACT_INTENT_I18N = {
    es: (tour) => tour
        ? '¡Hola, Paraíso Laguna! 🌴 Vengo de su sitio y me interesa la experiencia de *' + tour + '*. ¿Me comparten disponibilidad y precio?'
        : '¡Hola, Paraíso Laguna! 🌴 Vengo de su sitio y quiero información para reservar una experiencia.',
    en: (tour) => tour
        ? 'Hello, Paraíso Laguna! 🌴 I came from your website and I am interested in *' + tour + '*. Could you share availability and pricing?'
        : 'Hello, Paraíso Laguna! 🌴 I came from your website and would like information to book an experience.',
    fr: (tour) => tour
        ? 'Bonjour Paraíso Laguna ! 🌴 Je viens de votre site et je suis intéressé par *' + tour + '*. Pouvez-vous m’indiquer les disponibilités et le tarif ?'
        : 'Bonjour Paraíso Laguna ! 🌴 Je viens de votre site et je souhaite des informations pour réserver.'
};

/* Abre WhatsApp con el mensaje ya redactado en el idioma de la pagina. */
function openWhatsAppIntent(tourLabel, source) {
    const lang = getCurrentLang();
    const build = CONTACT_INTENT_I18N[lang] || CONTACT_INTENT_I18N.es;
    const clean = tourLabel ? normalizeTourNameDisplay(tourLabel) : '';

    plAttribution.click();
    if (typeof gtag === 'function') {
        gtag('event', 'whatsapp_click', {
            'tour_name': clean || 'general',
            'source_section': source || 'unknown',
            'language': lang
        });
    }

    window.open('https://api.whatsapp.com/send?phone=' + WHATSAPP_NUMBER +
        '&text=' + encodeURIComponent(withOrigin(build(clean), 'selección de tour')), '_blank', 'noopener');
}

/* Quita solo los emoji decorativos, conservando acentos y mayusculas. */
function normalizeTourNameDisplay(value) {
    return (value || '')
        .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function selectTourAndScroll(tourName) {
    const expSelect = document.getElementById('booking-experience');
    let matchedLabel = null;

    /* Paginas sin formulario (blog, guias): el boton llamaba a esta funcion y
       no ocurria nada en absoluto porque no existen ni #booking-experience ni
       #contacto. Ahora se cumple lo que promete la etiqueta: abrir WhatsApp. */
    if (!expSelect && !document.getElementById('contacto')) {
        openWhatsAppIntent(tourName, 'inline_cta');
        return;
    }

    if (expSelect) {
        const wanted = normalizeTourName(tourName);
        const options = Array.from(expSelect.options).filter(o => o.value);

        /* 1. Coincidencia exacta. 2. Exacta ya normalizada. 3. Por palabras
           distintivas compartidas: asi "🌌 Bioluminiscencia Magica" encuentra
           la opcion "Tour Bioluminiscencia" en los tres idiomas. */
        let match = options.find(o => o.value === tourName);
        if (!match && wanted) match = options.find(o => normalizeTourName(o.value) === wanted);
        if (!match && wanted) match = options.find(o => normalizeTourName(o.textContent) === wanted);
        if (!match && wanted) {
            const wantedTokens = tourTokens(tourName);
            let best = null, bestScore = 0;
            options.forEach(o => {
                const score = Math.max(
                    tourMatchScore(tourTokens(o.value), wantedTokens),
                    tourMatchScore(tourTokens(o.textContent), wantedTokens)
                );
                if (score > bestScore) { bestScore = score; best = o; }
            });
            if (bestScore >= 2) match = best;
        }

        if (match) {
            expSelect.value = match.value;
            matchedLabel = match.textContent.trim();
            expSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
        /* Sin coincidencia: no se toca el campo. Nunca se borra la eleccion previa. */
    }

    announceSelection(matchedLabel);
    const booking = document.getElementById('booking-form-box');
    if (!booking) return scrollToSection('contacto');
    booking.tabIndex = -1;
    booking.focus({preventScroll: true});
    booking.scrollIntoView({
        block: 'start',
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
}

/* Confirmacion visible de que la eleccion se traslado al formulario. */
function announceSelection(label) {
    const box = document.getElementById('booking-selection-note');
    if (!box) return;
    const lang = getCurrentLang();
    if (!label) {
        box.textContent = '';
        box.classList.remove('active');
        return;
    }
    const prefix = lang === 'en' ? 'Preselected: ' : lang === 'fr' ? 'Présélectionné : ' : 'Preseleccionamos: ';
    box.textContent = prefix + label;
    box.classList.add('active');
}

window.scrollToSection = scrollToSection;
window.selectTourAndScroll = selectTourAndScroll;

const EXP_FILTER_I18N = {
    es: { showing: (n, t) => 'Mostrando ' + n + ' de ' + t + ' experiencias.', clear: 'Ver todas', empty: 'Ninguna experiencia coincide con este filtro.' },
    en: { showing: (n, t) => 'Showing ' + n + ' of ' + t + ' experiences.', clear: 'Show all', empty: 'No experience matches this filter.' },
    fr: { showing: (n, t) => 'Affichage de ' + n + ' sur ' + t + ' expériences.', clear: 'Tout afficher', empty: 'Aucune expérience ne correspond à ce filtre.' }
};

/* Informa cuantas tarjetas quedan visibles y ofrece una salida del filtro.
   Antes no habia contador ni estado vacio, y las 5 expediciones de dia
   completo seguian visibles bajo cualquier filtro, de modo que el filtro
   parecia no funcionar. */
function updateExperienceFilterStatus(category) {
    const status = document.getElementById('exp-filter-status');
    if (!status) return;
    const t = EXP_FILTER_I18N[getCurrentLang()] || EXP_FILTER_I18N.es;
    const all = document.querySelectorAll('#grid-tours-wrapper .exp-card');
    const shown = Array.from(all).filter(c => c.dataset.filteredOut !== 'true').length;

    if (category === 'all') {
        status.classList.remove('active');
        status.innerHTML = '';
        return;
    }
    status.classList.add('active');
    const label = shown === 0 ? t.empty : t.showing(shown, all.length);
    status.innerHTML = '<span>' + label + '</span> <button type="button" onclick="filterExperiences(\'all\')">' + t.clear + '</button>';
}

function filterExperiences(category) {
    const filterButtons = document.querySelectorAll('#exp-category-filters .filter-btn');
    filterButtons.forEach(btn => {
        const onclickAttr = btn.getAttribute('onclick') || '';
        const isActive = onclickAttr.includes("'" + category + "'");
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    /* Las expediciones de dia completo son otro nivel de catalogo: si hay un
       filtro activo se ocultan para que el resultado sea coherente. */
    const secondaryGrid = document.getElementById('secondary-tours-wrapper');
    const secondaryTitle = document.querySelector('.secondary-experiences-title');
    const mostrarTodo = (category === 'all' || !category);
    [secondaryGrid, secondaryTitle].forEach(el => {
        if (!el) return;
        /* .secondary-experiences-grid lleva "display: grid !important", asi que
           un style inline normal no lo oculta: hay que igualar la prioridad. */
        if (mostrarTodo) el.style.removeProperty('display');
        else el.style.setProperty('display', 'none', 'important');
    });

    const cards = document.querySelectorAll('#grid-tours-wrapper .exp-card');
    cards.forEach(card => {
        const cardId = card.id;
        let matches = false;
        if (category === 'all') matches = true;
        else if (category === 'nature') matches = (cardId === 'tour-card-turtles' || cardId === 'tour-card-dolphins');
        else if (category === 'adventure') matches = (cardId === 'tour-card-kayak' || cardId === 'tour-card-chacahua');
        else if (category === 'night') matches = (cardId === 'tour-card-biolum' || cardId === 'tour-card-horse');
        
        card.dataset.filteredOut = matches ? 'false' : 'true';

        if (matches) {
            card.style.display = 'flex';
            card.removeAttribute('aria-hidden');
            setTimeout(() => {
                card.style.opacity = '1';
                card.style.transform = 'translateY(0)';
            }, 50);
        } else {
            card.style.opacity = '0';
            card.style.transform = 'translateY(20px)';
            card.setAttribute('aria-hidden', 'true');
            setTimeout(() => {
                /* Si el filtro cambio durante la transicion, esta tarjeta ya
                   debe verse. El CSS lleva "display: flex !important": sin
                   igualar la prioridad quedaba invisible ocupando su hueco. */
                if (card.dataset.filteredOut !== 'true') return;
                card.style.setProperty('display', 'none', 'important');
            }, 300);
        }
    });

    updateExperienceFilterStatus(category);
}

function toggleMobileMenu() {
    const drawer = document.getElementById('mobile-drawer');
    const hamburgerBtn = document.getElementById('hamburger-btn');
    if (drawer) {
        drawer.classList.toggle('active');
        document.body.style.overflow = drawer.classList.contains('active') ? 'hidden' : '';
    }
    if (hamburgerBtn) hamburgerBtn.classList.toggle('active');
}

function closeMobileMenu() {
    const drawer = document.getElementById('mobile-drawer');
    const hamburgerBtn = document.getElementById('hamburger-btn');
    if (drawer) {
        drawer.classList.remove('active');
        document.body.style.overflow = '';
    }
    if (hamburgerBtn) hamburgerBtn.classList.remove('active');
}

function toggleWaChat() {
    const chatBox = document.getElementById('wa-chat-box');
    if (chatBox) chatBox.classList.toggle('active');
}

function waQuickChat(experienceName) {
    selectTourAndScroll(experienceName);
    toggleWaChat();
}

window.toggleWaChat = toggleWaChat;
window.waQuickChat = waQuickChat;

window.filterGallery = filterGallery;
window.expandGallery = expandGallery;
window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;
window.changeLightboxImage = changeLightboxImage;
window.filterExperiences = filterExperiences;
window.toggleMobileMenu = toggleMobileMenu;
window.closeMobileMenu = closeMobileMenu;

/* ==========================================================================
   ACCESIBILIDAD Y ESTADOS
   18 controles del sitio eran <div onclick>: 5 tarjetas de expedicion,
   8 fotos de galeria y 5 chips del asistente. No recibian foco, no se podian
   activar con teclado y los lectores de pantalla no los anunciaban como
   accionables. El acordeon y el boton de menu tampoco exponian su estado,
   y el modal de tour no cerraba con Escape ni movia el foco.
   ========================================================================== */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

const A11Y_I18N = {
    es: { openMenu: 'Abrir menú de navegación', closeMenu: 'Cerrar menú de navegación', closeDialog: 'Cerrar', tourDetails: 'Detalles del tour', photo: 'Ampliar foto', gallery: 'Foto ampliada', checkDate: 'Consultar mi fecha de viaje' },
    en: { openMenu: 'Open navigation menu', closeMenu: 'Close navigation menu', closeDialog: 'Close', tourDetails: 'Tour details', photo: 'Enlarge photo', gallery: 'Enlarged photo', checkDate: 'Check my travel date' },
    fr: { openMenu: 'Ouvrir le menu', closeMenu: 'Fermer le menu', closeDialog: 'Fermer', tourDetails: 'Détails de l’excursion', photo: 'Agrandir la photo', gallery: 'Photo agrandie', checkDate: 'Vérifier ma date de voyage' }
};

/* Convierte un <div onclick> en un control operable con teclado. */
function makeKeyboardOperable(el, label) {
    if (!el || el.dataset.kbReady === 'true') return;
    el.dataset.kbReady = 'true';
    if (!el.getAttribute('role')) el.setAttribute('role', 'button');
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (label && !el.getAttribute('aria-label')) el.setAttribute('aria-label', label);
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
            e.preventDefault();
            el.click();
        }
    });
}

let dialogReturnFocus = null;

function trapDialogFocus(dialog, event) {
    if (event.key !== 'Tab') return;
    const items = Array.from(dialog.querySelectorAll(FOCUSABLE))
        .filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
}

function enhanceAccessibility() {
    const lang = getCurrentLang();
    const t = A11Y_I18N[lang] || A11Y_I18N.es;

    /* --- 1. Controles de teclado para los <div onclick> --- */
    document.querySelectorAll('.sec-exp-card').forEach(card => {
        const title = card.querySelector('h4');
        makeKeyboardOperable(card, title ? t.tourDetails + ': ' + title.textContent.trim() : t.tourDetails);
    });
    document.querySelectorAll('.wa-chat-chip').forEach(chip => makeKeyboardOperable(chip, chip.textContent.trim()));

    /* --- 2. Acordeon de FAQ: estado expuesto --- */
    document.querySelectorAll('.faq-item').forEach(item => {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (!btn || !answer) return;
        if (!answer.id) answer.id = 'faq-answer-' + Math.random().toString(36).slice(2, 8);
        btn.setAttribute('aria-expanded', item.classList.contains('active') ? 'true' : 'false');
        btn.setAttribute('aria-controls', answer.id);
        btn.addEventListener('click', () => {
            /* El handler original ya alterno las clases; solo reflejamos el estado. */
            setTimeout(() => {
                document.querySelectorAll('.faq-item').forEach(other => {
                    const otherBtn = other.querySelector('.faq-question');
                    if (otherBtn) otherBtn.setAttribute('aria-expanded', other.classList.contains('active') ? 'true' : 'false');
                });
            }, 0);
        });
    });

    /* --- 3. Boton de menu: estado y etiqueta --- */
    const burger = document.getElementById('hamburger-btn');
    const drawer = document.getElementById('mobile-drawer');
    if (burger && drawer) {
        burger.setAttribute('aria-expanded', 'false');
        burger.setAttribute('aria-controls', 'mobile-drawer');
        const sync = () => {
            const open = drawer.classList.contains('active');
            burger.setAttribute('aria-expanded', open ? 'true' : 'false');
            burger.setAttribute('aria-label', open ? t.closeMenu : t.openMenu);
        };
        drawer.setAttribute('role', 'dialog');
        drawer.setAttribute('aria-modal', 'true');
        drawer.setAttribute('aria-label', drawer.querySelector('nav > span')?.textContent.trim() || t.openMenu);
        const close = drawer.querySelector('.drawer-close-btn');
        document.addEventListener('focusin', event => {
            if (drawer.classList.contains('active') && !drawer.contains(event.target)) {
                close?.focus({preventScroll:true});
            }
        });
        close?.setAttribute('aria-label', t.closeMenu);
        const languages = drawer.querySelector('.drawer-lang-switcher > span');
        if (languages) languages.textContent = {es:'Idioma', en:'Language', fr:'Langue'}[lang];

        new MutationObserver(() => {
            sync();
            if (drawer.classList.contains('active')) {
                drawer.scrollTop = 0;
                close?.focus({preventScroll:true});
            } else if (burger.offsetWidth) {
                burger.focus({preventScroll:true});
            }
        }).observe(drawer, {attributes:true, attributeFilter:['class']});
        document.addEventListener('keydown', e => {
            if (!drawer.classList.contains('active')) return;
            if (e.key === 'Escape') closeMobileMenu();
            else trapDialogFocus(drawer, e);
        });
        document.addEventListener('click', e => {
            if (drawer.classList.contains('active') && !drawer.contains(e.target) &&
                !burger.contains(e.target)) closeMobileMenu();
        });
        window.addEventListener('resize', () => {
            if (!burger.offsetWidth && drawer.classList.contains('active')) closeMobileMenu();
        });
        sync();
    }

    // Avoid covering the lunar panel or repeating the booking action.
    const sticky = document.querySelector('.mobile-sticky-cta');
    const inlineActions = document.querySelectorAll('#hero-btn-primary, #booking-form-box');
    if (sticky && inlineActions.length && 'IntersectionObserver' in window) {
        const visible = new Set();
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (entry.isIntersecting) visible.add(entry.target);
                else visible.delete(entry.target);
            }
            sticky.classList.toggle('inline-reservation-visible', visible.size > 0);
        }, {rootMargin:'-70px 0px 0px'});
        inlineActions.forEach(el => observer.observe(el));
    }

    const overlays = document.querySelectorAll('#mobile-drawer, #tour-modal, #lightbox-modal');
    const syncOverlays = new MutationObserver(() => {
        document.body.classList.toggle('ui-overlay-open',
            Array.from(overlays).some(el => el.classList.contains('active')));
    });
    overlays.forEach(el => syncOverlays.observe(el, {attributes:true, attributeFilter:['class']}));

    /* --- 4. Modal de tour: dialogo real (no cerraba con Escape) --- */
    const modal = document.getElementById('tour-modal');
    if (modal) {
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        const title = document.getElementById('modal-tour-title');
        if (title) {
            if (!title.id) title.id = 'modal-tour-title';
            modal.setAttribute('aria-labelledby', title.id);
        }
        const closeBtn = document.getElementById('modal-close');
        if (closeBtn && !closeBtn.getAttribute('aria-label')) closeBtn.setAttribute('aria-label', t.closeDialog);
        document.addEventListener('keydown', (e) => {
            if (!modal.classList.contains('active')) return;
            if (e.key === 'Escape') {
                e.preventDefault();
                closeTourModal();
            } else {
                trapDialogFocus(modal, e);
            }
        });
    }

    /* --- 5. Lightbox: dialogo real --- */
    const lightbox = document.getElementById('lightbox-modal');
    if (lightbox) {
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-label', t.gallery);
        const [prev, next] = {
            es: ['Foto anterior', 'Foto siguiente'],
            en: ['Previous photo', 'Next photo'],
            fr: ['Photo précédente', 'Photo suivante']
        }[lang];
        lightbox.querySelector('.lightbox-close')?.setAttribute('aria-label', t.closeDialog);
        lightbox.querySelector('.lightbox-prev')?.setAttribute('aria-label', prev);
        lightbox.querySelector('.lightbox-next')?.setAttribute('aria-label', next);
        document.addEventListener('keydown', (e) => {
            if (lightbox.classList.contains('active')) trapDialogFocus(lightbox, e);
        });
    }

    /* --- 6. Widget del hero. Era un <a href="#nosotros"> que envolvia un
           <div onclick>: anidamiento invalido, el teclado no alcanzaba la
           accion y la etiqueta del enlace ("ver el estado de la laguna")
           no correspondia con su destino. Pasa a ser un panel informativo
           con un unico boton real dentro. --- */
    const widgetAction = document.querySelector('.hero-live-widget-action');
    if (widgetAction && widgetAction.tagName !== 'BUTTON') {
        const widget = widgetAction.closest('.hero-live-widget');

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = widgetAction.className;
        btn.innerHTML = widgetAction.innerHTML;
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const contacto = document.getElementById('contacto');
            if (contacto) contacto.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => {
                const d = document.getElementById('booking-date');
                if (d) d.focus();
            }, 600);
        });
        widgetAction.replaceWith(btn);

        /* El contenedor deja de ser enlace y conserva su aspecto y contenido. */
        if (widget && widget.tagName === 'A') {
            const panel = document.createElement('div');
            panel.className = widget.className;
            panel.setAttribute('aria-label', widget.getAttribute('aria-label') || '');
            while (widget.firstChild) panel.appendChild(widget.firstChild);
            widget.replaceWith(panel);
        }
    }

    /* --- 7. Zonas de estado que el HTML no tenia --- */
    const expFilters = document.getElementById('exp-category-filters');
    if (expFilters && !document.getElementById('exp-filter-status')) {
        const status = document.createElement('p');
        status.id = 'exp-filter-status';
        status.className = 'exp-filter-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        expFilters.insertAdjacentElement('afterend', status);
    }

    const bookingForm = document.getElementById('whatsapp-booking-form');
    if (bookingForm && !document.getElementById('booking-selection-note')) {
        const note = document.createElement('p');
        note.id = 'booking-selection-note';
        note.className = 'booking-selection-note';
        note.setAttribute('role', 'status');
        note.setAttribute('aria-live', 'polite');
        bookingForm.insertAdjacentElement('beforebegin', note);
    }
}

/* La galeria se repinta al filtrar: sus fotos se rehabilitan cada vez. */
function enhanceGalleryKeyboard() {
    const t = A11Y_I18N[getCurrentLang()] || A11Y_I18N.es;
    document.querySelectorAll('#photos-grid-wrapper .gallery-item').forEach(item => {
        const img = item.querySelector('img');
        makeKeyboardOperable(item, t.photo + (img && img.alt ? ': ' + img.alt : ''));
    });
}

// Seven folded paper points and a fringe, drawn once with no external requests.
function posadaStar() {
    const ornament = document.createElement('span');
    ornament.className = 'posada-star';
    ornament.setAttribute('aria-hidden', 'true');
    const points = Array.from({length: 7}, (_, i) => `
        <g transform="rotate(${i * 360 / 7})">
            <path fill="#ffdf8b" d="M0 0L-8 -16L0 -46Z"/>
            <path fill="#d88435" d="M0 0L8 -16L0 -46Z"/>
            <path stroke="#fff4c0" stroke-width="1.6" stroke-dasharray="2 3" d="M0 -14V-34"/>
            <path stroke="#ffce70" fill="none" d="M-5 -24H5M-6 -21H6"/>
        </g>`).join('');
    ornament.innerHTML = `<svg viewBox="0 0 132 175" fill="none" focusable="false">
        <path stroke="#efca83" d="M65 0V41M17 0V54M115 0V32"/>
        <path fill="#ffe7ac" d="M17 47l2 7 6 2-6 2-2 8-2-8-6-2 6-2zM115 25l2 7 6 2-6 2-2 8-2-8-6-2 6-2zM112 115l2 7 6 2-6 2-2 8-2-8-6-2 6-2z"/>
        <g transform="translate(65 87)">
            <path stroke="#ffc768" stroke-width="2" d="M0 15V72M-5 13L-9 63M5 13L9 63"/>
            <path stroke="#54dfca" stroke-width="3" d="M-3 16L-5 68M3 16L5 68"/>
            ${points}
            <circle r="16" fill="#126e70" stroke="#ffe3a4" stroke-width="2"/>
            <circle r="12" stroke="#92f9dd" stroke-width="3" stroke-dasharray="2 3"/>
            <path fill="#fff1af" d="M0 -10L3 -3 10 0 3 3 0 10 -3 3 -10 0 -3 -3Z"/>
        </g>
    </svg>`;
    return ornament;
}

// Reflections are drawn once per size, independently of the lunar forecast.
function lagoonReflections(section) {
    const layer = document.createElement('canvas');
    layer.className = 'posada-water';
    layer.setAttribute('aria-hidden', 'true');
    const paint = () => {
        const ctx = layer.getContext('2d');
        if (!ctx) return;
        const w = section.clientWidth, h = section.clientHeight;
        if (!w || !h) return;
        layer.width = w;
        layer.height = h;
        let seed = 127;
        const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
        const mobile = w <= 768;
        for (let i = 0; i < Math.min(w * .7, 620); i++) {
            const x = random() * w;
            const wave = .42 + .055 * Math.sin(x / w * 8);
            const y = h * (wave + (random() - .5) * random() * .45);
            const size = .45 + random() ** 4 * 2.2;
            ctx.globalAlpha = (x < w * (mobile ? .54 : .42) ? .17 : .85) * random();
            ctx.fillStyle = i % 6 ? '#78fff8' : '#fff5bd';
            ctx.shadowColor = '#00eeff';
            ctx.shadowBlur = 5;
            ctx.beginPath();
            ctx.ellipse(x, y, size * 1.6, size * .64, -.14, 0, Math.PI * 2);
            ctx.fill();
        }
    };
    const observer = new ResizeObserver(paint);
    const ripple = event => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
            event.target.closest('a,button,input,select,textarea') || !layer.animate) return;
        const rect = section.getBoundingClientRect();
        const ring = document.createElement('span');
        ring.className = 'posada-ripple';
        ring.style.left = event.clientX - rect.left + 'px';
        ring.style.top = event.clientY - rect.top + 'px';
        section.append(ring);
        const pulse = ring.animate([{transform:'scale(.1)',opacity:.95},{transform:'scale(1)',opacity:0}],
            {duration:1050,easing:'ease-out'});
        pulse.onfinish = pulse.oncancel = () => ring.remove();
    };
    return active => {
        if (active && !layer.isConnected) {
            section.append(layer);
            observer.observe(section);
            section.addEventListener('pointerdown', ripple, {passive:true});
        } else if (!active) {
            observer.disconnect();
            layer.remove();
            section.removeEventListener('pointerdown', ripple);
        }
    };
}

// Medianoche en Oaxaca (UTC−06 en ambas fechas). También actualiza pestañas abiertas.
const HOLIDAY_ENABLED = true;
function initLagoonSeason(lang) {
    const hero = document.querySelector('.hero-inner');
    const primary = document.getElementById('hero-btn-primary');
    if (!HOLIDAY_ENABLED || !hero || !primary) return;
    const start = Date.parse('2026-12-17T00:00:00-06:00');
    const end = Date.parse('2027-01-07T00:00:00-06:00');
    const [welcome, action, message] = {
        es: ['Feliz Navidad desde Manialtepec', 'Consultar disponibilidad', '¡Hola! ¿Qué fechas tienen disponibles para visitar la laguna estas fiestas?'],
        en: ['Merry Christmas from Manialtepec', 'Check availability', 'Hello! Which dates are available for a lagoon visit this holiday season?'],
        fr: ['Joyeux Noël de Manialtepec', 'Voir les disponibilités', 'Bonjour ! Quelles dates sont disponibles pour visiter la lagune pendant les fêtes ?']
    }[lang];
    const banner = document.createElement('a');
    banner.className = 'lagoon-season';
    banner.target = '_blank';
    banner.rel = 'noopener noreferrer';
    const url = new URL(primary.href);
    url.searchParams.set('text', message);
    banner.href = url.href;
    const label = document.createElement('strong');
    label.textContent = action;
    const ornament = posadaStar();
    const water = 'ResizeObserver' in window ? lagoonReflections(hero.closest('.hero')) : null;
    const garland = document.createElement('span');
    garland.className = 'posada-glass';
    garland.setAttribute('aria-hidden', 'true');
    garland.innerHTML = '<i></i><i></i><i></i><i></i>';
    const greeting = document.createElement('span');
    greeting.textContent = welcome;
    banner.append(greeting, label);
    let timer;
    function refresh() {
        clearTimeout(timer);
        const now = Date.now();
        const active = now >= start && now < end;
        document.documentElement.classList.toggle('lagoon-holidays', active);
        if (active && !banner.isConnected) hero.prepend(garland, ornament, banner);
        if (!active) { banner.remove(); ornament.remove(); garland.remove(); }
        water?.(active);
        const delay = (active ? end : start) - now;
        if (delay > 0 && delay <= 2147483647) timer = setTimeout(refresh, delay);
    }
    refresh();
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
}

// Use only a known static page slug, never query strings, hashes or form data.
function withOrigin(message, button) {
    const lang = getCurrentLang().toUpperCase();
    const path = location.pathname.replace(/^\/(en\/|fr\/)?/, '').replace(/(index)?\.html$|\/$/g, '');
    const page = /^[a-z0-9/-]{1,80}$/.test(path) ? path.replace(/-/g, ' ') : 'Paraíso Laguna';
    return message + '\n\n[' + lang + ' · ' + page + ' · ' + button + plAttribution.label + ']';
}

function initReservationLinks() {
    const menu = document.querySelector('#mobile-drawer .submit-btn[href="#contacto"]');
    const primary = document.getElementById('hero-btn-primary');
    if (menu && primary) {
        menu.href = primary.href;
        menu.target = '_blank';
        menu.rel = 'noopener noreferrer';
        menu.textContent = primary.textContent.trim();
    }
    const labels = {
        hero_cta:'portada', mobile_sticky_cta:'barra móvil', footer_whatsapp:'pie',
        tour_hero_cta:'portada del tour', blog_moon_checker:'calendario lunar',
        page_content_cta:'artículo', floating_bubble:'chat', direct_link:'enlace',
        season:'Navidad', drawer:'menú'
    };
    function tag(link) {
        const url = new URL(link.href);
        if (!['wa.me','api.whatsapp.com'].includes(url.hostname)) return;
        const message = url.searchParams.get('text');
        if (!message && plAttribution.label && url.pathname === '/529541611334') {
            url.searchParams.set('text', withOrigin('Paraíso Laguna', 'contacto'));
            link.href = url.href;
            return;
        }
        if (!message || /\n\n\[(ES|EN|FR) · .*\]$/.test(message)) return;
        const source = detectWhatsAppSource(link);
        url.searchParams.set('text', withOrigin(message, labels[source] || source));
        link.href = url.href;
    }
    document.querySelectorAll('a[href*="wa.me"], a[href*="api.whatsapp.com"]').forEach(tag);
    // The lunar checker rebuilds its link when the travel date changes.
    document.addEventListener('click', event => {
        const link = event.target.closest('a[href]');
        if (link) tag(link);
    }, true);
}

function initApp() {
    initLagoonSeason(getCurrentLang());
    initReservationLinks();
    // Keep the HTML anchor as a fallback without a second jump to Contact.
    if (document.getElementById('booking-form-box')) {
        document.querySelectorAll('a[href="#contacto"][onclick*="selectTourAndScroll"]').forEach(link => {
            link.addEventListener('click', event => event.preventDefault());
        });
        document.getElementById('booking-experience')?.addEventListener('change', event => {
            const field = event.currentTarget;
            announceSelection(field.value ? field.selectedOptions[0].textContent.trim() : '');
        });
    }
    const lang = getCurrentLang();

    const revealElements = document.querySelectorAll('.reveal');
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0,
        rootMargin: '0px 0px -50px 0px'
    });
    revealElements.forEach(el => revealObserver.observe(el));

    const SYNODIC = 29.53058867;
    const moonAge = ((Date.now() - Date.UTC(2000, 0, 6, 18, 14)) / 86400000) % SYNODIC;
    const phaseList = MOON_PHASES_I18N[lang] || MOON_PHASES_I18N.es;
    const matchedPhase = phaseList.find(([limit]) => moonAge <= limit);
    const moonName = matchedPhase ? matchedPhase[1] : phaseList[0][1];
    const moonEl = document.getElementById('moon-phase');
    if (moonEl) moonEl.textContent = moonName;

    const moonIllum = (1 - Math.cos((moonAge / SYNODIC) * 2 * Math.PI)) / 2;
    const glowEl = document.getElementById('glow-potential');
    const glowTexts = GLOW_POTENTIAL_I18N[lang] || GLOW_POTENTIAL_I18N.es;
    if (glowEl) {
        if (moonIllum < 0.35) {
            glowEl.textContent = glowTexts.high;
            glowEl.style.color = 'var(--accent-green, #00A86B)';
        } else if (moonIllum < 0.7) {
            glowEl.textContent = glowTexts.medium;
            glowEl.style.color = '';
        } else {
            glowEl.textContent = glowTexts.low;
            glowEl.style.color = 'var(--accent-orange, #FF7A00)';
        }
    }

    const faqItems = document.querySelectorAll('.faq-item');
    faqItems.forEach(item => {
        const questionBtn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');
        if (questionBtn && answer) {
            questionBtn.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                faqItems.forEach(otherItem => {
                    otherItem.classList.remove('active');
                    const otherAns = otherItem.querySelector('.faq-answer');
                    if (otherAns) otherAns.style.maxHeight = null;
                });
                if (!isActive) {
                    item.classList.add('active');
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                }
            });
        }
    });

    
    let lastCalculatedMoon = null;
    window.lastCalculatedMoon = null;

    const dateInput = document.getElementById('booking-date');
    const moonPreview = document.getElementById('booking-moon-preview');
    const expSelect = document.getElementById('booking-experience');

    function updateDateMoonPreview() {
        if (!dateInput || !moonPreview) return;
        const selectedDate = dateInput.value;
        if (!selectedDate) {
            moonPreview.classList.remove('active', 'glow-high', 'glow-med', 'glow-low');
            moonPreview.innerHTML = '';
            lastCalculatedMoon = null;
            window.lastCalculatedMoon = null;
            return;
        }

        const chosenTour = expSelect ? expSelect.value : '';
        const moonSensitive = !chosenTour || MOON_SENSITIVE_TOURS.indexOf(chosenTour) !== -1;

        const moonData = calculateMoonData(selectedDate + 'T12:00:00', lang, moonSensitive);
        lastCalculatedMoon = moonData;
        window.lastCalculatedMoon = moonData;

        const headingText = lang === 'en' ? '🌙 Projected Moon for this date' :
                            lang === 'fr' ? '🌙 Prévision lunaire pour cette date' :
                            '🌙 Proyección lunar para esta fecha';

        moonPreview.className = 'moon-date-preview active ' + moonData.previewClass;
        moonPreview.innerHTML = `
            <div class="moon-preview-header">
                <span>${headingText}: <strong>${moonData.phaseName}</strong></span>
                <span class="moon-preview-badge ${moonData.badgeClass}">${moonData.glowLabel}</span>
            </div>
            <p class="moon-preview-tip">${moonData.tip}</p>
        `;
    }

    if (dateInput) {
        /* El campo aceptaba fechas pasadas: se ancla el minimo al dia de hoy
           en hora local para no enviar una solicitud imposible por WhatsApp. */
        if (!dateInput.getAttribute('min')) {
            const now = new Date();
            const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
                .toISOString().slice(0, 10);
            dateInput.setAttribute('min', localToday);
        }
        dateInput.addEventListener('change', updateDateMoonPreview);
        dateInput.addEventListener('input', updateDateMoonPreview);
    }
    if (expSelect) {
        expSelect.addEventListener('change', () => {
            if (dateInput && dateInput.value) updateDateMoonPreview();
        });
    }

    const bookingForm = document.getElementById('whatsapp-booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const currentConfig = I18N_FORM[lang] || I18N_FORM.es;
            
            const name = (document.getElementById('booking-name')?.value || '').trim();
            const expSelectEl = document.getElementById('booking-experience');
            const rawExperience = expSelectEl?.value || '';
            const experience = rawExperience
                ? normalizeTourNameDisplay(expSelectEl.options[expSelectEl.selectedIndex]?.textContent || rawExperience)
                : '';
            const guests = document.getElementById('booking-guests')?.value || '';
            const date = document.getElementById('booking-date')?.value || '';
            const notes = (document.getElementById('booking-notes')?.value || '').trim();

            if (!experience || !guests || !date) {
                alert(currentConfig.alertMsg);
                return;
            }

            let formattedDate = currentConfig.soon;
            if (date) {
                const dateObj = new Date(date + 'T00:00:00');
                const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
                formattedDate = dateObj.toLocaleDateString(currentConfig.locale, options);
            }

            const whatsappNumber = '529541611334';
            const message = currentConfig.buildMessage(name, experience, guests, formattedDate, notes);
            const encodedMessage = encodeURIComponent(withOrigin(message, 'cotizador'));

            plAttribution.click();
            if (typeof gtag === 'function') {
                gtag('event', 'generate_lead', {
                    'event_category': 'Engagement',
                    'event_label': 'Formulario Contacto: ' + experience,
                    'language': lang,
                    'value': 1
                });
            }

            const whatsappUrl = 'https://api.whatsapp.com/send?phone=' + whatsappNumber + '&text=' + encodedMessage;
            window.open(whatsappUrl, '_blank');
        });
    }

    const modal = document.getElementById('tour-modal');
    const closeBtn = document.getElementById('modal-close');
    const ctaBtn = document.getElementById('modal-cta-btn');

    if (closeBtn) closeBtn.addEventListener('click', closeTourModal);
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeTourModal();
        });
    }

    if (ctaBtn) {
        ctaBtn.addEventListener('click', () => {
            if (!activeTourKey) return;
            const langTours = TOURS_DATA_I18N[lang] || TOURS_DATA_I18N.es;
            const tour = langTours[activeTourKey] || TOURS_DATA_I18N.es[activeTourKey];
            const currentConfig = I18N_FORM[lang] || I18N_FORM.es;

            const whatsappNumber = '529541611334';
            const message = currentConfig.buildModalMessage(tour);
            const encodedMessage = encodeURIComponent(withOrigin(message, 'ficha de tour'));

            plAttribution.click();
            if (typeof gtag === 'function') {
                gtag('event', 'generate_lead', {
                    'event_category': 'Engagement',
                    'event_label': 'Modal Cotizar: ' + tour.title,
                    'language': lang,
                    'value': 1
                });
            }

            const whatsappUrl = 'https://api.whatsapp.com/send?phone=' + whatsappNumber + '&text=' + encodedMessage;
            window.open(whatsappUrl, '_blank');
        });
    }

    const lightboxModal = document.getElementById('lightbox-modal');
    if (lightboxModal) {
        lightboxModal.addEventListener('click', (e) => {
            if (e.target === lightboxModal || e.target.classList.contains('lightbox-content-wrapper')) {
                closeLightbox();
            }
        });
    }
    
    document.addEventListener('keydown', (e) => {
        if (!lightboxModal || !lightboxModal.classList.contains('active')) return;
        if (e.key === 'Escape') closeLightbox();
        if (e.key === 'ArrowLeft') changeLightboxImage(-1);
        if (e.key === 'ArrowRight') changeLightboxImage(1);
    });

    initBlogMoonChecker();
    initWhatsAppClickTracking();
    renderGalleryGrid();
    enhanceAccessibility();
}

/**
 * Detecta la sección de origen para atribución granular en GA4.
 */
function detectWhatsAppSource(el) {
    if (el.matches('.lagoon-season')) return 'season';
    if (el.closest('#mobile-drawer')) return 'drawer';
    if (el.id === 'hero-btn-primary' || el.closest('#inicio')) return 'hero_cta';
    if (el.classList.contains('mobile-sticky-cta')) return 'mobile_sticky_cta';
    if (el.classList.contains('wa-floating-bubble') || el.closest('#wa-chat-widget')) return 'floating_bubble';
    if (el.closest('.tour-hero')) return 'tour_hero_cta';
    if (el.closest('#blog-moon-result')) return 'blog_moon_checker';
    if (el.closest('#main-footer, footer:not(.post-footer-cta)')) return 'footer_whatsapp';
    if (el.closest('.post-content, .blog-post-container')) return 'page_content_cta';
    return 'direct_link';
}

/**
 * Deduce el tour asociado desde data-tour, parámetro text de WhatsApp o la ruta actual.
 */
function extractWhatsAppTourName(el, rawUrl) {
    if (el.dataset && el.dataset.tour) return el.dataset.tour;
    const textMatch = rawUrl ? (() => {
        try {
            return new URL(rawUrl, window.location.origin).searchParams.get('text') || '';
        } catch (_) {
            return '';
        }
    })() : '';
    const hay = normalizeTourName(textMatch + ' ' + window.location.pathname);
    const known = [
        ['biolumin', 'Bioluminiscencia'],
        ['tortug', 'Liberación de Tortugas'],
        ['turtle', 'Liberación de Tortugas'],
        ['tortues', 'Liberación de Tortugas'],
        ['delfin', 'Delfines y Ballenas'],
        ['dolphin', 'Delfines y Ballenas'],
        ['dauphin', 'Delfines y Ballenas'],
        ['balein', 'Delfines y Ballenas'],
        ['cabalgat', 'Atardecer a Caballo'],
        ['caballo', 'Atardecer a Caballo'],
        ['horseback', 'Atardecer a Caballo'],
        ['cheval', 'Atardecer a Caballo'],
        ['kayak', 'Paseo en Kayak'],
        ['chacahua', 'Tour de Chacahua'],
        ['cascad', 'Cascadas de Copalita'],
        ['tiroles', 'Tirolesa Extrema'],
        ['tyrolien', 'Tirolesa Extrema'],
        ['termal', 'Aguas Termales'],
        ['thermal', 'Aguas Termales'],
        ['mazunte', 'Tour de Mazunte']
    ];
    for (const [needle, label] of known) {
        if (hay.includes(needle)) return label;
    }
    const slug = window.location.pathname.replace(/^\/+|\/+$/g, '');
    return slug || 'general';
}

/**
 * Registra en GA4 todos los clics directos a WhatsApp (enlaces wa.me, burbuja y widget blog).
 */
function initWhatsAppClickTracking() {
    if (window.__waTrackingBound) return;
    window.__waTrackingBound = true;

    document.addEventListener('click', (e) => {
        if (!e.target || typeof e.target.closest !== 'function') return;

        const directLink = e.target.closest('a[href*="wa.me"], a[href*="api.whatsapp.com"]');
        const bubbleTrigger = e.target.closest('.wa-floating-bubble[onclick*="wa.me"], .wa-floating-bubble[onclick*="api.whatsapp.com"]');
        const inlineBlogTrigger = (!directLink && !bubbleTrigger)
            ? e.target.closest('[onclick*="waQuickChat"]')
            : null;

        let targetEl = directLink || bubbleTrigger;
        let rawUrl = '';
        let sourceSection = '';

        if (directLink) {
            rawUrl = directLink.href || '';
            sourceSection = detectWhatsAppSource(directLink);
        } else if (bubbleTrigger) {
            const m = (bubbleTrigger.getAttribute('onclick') || '').match(/https:\/\/[^'"\s)]+/);
            rawUrl = m ? m[0] : '';
            sourceSection = 'floating_bubble';
        } else if (inlineBlogTrigger && typeof window.waQuickChat === 'function' && window.waQuickChat.toString().includes('wa.me')) {
            targetEl = inlineBlogTrigger;
            const m = (inlineBlogTrigger.getAttribute('onclick') || '').match(/'([^']+)'/);
            rawUrl = m ? '?text=' + encodeURIComponent(m[1]) : '';
            sourceSection = detectWhatsAppSource(inlineBlogTrigger);
        }

        if (!targetEl) return;
        plAttribution.click();
        if (typeof window.gtag !== 'function') return;

        window.gtag('event', 'whatsapp_click', {
            'event_category': 'Conversion',
            'tour_name': extractWhatsAppTourName(targetEl, rawUrl),
            'source_section': sourceSection,
            'page_path': window.location.pathname,
            'language': getCurrentLang(),
            'link_url': 'https://wa.me/'
        });
    });
}

function initBlogMoonChecker() {
    const input = document.getElementById('blog-moon-date-input');
    const resultBox = document.getElementById('blog-moon-result');
    if (!input || !resultBox) return;

    const lang = getCurrentLang();

    if (!input.getAttribute('min')) {
        const now = new Date();
        const localToday = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        input.setAttribute('min', localToday);
        if (!input.value) input.value = localToday;
    }

    function update() {
        if (!input.value) return;
        const data = calculateMoonData(input.value + 'T12:00:00', lang, true);
        const heading = lang === 'en' ? 'Projected Moon for this date' :
                        lang === 'fr' ? 'Prévision lunaire pour cette date' :
                        'Proyección lunar para esta fecha';
        const illumLabel = lang === 'en' ? 'Illumination' :
                           lang === 'fr' ? 'Illumination' :
                           'Iluminación';
        const bookBtnText = lang === 'en' ? 'Book for this date on WhatsApp ➔' :
                            lang === 'fr' ? 'Réserver pour cette date sur WhatsApp ➔' :
                            'Apartar esta fecha por WhatsApp ➔';

        const waMsg = lang === 'en' ? `Hello Paraíso Laguna! 🌴 I checked your moon calendar for ${input.value} (${data.phaseName}, ${data.glowLabel}) and would like to book the Bioluminescence Tour.` :
                      lang === 'fr' ? `Bonjour Paraíso Laguna ! 🌴 J'ai vérifié le calendrier lunaire pour le ${input.value} (${data.phaseName}, ${data.glowLabel}) et je souhaite réserver le tour de bioluminescence.` :
                      `¡Hola Paraíso Laguna! 🌴 Revisé su calendario lunar para el ${input.value} (${data.phaseName}, ${data.glowLabel}) y quiero reservar el Tour de Bioluminiscencia.`;

        resultBox.className = 'moon-date-preview active ' + data.previewClass;
        resultBox.innerHTML = `
            <div class="moon-preview-header">
                <span>🌙 ${heading}: <strong>${data.phaseName}</strong> (${illumLabel}: ${data.illumination}%)</span>
                <span class="moon-preview-badge ${data.badgeClass}">${data.glowLabel}</span>
            </div>
            <p class="moon-preview-tip" style="margin: 0.5rem 0 1rem 0;">${data.tip}</p>
            <a href="https://wa.me/529541611334?text=${encodeURIComponent(waMsg)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="display:inline-flex; align-items:center; gap:0.5rem; font-size:0.85rem; padding:0.5rem 1.25rem; min-height:40px; background: linear-gradient(135deg, #25D366, #128C7E); box-shadow: 0 4px 15px rgba(37, 211, 102, 0.25);">
                ${bookBtnText}
            </a>
        `;
    }

    input.addEventListener('change', update);
    input.addEventListener('input', update);
    update();
}

window.calculateMoonData = calculateMoonData;
window.enhanceAccessibility = enhanceAccessibility;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}
