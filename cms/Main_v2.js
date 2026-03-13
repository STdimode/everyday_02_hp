/**
 * Intersection Observer Setup
 * Reuses a single observer for all fade-up animations.
 */
const fadeUpObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Optional: unobserve after animating in
            // fadeUpObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.fade-up-element').forEach(el => {
        fadeUpObserver.observe(el);
    });

    initNavbar();
    initCustomCursor();
    initHero();
    initEveryday();
    initSermon();
    initMediaNotice();
    initNextGen();
    initNewFamily();
});

/* --------------------------------------------------------------------------
   Utility Functions
-------------------------------------------------------------------------- */
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const easeInOutQuart = (t) => t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
const easeInOutCubic = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

function initNavbar() {
    const navbar = document.getElementById('navbar');
    const megaMenu = document.getElementById('mega-menu');
    const menuBtn = document.getElementById('navbar-menu-btn');
    const gnbItems = document.querySelectorAll('.gnb-item');
    let closeTimer = null;

    // Scroll listener for dark mode and progress
    window.addEventListener('scroll', () => {
        const scrolled = window.scrollY;
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? scrolled / scrollable : 0;

        if (progress > 0.28) {
            navbar.classList.add('is-dark');
        } else {
            navbar.classList.remove('is-dark');
        }
    });

    // Mega menu logic
    const openMega = () => {
        if (closeTimer) clearTimeout(closeTimer);
        megaMenu.style.display = 'block';
        navbar.style.borderBottom = '1px solid rgba(0,0,0,0.07)';
    };

    const closeMega = () => {
        closeTimer = setTimeout(() => {
            megaMenu.style.display = 'none';
            navbar.style.borderBottom = navbar.classList.contains('is-dark')
                ? '1px solid rgba(255,255,255,0.12)'
                : '1px solid rgba(0,0,0,0.07)';
        }, 80);
    };

    gnbItems.forEach(item => {
        item.addEventListener('mouseenter', openMega);
    });

    megaMenu.addEventListener('mouseenter', openMega);
    megaMenu.addEventListener('mouseleave', closeMega);
    navbar.addEventListener('mouseleave', closeMega);

    // Mobile menu toggle
    menuBtn.addEventListener('click', () => {
        // Toggle mobile drawer logic here
    });
}

function initCustomCursor() {
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const wrap = document.getElementById('custom-cursor');
    const svg = document.getElementById('custom-cursor-svg');
    if (!wrap || !svg) return;

    let tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    let cx = tx, cy = ty;
    let rot = 0;
    let raf = 0;
    let targetOpacity = 1;
    let currentOpacity = 1;

    const checkZone = () => {
        // Method 1: pointer-based (works for normal elements)
        const el = document.elementFromPoint(tx, ty);
        const inDefaultByPointer = !!(el && el.closest('[data-default-cursor="true"]'));

        // Method 2: rect-based (catches overflow:hidden / absolute-stacked zones)
        const zones = document.querySelectorAll('[data-default-cursor="true"]');
        const inDefaultByRect = Array.from(zones).some(zone => {
            const r = zone.getBoundingClientRect();
            return tx >= r.left && tx <= r.right && ty >= r.top && ty <= r.bottom;
        });

        const inDefaultZone = inDefaultByPointer || inDefaultByRect;
        if (inDefaultZone) {
            targetOpacity = 0;
            document.documentElement.style.cursor = 'auto';
        } else {
            targetOpacity = 1;
            document.documentElement.style.cursor = 'none';
        }
    };

    const onMove = (e) => {
        tx = e.clientX;
        ty = e.clientY;
        checkZone();
    };

    const onScroll = () => {
        checkZone();
    };

    const tick = () => {
        cx += (tx - cx) * 0.1;
        cy += (ty - cy) * 0.1;
        rot += 0.59;

        // Smooth opacity lerp (speed: fast-in, normal-out)
        const speed = targetOpacity === 0 ? 0.08 : 0.06;
        currentOpacity += (targetOpacity - currentOpacity) * speed;

        wrap.style.transform = `translate(${cx.toFixed(1)}px, ${cy.toFixed(1)}px)`;
        wrap.style.opacity = currentOpacity.toFixed(3);

        svg.style.transform = `rotate(${rot.toFixed(1)}deg)`;

        raf = requestAnimationFrame(tick);
    };

    document.documentElement.style.cursor = 'none';
    window.addEventListener('mousemove', onMove);
    window.addEventListener('scroll', onScroll, { passive: true });
    raf = requestAnimationFrame(tick);
}

