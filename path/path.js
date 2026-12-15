(function () {
    "use strict";

    function waitFor(conditionFn, callback, timeout) {
        var start = Date.now();
        var max = timeout || 5000;

        (function check() {
            if (conditionFn()) {
                callback();
                return;
            }

            if (Date.now() - start > max) {
                return;
            }

            requestAnimationFrame(check);
        })();
    }

    waitFor(
        function () {
            return (
                document.getElementById("MTK-path") &&
                window.app &&
                window.app.path
            );
        },
        init
    );

    function init() {
        var root = document.getElementById("MTK-path");
        if (!root) return;

        var data = window.app.path;
        if (!data || !Array.isArray(data.plans)) return;

        var container = root.querySelector(".container");
        if (!container) {
            container = document.createElement("div");
            container.className = "container";
            root.appendChild(container);
        }

        container.innerHTML = "";

        buildHeader(container, data);
        buildPlans(container, data.plans);
    }

    function buildHeader(container, data) {
        var header = document.createElement("div");
        header.className = "text-center";

        var title = document.createElement("h1");
        title.textContent = data.heading || "";
        title.classList = "title";
        header.appendChild(title);

        var subtitle = document.createElement("p");
        subtitle.className = "lead";
        subtitle.textContent = data.subheading || "";
        header.appendChild(subtitle);

        container.appendChild(header);
    }

    function buildPlans(container, plans) {
        var row = document.createElement("div");
        row.className = "row g-4 justify-content-center";

        plans.forEach(function (plan) {
            row.appendChild(buildPlanCard(plan));
        });

        container.appendChild(row);
        schedulePathCardAlignment(container);
    }

    function buildPlanCard(plan) {
        var col = document.createElement("div");
        col.className = "col-12 col-md-4";

        var card = document.createElement("div");
        card.className = "mtk-card";
        if (plan.popular) {
            card.className += " mtk-popular";
        }

        if (plan.popular) {
            var badge = document.createElement("div");
            badge.className = "mtk-badge";
            badge.textContent = (window.i18n && typeof window.i18n.t === "function")
                ? window.i18n.t("path.badgePopular")
                : "Most Popular";
            card.appendChild(badge);
        }

        var title = document.createElement("h4");
        title.textContent = plan.title || "";
        card.appendChild(title);

        var priceWrap = document.createElement("div");
        priceWrap.className = "mtk-path__price-block";

        var price = document.createElement("span");
        price.className = "price";
        price.textContent = plan.price || "";
        priceWrap.appendChild(price);

        var period = document.createElement("span");
        period.className = "period";
        period.textContent = plan.period || "";
        priceWrap.appendChild(period);

        if (plan.totalPrice) {
            var totalPrice = document.createElement("span");
            totalPrice.className = "total-price";
            totalPrice.textContent = plan.totalPrice;
            priceWrap.appendChild(totalPrice);
        }

        if (plan.discountNote) {
            var discountNote = document.createElement("span");
            discountNote.className = "discount-note";
            discountNote.textContent = plan.discountNote;
            priceWrap.appendChild(discountNote);
        }

        card.appendChild(priceWrap);

        var desc = document.createElement("p");
        desc.className = "mtk-path__description";
        desc.textContent = plan.description || "";
        card.appendChild(desc);

        if (plan.bonusText) {
            var bonus = document.createElement("div");
            bonus.className = "included-bonus";

            var icon = document.createElement("span");
            icon.className = "material-icons";
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = "redeem";
            bonus.appendChild(icon);

            var copy = document.createElement("div");
            copy.className = "included-bonus__copy";
            if (plan.bonusLabel) {
                var label = document.createElement("strong");
                label.textContent = plan.bonusLabel;
                copy.appendChild(label);
            }

            var text = document.createElement("span");
            text.className = "included-bonus__text";
            text.textContent = plan.bonusText;
            copy.appendChild(text);
            bonus.appendChild(copy);
            card.appendChild(bonus);
        } else {
            var bonusSpacer = document.createElement("div");
            bonusSpacer.className = "included-bonus included-bonus--empty";
            bonusSpacer.setAttribute("aria-hidden", "true");
            card.appendChild(bonusSpacer);
        }

        card.appendChild(buildFeatureList(plan.features));
        card.appendChild(buildCTA(plan));

        col.appendChild(card);
        return col;
    }

    function buildFeatureList(features) {
        var ul = document.createElement("ul");

        if (!Array.isArray(features)) return ul;

        features.forEach(function (feature) {
            var li = document.createElement("li");

            var check = document.createElement("span");
            check.className = "check";
            check.textContent = "✓";

            var text = document.createElement("span");
            text.textContent = feature;

            li.appendChild(check);
            li.appendChild(text);
            ul.appendChild(li);
        });

        return ul;
    }

    function buildCTA(plan) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "btn btn-lg btn-path";
        btn.textContent = plan.cta || "";
        btn.dataset.purchasePlan = plan.id || "";
        btn.setAttribute("aria-label", (plan.cta || "Select") + " " + (plan.title || "plan"));

        btn.addEventListener("click", function () {
            wc.publish("mtk-path:click", { plan: plan.id });
        });

        return btn;
    }

    function alignPathCardSections(container) {
        var cards = Array.prototype.slice.call(container.querySelectorAll(".mtk-card"));
        if (!cards.length) return;

        var selectors = ["h4", ".mtk-path__price-block", ".mtk-path__description", ".included-bonus"];

        cards.forEach(function (card) {
            var emptyBonus = card.querySelector(".included-bonus--empty");
            if (emptyBonus) emptyBonus.style.display = "";

            selectors.forEach(function (selector) {
                var el = card.querySelector(selector);
                if (el) el.style.minHeight = "";
            });
        });

        var rows = [];
        cards.forEach(function (card) {
            var top = Math.round(card.getBoundingClientRect().top);
            var row = rows.find(function (item) {
                return Math.abs(item.top - top) < 4;
            });

            if (!row) {
                row = { top: top, cards: [] };
                rows.push(row);
            }

            row.cards.push(card);
        });

        rows.forEach(function (row) {
            if (row.cards.length < 2) {
                row.cards.forEach(function (card) {
                    var emptyBonus = card.querySelector(".included-bonus--empty");
                    if (emptyBonus) emptyBonus.style.display = "none";
                });
                return;
            }

            selectors.forEach(function (selector) {
                var maxHeight = 0;

                row.cards.forEach(function (card) {
                    var el = card.querySelector(selector);
                    if (el) maxHeight = Math.max(maxHeight, el.getBoundingClientRect().height);
                });

                if (!maxHeight) return;

                row.cards.forEach(function (card) {
                    var el = card.querySelector(selector);
                    if (el) el.style.minHeight = Math.ceil(maxHeight) + "px";
                });
            });
        });
    }

    function schedulePathCardAlignment(container) {
        requestAnimationFrame(function () {
            alignPathCardSections(container);
        });
    }

    window.addEventListener("resize", function () {
        var root = document.getElementById("MTK-path");
        var container = root && root.querySelector(".container");
        if (container) schedulePathCardAlignment(container);
    });

    document.addEventListener("path:rebuild", init);
})();
