(function () {
  "use strict";

  class NalaCareerAdvisor {
    constructor(root, config) {
      this.root = root;
      this.config = config;
      this.main = root.querySelector("[data-main]");
      this.backButton = root.querySelector("[data-back]");
      this.brand = root.querySelector("[data-brand]");
      this.chapter = root.querySelector("[data-chapter]");
      this.progress = root.querySelector(".advisor__progress");
      this.progressFill = root.querySelector("[data-progress]");
      this.timers = [];
      this.state = this.restore();

      this.backButton.addEventListener("click", () => this.previous());
      this.render();
    }

    initialState() {
      return {
        version: this.config.version,
        current: 0,
        answers: {},
        completed: {},
        roadmapRevealed: false,
        feedbackScreenId: null,
        sessionId: this.sessionId(),
        updatedAt: new Date().toISOString()
      };
    }

    sessionId() {
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
      }

      return "nala-" + Date.now() + "-" + Math.random().toString(16).slice(2);
    }

    restore() {
      const fallback = this.initialState();

      try {
        const saved = JSON.parse(localStorage.getItem(this.config.storageKey));
        if (!saved || typeof saved !== "object" || saved.version !== this.config.version) return fallback;

        // A completed funnel should open as a fresh assessment on the next visit.
        // Progress is still restored for visitors who leave before the final screen.
        if (saved.current === this.config.screens.length - 1) {
          localStorage.removeItem(this.config.storageKey);
          return fallback;
        }

        const restored = {
          version: this.config.version,
          current: Number.isInteger(saved.current) && saved.current >= 0 && saved.current < this.config.screens.length ? saved.current : 0,
          answers: saved.answers && typeof saved.answers === "object" ? saved.answers : {},
          completed: saved.completed && typeof saved.completed === "object" ? saved.completed : {},
          roadmapRevealed: Boolean(saved.roadmapRevealed),
          feedbackScreenId: typeof saved.feedbackScreenId === "string" ? saved.feedbackScreenId : null,
          sessionId: typeof saved.sessionId === "string" ? saved.sessionId : fallback.sessionId,
          updatedAt: saved.updatedAt || fallback.updatedAt
        };

        const roadmapSetupIndex = this.config.screens.findIndex((screen) => screen.type === "roadmapSetup");
        const roadmapAnswer = restored.answers.preferred_work_path;
        if (restored.current > roadmapSetupIndex && (!roadmapAnswer || !this.config.roadmap.paths[roadmapAnswer.value])) {
          restored.current = roadmapSetupIndex;
          restored.roadmapRevealed = false;
        }

        return restored;
      } catch (error) {
        return fallback;
      }
    }

    persist() {
      this.state.updatedAt = new Date().toISOString();

      try {
        localStorage.setItem(this.config.storageKey, JSON.stringify(this.state));
      } catch (error) {
        this.track("persistence_unavailable", { reason: "storage_error" });
      }
    }

    screen() {
      return this.config.screens[this.state.current];
    }

    answer(screen) {
      return screen.key ? this.state.answers[screen.key] : null;
    }

    option(screen, value) {
      return (screen.options || []).find((item) => item.value === value);
    }

    saveAnswer(screen, option) {
      if (!screen.key) return;

      this.state.answers[screen.key] = {
        value: option.value,
        label: option.label,
        flag: option.flag || null,
        weight: Number.isFinite(option.weight) ? option.weight : null,
        answeredAt: new Date().toISOString()
      };
      this.persist();

      const payload = {
        answer_key: screen.key,
        answer_value: option.value,
        answer_flag: option.flag || undefined
      };
      this.track("selection_made", payload);
      this.track(screen.selectionEvent || "answer_selected", payload);
    }

    track(name, extra) {
      const screen = this.screen();
      const event = Object.assign({
        event: name,
        event_namespace: this.config.analyticsNamespace,
        funnel_version: this.config.version,
        screen_id: screen ? screen.id : null,
        screen_type: screen ? screen.type : null,
        session_id: this.state ? this.state.sessionId : null,
        timestamp: new Date().toISOString()
      }, extra || {});

      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push(event);
      window.dispatchEvent(new CustomEvent("nala:analytics", { detail: event }));
    }

    clearTimers() {
      this.timers.forEach((timer) => window.clearTimeout(timer));
      this.timers = [];
    }

    later(callback, delay) {
      const timer = window.setTimeout(callback, delay);
      this.timers.push(timer);
      return timer;
    }

    render(options) {
      const settings = options || {};
      const screen = this.screen();
      this.clearTimers();
      this.persist();

      const completedSteps = Math.min(Math.max(this.state.current, 0), this.config.progressSteps);
      const percentage = Math.round((completedSteps / this.config.progressSteps) * 100);
      this.progressFill.style.width = percentage + "%";
      this.progress.setAttribute("aria-valuenow", String(percentage));
      this.chapter.textContent = screen.chapter || this.config.app.chapter;
      this.backButton.disabled = this.state.current === 0;
      this.backButton.setAttribute("aria-hidden", String(this.state.current === 0));
      const brandRevealIndex = this.config.screens.findIndex((item) => item.type === "brandReveal");
      this.brand.classList.toggle("is-full", brandRevealIndex >= 0 && this.state.current >= brandRevealIndex);
      document.title = (screen.title || this.config.app.title) + " | NALA";

      const renderer = this["render" + screen.type.charAt(0).toUpperCase() + screen.type.slice(1)];
      this.main.innerHTML = typeof renderer === "function" ? renderer.call(this, screen) : "";
      this.bind(screen);

      const heading = this.main.querySelector("h1");
      if (heading) {
        heading.setAttribute("tabindex", "-1");
        if (settings.focus !== false) heading.focus({ preventScroll: true });
      }

      if (settings.track !== false) {
        this.track("screen_viewed", { screen_number: this.state.current + 1 });
      }

      if (screen.type === "roadmap" && !this.state.roadmapRevealed) this.beginRoadmapReveal(screen);
      if (screen.type === "final" && settings.track !== false) this.track("cta_impression", { cta_label: screen.action });
    }

    bind(screen) {
      this.main.querySelectorAll("[data-advance]").forEach((button) => {
        button.addEventListener("click", () => this.advance());
      });

      this.main.querySelectorAll("[data-choice]").forEach((button) => {
        button.addEventListener("click", () => this.select(screen, button.dataset.choice));
        button.addEventListener("keydown", (event) => this.navigateChoices(event, screen));
      });

      if (screen.type === "welcome") {
        const start = this.main.querySelector("[data-start]");
        if (start) start.addEventListener("click", () => {
          this.track("assessment_started");
          this.advance();
        });
      }

      if (screen.type === "dob") this.bindDob(screen);

      if (screen.type === "roadmapSetup") {
        const build = this.main.querySelector("[data-build-roadmap]");
        if (build) build.addEventListener("click", () => {
          if (!this.answer(screen)) return;
          this.track("roadmap_build_started", { work_path: this.answer(screen).value });
          this.advance();
        });
      }

      if (screen.type === "final") {
        const cta = this.main.querySelector("[data-final-cta]");
        if (cta) cta.addEventListener("click", () => {
          this.track("cta_click", { cta_label: screen.action });
          this.track("checkout_start_requested", { destination: "register" });
          window.location.assign(this.config.checkoutUrl);
        });
      }
    }

    select(screen, value) {
      const option = this.option(screen, value);
      if (!option) return;

      this.saveAnswer(screen, option);

      if (screen.type === "guidedChoice") {
        this.track("dynamic_response_viewed", { answer_key: screen.key });
        this.track("insight_viewed", { answer_key: screen.key });
      }

      this.state.feedbackScreenId = screen.id;
      this.persist();
      this.render({ track: false, focus: false });
    }

    navigateChoices(event, screen) {
      const direction = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0;
      if (!direction) return;

      const choices = Array.from(this.main.querySelectorAll("[data-choice]:not(:disabled)"));
      const current = choices.indexOf(event.currentTarget);
      if (current < 0 || choices.length < 2) return;

      event.preventDefault();
      const next = choices[(current + direction + choices.length) % choices.length];
      next.focus();
      this.select(screen, next.dataset.choice);
    }

    complete(screen) {
      this.state.completed[screen.id] = new Date().toISOString();
      this.persist();
      this.track("screen_completed", { screen_number: this.state.current + 1 });
    }

    advance() {
      const screen = this.screen();
      this.complete(screen);
      if (this.state.current >= this.config.screens.length - 1) return;
      this.state.feedbackScreenId = null;
      this.state.current += 1;
      this.persist();
      this.render();
    }

    previous() {
      if (this.state.current === 0) return;
      this.clearTimers();
      if (this.state.feedbackScreenId === this.screen().id) {
        this.state.feedbackScreenId = null;
        this.persist();
        this.render({ track: false });
        return;
      }
      this.state.current -= 1;
      this.persist();
      this.track("navigation_back", { destination_screen_id: this.screen().id });
      this.render();
    }

    shell(screen, body, modifier) {
      return `
        <section class="screen ${modifier || ""}" data-screen-id="${this.escape(screen.id)}">
          <div class="screen__content">
            ${screen.step ? `<p class="screen__step">${this.escape(screen.step)}</p>` : ""}
            ${body}
          </div>
        </section>`;
    }

    title(text, className) {
      return `<h1 class="screen__title ${className || ""}">${this.escape(text)}</h1>`;
    }

    description(text) {
      return text ? `<p class="screen__description">${this.escape(text)}</p>` : "";
    }

    button(label, attributes, className) {
      return `<button class="primary-button ${className || ""}" type="button" ${attributes || ""}><span>${this.escape(label)}</span><span aria-hidden="true">→</span></button>`;
    }

    renderWelcome(screen) {
      const body = `
        <div class="welcome-mark" aria-hidden="true"><span></span><i></i></div>
        ${this.title(screen.title)}
        ${this.description(screen.description)}
        <p class="screen__supporting">${this.escape(screen.supporting)}</p>
        <div class="screen__actions">
          ${this.button(screen.action, "data-start", "primary-button--wide")}
          <p class="screen__secondary">${this.escape(screen.secondary)}</p>
        </div>`;
      return this.shell(screen, body, "screen--welcome");
    }

    renderDob(screen) {
      const answer = this.answer(screen);
      let controls = "";

      if (answer && Number.isFinite(answer.age)) {
        const eligible = answer.age_verified;
        controls = `
          <div class="eligibility ${eligible ? "is-eligible" : "is-ineligible"}" role="status">
            <span class="eligibility__icon" aria-hidden="true">${eligible ? "✓" : "i"}</span>
            <div>
              <strong>${this.escape(eligible ? screen.adultMessage : screen.minorMessage)}</strong>
              ${eligible ? `<p>Your age group is ${this.escape(answer.age_group)}. Your full birth date was not stored.</p>` : ""}
            </div>
          </div>
          <div class="screen__actions screen__actions--row">
            ${eligible ? this.button(this.config.app.continueLabel, "data-advance") : `<a class="primary-button" href="${this.escape(this.config.homeUrl)}" data-minor-return><span>${this.escape(screen.minorAction)}</span><span aria-hidden="true">→</span></a>`}
            <button class="text-button" type="button" data-change-dob>Change date</button>
          </div>`;
      } else {
        const draft = this.dobDraft || { month: 1, day: 1, year: 1990 };
        this.dobDraft = draft;
        controls = `
          <div class="dob-drum" data-dob-form aria-label="Choose your date of birth using the three drum rollers">
            ${this.dobWheel("month", "Month", draft.month)}
            <span class="drum-separator" aria-hidden="true">·</span>
            ${this.dobWheel("day", "Day", draft.day)}
            <span class="drum-separator" aria-hidden="true">·</span>
            ${this.dobWheel("year", "Year", draft.year)}
          </div>
          <p class="roller-help">Swipe, scroll, or use the arrow buttons to set your date.</p>
          <p class="form-message" data-dob-message aria-live="polite"></p>
          <div class="screen__actions">${this.button("Use This Date", "data-confirm-dob", "primary-button--wide")}</div>`;
      }

      return this.shell(screen, `${this.title(screen.title)}${this.description(screen.description)}${controls}`, "screen--dob");
    }

    bindDob(screen) {
      const change = this.main.querySelector("[data-change-dob]");
      if (change) change.addEventListener("click", () => {
        delete this.state.answers[screen.key];
        this.persist();
        this.render({ track: false });
      });

      const minorReturn = this.main.querySelector("[data-minor-return]");
      if (minorReturn) minorReturn.addEventListener("click", () => {
        this.complete(screen);
        this.track("ineligible_return_home");
      });

      const form = this.main.querySelector("[data-dob-form]");
      if (!form) return;

      form.querySelectorAll("[data-dob-wheel]").forEach((wheel) => {
        const kind = wheel.dataset.dobWheel;
        const scroller = wheel.querySelector("[data-drum-scroll]");
        const options = Array.from(scroller.querySelectorAll("[data-drum-value]"));
        const itemHeight = () => options[0] ? options[0].offsetHeight : 44;
        let scrollFrame = 0;
        let settleTimer = 0;

        const sync = () => {
          const index = Math.max(0, Math.min(options.length - 1, Math.round(scroller.scrollTop / itemHeight())));
          const selected = options[index];
          if (!selected) return;
          this.dobDraft[kind] = Number(selected.dataset.drumValue);
          const rollProgress = scroller.scrollTop / itemHeight();
          wheel.style.setProperty("--drum-roll-offset", `${-(rollProgress * 18)}px`);
          wheel.style.setProperty("--drum-sheen-shift", `${Math.sin(rollProgress * Math.PI) * 7}px`);
          options.forEach((option, optionIndex) => {
            const active = option === selected;
            const distance = Math.max(-2.6, Math.min(2.6, optionIndex - rollProgress));
            const depth = Math.abs(distance);
            option.style.setProperty("--drum-angle", `${distance * -28}deg`);
            option.style.setProperty("--drum-z", `${depth * -12}px`);
            option.style.setProperty("--drum-scale", String(Math.max(0.72, 1 - (depth * 0.1))));
            option.style.setProperty("--drum-scale-y", String(Math.max(0.7, 1 - (depth * 0.12))));
            option.style.setProperty("--drum-opacity", String(Math.max(0.16, 1 - (depth * 0.28))));
            option.classList.toggle("is-current", active);
            option.setAttribute("aria-selected", String(active));
          });
          scroller.setAttribute("aria-valuenow", selected.dataset.drumValue);
          scroller.setAttribute("aria-valuetext", selected.textContent.trim());
        };

        const settle = () => {
          sync();
        };

        scroller.addEventListener("scroll", () => {
          if (!scrollFrame) scrollFrame = window.requestAnimationFrame(() => {
            scrollFrame = 0;
            sync();
          });
          window.clearTimeout(settleTimer);
          settleTimer = window.setTimeout(settle, 220);
        }, { passive: true });
        scroller.addEventListener("keydown", (event) => {
          if (!["ArrowUp", "ArrowDown"].includes(event.key)) return;
          event.preventDefault();
          scroller.scrollBy({ top: (event.key === "ArrowDown" ? 1 : -1) * itemHeight(), behavior: "smooth" });
        });
        options.forEach((option, index) => option.addEventListener("click", () => {
          scroller.scrollTo({ top: index * itemHeight(), behavior: "smooth" });
        }));

        window.requestAnimationFrame(() => {
          const selectedIndex = options.findIndex((option) => Number(option.dataset.drumValue) === this.dobDraft[kind]);
          scroller.scrollTop = Math.max(0, selectedIndex) * itemHeight();
          sync();
        });
      });

      const confirm = this.main.querySelector("[data-confirm-dob]");
      if (confirm) confirm.addEventListener("click", () => this.validateDob(screen));
    }

    validateDob(screen) {
      const month = this.dobDraft.month;
      const day = this.dobDraft.day;
      const year = this.dobDraft.year;
      const message = this.main.querySelector("[data-dob-message]");
      if (!month || !day || !year) return;

      const birthDate = new Date(year, month - 1, day);
      if (birthDate.getFullYear() !== year || birthDate.getMonth() !== month - 1 || birthDate.getDate() !== day || birthDate > new Date()) {
        message.textContent = "Please choose a valid date.";
        return;
      }

      const age = this.calculateAge(birthDate);
      this.state.answers[screen.key] = {
        age: age,
        age_group: this.ageGroup(age),
        age_verified: age >= 18,
        answeredAt: new Date().toISOString()
      };
      this.persist();
      this.track("dob_selected", { age_group: this.ageGroup(age), age_verified: age >= 18 });
      this.render({ track: false });
    }

    calculateAge(date) {
      const today = new Date();
      let age = today.getFullYear() - date.getFullYear();
      const monthDifference = today.getMonth() - date.getMonth();
      if (monthDifference < 0 || (monthDifference === 0 && today.getDate() < date.getDate())) age -= 1;
      return age;
    }

    ageGroup(age) {
      if (age < 18) return "Under 18";
      if (age <= 24) return "18–24";
      if (age <= 34) return "25–34";
      if (age <= 44) return "35–44";
      if (age <= 54) return "45–54";
      if (age <= 64) return "55–64";
      return "65+";
    }

    dobWheel(kind, label, value) {
      const display = (item) => kind === "month"
        ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][item - 1]
        : String(item);
      const currentYear = new Date().getFullYear();
      const bounds = kind === "month" ? [1, 12] : kind === "day" ? [1, 31] : [currentYear - 100, currentYear];
      const values = Array.from({ length: bounds[1] - bounds[0] + 1 }, (_, index) => bounds[0] + index);
      return `<div class="drum-wheel" data-dob-wheel="${kind}">
        <span class="drum-label">${this.escape(label)}</span>
        <div class="drum-scroll" data-drum-scroll role="listbox" tabindex="0" aria-label="Birth ${kind}" aria-valuemin="${bounds[0]}" aria-valuemax="${bounds[1]}" aria-valuenow="${value}" aria-valuetext="${this.escape(display(value))}">
          ${values.map((item) => `<div class="drum-option${item === value ? " is-current" : ""}" role="option" aria-selected="${item === value}" data-drum-value="${item}"><span class="drum-option__face">${this.escape(display(item))}</span></div>`).join("")}
        </div>
      </div>`;
    }

    choices(screen, selected, modifier) {
      return `<div class="choice-list ${modifier || ""}" role="radiogroup" aria-label="${this.escape(screen.question || screen.title)}">
        ${(screen.options || []).map((option, index) => {
          const isSelected = selected === option.value;
          const inTabOrder = selected ? isSelected : index === 0;
          return `<button class="choice ${isSelected ? "is-selected" : ""}" type="button" role="radio" aria-checked="${String(isSelected)}" tabindex="${inTabOrder ? "0" : "-1"}" data-choice="${this.escape(option.value)}">
            <span class="choice__marker" aria-hidden="true"><i></i></span>
            <span class="choice__text"><strong>${this.escape(option.label)}</strong>${option.detail ? `<small>${this.escape(option.detail)}</small>` : ""}</span>
          </button>`;
        }).join("")}
      </div>`;
    }

    showingFeedback(screen) {
      return this.state.feedbackScreenId === screen.id && Boolean(this.answer(screen));
    }

    feedbackPage(screen, body, modifier) {
      return this.shell(screen, `<div class="feedback-page"><p class="feedback-page__eyebrow">Your response</p>${body}<div class="screen__actions screen__actions--feedback">${this.button(this.config.app.continueLabel, "data-advance", "primary-button--wide")}</div></div>`, `screen--feedback ${modifier || ""}`);
    }

    renderGuidedChoice(screen) {
      const answer = this.answer(screen);
      const selected = answer ? answer.value : "";
      const option = answer ? this.option(screen, selected) : null;
      if (this.showingFeedback(screen) && option) {
        return this.feedbackPage(screen, `${this.title(option.response)}<aside class="insight-card"><span>${this.escape(this.config.app.insightLabel)}</span><p>${this.escape(screen.insight)}</p></aside>`, "screen--choice-feedback");
      }

      return this.shell(screen, `${this.title(screen.title)}${this.description(screen.description)}${this.choices(screen, selected)}`, "screen--choice");
    }

    renderFactsChoice(screen) {
      const answer = this.answer(screen);
      const selected = answer ? answer.value : "";
      if (this.showingFeedback(screen)) {
        return this.feedbackPage(screen, `${this.title(screen.dynamicResponse)}<aside class="insight-card"><span>${this.escape(this.config.app.insightLabel)}</span><p>${this.escape(screen.insight)}</p></aside>`, "screen--facts-feedback");
      }

      const facts = screen.facts.map((fact) => `<article class="fact-card"><strong>${this.escape(fact.value)}</strong><p>${this.escape(fact.label)}</p>${fact.source ? `<small>${fact.sourceUrl ? `<a href="${this.escape(fact.sourceUrl)}" target="_blank" rel="noopener noreferrer">${this.escape(fact.source)}</a>` : this.escape(fact.source)}</small>` : ""}</article>`).join("");
      const body = `
        ${this.title(screen.title)}
        <p class="response-line">${this.escape(screen.response)}</p>
        <div class="fact-grid">${facts}</div>
        <h2 class="screen__question">${this.escape(screen.question)}</h2>
        ${this.choices(screen, selected)}`;
      return this.shell(screen, body, "screen--facts");
    }

    renderDiscovery(screen) {
      const answer = this.answer(screen);
      const selected = answer ? answer.value : "";
      if (this.showingFeedback(screen)) {
        return this.feedbackPage(screen, `
          <p class="discovery-reveal__pre">Thanks for sharing your preference. <span>Here is the market context behind this path.</span></p>
          <div class="number-reveal"><strong>${this.escape(screen.revealValue)}</strong><span>${this.escape(screen.revealLabel)}</span></div>
          <p class="source-note">${screen.sourceUrl ? `<a href="${this.escape(screen.sourceUrl)}" target="_blank" rel="noopener noreferrer">${this.escape(screen.source)}</a>` : this.escape(screen.source)}</p>
          <p class="discovery-reveal__meaning">${this.escape(screen.meaning)}</p>
          ${screen.insight ? `<aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>` : ""}
          ${screen.transition ? `<p class="transition-copy">${this.escape(screen.transition)}</p>` : ""}`, "screen--discovery-feedback");
      }
      const reveal = false ? `
        <div class="discovery-reveal" aria-live="polite">
          <p class="discovery-reveal__pre">Thanks for sharing your preference. <span>Here is the market context behind this path.</span></p>
          <div class="number-reveal"><strong>${this.escape(screen.revealValue)}</strong><span>${this.escape(screen.revealLabel)}</span></div>
          <p class="source-note">${screen.sourceUrl ? `<a href="${this.escape(screen.sourceUrl)}" target="_blank" rel="noopener noreferrer">${this.escape(screen.source)}</a>` : this.escape(screen.source)}</p>
          <p class="discovery-reveal__meaning">${this.escape(screen.meaning)}</p>
          ${screen.insight ? `<aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>` : ""}
          ${screen.transition ? `<p class="transition-copy">${this.escape(screen.transition)}</p>` : ""}
          <div class="screen__actions">${this.button(this.config.app.continueLabel, "data-advance")}</div>
        </div>` : "";

      const body = `
        ${screen.title ? this.title(screen.title) : ""}
        ${this.description(screen.description)}
        ${screen.title ? `<h2 class="screen__question">${this.escape(screen.question)}</h2>` : `<h1 class="screen__question">${this.escape(screen.question)}</h1>`}
        ${this.choices(screen, selected, "choice-list--compact")}
        ${reveal}`;
      return this.shell(screen, body, "screen--discovery");
    }

    renderBigPicture(screen) {
      const city = `<div class="city-visual" aria-hidden="true">
        <span class="city-visual__moon"></span><i class="building b1"></i><i class="building b2"></i><i class="building b3"></i><i class="building b4"></i><i class="building b5"></i><span class="city-visual__road"></span>
      </div>`;
      const body = `${city}<div class="big-message">${this.title(screen.title)}<p>${this.escape(screen.secondTitle)}</p></div><div class="screen__actions">${this.button(screen.action, "data-advance")}</div>`;
      return this.shell(screen, body, "screen--big-picture");
    }

    renderConfidence(screen) {
      const answer = this.answer(screen);
      const selected = answer ? answer.value : "";
      if (this.showingFeedback(screen)) {
        return this.feedbackPage(screen, `
          <p class="reveal-pre">Your answer helps us personalize the support in your roadmap.</p>
          <p>${this.escape(screen.revealIntro)}</p>
          <div class="tool-visual" aria-hidden="true"><span></span></div>
          <h2>${this.escape(screen.revealTitle)}</h2>
          <p>${this.escape(screen.revealSupporting)}</p>
          <aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>
          <p class="closing-whisper">${this.escape(screen.closing)}</p>`, "screen--confidence-feedback");
      }
      const reveal = false ? `
        <div class="confidence-reveal">
          <p class="reveal-pre">Interesting perspective...</p>
          <p>${this.escape(screen.revealIntro)}</p>
          <div class="tool-visual" aria-hidden="true"><span></span></div>
          <h2>${this.escape(screen.revealTitle)}</h2>
          <p>${this.escape(screen.revealSupporting)}</p>
          <aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>
          <p class="closing-whisper">${this.escape(screen.closing)}</p>
          <div class="screen__actions">${this.button(this.config.app.continueLabel, "data-advance")}</div>
        </div>` : "";
      const body = `${this.title(screen.title)}<h2 class="screen__question">${this.escape(screen.question)}</h2>${this.description(screen.description)}${this.choices(screen, selected)}${reveal}`;
      return this.shell(screen, body, "screen--confidence");
    }

    renderModernLearning(screen) {
      const answer = this.answer(screen);
      const selected = answer ? answer.value : "";
      if (this.showingFeedback(screen)) {
        return this.feedbackPage(screen, `
          <p class="reveal-pre">This preference will shape the learning pace in your roadmap.</p>
          <h2>${this.escape(screen.revealTitle)}</h2>
          <div class="era-visual" aria-hidden="true"><div><span class="vhs"></span></div><i></i><div><span class="phone"></span></div></div>
          <ul class="change-list">${screen.changes.map((item) => `<li>${this.escape(item)}</li>`).join("")}</ul>
          <strong class="future-statement">${this.escape(screen.future)}</strong>
          <aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>
          <p class="closing-whisper">${this.escape(screen.caption)}</p>`, "screen--modern-feedback");
      }
      const reveal = false ? `
        <div class="modern-reveal">
          <p class="reveal-pre">Interesting perspective...</p>
          <h2>${this.escape(screen.revealTitle)}</h2>
          <div class="era-visual" aria-hidden="true"><div><span class="vhs"></span></div><i></i><div><span class="phone"></span></div></div>
          <ul class="change-list">${screen.changes.map((item) => `<li>${this.escape(item)}</li>`).join("")}</ul>
          <strong class="future-statement">${this.escape(screen.future)}</strong>
          <aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>
          <p class="closing-whisper">${this.escape(screen.caption)}</p>
          <div class="screen__actions">${this.button(this.config.app.continueLabel, "data-advance")}</div>
        </div>` : "";
      return this.shell(screen, `${this.title(screen.title)}${this.description(screen.description)}${this.choices(screen, selected)}${reveal}`, "screen--modern");
    }

    renderMeaning(screen) {
      const answer = this.answer(screen);
      const selected = answer ? answer.value : "";
      if (this.showingFeedback(screen)) {
        return this.feedbackPage(screen, `
          <div class="family-visual" aria-hidden="true"><span></span><i></i><b></b></div>
          ${this.title(screen.reveal)}
          <p class="meaning-reveal__closing">${this.escape(screen.closing)}</p>
          <aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>`, "screen--meaning-feedback");
      }
      const reveal = false ? `
        <div class="meaning-reveal">
          <h2>${this.escape(screen.reveal)}</h2>
          <p class="meaning-reveal__closing">${this.escape(screen.closing)}</p>
          <aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>
          <div class="screen__actions">${this.button(this.config.app.continueLabel, "data-advance")}</div>
        </div>` : "";
      const body = `<div class="family-visual" aria-hidden="true"><span></span><i></i><b></b></div>${this.title(screen.title)}${this.description(screen.description)}<h2 class="screen__question">${this.escape(screen.question)}</h2>${this.choices(screen, selected, "choice-list--compact")}${reveal}`;
      return this.shell(screen, body, "screen--meaning");
    }

    renderRoadmapSetup(screen) {
      const answer = this.answer(screen);
      const selected = answer ? answer.value : "";
      const cards = screen.dataCards.map((card) => `<article class="data-card">${this.icon(card.icon)}<div><strong>${this.escape(card.label)}</strong>${card.lines.map((line) => `<span>${this.escape(line)}</span>`).join("")}</div></article>`).join("");
      const body = `
        <div class="roadmap-lock" aria-hidden="true"><span></span><i></i></div>
        ${this.title(screen.title)}
        ${this.description(screen.description)}
        <div class="data-grid">${cards}</div>
        <h2 class="screen__question">${this.escape(screen.question)}</h2>
        ${this.choices(screen, selected, "choice-list--paths")}
        ${answer ? `<div class="screen__actions">${this.button(screen.action, "data-build-roadmap", "primary-button--wide")}</div>` : ""}`;
      return this.shell(screen, body, "screen--roadmap-setup");
    }

    renderRoadmap(screen) {
      if (!this.state.roadmapRevealed) {
        const steps = screen.loadingSteps.map((step, index) => `<li data-loading-step="${index}"><span aria-hidden="true">✓</span>${this.escape(step)}</li>`).join("");
        return this.shell(screen, `<div class="roadmap-loader"><div class="loader-orbit" aria-hidden="true"><span></span></div>${this.title(screen.title)}<ul>${steps}</ul></div>`, "screen--roadmap screen--loading");
      }

      const roadmap = this.buildRoadmap();
      const basis = screen.basis.map((item) => `<li><span aria-hidden="true">✓</span>${this.escape(item)}</li>`).join("");
      const anchors = `<div class="market-anchors"><div><strong>145M+</strong><span>housing units</span></div><div><strong>297.5M</strong><span>registered vehicles</span></div><div><strong>≈18,700</strong><span>U.S. locksmith jobs</span></div></div>`;
      const body = `
        <div class="roadmap-heading"><p>${this.escape(roadmap.path.label)} · ${this.escape(roadmap.path.hours)}</p>${this.title(screen.revealTitle)}</div>
        ${this.roadmapChart(roadmap.values)}
        <p class="chart-caption">Estimated monthly gross service revenue · $${this.escape(String(this.config.roadmap.averageServiceValue))} average service value</p>
        ${anchors}
        <div class="roadmap-basis"><h2>Based on your answers</h2><ul>${basis}</ul></div>
        <div class="roadmap-notes"><p><strong>${this.escape(screen.averageNote)}</strong></p><p>${this.escape(screen.beyondNote)}</p><p class="legal-note">${this.escape(screen.disclaimer)}</p></div>
        <p class="roadmap-closing">${this.escape(screen.closing)}</p>
        <div class="screen__actions">${this.button(screen.action, "data-advance")}</div>`;
      return this.shell(screen, body, "screen--roadmap screen--roadmap-result");
    }

    beginRoadmapReveal(screen) {
      const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const stepDelay = reducedMotion ? 80 : 520;
      screen.loadingSteps.forEach((step, index) => {
        this.later(() => {
          const item = this.main.querySelector(`[data-loading-step="${index}"]`);
          if (item) item.classList.add("is-done");
        }, stepDelay * (index + 1));
      });

      this.later(() => {
        this.state.roadmapRevealed = true;
        this.persist();
        const setup = this.config.screens.find((item) => item.type === "roadmapSetup");
        this.track("roadmap_revealed", { work_path: this.answer(setup).value });
        this.render({ track: false });
      }, stepDelay * (screen.loadingSteps.length + 1));
    }

    buildRoadmap() {
      const setup = this.config.screens.find((item) => item.type === "roadmapSetup");
      const answer = this.answer(setup);
      const key = answer && this.config.roadmap.paths[answer.value] ? answer.value : "balanced";
      const path = this.config.roadmap.paths[key];
      const values = path.monthlyCalls.map((calls) => calls * this.config.roadmap.averageServiceValue);
      return { path: path, values: values };
    }

    roadmapChart(values) {
      const width = 720;
      const height = 300;
      const left = 64;
      const right = 28;
      const top = 30;
      const bottom = 54;
      const chartWidth = width - left - right;
      const chartHeight = height - top - bottom;
      const max = Math.max.apply(null, values) * 1.12;
      const points = values.map((value, index) => {
        const x = left + (index / (values.length - 1)) * chartWidth;
        const y = top + chartHeight - (value / max) * chartHeight;
        return { x: x, y: y, value: value, month: index + 1 };
      });
      const path = points.map((point, index) => (index === 0 ? "M" : "L") + point.x.toFixed(1) + " " + point.y.toFixed(1)).join(" ");
      const area = `${path} L ${points[points.length - 1].x.toFixed(1)} ${top + chartHeight} L ${left} ${top + chartHeight} Z`;
      const markers = [3, 7, 11].map((index) => {
        const point = points[index];
        return `<g class="chart-marker"><line x1="${point.x}" y1="${point.y}" x2="${point.x}" y2="${top + chartHeight}"/><circle cx="${point.x}" cy="${point.y}" r="7"/><text class="chart-value" x="${point.x}" y="${point.y - 18}" text-anchor="middle">${this.escape(this.money(point.value))}/mo</text><text class="chart-month" x="${point.x}" y="${height - 18}" text-anchor="middle">Month ${point.month}</text></g>`;
      }).join("");
      const grid = [0.25, 0.5, 0.75, 1].map((ratio) => {
        const y = top + chartHeight - ratio * chartHeight;
        return `<line class="chart-gridline" x1="${left}" x2="${width - right}" y1="${y}" y2="${y}"/>`;
      }).join("");

      return `<div class="roadmap-chart" role="img" aria-label="Estimated 12-month income trajectory with values at months 4, 8 and 12">
        <svg viewBox="0 0 ${width} ${height}" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
          <defs><linearGradient id="roadmapArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9a84f" stop-opacity=".34"/><stop offset="1" stop-color="#c9a84f" stop-opacity="0"/></linearGradient></defs>
          ${grid}<path class="chart-area" d="${area}"/><path class="chart-line" d="${path}"/>${markers}
        </svg>
        <div class="chart-mobile-values">${[3, 7, 11].map((index) => `<div><span>Month ${index + 1}</span><strong>${this.escape(this.money(values[index]))}/mo</strong></div>`).join("")}</div>
      </div>`;
    }

    money(value) {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
    }

    renderBrandReveal(screen) {
      const visual = `<div class="future-collage" aria-hidden="true"><span class="future-card certificate">✓</span><span class="future-card car-key"></span><span class="future-card family"></span><span class="future-card boarding"></span><span class="future-card house-key"></span></div>`;
      const body = `${visual}${this.title(screen.title)}<h2 class="screen__title screen__title--second">${this.escape(screen.secondTitle)}</h2>${this.description(screen.description)}<div class="brand-promise"><strong>NALA</strong><p>${this.escape(screen.support)}</p></div><p class="ready-line">${this.escape(screen.transition)}</p><div class="screen__actions">${this.button(screen.action, "data-advance")}</div>`;
      return this.shell(screen, body, "screen--brand-reveal");
    }

    renderFinal(screen) {
      const included = screen.included.map((item) => `<li><span aria-hidden="true">✓</span>${this.escape(item)}</li>`).join("");
      const assurances = screen.assurances.map((item) => `<li>${this.escape(item)}</li>`).join("");
      const body = `
        <div class="final-key" aria-hidden="true"><span></span></div>
        ${this.title(screen.title)}
        ${this.description(screen.description)}
        <div class="final-divider"><span></span><strong>${this.escape(screen.roadmapReady)}</strong><span></span></div>
        <ul class="included-list">${included}</ul>
        <div class="screen__actions">${this.button(screen.action, "data-final-cta", "primary-button--final")}</div>
        <p class="final-closing">${this.escape(screen.closing)}</p>
        <ul class="assurances">${assurances}</ul>`;
      return this.shell(screen, body, "screen--final");
    }

    icon(name) {
      const icons = {
        vehicle: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 16-1 2v2h2l1-2h10l1 2h2v-2l-1-2-2-7H7l-2 7Z"/><circle cx="8" cy="15" r="1"/><circle cx="16" cy="15" r="1"/></svg>',
        home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 11 9-7 9 7v9h-6v-6H9v6H3v-9Z"/></svg>',
        chart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19V9m6 10V5m6 14v-7m4 7H2"/></svg>',
        clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
      };
      return `<span class="data-card__icon">${icons[name] || icons.chart}</span>`;
    }

    escape(value) {
      return String(value == null ? "" : value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }
  }

  function boot() {
    const root = document.querySelector("[data-advisor]");
    if (!root || !window.NALA_V4_CONFIG || root.dataset.initialized === "true") return;
    root.dataset.initialized = "true";
    window.nalaCareerAdvisor = new NalaCareerAdvisor(root, window.NALA_V4_CONFIG);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
}());