/* --------------------------------------------------------------------------
   Hero Section
-------------------------------------------------------------------------- */
function initHero() {
    const wrap = document.getElementById('hero-wrap');
    if (!wrap) return;

    const clip = document.getElementById('hero-clip');
    const img = document.getElementById('hero-img');
    const ov = document.getElementById('hero-overlay');
    const leftText = document.getElementById('hero-text-left');
    const rightText = document.getElementById('hero-text-right');
    const hint = document.getElementById('hero-hint');
    const hintText = document.getElementById('hero-hint-text');
    const hintLine = document.getElementById('hero-hint-line');

    const RECT = [
        [0,0], [100,0], [100,0], [100,0], [100,100], [100,100], [100,100], [0,100], [0,100], [0,100], [0,0], [0,0]
    ];

    function computeCross(vw, vh) {
        const ARM_X_SPAN = 32;
        const TARGET = (76 * 1080) / (32 * 1920);
        const vSpanRaw = TARGET * ARM_X_SPAN * vw / vh;
        const vSpan = Math.max(36, Math.min(76, vSpanRaw));

        const vTop = (100 - vSpan) / 2;
        const vBot = vTop + vSpan;
        const hTop = vTop + (20 / 76) * vSpan;
        const hBot = vTop + (32 / 76) * vSpan;

        return [
            [46, vTop], [54, vTop], [54, hTop], [66, hTop], [66, hBot], [54, hBot], [54, vBot], [46, vBot], [46, hBot], [34, hBot], [34, hTop], [46, hTop]
        ];
    }

    function buildClipPath(cross, e) {
        return `polygon(${cross.map((pt, i) => `${lerp(pt[0], RECT[i][0], e).toFixed(2)}% ${lerp(pt[1], RECT[i][1], e).toFixed(2)}%`).join(', ')})`;
    }

    let cross = computeCross(window.innerWidth, window.innerHeight);

    const update = () => {
        const scrolled = -wrap.getBoundingClientRect().top;
        const scrollable = wrap.offsetHeight - window.innerHeight;
        if (scrollable <= 0) return;

        const raw = Math.max(0, Math.min(1, scrolled / scrollable));
        const prog = isNaN(raw) ? 0 : raw;
        const e = easeInOutQuart(prog);

        if (clip) clip.style.clipPath = buildClipPath(cross, e);
        if (img) img.style.transform = `scale(1.06) translateY(${(e * 4).toFixed(1)}%)`;

        if (ov) {
            const ov1 = (0.12 + e * 0.32).toFixed(2);
            const ov2 = (0.22 + e * 0.38).toFixed(2);
            ov.style.background = `linear-gradient(160deg, rgba(0,0,0,${ov1}) 0%, rgba(0,0,0,${ov2}) 100%)`;
        }

        const textT = clamp((e - 0.1) / 0.5, 0, 1);
        const tv = Math.round(lerp(10, 255, textT));
        const textColor = `rgb(${tv},${tv},${tv})`;
        const shadowOp = clamp(e * 1.2, 0, 0.8).toFixed(2);
        const textShadow = `0 2px 28px rgba(0,0,0,${shadowOp})`;

        const slideT = clamp(e / 0.45, 0, 1);
        if (leftText) {
            leftText.style.transform = `translateX(${lerp(0, -3, slideT)}vw)`;
            leftText.style.color = textColor;
            leftText.style.textShadow = textShadow;
        }
        if (rightText) {
            rightText.style.transform = `translateX(${lerp(0, 3, slideT)}vw)`;
            rightText.style.color = textColor;
            rightText.style.textShadow = textShadow;
        }

        if (hint) hint.style.opacity = Math.max(0, 1 - prog * 2.2);
        const hintV = Math.round(lerp(100, 255, Math.min(1, prog * 3)));
        if (hintText) hintText.style.color = `rgb(${hintV},${hintV},${hintV})`;
        if (hintLine) hintLine.style.background = `rgb(${hintV},${hintV},${hintV})`;
    };

    window.addEventListener('resize', () => {
        cross = computeCross(window.innerWidth, window.innerHeight);
        requestAnimationFrame(update);
    });

    window.addEventListener('scroll', () => {
        requestAnimationFrame(update);
    }, { passive: true });

    update();
}

