class MtkBetterme {
    constructor(root, config, scoring) {
        if (!root || root.dataset.bettermeInitialized === "true") return;
        this.root = root;
        this.config = config;
        this.scoring = scoring;
        this.storageKey = "nala-personal-roadmap-" + scoring.version;
        this.config.screens = [config.intro].concat(this.buildScreens(scoring.questions));
        this.state = this.restoreState();
        this.root.dataset.bettermeInitialized = "true";
        this.cache();
        this.bind();
        this.render();
    }

    buildScreens(questions) {
        return questions.map((question) => {
            if (question.id === "q12") {
                return {
                    type: 4, key: question.id, title: question.label,
                    description: "Optional. This helps us show the right availability and local-requirements guidance.",
                    fields: [
                        { name: "q12_01", label: "Where do you currently live?", type: "text", autocomplete: "address-level1" },
                        { name: "q12_02", label: "Where do you plan to work? (City or county and state)", type: "text", autocomplete: "address-level2" }
                    ]
                };
            }
            const options = question.choices.map((choice) => ({ label: choice.label, value: choice.id }));
            if (question.id === "q01") options.unshift({ label: "Under 18", value: "under_18" });
            return { type: 1, key: question.id, inputType: "radio", title: question.label, options: options };
        });
    }

    restoreState() {
        try {
            const saved = JSON.parse(localStorage.getItem(this.storageKey) || "null");
            if (saved && saved.answers && Number.isInteger(saved.current)) {
                return { current: Math.min(saved.current, 13), history: [], answers: saved.answers, recommendation: null };
            }
        } catch (error) {}
        return { current: 0, history: [], answers: {}, recommendation: null };
    }

