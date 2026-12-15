(function () {
    "use strict";

    const allowedPlans = ["trial", "premium", "business"];
    const storageKey = "nala_pending_enrollment_plan";

    function language() {
        if (window.i18n && typeof window.i18n.getLang === "function") return window.i18n.getLang();
        return new URLSearchParams(window.location.search).get("lang") === "es" ? "es" : "en";
    }

    function normalizePlan(plan) {
        return allowedPlans.includes(plan) ? plan : "trial";
    }

    function start(plan) {
        const selected = normalizePlan(plan);
        localStorage.setItem(storageKey, selected);
        const query = new URLSearchParams({ plan: selected, lang: language(), start: "1" });
        window.location.href = "/deploy/funnel.nalanetwork.com/?" + query.toString();
    }

    function completeEnrollment() {
        const query = new URLSearchParams(window.location.search);
        if (query.get("assessment") !== "complete") return;
        const selected = normalizePlan(query.get("plan") || localStorage.getItem(storageKey));
        localStorage.setItem(storageKey, selected);

        const cleanUrl = window.location.pathname + "?lang=" + language() + window.location.hash;
        window.history.replaceState({}, "", cleanUrl);

        const attempt = function () {
            const pages = window.wc && wc.pages;
            const currentUser = window.wc && wc.session && wc.session.user;
            if (selected === "trial") {
                localStorage.removeItem(storageKey);
                if (currentUser && pages) pages.show("dashboard");
                else if (pages) pages.show("register");
                return true;
            }
            if (!currentUser) {
                if (pages) pages.show("login");
                return !!pages;
            }
            const buy = (window.wc && wc.buy) || window.nalaBuy;
            if (!buy || typeof buy.handlePurchasePlan !== "function") return false;
            localStorage.removeItem(storageKey);
            buy.handlePurchasePlan(selected);
            return true;
        };

        let tries = 0;
        const timer = window.setInterval(function () {
            tries += 1;
            if (attempt() || tries >= 40) window.clearInterval(timer);
        }, 250);
    }

    window.nalaStartAssessment = start;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", completeEnrollment);
    else completeEnrollment();
}());