/* --------------------------------------------------------------------------
   Everyday Section
-------------------------------------------------------------------------- */
function initEveryday() {
    const wrap = document.getElementById('everyday-wrap');
    if (!wrap) return;

    const title = document.getElementById('everyday-title');
    const sub = document.getElementById('everyday-sub');
    const menu = document.getElementById('everyday-menu');

    function getContainerLeft(vw) {
        const containerW = Math.min(vw, 1600);
        return (vw - containerW) / 2 + containerW * 0.05;
    }

    let startTx = 0, startTy = 0;

    const computeStart = () => {
        if (!title) return;
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const w = title.offsetWidth;
        const h = title.offsetHeight;
        const finalX = getContainerLeft(vw);
        const finalY = vh * 0.26;

        startTx = (vw * 0.5 - w * 0.5) - finalX;
        startTy = (vh * 0.5 - h * 0.5) - finalY;

        title.style.left = `${finalX}px`;
        if (sub) sub.style.left = `${finalX}px`;
        if (menu) menu.style.right = `${finalX}px`;

        // Setup initial position (smooth transition from hero)
        title.style.transition = 'none';
        title.style.transform = `translate(${startTx}px, ${startTy}px)`;
        requestAnimationFrame(() => {
            title.style.transition = 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)';
        });
    };

    if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(computeStart);
    } else {
        computeStart();
    }
    window.addEventListener('resize', computeStart);

    const update = () => {
        const scrolled = -wrap.getBoundingClientRect().top;
        const scrollable = wrap.offsetHeight - window.innerHeight;
        if (scrollable <= 0) return;

        const raw = Math.max(0, Math.min(1, scrolled / scrollable));
        const e = easeInOutCubic(isNaN(raw) ? 0 : raw);

        if (title) {
            title.style.transform = `translate(${lerp(startTx, 0, e)}px, ${lerp(startTy, 0, e)}px)`;
        }

        if (sub) {
            const subOp = clamp((e - 0.65) / 0.3, 0, 1);
            sub.style.opacity = subOp;
            sub.style.transform = `translateY(${lerp(14, 0, subOp)}px)`;
        }

        if (menu) {
            const menuOp = clamp((e - 0.55) / 0.35, 0, 1);
            menu.style.opacity = menuOp;
            menu.style.transform = `translateY(${lerp(10, 0, menuOp)}px)`;
        }
    };

    window.addEventListener('scroll', () => {
        requestAnimationFrame(update);
    }, { passive: true });
}

