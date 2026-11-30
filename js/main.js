(function ($) {
    "use strict";

    $(function () {
        if (typeof WOW === "function") {
            new WOW().init();
        }

        var $backToTop = $(".back-to-top");

        $(window).on("scroll", function () {
            if ($(this).scrollTop() > 300) {
                $backToTop.fadeIn("slow");
            } else {
                $backToTop.fadeOut("slow");
            }
        });

        $backToTop.on("click", function (event) {
            event.preventDefault();
            $("html, body").animate({ scrollTop: 0 }, 700);
        });

        var form = document.getElementById("enquiry-form");
        if (!form) {
            return;
        }

        form.addEventListener("submit", function (event) {
            event.preventDefault();

            if (!form.reportValidity()) {
                return;
            }

            var formData = new FormData(form);
            var fields = [
                ["Name", formData.get("name")],
                ["Phone", formData.get("phone")],
                ["Email", formData.get("email") || "Not provided"],
                ["Service", formData.get("service")],
                ["Project details", formData.get("message")]
            ];
            var message = "Hello Storms City, I'd like to enquire about a project.\n\n" +
                fields.map(function (field) {
                    return field[0] + ": " + field[1];
                }).join("\n");
            var number = form.dataset.whatsappNumber.replace(/\D/g, "");
            var whatsappUrl = "https://wa.me/" + number + "?text=" + encodeURIComponent(message);
            var newWindow = window.open(whatsappUrl, "_blank");
            var status = document.getElementById("enquiry-status");

            if (!newWindow) {
                status.textContent = "Your browser blocked the new tab. ";
                var link = document.createElement("a");
                link.href = whatsappUrl;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.textContent = "Open your WhatsApp enquiry";
                status.appendChild(link);
                return;
            }

            newWindow.opener = null;
            status.textContent = "Your message is ready in WhatsApp. Review it there and press Send.";
        });

        var year = document.getElementById("current-year");
        if (year) {
            year.textContent = new Date().getFullYear();
        }
    });
})(jQuery);
