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
        initWhatsAppEnquiryForm();
        initHeroSlider();
        initAnimations();
        initSparkCursor();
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
       WhatsApp Enquiry Form Validation & Submission
       ---------------------------------------------------------------------- */
    function initWhatsAppEnquiryForm() {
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

            var lines = [
                ["Name", formData.get("name").trim()],
                ["Phone", formData.get("phone").trim()],
                ["Service", formData.get("service").trim()]
            ];

            var optionalFields = [
                ["Email", formData.get("email")],
                ["Material", formData.get("material")],
                ["Dimensions", formData.get("dimensions")],
                ["Quantity", formData.get("quantity")],
                ["Deadline", formData.get("deadline")],
                ["Drawing / Reference", formData.get("reference")]
            ];

            optionalFields.forEach(function (pair) {
                var val = (pair[1] || "").trim();
                if (val) lines.push([pair[0], val]);
            });

            lines.push(["Project details", formData.get("message").trim()]);

            var message = "Hello Storms City, I would like to request a quote.\n\n" +
                lines.map(function (f) { return f[0] + ": " + f[1]; }).join("\n");

            var number = (form.dataset.whatsappNumber || "96876261696").replace(/\D/g, "");
            var whatsappUrl = "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
            var newWindow = window.open(whatsappUrl, "_blank");

            if (!newWindow) {
                statusEl.className = "sc-form-status is-success";
                statusEl.textContent = "Your browser blocked the popup tab. ";
                var link = document.createElement("a");
                link.href = whatsappUrl;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "Tap here to open WhatsApp with your enquiry";
                statusEl.appendChild(link);
                return;
            }

            newWindow.opener = null;
            statusEl.className = "sc-form-status is-success";
            statusEl.textContent = "Your enquiry is ready in WhatsApp. Review the details there and press Send.";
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
       Three.js Pointer Spark Trail
       ---------------------------------------------------------------------- */
    function initSparkCursor() {
        var canvas = document.getElementById("spark-cursor-canvas");
        var hasFinePointer = window.matchMedia &&
            window.matchMedia("(pointer: fine)").matches;

        if (prefersReducedMotion || isMobile || !hasFinePointer ||
            typeof window.THREE === "undefined" || !canvas) return;

        var THREE = window.THREE;
        var renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            alpha: true,
            antialias: false
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
        renderer.setSize(window.innerWidth, window.innerHeight);

        var scene = new THREE.Scene();
        var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
        camera.position.z = 1;

        var maxSparks = 100;
        var positions = new Float32Array(maxSparks * 3);
        var alphas = new Float32Array(maxSparks);
        var sizes = new Float32Array(maxSparks);
        var sparks = [];
        var geometry = new THREE.BufferGeometry();
        var positionAttribute = new THREE.BufferAttribute(positions, 3);
        var alphaAttribute = new THREE.BufferAttribute(alphas, 1);
        var sizeAttribute = new THREE.BufferAttribute(sizes, 1);

        geometry.setAttribute("position", positionAttribute);
        geometry.setAttribute("aAlpha", alphaAttribute);
        geometry.setAttribute("aSize", sizeAttribute);

        var material = new THREE.ShaderMaterial({
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            vertexShader: [
                "attribute float aAlpha;",
                "attribute float aSize;",
                "varying float vAlpha;",
                "void main() {",
                "  vAlpha = aAlpha;",
                "  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);",
                "  gl_PointSize = aSize;",
                "}"
            ].join("\n"),
            fragmentShader: [
                "varying float vAlpha;",
                "void main() {",
                "  float glow = 1.0 - smoothstep(0.08, 0.5, length(gl_PointCoord - 0.5));",
                "  gl_FragColor = vec4(1.0, 0.47, 0.16, glow * vAlpha);",
                "}"
            ].join("\n")
        });
        var particleField = new THREE.Points(geometry, material);
        scene.add(particleField);

        var cursor = document.createElement("span");
        cursor.className = "sc-spark-cursor";
        cursor.setAttribute("aria-hidden", "true");
        document.body.appendChild(cursor);

        function spawnSparks(event) {
            var x = (event.clientX / window.innerWidth) * 2 - 1;
            var y = 1 - (event.clientY / window.innerHeight) * 2;
            cursor.style.opacity = "1";
            cursor.style.transform = "translate3d(" + (event.clientX - 4) + "px," +
                (event.clientY - 4) + "px,0)";

            for (var i = 0; i < 4; i++) {
                var angle = Math.random() * Math.PI * 2;
                var speed = 0.22 + Math.random() * 0.55;
                var lifetime = 0.35 + Math.random() * 0.35;
                sparks.push({
                    x: x,
                    y: y,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: lifetime,
                    maxLife: lifetime,
                    size: 2 + Math.random() * 3
                });
            }

            if (sparks.length > maxSparks) {
                sparks.splice(0, sparks.length - maxSparks);
            }
            requestRender();
        }

        function resize() {
            renderer.setSize(window.innerWidth, window.innerHeight);
        }

        var lastTime = 0;
        var animationFrame = null;
        function render(time) {
            animationFrame = null;
            var delta = Math.min((time - lastTime) / 1000, 0.05);
            lastTime = time;

            for (var i = sparks.length - 1; i >= 0; i--) {
                var spark = sparks[i];
                spark.life -= delta;
                if (spark.life <= 0) {
                    sparks.splice(i, 1);
                    continue;
                }
                spark.x += spark.vx * delta;
                spark.y += spark.vy * delta;
                positions[i * 3] = spark.x;
                positions[i * 3 + 1] = spark.y;
                positions[i * 3 + 2] = 0;
                alphas[i] = spark.life / spark.maxLife;
                sizes[i] = spark.size;
            }

            for (var j = sparks.length; j < maxSparks; j++) {
                positions[j * 3] = 0;
                positions[j * 3 + 1] = 0;
                positions[j * 3 + 2] = 0;
                alphas[j] = 0;
                sizes[j] = 0;
            }

            positionAttribute.needsUpdate = true;
            alphaAttribute.needsUpdate = true;
            sizeAttribute.needsUpdate = true;
            renderer.render(scene, camera);
            if (sparks.length) {
                animationFrame = window.requestAnimationFrame(render);
            }
        }

        function requestRender() {
            if (!animationFrame) {
                animationFrame = window.requestAnimationFrame(render);
            }
        }

        document.addEventListener("pointermove", spawnSparks, { passive: true });
        document.addEventListener("pointerleave", function () {
            cursor.style.opacity = "0";
        });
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
})();