/* --------------------------------------------------------------------------
   Sermon Section
-------------------------------------------------------------------------- */
function initSermon() {
    const wrap = document.getElementById('sermon-wrap');
    if (!wrap) return;

    const PHASES = [
        { enter: 0.03, peak: 0.42 },
        { enter: 0.56, peak: 0.97 }
    ];

    const cards = [
        document.getElementById('sermon-card-0'),
        document.getElementById('sermon-card-1'),
        document.getElementById('sermon-card-2')
    ];

    const dots = document.querySelectorAll('.sermon-pag-dot');
    const labels = document.querySelectorAll('.sermon-pag-label');

    let rawProg = 0;
    let displayProg = 0;
    let raf = null;

    const updateUI = () => {
        const prog = displayProg;

        cards.forEach((card, i) => {
            if (!card) return;
            let yVal = '0%';
            if (i > 0) {
                const phase = PHASES[i - 1];
                if (prog < phase.enter) yVal = '100%';
                else if (prog >= phase.peak) yVal = '0%';
                else {
                    const raw = (prog - phase.enter) / (phase.peak - phase.enter);
                    const t = easeInOutCubic(raw);
                    yVal = `${((1 - t) * 100).toFixed(4)}%`;
                }
            }
            card.style.transform = `translateY(${yVal})`;
        });

        const activeIdx = prog >= PHASES[1].enter ? 2 : (prog >= PHASES[0].enter ? 1 : 0);

        dots.forEach((dot, j) => {
            if (j === activeIdx) dot.classList.add('is-active');
            else dot.classList.remove('is-active');
        });
        labels.forEach((label, j) => {
            if (j === activeIdx) label.classList.add('is-active');
            else label.classList.remove('is-active');
        });

        const hint = document.getElementById('sermon-hint');
        if (hint) hint.style.opacity = Math.max(0, 1 - prog / 0.04);
    };

    const tick = () => {
        const diff = rawProg - displayProg;
        if (Math.abs(diff) < 0.0003) {
            displayProg = rawProg;
        } else {
            displayProg = lerp(displayProg, rawProg, 0.07);
            raf = requestAnimationFrame(tick);
        }
        updateUI();
    };

    window.addEventListener('scroll', () => {
        const scrolled = -wrap.getBoundingClientRect().top;
        const scrollable = wrap.offsetHeight - window.innerHeight;
        if (scrollable > 0) {
            rawProg = clamp(scrolled / scrollable, 0, 1);
            if (raf !== null) cancelAnimationFrame(raf);
            raf = requestAnimationFrame(tick);
        }
    }, { passive: true });

    // Pagination click logic
    const NAV_TARGET_PROGS = [0.01, 0.42, 0.97];
    document.querySelectorAll('.sermon-pag-item').forEach(item => {
        item.addEventListener('click', (e) => {
            const targetIdx = parseInt(e.currentTarget.getAttribute('data-target'));
            const scrollable = wrap.offsetHeight - window.innerHeight;
            const targetScroll = wrap.offsetTop + NAV_TARGET_PROGS[targetIdx] * scrollable;
            window.scrollTo({ top: targetScroll, behavior: 'smooth' });
        });
    });
}