    saveState() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify({ current: this.state.current, answers: this.state.answers }));
        } catch (error) {}
    }

    cache() {
        this.brand = this.root.querySelector("[data-betterme-brand]");
        this.headerTitle = this.root.querySelector("[data-betterme-header-title]");
        this.backBtn = this.root.querySelector("[data-betterme-back]");
        this.menuBtn = this.root.querySelector("[data-betterme-menu]");
        this.main = this.root.querySelector("[data-betterme-main]");
        this.footer = this.root.querySelector("[data-betterme-footer]");
        this.continueBtn = this.root.querySelector("[data-betterme-continue]");
        this.progressBar = this.root.querySelector("[data-betterme-progress-bar]");
    }

    bind() {
        this.backBtn.addEventListener("click", () => this.previous());
        this.continueBtn.addEventListener("click", () => this.next());
        document.addEventListener("keydown", (event) => {
            if (event.key === "Enter" && !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && event.target.tagName !== "TEXTAREA") {
                if (this.footer.classList.contains("is-visible") && !this.continueBtn.disabled) {
                    event.preventDefault();
                    this.next();
                }
            }
        }, true);
    }

    getScreen() { return this.config.screens[this.state.current]; }

    render() {
        const screen = this.getScreen();
        this.brand.innerHTML = '<img class="betterme__brand-logo" src="' + this.escape(this.config.app.brandLogo) + '" alt="' + this.escape(this.config.app.brand) + '" />';
        this.headerTitle.textContent = this.state.current === 0 ? "" : this.config.app.headerTitle;
        this.backBtn.textContent = this.config.app.backText;
        this.backBtn.setAttribute("aria-label", this.config.app.backLabel);
        this.backBtn.disabled = this.state.current === 0;
        this.menuBtn.setAttribute("aria-label", this.config.app.menuLabel);
        this.continueBtn.textContent = this.state.current === 13 ? "BUILD MY PERSONAL ROADMAP" : this.config.app.continueText;
        this.updateProgress();
        if (screen.type === 1) this.renderSelection(screen);
        if (screen.type === 3) this.renderContent(screen);
        if (screen.type === 4) this.renderForm(screen);
        this.updateFooter(screen);
    }

    updateProgress(complete) {
        const answeredStep = Math.max(0, this.state.current);
        this.progressBar.style.width = (complete ? 100 : Math.min(100, answeredStep / 13 * 100)) + "%";
    }

    renderSelection(screen) {
        const selected = this.state.answers[screen.key];
        this.main.innerHTML = '<section class="betterme__screen betterme__screen--selection" aria-label="' + this.escape(screen.title) + '">' +
            '<h1 class="betterme__title">' + this.escape(screen.title) + '</h1>' +
            '<div class="betterme__choice-list" role="radiogroup">' +
            screen.options.map((option) => '<button class="betterme__choice ' + (selected === option.value ? "is-selected" : "") +
                '" type="button" data-value="' + this.escape(option.value) + '" role="radio" aria-checked="' + String(selected === option.value) + '">' +
                '<span class="betterme__choice-label">' + this.escape(option.label) + '</span><span class="betterme__choice-control" aria-hidden="true">' +
                (selected === option.value ? "✓" : "") + '</span></button>').join("") + '</div></section>';
        this.main.querySelectorAll(".betterme__choice").forEach((button) => button.addEventListener("click", () => {
            this.state.answers[screen.key] = button.dataset.value;
            if (screen.key === "q01" && button.dataset.value === "under_18") {
                this.saveState();
                this.renderUnderageExit();
                return;
            }
            this.saveState();
            this.render();
        }));
    }

    renderContent(screen) {
        this.main.innerHTML = '<section class="betterme__screen betterme__screen--content"><div class="betterme__content-card">' +
            '<div class="betterme__content-icon" aria-hidden="true">' + this.escape(screen.icon || "✓") + '</div>' +
            '<h1 class="betterme__title">' + this.escape(screen.title) + '</h1>' +
            (screen.paragraphs || []).map((text) => '<p class="betterme__paragraph">' + this.escape(text) + '</p>').join("") +
            '</div></section>';
    }

    renderForm(screen) {
        const values = this.state.answers[screen.key] || {};
        this.main.innerHTML = '<section class="betterme__screen betterme__screen--form"><h1 class="betterme__title">' + this.escape(screen.title) + '</h1>' +
            '<p class="betterme__description">' + this.escape(screen.description) + '</p><form class="betterme__form" novalidate>' +
            screen.fields.map((field) => '<label class="betterme__field"><input class="betterme__field-input ' + (values[field.name] ? "is-filled" : "") +
                '" name="' + field.name + '" type="text" autocomplete="' + field.autocomplete + '" placeholder=" " value="' + this.escape(values[field.name] || "") + '" />' +
                '<span class="betterme__field-label">' + this.escape(field.label) + '</span></label>').join("") + '</form></section>';
        this.main.querySelectorAll(".betterme__field-input").forEach((input) => {
            input.addEventListener("input", () => { this.collectForm(screen); this.saveState(); });
        });
    }

    collectForm(screen) {
        const values = {};
        this.main.querySelectorAll(".betterme__field-input").forEach((input) => { values[input.name] = input.value.trim(); });
        this.state.answers[screen.key] = values;
    }

    updateFooter(screen) {
        const visible = screen.type === 3 || screen.type === 4 || (screen.type === 1 && Boolean(this.state.answers[screen.key]));
        this.footer.classList.toggle("is-visible", visible);
        this.continueBtn.disabled = !visible;
        this.continueBtn.setAttribute("aria-disabled", String(!visible));
    }

    next() {
        const current = this.getScreen();
        if (current.type === 4) this.collectForm(current);
        if (current.type === 1 && !this.state.answers[current.key]) return;
        if (this.state.current >= this.config.screens.length - 1) {
            const result = this.evaluateRecommendation();
            this.state.recommendation = result;
            this.renderComplete(result);
            this.publish("betterme:complete", { answers: this.state.answers, result: result });
            return;
        }
        this.state.history.push(this.state.current);
        this.state.current += 1;
        this.saveState();
        this.render();
    }

    previous() {
        if (this.state.current === 0) return;
        this.state.current = this.state.history.length ? this.state.history.pop() : Math.max(0, this.state.current - 1);
        this.saveState();
        this.render();
    }

    renderUnderageExit() {
        this.updateProgress();
        this.main.innerHTML = '<section class="betterme__screen betterme__screen--content"><div class="betterme__content-card">' +
            '<div class="betterme__content-icon" aria-hidden="true">N</div><h1 class="betterme__title">You can explore NALA, but enrollment is for adults.</h1>' +
            '<p class="betterme__paragraph">Ask a parent or guardian to review the program with you. We will not continue to checkout from this questionnaire.</p></div></section>';
        this.footer.classList.remove("is-visible");
    }

    optionFor(questionId, optionId) {
        const question = this.scoring.questions.find((item) => item.id === questionId);
        return question ? question.choices.find((item) => item.id === optionId) : null;
    }

    evaluateRecommendation() {
        let weighted = 0;
        const tags = [];
        const trace = [];
        this.scoring.questions.forEach((question) => {
            if (question.id === "q12") return;
            const option = this.optionFor(question.id, this.state.answers[question.id]);
            if (!option) return;
            weighted += option.points * (this.scoring.weights[question.id] || 0);
            tags.push(option.tag);
            trace.push({ questionId: question.id, answerId: option.id, points: option.points, weight: this.scoring.weights[question.id] || 0 });
        });
        if (this.state.answers.q03 === "q03_06") tags.push("CAREER_CHANGE");
        const score = weighted / 4;
        const tier = score >= 95 ? "GOLD_LEAD" : score >= 85 ? "GOOD_LEAD" : "DEVELOPING";
        const biab = this.scoring.biab_any.some((id) => Object.values(this.state.answers).includes(id));
        const selfEmployed = this.state.answers.q02 === "q02_03";
        if (selfEmployed) tags.push("SELF_EMPLOYED");
        if (biab) tags.push("BIAB_POTENTIAL");
        if (tier === "GOLD_LEAD" && selfEmployed) tags.push("HIGH_PRIORITY_BIAB");
        const band = this.config.engine.revenueBands[this.state.answers.q13] || this.config.engine.revenueBands.q13_01;
        const midpoint = (band.low + band.high) / 2;
        const round100 = (value) => Math.round(value / 100) * 100;
        const rangeLow = Math.max(band.low, round100(midpoint * 0.9));
        const rangeHigh = Math.min(band.high, round100(midpoint * 1.1));
        return {
            score: score, tier: tier, tags: Array.from(new Set(tags)), trace: trace,
            biabPotential: biab, highPriorityBiab: tier === "GOLD_LEAD" && selfEmployed,
            goal: this.optionFor("q11", this.state.answers.q11),
            concern: this.optionFor("q04", this.state.answers.q04),
            preference: this.optionFor("q05", this.state.answers.q05) || this.optionFor("q09", this.state.answers.q09),
            workStyle: this.optionFor("q08", this.state.answers.q08),
            pace: this.config.engine.weeklyHours[this.state.answers.q06] || 4,
            band: band, revenueLow: rangeLow, revenueHigh: rangeHigh,
            chart: this.config.engine.chartFactors.map((factor, index) => ({ month: index + 1, value: round100(midpoint * factor) }))
        };
    }

    renderComplete(result) {
        const labels = this.config.result;
        const goal = result.goal ? result.goal.roadmap : "Complete your first lesson and choose the next practical milestone.";
        const concern = result.concern ? result.concern.roadmap : "Start with one manageable step.";
        const preference = result.preference ? result.preference.roadmap : "Use a weekly plan that fits your routine.";
        const route = result.workStyle ? result.workStyle.roadmap : "Review both employment and independent-work routes.";
        const sessions = result.pace <= 2 ? "four 30-minute sessions" : result.pace <= 4 ? "four one-hour sessions" : result.pace <= 7 ? "several focused blocks totaling about seven hours" : "focused blocks totaling about twelve hours";
        this.updateProgress(true);
        this.headerTitle.textContent = this.config.app.headerTitle;
        this.main.innerHTML = '<section class="betterme__screen betterme__screen--result">' +
            '<p class="betterme__eyebrow">' + labels.eyebrow + '</p><h1 class="betterme__title">' + this.config.app.completedTitle + '</h1>' +
            '<p class="betterme__description">' + this.config.app.completedText + '</p>' +
            '<div class="betterme__result-hero"><p class="betterme__result-kicker">' + this.escape(result.band.label) + '</p>' +
            '<h2 class="betterme__result-path">' + this.escape(result.goal ? result.goal.label : "Your first locksmith milestone") + '</h2>' +
            '<p class="betterme__result-copy">' + this.escape(goal) + '</p></div>' +
            '<div class="betterme__result-grid">' +
            this.resultBlock(labels.scheduleTitle, '<p>At about ' + result.pace + ' hours a week, plan ' + sessions + '. Calendar completion estimates will appear after NALA verifies the full course workload.</p>') +
            this.resultBlock(labels.concernTitle, '<p>' + this.escape(concern) + '</p>') +
            this.resultBlock(labels.preferenceTitle, '<p>' + this.escape(preference) + '</p>') +
            this.resultBlock(labels.routeTitle, '<p>' + this.escape(route) + '</p><p>Check your state and local locksmith requirements before offering paid services.</p>') +
            this.resultBlock(labels.revenueTitle, '<p>Illustrative Month 12 gross service revenue during the modeled work phase:</p><p><strong>' +
                this.money(result.revenueLow) + '–' + this.money(result.revenueHigh) + '/month</strong></p><p class="betterme__result-note">Planning scenario based on the selected work-hours band and a $225 average ticket. Gross revenue is before expenses, taxes, and fees.</p>') +
            '</div><div class="betterme__next-card"><h2>' + labels.nextTitle + '</h2><div class="betterme__next-actions">' +
            '<button class="betterme__next-action is-recommended" type="button" data-result-cta="training">' + labels.ctaLabels.training + '</button>' +
            (result.biabPotential ? '<button class="betterme__next-action" type="button" data-result-cta="biab">' + labels.ctaLabels.biab + '</button>' : '') +
            '</div><p class="betterme__result-note">' + this.escape(this.config.app.disclaimer) + '</p>' +
            '<button class="betterme__restart" type="button" data-betterme-restart>' + this.config.app.restartText + '</button></div></section>';
        this.main.querySelector("[data-betterme-restart]").addEventListener("click", () => this.restart());
        this.main.querySelectorAll("[data-result-cta]").forEach((button) => button.addEventListener("click", () => this.publish("betterme:result-cta", { action: button.dataset.resultCta, result: result })));
        this.footer.classList.remove("is-visible");
    }

    resultBlock(title, body) { return '<article class="betterme__result-block"><h2>' + this.escape(title) + '</h2>' + body + '</article>'; }
    money(value) { return "$" + Number(value).toLocaleString("en-US", { maximumFractionDigits: 0 }); }
    restart() {
        localStorage.removeItem(this.storageKey);
        this.state = { current: 0, history: [], answers: {}, recommendation: null };
        this.render();
    }
    publish(name, payload) { if (window.wc && typeof wc.publish === "function") wc.publish(name, payload); }
    escape(value) { return String(value || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;"); }

    static boot() {
        const start = () => {
            wc.waitForElement("betterme.betterme").then((root) =>
                fetch(window.bettermeConfig.scoringUrl, { credentials: "same-origin" })
                    .then((response) => { if (!response.ok) throw new Error("Scoring configuration unavailable"); return response.json(); })
                    .then((scoring) => new MtkBetterme(root, window.bettermeConfig, scoring))
                    .catch((error) => { root.querySelector("[data-betterme-main]").innerHTML = '<p class="betterme__description">The roadmap is temporarily unavailable. Please refresh and try again.</p>'; if (window.wc) wc.log("betterme boot failed", { error: error.message }); })
            );
        };
        if (window.wc && typeof wc.ready === "function") wc.ready(start);
        else if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
        else start();
    }
}

window.MtkBetterme = MtkBetterme;
MtkBetterme.boot();
