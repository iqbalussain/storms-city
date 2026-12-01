(function () {
    "use strict";

    var prefersReducedMotion = window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var isMobile = window.matchMedia &&
        window.matchMedia("(max-width: 767.98px)").matches;

    document.addEventListener("DOMContentLoaded", function () {
        initNavigation();
        initScrollTopAndYear();
        initServicePrefill();
        initGalleryFilterAndLightbox();
        initEnquiryForm();
        initHeroSlider();
        initAnimations();
        initSparkCursor();
        initAmbientSound();
    });

    /* ----------------------------------------------------------------------
       Navigation: scroll state, active section indicator, mobile drawer
       ---------------------------------------------------------------------- */
    function initNavigation() {
        var header = document.getElementById("site-header");
        var toggle = document.getElementById("mobile-menu-toggle");
        var drawer = document.getElementById("mobile-drawer");
        var navLinks = Array.prototype.slice.call(document.querySelectorAll(".sc-nav-link"));
        var mobileLinks = Array.prototype.slice.call(document.querySelectorAll(".sc-mobile-link, .sc-mobile-cta a"));

        function updateHeaderScroll() {
            if (!header) return;
            if (window.scrollY > 40) {
                header.classList.add("is-scrolled");
            } else {
                header.classList.remove("is-scrolled");
            }
        }

        updateHeaderScroll();
        window.addEventListener("scroll", updateHeaderScroll, { passive: true });

        function setDrawerOpen(open) {
            if (!toggle || !drawer) return;
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
            drawer.setAttribute("aria-hidden", open ? "false" : "true");
            drawer.classList.toggle("is-open", open);
            document.body.style.overflow = open ? "hidden" : "";
        }

        if (toggle && drawer) {
            toggle.addEventListener("click", function () {
                var isOpen = toggle.getAttribute("aria-expanded") === "true";
                setDrawerOpen(!isOpen);
            });

            mobileLinks.forEach(function (link) {
                link.addEventListener("click", function () {
                    setDrawerOpen(false);
                });
            });

            document.addEventListener("keydown", function (event) {
                if (event.key === "Escape" && drawer.classList.contains("is-open")) {
                    setDrawerOpen(false);
                    toggle.focus();
                }
            });
        }

        // Active section highlight
        var sections = Array.prototype.slice.call(document.querySelectorAll("main > section[id]"));
        if ("IntersectionObserver" in window && sections.length) {
            var observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        var id = entry.target.getAttribute("id");
                        navLinks.forEach(function (link) {
                            link.classList.toggle("active", link.dataset.section === id);
                        });
                    }
                });
            }, { rootMargin: "-35% 0px -55% 0px" });

            sections.forEach(function (section) {
                observer.observe(section);
            });
        }
    }

    /* ----------------------------------------------------------------------
       Back to Top & Dynamic Copyright Year
       ---------------------------------------------------------------------- */
    function initScrollTopAndYear() {
        var backToTop = document.getElementById("back-to-top");
        if (backToTop) {
            window.addEventListener("scroll", function () {
                backToTop.classList.toggle("is-visible", window.scrollY > 400);
            }, { passive: true });
        }

        var yearEl = document.getElementById("current-year");
        if (yearEl) {
            yearEl.textContent = new Date().getFullYear();
        }
    }

    /* ----------------------------------------------------------------------
       Service Card -> Preselect Service in Enquiry Form
       ---------------------------------------------------------------------- */
    function initServicePrefill() {
        var select = document.getElementById("enquiry-service");
        if (!select) return;

        document.querySelectorAll("[data-service-prefill]").forEach(function (link) {
            link.addEventListener("click", function () {
                var value = link.getAttribute("data-service-prefill");
                for (var i = 0; i < select.options.length; i++) {
                    if (select.options[i].value === value || select.options[i].text === value) {
                        select.selectedIndex = i;
                        break;
                    }
                }
            });
        });
    }

    /* ----------------------------------------------------------------------
       Project Showcase Filter & Lightbox
       ---------------------------------------------------------------------- */
    function initGalleryFilterAndLightbox() {
        var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".sc-filter-btn"));
        var items = Array.prototype.slice.call(document.querySelectorAll(".sc-gallery-item"));

        filterBtns.forEach(function (btn) {
            btn.addEventListener("click", function () {
                var filter = btn.getAttribute("data-filter");
                filterBtns.forEach(function (b) {
                    var active = b === btn;
                    b.classList.toggle("active", active);
                    b.setAttribute("aria-selected", active ? "true" : "false");
                });

                items.forEach(function (item) {
                    var matches = filter === "all" || item.getAttribute("data-category") === filter;
                    item.classList.toggle("is-hidden", !matches);
                });
            });
        });

        var lightbox = document.getElementById("project-lightbox");
        var lbImg = document.getElementById("lightbox-img");
        var lbTitle = document.getElementById("lightbox-title");
        var lbCat = document.getElementById("lightbox-category");
        var lbClose = document.getElementById("lightbox-close");
        var lbBackdrop = document.getElementById("lightbox-backdrop");
        var lbPrev = document.getElementById("lightbox-prev");
        var lbNext = document.getElementById("lightbox-next");
        var triggers = Array.prototype.slice.call(document.querySelectorAll(".sc-gallery-trigger"));
        var currentIndex = 0;
        var lastFocus = null;

        if (!lightbox || !triggers.length) return;

        function visibleTriggers() {
            return triggers.filter(function (tr) {
                return !tr.closest(".sc-gallery-item").classList.contains("is-hidden");
            });
        }

        function showAt(index) {
            var list = visibleTriggers();
            if (!list.length) return;
            currentIndex = (index + list.length) % list.length;
            var btn = list[currentIndex];
            lbImg.src = btn.getAttribute("data-src");
            lbImg.alt = btn.querySelector("img").alt || btn.getAttribute("data-title");
            lbTitle.textContent = btn.getAttribute("data-title");
            lbCat.textContent = btn.getAttribute("data-category");
        }

        function openLightbox(trigger) {
            var list = visibleTriggers();
            lastFocus = document.activeElement;
            lightbox.hidden = false;
            document.body.style.overflow = "hidden";
            showAt(Math.max(0, list.indexOf(trigger)));
            if (typeof window.gsap !== "undefined" && !prefersReducedMotion) {
                window.gsap.fromTo(".sc-lightbox-dialog",
                    { opacity: 0, scale: 0.96, y: 12 },
                    { opacity: 1, scale: 1, y: 0, duration: 0.25, ease: "power2.out" }
                );
            }
            lbClose.focus();
        }

        function closeLightbox() {
            lightbox.hidden = true;
            document.body.style.overflow = "";
            if (lastFocus && typeof lastFocus.focus === "function") {
                lastFocus.focus();
            }
        }

        triggers.forEach(function (trigger) {
            trigger.addEventListener("click", function () {
                openLightbox(trigger);
            });
        });

        lbClose.addEventListener("click", closeLightbox);
        lbBackdrop.addEventListener("click", closeLightbox);
        lbPrev.addEventListener("click", function () { showAt(currentIndex - 1); });
        lbNext.addEventListener("click", function () { showAt(currentIndex + 1); });

        document.addEventListener("keydown", function (event) {
            if (lightbox.hidden) return;
            if (event.key === "Escape") closeLightbox();
            if (event.key === "ArrowLeft") showAt(currentIndex - 1);
            if (event.key === "ArrowRight") showAt(currentIndex + 1);
        });
    }

    /* ----------------------------------------------------------------------
       Quotation Enquiry Form Validation & Email Submission
       ---------------------------------------------------------------------- */
    function initEnquiryForm() {
        var form = document.getElementById("enquiry-form");
        if (!form) return;

        var statusEl = document.getElementById("enquiry-status");

        function setFieldError(id, msg) {
            var errEl = document.getElementById("error-" + id);
            var inputEl = document.getElementById("enquiry-" + id);
            if (errEl) errEl.textContent = msg || "";
            if (inputEl) inputEl.classList.toggle("is-invalid", Boolean(msg));
        }

        function validateForm(data) {
            var valid = true;
            var name = (data.get("name") || "").trim();
            var phone = (data.get("phone") || "").trim();
            var email = (data.get("email") || "").trim();
            var service = (data.get("service") || "").trim();
            var message = (data.get("message") || "").trim();

            setFieldError("name", "");
            setFieldError("phone", "");
            setFieldError("email", "");
            setFieldError("service", "");
            setFieldError("message", "");

            if (name.length < 2) {
                setFieldError("name", "Please enter your name.");
                valid = false;
            }

            var digitsOnly = phone.replace(/\D/g, "");
            if (digitsOnly.length < 7 || digitsOnly.length > 15) {
                setFieldError("phone", "Please enter a valid phone number.");
                valid = false;
            }

            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                setFieldError("email", "Please enter a valid email address or leave blank.");
                valid = false;
            }

            if (!service) {
                setFieldError("service", "Please select a service.");
                valid = false;
            }

            if (message.length < 8) {
                setFieldError("message", "Please share brief project details (at least 8 characters).");
                valid = false;
            }

            return valid;
        }

        form.addEventListener("submit", function (event) {
            event.preventDefault();
            var formData = new FormData(form);

            if (!validateForm(formData)) {
                statusEl.className = "sc-form-status is-error";
                statusEl.textContent = "Please check the highlighted fields above.";
                return;
            }

            var submitButton = form.querySelector('button[type="submit"]');
            var submitLabel = submitButton.querySelector("span");
            var originalLabel = submitLabel.textContent;
            submitButton.disabled = true;
            submitLabel.textContent = "Sending enquiry...";
            statusEl.className = "sc-form-status";
            statusEl.setAttribute("aria-busy", "true");
            statusEl.textContent = "Sending your quotation request securely...";

            fetch(form.action, {
                method: "POST",
                body: formData,
                headers: { Accept: "application/json" }
            }).then(function (response) {
                if (!response.ok) {
                    throw new Error("Enquiry submission failed with status " + response.status);
                }
                form.reset();
                statusEl.className = "sc-form-status is-success";
                statusEl.textContent = "Thank you. Your quotation enquiry has been sent to Storms City.";
            }).catch(function (error) {
                console.error("Could not send the quotation enquiry.", error);
                statusEl.className = "sc-form-status is-error";
                statusEl.textContent = "We couldn’t send your enquiry. Please email hassankabir207@gmail.com or call +968 7626 1696.";
            }).then(function () {
                statusEl.removeAttribute("aria-busy");
                submitButton.disabled = false;
                submitLabel.textContent = originalLabel;
            });
        });
    }

    /* ----------------------------------------------------------------------
       Hero Image Slider
       ---------------------------------------------------------------------- */
    function initHeroSlider() {
        var slider = document.getElementById("hero-slider");
        var images = Array.prototype.slice.call(document.querySelectorAll(".sc-hero-img"));
        var dots = Array.prototype.slice.call(document.querySelectorAll(".sc-hero-slide-dot"));
        var number = document.getElementById("hero-slide-number");
        var title = document.getElementById("hero-slide-title");
        var previous = document.getElementById("hero-slide-prev");
        var next = document.getElementById("hero-slide-next");
        var captions = [
            "BUILT FOR THE LONG RUN",
            "PRECISION IN EVERY PASS",
            "MADE TO FIT YOUR VISION"
        ];
        var current = 0;
        var timer = null;
        var gsap = window.gsap;

        if (!slider || images.length < 2 || dots.length !== images.length) return;

        function showSlide(index) {
            var oldImage = images[current];
            current = (index + images.length) % images.length;
            var activeImage = images[current];

            images.forEach(function (image, imageIndex) {
                image.classList.toggle("is-active", imageIndex === current);
            });
            dots.forEach(function (dot, dotIndex) {
                var active = dotIndex === current;
                dot.classList.toggle("is-active", active);
                dot.setAttribute("aria-pressed", active ? "true" : "false");
            });

            if (number) number.textContent = ("0" + (current + 1)).slice(-2);
            if (title) {
                title.textContent = captions[current];
                if (gsap && !prefersReducedMotion) {
                    gsap.fromTo(title, { y: 8, opacity: 0 }, {
                        y: 0, opacity: 1, duration: 0.35, ease: "power2.out"
                    });
                }
            }

            if (gsap && !prefersReducedMotion) {
                gsap.killTweensOf(images);
                gsap.set(images, { scale: 1.035 });
                gsap.set(oldImage, { opacity: 0 });
                gsap.fromTo(activeImage, { opacity: 0, scale: 1.035 }, {
                    opacity: 1, scale: 1, duration: 0.8, ease: "power2.out"
                });
            }
        }

        function stopTimer() {
            if (timer) {
                window.clearInterval(timer);
                timer = null;
            }
        }

        function startTimer() {
            stopTimer();
            if (prefersReducedMotion || document.hidden) return;
            timer = window.setInterval(function () {
                showSlide(current + 1);
            }, 6500);
        }

        dots.forEach(function (dot) {
            dot.addEventListener("click", function () {
                showSlide(parseInt(dot.getAttribute("data-slide"), 10));
                startTimer();
            });
        });
        if (previous) {
            previous.addEventListener("click", function () {
                showSlide(current - 1);
                startTimer();
            });
        }
        if (next) {
            next.addEventListener("click", function () {
                showSlide(current + 1);
                startTimer();
            });
        }

        slider.addEventListener("mouseenter", stopTimer);
        slider.addEventListener("mouseleave", startTimer);
        slider.addEventListener("focusin", stopTimer);
        slider.addEventListener("focusout", function (event) {
            if (!slider.contains(event.relatedTarget)) startTimer();
        });
        document.addEventListener("visibilitychange", function () {
            if (document.hidden) stopTimer();
            else startTimer();
        });

        startTimer();
    }

    /* ----------------------------------------------------------------------
       Pointer and Scroll Spark Effects
       ---------------------------------------------------------------------- */
    function initSparkCursor() {
        var canvas = document.getElementById("spark-cursor-canvas");
        var hasFinePointer = window.matchMedia &&
            window.matchMedia("(pointer: fine)").matches;

        if (prefersReducedMotion || !canvas) return;

        var context = canvas.getContext("2d");
        if (!context) return;

        var maxSparks = 140;
        var sparks = [];
        var lastScrollY = window.scrollY;
        var scrollDistance = 0;
        var animationFrame = null;
        var lastTime = 0;

        function addSparks(x, y, count, upward) {
            for (var i = 0; i < count; i++) {
                var angle = Math.random() * Math.PI * 2;
                if (upward) angle = -Math.PI + Math.random() * Math.PI;
                var speed = upward ? 35 + Math.random() * 105 : 25 + Math.random() * 80;
                var lifetime = 0.35 + Math.random() * 0.4;
                sparks.push({
                    x: x,
                    y: y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed - (upward ? 25 : 0),
                    life: lifetime,
                    maxLife: lifetime,
                    size: 1 + Math.random() * 2.5
                });
            }

            if (sparks.length > maxSparks) {
                sparks.splice(0, sparks.length - maxSparks);
            }
            if (!animationFrame) animationFrame = window.requestAnimationFrame(render);
        }

        function resize() {
            var pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.round(window.innerWidth * pixelRatio);
            canvas.height = Math.round(window.innerHeight * pixelRatio);
            context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        }

        function render(time) {
            animationFrame = null;
            var delta = Math.min((time - lastTime) / 1000, 0.05);
            lastTime = time;
            context.clearRect(0, 0, window.innerWidth, window.innerHeight);
            context.globalCompositeOperation = "lighter";
            for (var i = sparks.length - 1; i >= 0; i--) {
                var spark = sparks[i];
                spark.life -= delta;
                if (spark.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                spark.x += spark.vx * delta;
                spark.y += spark.vy * delta;
                spark.vy += 45 * delta;
                context.globalAlpha = spark.life / spark.maxLife;
                context.fillStyle = "#ff9b55";
                context.beginPath();
                context.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
                context.fill();
            }
            context.globalAlpha = 1;
            context.globalCompositeOperation = "source-over";
            if (sparks.length) animationFrame = window.requestAnimationFrame(render);
        }

        resize();
        if (hasFinePointer) {
            document.addEventListener("pointermove", function (event) {
                addSparks(event.clientX, event.clientY, 2, false);
            }, { passive: true });
        }

        window.addEventListener("scroll", function () {
            var currentScrollY = window.scrollY;
            scrollDistance += Math.abs(currentScrollY - lastScrollY);
            lastScrollY = currentScrollY;
            if (scrollDistance < 32) return;

            var count = Math.min(7, Math.floor(scrollDistance / 32));
            scrollDistance %= 32;
            for (var i = 0; i < count; i++) {
                addSparks(
                    Math.random() * window.innerWidth,
                    window.innerHeight * (0.15 + Math.random() * 0.7),
                    2,
                    true
                );
            }
        }, { passive: true });
        window.addEventListener("resize", resize, { passive: true });
    }

    /* ----------------------------------------------------------------------
       GSAP + ScrollTrigger Animations (Respects prefers-reduced-motion)
       ---------------------------------------------------------------------- */
    function initAnimations() {
        if (prefersReducedMotion || typeof window.gsap === "undefined") {
            return;
        }

        var gsap = window.gsap;
        if (typeof window.ScrollTrigger !== "undefined") {
            gsap.registerPlugin(window.ScrollTrigger);
        }

        // Hero Staggered Entrance
        var heroTl = gsap.timeline({ defaults: { ease: "power3.out" } });
        heroTl.from(".hero-word", {
            yPercent: 110,
            opacity: 0,
            duration: 0.75,
            stagger: 0.08
        })
        .from(".sc-hero-kicker .sc-accent-line", {
            scaleX: 0,
            duration: 0.5
        }, "-=0.55")
        .from(".hero-stagger", {
            y: 22,
            opacity: 0,
            duration: 0.6,
            stagger: 0.1
        }, "-=0.45");

        // Skip heavy scroll triggers on small mobile screens for crisp performance
        if (typeof window.ScrollTrigger === "undefined") return;

        gsap.to(".sc-hero-img", {
            yPercent: 8,
            ease: "none",
            scrollTrigger: {
                trigger: "#home",
                start: "top top",
                end: "bottom top",
                scrub: true
            }
        });

        // Generic reveal-up elements
        gsap.utils.toArray(".reveal-up").forEach(function (el) {
            gsap.from(el, {
                y: isMobile ? 16 : 28,
                opacity: 0,
                duration: 0.65,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 86%",
                    once: true
                }
            });
        });

        // Staggered Service Cards
        gsap.from(".service-reveal", {
            y: isMobile ? 18 : 34,
            opacity: 0,
            duration: 0.65,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
                trigger: ".sc-services-grid",
                start: "top 82%",
                once: true
            }
        });

        // Process Timeline Line + Sequential Stage Reveals
        var lineFill = document.getElementById("process-line-fill");
        if (lineFill && !isMobile) {
            gsap.to(lineFill, {
                scaleX: 1,
                duration: 1.1,
                ease: "power2.inOut",
                scrollTrigger: {
                    trigger: "#process-timeline",
                    start: "top 78%",
                    once: true
                }
            });
        }

        gsap.from(".process-step-reveal", {
            y: 24,
            opacity: 0,
            duration: 0.6,
            stagger: 0.14,
            ease: "power2.out",
            scrollTrigger: {
                trigger: "#process-timeline",
                start: "top 80%",
                once: true
            }
        });

        // Subtle Magnetic Hover on Desktop Buttons
        if (!isMobile) {
            document.querySelectorAll(".magnetic-btn").forEach(function (btn) {
                btn.addEventListener("mousemove", function (e) {
                    var rect = btn.getBoundingClientRect();
                    var dx = (e.clientX - (rect.left + rect.width / 2)) * 0.12;
                    var dy = (e.clientY - (rect.top + rect.height / 2)) * 0.12;
                    gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: "power2.out" });
                });
                btn.addEventListener("mouseleave", function () {
                    gsap.to(btn, { x: 0, y: 0, duration: 0.35, ease: "power2.out" });
                });
            });
        }
    }

    /* ----------------------------------------------------------------------
       Zero-Asset Ambient Sound Toggle (Web Audio API)
       ---------------------------------------------------------------------- */
    function initAmbientSound() {
        var btn = document.getElementById("music-toggle");
        if (!btn) return;

        var ctx = null;
        var intervalId = null;
        var isPlaying = false;
        var chord = [146.83, 220.0, 261.63, 329.63];

        function playPadChord() {
            if (!ctx) return;
            var now = ctx.currentTime;
            chord.forEach(function (freq, idx) {
                var osc = ctx.createOscillator();
                var gain = ctx.createGain();

                osc.type = idx % 2 === 0 ? "sine" : "triangle";
                osc.frequency.setValueAtTime(freq, now);

                gain.gain.setValueAtTime(0.0001, now);
                gain.gain.exponentialRampToValueAtTime(0.025, now + 1.4);
                gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.6);

                osc.connect(gain);
                gain.connect(ctx.destination);

                osc.start(now);
                osc.stop(now + 5.8);
            });
        }

        btn.addEventListener("click", function () {
            if (!isPlaying) {
                var AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (!AudioCtx) return;
                if (!ctx) ctx = new AudioCtx();
                if (ctx.state === "suspended") ctx.resume();

                playPadChord();
                intervalId = window.setInterval(playPadChord, 5200);
                isPlaying = true;
                btn.setAttribute("aria-pressed", "true");
                btn.innerHTML = '<i class="bi bi-volume-up" aria-hidden="true"></i><span>Sound: On</span>';
            } else {
                window.clearInterval(intervalId);
                intervalId = null;
                if (ctx && ctx.state === "running") ctx.suspend();
                isPlaying = false;
                btn.setAttribute("aria-pressed", "false");
                btn.innerHTML = '<i class="bi bi-volume-mute" aria-hidden="true"></i><span>Sound: Off</span>';
            }
        });
    }
})();