/* --------------------------------------------------------------------------
   Media Notice Section
-------------------------------------------------------------------------- */
function initMediaNotice() {
    const track = document.getElementById('media-track');
    const caption = document.getElementById('media-caption');
    const pagination = document.getElementById('media-pagination');
    const prevBtn = document.getElementById('media-prev');
    const nextBtn = document.getElementById('media-next');

    if (!track) return;

    const CARDS = [
        { id: 0, img: '/UserData/everyday/Layouts/everyday_Layout/images/d41eebfb62e96b82b40b30bb5244e661c5606c75.png', title: "사별 가족모임 '슬픔을 넘어 소망으로'" },
        { id: 1, img: '/UserData/everyday/Layouts/everyday_Layout/images/be6629a74716234af73cd29a0c5ad04111886f3f.png', title: "Easter Hope Festival 2026" },
        { id: 2, img: '/UserData/everyday/Layouts/everyday_Layout/images/c23783b4b058c093cdd6d340f8616e59b473137c.png', title: "에브리데이 청년 수련회" },
        { id: 3, img: '/UserData/everyday/Layouts/everyday_Layout/images/4c5bc59806a5c7a38a876082d804075ec08a9274.png', title: "에브리데이 창립 30주년 감사예배" },
        { id: 4, img: '/UserData/everyday/Layouts/everyday_Layout/images/d41eebfb62e96b82b40b30bb5244e661c5606c75.png', title: "제자훈련 성경 집중 세미나" },
        { id: 5, img: '/UserData/everyday/Layouts/everyday_Layout/images/be6629a74716234af73cd29a0c5ad04111886f3f.png', title: "에브리데이 성탄 칸타타" },
        { id: 6, img: '/UserData/everyday/Layouts/everyday_Layout/images/c23783b4b058c093cdd6d340f8616e59b473137c.png', title: "에브리데이 가을 축제" },
    ];

    const N = CARDS.length;
    const CARD_W = 840;
    const CARD_H = Math.round(CARD_W * 9 / 16); // 473
    const STEP = 630;
    const RENDER_RADIUS = 4;

    const wrapIdx = (i) => ((i % N) + N) % N;

    let pos = 3;
    let dragging = false;
    let startX = 0;
    let startPos = 0;

    function render() {
        track.innerHTML = '';
        const centre = Math.round(pos);
        const activeIdx = wrapIdx(centre);

        if (caption) caption.innerText = CARDS[activeIdx].title;

        // Render Dots
        if (pagination) {
            pagination.innerHTML = '';
            for (let i = 0; i < N; i++) {
                const dot = document.createElement('button');
                dot.style.cssText = `
                    width: ${i === activeIdx ? 24 : 7}px;
                    height: 7px;
                    border-radius: 4px;
                    background: ${i === activeIdx ? '#1a1a1a' : '#d0d0d0'};
                    border: none;
                    padding: 0;
                    cursor: pointer;
                    transition: width 0.35s ease, background 0.3s ease;
                `;
                dot.addEventListener('click', () => {
                    const cur = Math.round(pos);
                    const curMod = wrapIdx(cur);
                    let diff = i - curMod;
                    if (diff > N / 2) diff -= N;
                    if (diff < -N / 2) diff += N;
                    pos = cur + diff;
                    render();
                });
                pagination.appendChild(dot);
            }
        }

        // Render Cards
        for (let k = -RENDER_RADIUS; k <= RENDER_RADIUS; k++) {
            const virtualIdx = centre + k;
            const off = virtualIdx - pos;
            if (Math.abs(off) > RENDER_RADIUS - 0.5) continue;

            const cardData = CARDS[wrapIdx(virtualIdx)];
            const absOff = Math.abs(off);

            const scale = 1 / (1 + absOff * 0.20);
            const opacity = 1 / (1 + absOff * 1.20);
            const x = off * STEP;
            const zIndex = Math.max(1, Math.round(30 - absOff * 4));
            const transition = dragging ? 'none' : 'transform 0.48s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.42s ease';

            const cardEl = document.createElement('div');
            cardEl.style.cssText = `
                position: absolute;
                left: 50%;
                top: 50%;
                width: ${CARD_W}px;
                height: ${CARD_H}px;
                margin-left: ${-CARD_W / 2}px;
                margin-top: ${-(CARD_H / 2) - 8}px;
                border-radius: 18px;
                overflow: hidden;
                transform: translateX(${x.toFixed(2)}px) scale(${scale.toFixed(5)});
                opacity: ${opacity.toFixed(4)};
                z-index: ${zIndex};
                transition: ${transition};
                pointer-events: none;
            `;

            const img = document.createElement('img');
            img.src = cardData.img;
            img.alt = cardData.title;
            img.style.cssText = 'width: 100%; height: 100%; object-fit: cover; display: block;';
            cardEl.appendChild(img);
            track.appendChild(cardEl);
        }
    }

    // Drag Events
    track.addEventListener('pointerdown', (e) => {
        startX = e.clientX;
        startPos = pos;
        dragging = true;
        track.style.cursor = 'grabbing';
        track.setPointerCapture(e.pointerId);
    });

    track.addEventListener('pointermove', (e) => {
        if (!dragging) return;
        const delta = e.clientX - startX;
        pos = startPos - delta / STEP;
        render();
    });

    const endDrag = () => {
        if (!dragging) return;
        dragging = false;
        track.style.cursor = 'grab';
        pos = Math.round(pos);
        render();
    };

    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);

    // Nav Arrows
    if (prevBtn) prevBtn.addEventListener('click', () => { pos = Math.round(pos) - 1; render(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { pos = Math.round(pos) + 1; render(); });

    render();
}

/* --------------------------------------------------------------------------
   Next Gen Section
-------------------------------------------------------------------------- */
function initNextGen() {
    const wrap = document.getElementById('nextgen-wrap');
    const track = document.getElementById('nextgen-track');
    const progressBar = document.getElementById('nextgen-progress-bar');
    if (!wrap || !track) return;

    let maxTx = 3000;
    let targetTx = 0;
    let currentTx = 0;

    let targetProg = 0;
    let currentProg = 0;

    const measure = () => {
        // scrollWidth - clientWidth of parent
        maxTx = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
        wrap.style.height = `calc(100vh + ${maxTx}px)`;
    };

    window.addEventListener('resize', measure);
    // Slight delay to ensure images loaded
    setTimeout(measure, 100);

    const loop = () => {
        const txDiff = targetTx - currentTx;
        if (Math.abs(txDiff) > 0.3) {
            currentTx += txDiff * 0.11;
            track.style.transform = `translateX(-${currentTx.toFixed(2)}px)`;
        }

        const pDiff = targetProg - currentProg;
        if (Math.abs(pDiff) > 0.0003) {
            currentProg += pDiff * 0.11;
            if (progressBar) progressBar.style.left = `${(currentProg * 70).toFixed(2)}%`;
        }

        requestAnimationFrame(loop);
    };

    window.addEventListener('scroll', () => {
        const scrolled = -wrap.getBoundingClientRect().top;
        const scrollable = wrap.offsetHeight - window.innerHeight;
        if (scrollable > 0) {
            const p = clamp(scrolled / scrollable, 0, 1);
            targetProg = p;
            targetTx = p * maxTx;
        }
    }, { passive: true });

    requestAnimationFrame(loop);
}

/* --------------------------------------------------------------------------
   New Family Section
-------------------------------------------------------------------------- */
function initNewFamily() {
    const wrap = document.getElementById('newfamily-wrap');
    if (!wrap) return;

    const imgWrap = document.getElementById('newfamily-img-wrap');
    const scrim = document.getElementById('newfamily-scrim');
    const textBlock = document.getElementById('newfamily-text');
    const h2 = document.getElementById('newfamily-h2');
    const pEl = document.getElementById('newfamily-p');
    const cta = document.getElementById('newfamily-cta');

    const update = () => {
        const scrolled = -wrap.getBoundingClientRect().top;
        const scrollable = wrap.offsetHeight - window.innerHeight;
        if (scrollable <= 0) return;

        const p = clamp(scrolled / scrollable, 0, 1);

        // Image calculations
        if (imgWrap) {
            imgWrap.style.left = `${lerp(16, 0, p).toFixed(3)}%`;
            imgWrap.style.width = `${lerp(68, 100, p).toFixed(3)}%`;
            imgWrap.style.top = `${lerp(42, 0, p).toFixed(3)}vh`;
            imgWrap.style.height = `${lerp(22, 100, p).toFixed(3)}vh`;
            imgWrap.style.borderRadius = `${lerp(10, 0, p).toFixed(2)}px`;
        }

        if (scrim) scrim.style.background = `rgba(0,0,0,${lerp(0, 0.48, p).toFixed(3)})`;

        // Text calculations
        if (textBlock) textBlock.style.top = `${lerp(8, 35, p).toFixed(3)}%`;

        const whiteT = clamp((p - 0.15) / 0.30, 0, 1);
        const ch = Math.round(255 * whiteT);
        const textColor = `rgb(${ch},${ch},${ch})`;
        const textShadow = whiteT > 0 ? `0 2px 18px rgba(0,0,0,${(whiteT * 0.5).toFixed(3)})` : 'none';

        if (h2) {
            h2.style.color = textColor;
            h2.style.textShadow = textShadow;
        }
        if (pEl) {
            pEl.style.color = textColor;
            pEl.style.textShadow = textShadow;
        }

        // CTA
        if (cta) {
            const btnT = clamp((p - 0.65) / 0.28, 0, 1);
            cta.style.opacity = btnT;
            cta.style.transform = `translateY(${lerp(16, 0, btnT).toFixed(1)}px)`;
            cta.style.pointerEvents = btnT > 0.05 ? 'auto' : 'none';
        }
    };

    window.addEventListener('scroll', () => {
        requestAnimationFrame(update);
    }, { passive: true });

    update();
}