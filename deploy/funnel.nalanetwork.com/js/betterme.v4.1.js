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
      const query = new URLSearchParams(window.location.search);
      const requestedPlan = ["trial", "premium", "business"].includes(query.get("plan")) ? query.get("plan") : "trial";
      const requestedLanguage = query.get("lang") === "es" ? "es" : "en";
      return {
        version: this.config.version,
        current: query.get("start") === "1" ? 1 : 0,
        selectedPlan: requestedPlan,
        language: requestedLanguage,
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
      if (new URLSearchParams(window.location.search).get("start") === "1") return fallback;

      try {
        const saved = JSON.parse(localStorage.getItem(this.config.storageKey));
        if (!saved || typeof saved !== "object" || saved.version !== this.config.version) return fallback;

          const restored = {
          version: this.config.version,
          current: Number.isInteger(saved.current) && saved.current >= 0 && saved.current < this.config.screens.length ? saved.current : 0,
          answers: saved.answers && typeof saved.answers === "object" ? saved.answers : {},
          completed: saved.completed && typeof saved.completed === "object" ? saved.completed : {},
          roadmapRevealed: Boolean(saved.roadmapRevealed),
          feedbackScreenId: typeof saved.feedbackScreenId === "string" ? saved.feedbackScreenId : null,
          sessionId: typeof saved.sessionId === "string" ? saved.sessionId : fallback.sessionId,
          selectedPlan: fallback.selectedPlan,
          language: fallback.language,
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
      this.state.derived = this.deriveScores();

      try {
        localStorage.setItem(this.config.storageKey, JSON.stringify(this.state));
      } catch (error) {
        this.track("persistence_unavailable", { reason: "storage_error" });
      }
    }

    screen() {
      return this.config.screens[this.state.current];
    }

    screenByKey(key) {
      return this.config.screens.find((screen) => screen.key === key);
    }

    answer(screen) {
      return screen.key ? this.state.answers[screen.key] : null;
    }

    option(screen, value) {
      return (screen.options || []).find((item) => item.value === value);
    }

    saveAnswer(screen, option) {
      if (!screen.key) return;

      if (this.answer(screen)?.value !== option.value) this.state.roadmapRevealed = false;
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
        answer_id: option.answerId || option.value,
        answer_flag: option.flag || undefined
      };
      this.track("answer_selected", payload);
    }

    track(name, extra) {
      const screen = this.screen();
      const event = Object.assign({
        event: name,
        event_namespace: this.config.analyticsNamespace,
        config_version: this.config.version,
        question_id: screen?.questionId || undefined,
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

      if (screen.type === "roadmap") this.presentRoadmap(screen, this.state.roadmapRevealed);
      if (screen.type === "final" && settings.track !== false) this.track("cta_impression", { cta_label: screen.action });
    }

    bind(screen) {
      this.main.querySelectorAll("[data-advance]").forEach((button) => {
        button.addEventListener("click", () => this.advance());
      });

      this.main.querySelectorAll("[data-choice]").forEach((button) => {
        button.addEventListener("click", () => this.select(screen, button.dataset.choice));
        button.addEventListener("keydown", (event) => this.navigateChoices(event));
      });

      if (screen.type === "welcome") {
        const start = this.main.querySelector("[data-start]");
        if (start) start.addEventListener("click", () => {
          this.track("assessment_started");
          this.advance();
        });
      }

      if (screen.type === "dob") this.bindDob(screen);
      if (screen.type === "location") this.bindLocation(screen);

      if (screen.type === "final") {
        this.main.querySelector("[data-back-roadmap]")?.addEventListener("click", () => {
          this.state.current = this.config.screens.findIndex((screen) => screen.type === "roadmap");
          this.render();
        });
        const cta = this.main.querySelector("[data-final-cta]");
        if (cta) cta.addEventListener("click", () => {
          this.track("cta_click", { cta_label: screen.action });
          if (!this.state.completed[screen.id]) {
            this.complete(screen);
            this.track("funnel_completed");
          }
          const target = new URL("/", window.location.origin);
          target.searchParams.set("assessment", "complete");
          target.searchParams.set("plan", this.state.selectedPlan || "trial");
          target.searchParams.set("lang", this.state.language || "en");
          target.hash = (this.state.selectedPlan === "trial") ? "register" : "dashboard";
          window.location.assign(target.toString());
        });
      }
    }

    select(screen, value) {
      const option = this.option(screen, value);
      if (!option) return;

      this.saveAnswer(screen, option);

      if (option.exit === "UNDER_18") {
        this.state.feedbackScreenId = screen.id;
        this.persist();
        this.render({ track: false });
        return;
      }

      if (screen.type === "guidedChoice") {
        this.track("dynamic_response_viewed", { answer_key: screen.key });
        this.track("insight_viewed", { answer_key: screen.key });
      }

      if (screen.type === "guidedChoice" && option.response) this.track("bridge_viewed", {answer_id: option.answerId || option.value});
      this.showFeedback(screen);
    }

    showFeedback(screen) {
      this.state.feedbackScreenId = screen.id;
      this.persist();
      this.render({ track: false });
    }

    navigateChoices(event) {
      const direction = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0;
      if (!direction) return;

      const choices = Array.from(this.main.querySelectorAll("[data-choice]:not(:disabled)"));
      const current = choices.indexOf(event.currentTarget);
      if (current < 0 || choices.length < 2) return;

      event.preventDefault();
      const next = choices[(current + direction + choices.length) % choices.length];
      choices.forEach((button) => { button.tabIndex = button === next ? 0 : -1; });
      next.focus();
    }

    complete(screen) {
      if (this.state.completed[screen.id]) return;
      this.state.completed[screen.id] = new Date().toISOString();
      this.persist();
      this.track("screen_completed", { screen_number: this.state.current + 1 });
    }

    advance() {
      const screen = this.screen();
      if (screen.questionId && screen.type !== "location" && (!this.answer(screen) || (screen.type === "dob" && !this.answer(screen).age_verified))) return;
      if (screen.type === "roadmap") {
        if (!this.state.roadmapRevealed) return;
        this.track("roadmap_cta_clicked");
      }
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
      const isQuestion = screen.questionId && screen.type !== "dob" && !this.showingFeedback(screen);
      return `
        <section class="screen ${modifier || ""}${isQuestion ? " screen--question" : ""}" data-screen-id="${this.escape(screen.id)}">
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
      return text ? `<h5 class="screen__description">${this.escape(text)}</h5>` : "";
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
              ${eligible ? `<p>Your age group is ${this.escape(answer.age_group)}. Your date of birth is saved in this browser so you can resume your assessment.</p>` : ""}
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
        date_of_birth: [year,month,day].map((part,index) => String(part).padStart(index ? 2 : 4,"0")).join("-"),
        age: age,
        age_group: this.ageGroup(age),
        age_verified: age >= 18,
        answeredAt: new Date().toISOString()
      };
      this.persist();
      this.track("answer_selected");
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
      const responseLabel = this.state.language === "es" ? "Tu respuesta" : "Your response";
      return this.shell(screen, `<div class="feedback-page"><p class="feedback-page__eyebrow">${responseLabel}</p>${body}<div class="screen__actions screen__actions--feedback">${this.button(this.config.app.continueLabel, "data-advance", "primary-button--wide")}</div></div>`, `screen--feedback ${modifier || ""}`);
    }

    renderGuidedChoice(screen) {
      const answer = this.answer(screen);
      const selected = answer ? answer.value : "";
      const option = answer ? this.option(screen, selected) : null;
      if (this.showingFeedback(screen) && option?.exit === "UNDER_18") {
        return this.shell(screen, `${this.title("You can explore NALA, but enrollment is for adults.")}${this.description("Ask a parent or guardian to review the program with you. This questionnaire stops before checkout for anyone under 18.")}`, "screen--choice-feedback");
      }
      if (this.showingFeedback(screen) && option) {
        return this.feedbackPage(screen, this.title(option.response || this.config.app.defaultResponse) + (screen.insight ? `<aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>` : ""), "screen--choice-feedback");
      }

      return this.shell(screen, `${this.title(screen.title)}${this.description(screen.description)}${this.choices(screen, selected)}`, "screen--choice");
    }

    renderFacts(screen) {
      return this.shell(screen, this.title(screen.title) + this.marketFact(screen.market) + this.button(this.config.app.continueLabel, "data-advance"), "screen--facts");
    }

    marketFact(fact) {
      if (fact?.status !== "VERIFIED") return "";
      return `<article class="fact-card"><strong>${this.escape(fact.value)}</strong><p>${this.escape(fact.label)}</p><small><a href="${this.escape(fact.sourceUrl)}" target="_blank" rel="noopener noreferrer">${this.escape(fact.source)}</a></small></article>`;
    }

    renderLocation(screen) {
      const answer = this.answer(screen) || {};
      const names = this.config.stateNames;
      const options = (value) => Object.entries(names).map(([code, label]) =>
        `<option value="${code}" ${value === code ? "selected" : ""}>${this.escape(label)}</option>`).join("");
      const selected = (value, expected) => value === expected ? "selected" : "";
      const locality = this.config.stateRules.localities[answer.value];
      const es = this.state.language === "es";
      const body = `${this.title(screen.title)}
        <div class="location-fields">
          <label>${es ? "Estado donde planeas trabajar" : "Planned work state"}<select data-work-state><option value="">${es ? "Selecciona un estado" : "Select a state"}</option>${options(answer.value)}<option value="UNKNOWN" ${selected(answer.value, "UNKNOWN")}>${es ? "Aún no estoy seguro/a" : "I’m not sure yet"}</option></select></label>
          ${locality ? `<label>${this.escape(screen.locality)}<select data-work-locality><option value="">${es ? "Selecciona un área si corresponde" : "Select an area if it applies"}</option><option value="${this.escape(locality.id)}" ${selected(answer.locality, locality.id)}>${this.escape(locality.label)}</option></select></label>` : ""}
          <label>${this.escape(screen.residence)}<select data-residence><option value="">${es ? "Selecciona una ubicación" : "Select a location"}</option>
          ${names[answer.value] ? `<option value="SAME" ${selected(answer.residenceChoice, "SAME")}>${es ? "El mismo estado donde planeo trabajar" : "Same as my planned work state"}</option>` : ""}
          ${options(answer.residenceChoice)}<option value="OUTSIDE" ${selected(answer.residenceChoice, "OUTSIDE")}>${es ? "Vivo fuera de Estados Unidos" : "I live outside the United States"}</option><option value="PRIVATE" ${selected(answer.residenceChoice, "PRIVATE")}>${es ? "Prefiero no decirlo" : "Prefer not to say"}</option></select></label>
          <p>${es ? "Usamos esta información para comprobar la disponibilidad del curso." : "We use this to check course availability."}</p>
        </div>
        ${this.showingFeedback(screen) && answer.value ? this.workRequirements() : ""}
        <div class="screen__actions">${this.button(screen.action || this.config.app.continueLabel, "data-advance")}</div>`;
      return this.shell(screen, body, "screen--choice");
    }

    bindLocation(screen) {
      const work = this.main.querySelector("[data-work-state]");
      const residence = this.main.querySelector("[data-residence]");
      const locality = this.main.querySelector("[data-work-locality]");
      const save = (workChanged) => {
        const value = work.value;
        const residenceChoice = workChanged && residence.value === "SAME" ? "" : residence.value;
        this.state.answers[screen.key] = {value, residenceChoice,
          residenceState: residenceChoice === "SAME" ? value : residenceChoice,
          locality: workChanged ? "" : (locality?.value || "").trim()};
        this.persist();
      };
      work.addEventListener("change", () => {
        save(true);
        this.state.feedbackScreenId = null;
        this.render({ track: false, focus: false });
        this.main.querySelector("[data-work-state]").focus();
      });
      residence.addEventListener("change", () => save(false));
      locality?.addEventListener("change", () => { save(false); this.render({track:false,focus:false}); this.main.querySelector("[data-work-locality]").focus(); });
    }

    workRequirements() {
      const answer = this.answer(this.screenByKey("screen_20")) || {};
      const state = this.config.stateNames[answer.value];
      const rules = this.config.stateRules;
      const spanish = this.state.language === "es";
      let text = "Check state and local locksmith requirements before offering paid services.";
      const today = new Intl.DateTimeFormat("en-CA", {timeZone:"America/New_York",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
      const current = today <= rules.reviewDue;
      if (current && rules.state.includes(answer.value)) text = `${state} regulates locksmith services. Requirements can depend on the services you offer and whether you work for a company or your own business.`;
      if (current && rules.county.includes(answer.value)) text = `${state} law sets requirements administered by the county. Check with the relevant county office.`;
      if (current && rules.local.includes(answer.value)) text = `Some cities or counties in ${state} may have additional locksmith requirements. Check with the city or county where you plan to work.`;
      if (current && rules.reviewed.includes(answer.value)) text = "We did not identify a statewide locksmith-specific licensing requirement. Local or other business requirements may still apply.";
      if (spanish) {
        text = `Consulta los requisitos estatales y locales de cerrajería antes de ofrecer servicios remunerados.`;
        if (current && rules.state.includes(answer.value)) text = `${state} regula los servicios de cerrajería. Los requisitos pueden depender de los servicios que ofrezcas y de si trabajas para una empresa o por cuenta propia.`;
        if (current && rules.county.includes(answer.value)) text = `La ley de ${state} establece requisitos administrados por el condado. Consulta con la oficina correspondiente del condado.`;
        if (current && rules.local.includes(answer.value)) text = `Algunas ciudades o condados de ${state} pueden tener requisitos adicionales. Consulta con la ciudad o el condado donde planeas trabajar.`;
        if (current && rules.reviewed.includes(answer.value)) text = `No identificamos un requisito estatal específico de licencia de cerrajero. Aun así, pueden aplicarse requisitos locales o comerciales.`;
      }
      const local = rules.localities[answer.value];
      const confirmedLocality = Boolean(local && local.id === answer.locality);
      const afterTransition = local?.effective && today >= local.effective;
      const source = (current || (confirmedLocality && afterTransition)) ?
        (confirmedLocality ? (afterTransition ? local.transitionSource : local.currentSource) : rules.sources[answer.value]) : "";
      const link = source ? ` <a href="${this.escape(source)}" target="_blank" rel="noopener noreferrer">${spanish ? "Ver requisitos oficiales" : "View official requirements"}</a>` : "";
      const overlay = confirmedLocality && (current || afterTransition) ? `<p>${this.escape(afterTransition ? local.later : local.current)}${link}</p>` : "";
      const heading = state ? (spanish ? "Trabajar como cerrajero/a en " : "Working as a locksmith in ") + state : (spanish ? "Requisitos para trabajar en cerrajería" : "Locksmith work requirements");
      const certificate = spanish ? "NALA emite un certificado de finalización del curso. Consulta con la autoridad de licencias correspondiente antes de ofrecer servicios remunerados de cerrajería." : "NALA issues a certificate of course completion. Check with the relevant licensing authority before offering paid locksmith services.";
      return `<aside class="work-requirements"><h2>${this.escape(heading)}</h2><p>${this.escape(text)}${overlay ? "" : link}</p>${overlay}<p>${certificate}</p></aside>`;
    }

    renderDiscovery(screen) {
      const selected = this.answer(screen)?.value;
      if (this.showingFeedback(screen)) {
        return this.feedbackPage(screen, this.title("Interesting guess...") +
          this.marketFact(screen.market) + this.description(screen.meaning), "screen--discovery-feedback");
      }
      return this.shell(screen, this.title(screen.question) + this.choices(screen, selected, "choice-list--compact"), "screen--discovery");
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
          <p class="reveal-pre">Interesting perspective...</p>
          <p>${this.escape(screen.revealIntro)}</p>
          <div class="tool-visual" aria-hidden="true"><span></span></div>
          ${this.title(screen.revealTitle)}
          ${this.description(screen.revealSupporting)}
          ${screen.insight ? `<aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>` : ""}
          ${screen.closing ? `<p class="closing-whisper">${this.escape(screen.closing)}</p>` : ""}`, "screen--confidence-feedback");
      }
      const reveal = false ? `
        <div class="confidence-reveal">
          <p class="reveal-pre">Interesting perspective...</p>
          <p>${this.escape(screen.revealIntro)}</p>
          <div class="tool-visual" aria-hidden="true"><span></span></div>
          ${this.title(screen.revealTitle)}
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
          ${this.description(screen.closing)}
          ${screen.insight ? `<aside class="insight-card"><p>${this.escape(screen.insight)}</p></aside>` : ""}`, "screen--meaning-feedback");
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
      if (this.showingFeedback(screen)) {
        const option = this.option(screen, selected);
        const response = this.state.language === "es"
          ? "Tu respuesta ayuda a definir tu hoja de ruta."
          : (option?.response || this.config.app.defaultResponse);
        return this.feedbackPage(screen, this.title(response) + this.description(option?.label), "screen--choice-feedback");
      }
      const cards = screen.dataCards.map((card) => `<article class="data-card">${this.icon(card.icon)}<div><strong>${this.escape(card.label)}</strong>${card.lines.map((line) => `<span>${this.escape(line)}</span>`).join("")}</div></article>`).join("");
      const body = `
        <div class="roadmap-lock" aria-hidden="true"><span></span><i></i></div>
        ${this.title(screen.title)}
        ${this.description(screen.description)}
        <div class="data-grid">${cards}</div>
        <h2 class="screen__question">${this.escape(screen.question)}</h2>
        ${this.choices(screen, selected, "choice-list--paths")}`;
      return this.shell(screen, body, "screen--roadmap-setup");
    }

    renderRoadmap(screen) {
      const roadmap = this.buildRoadmap();
      const echo = this.answer(this.screenByKey("preferred_work_path"))?.label;
      const narrative = roadmap.scores.secondary ? "" : this.config.profiles[roadmap.scores.primary];
      const es = this.state.language === "es";
      const pathLabels = {"Side Income":"Ingresos adicionales", "Balanced":"Equilibrado", "Full Time":"Tiempo completo"};
      const pathLabel = es ? (pathLabels[roadmap.path.label] || roadmap.path.label) : roadmap.path.label;
      const pathHours = es ? roadmap.path.hours.replace("hours/week", "horas/semana") : roadmap.path.hours;
      const narrativeHtml = es && narrative
        ? this.description("Tus respuestas sugieren que la flexibilidad es importante para ti.")
        : (narrative ? this.description(narrative) : "");
      const confidenceHtml = roadmap.scores.confidenceSupport
        ? this.description(es ? "Ruta paso a paso. Comienza con los fundamentos y gana confianza mediante la práctica." : this.config.confidenceCopy)
        : "";
      return this.shell(screen, `
        <div class="roadmap-heading"><p>${this.escape(pathLabel)} · ${this.escape(pathHours)}</p>${this.title(screen.title)}${this.description(screen.subhead)}</div>
        <p class="chart-caption">${this.escape(screen.metric)}</p>
        <p data-roadmap-status class="roadmap-status" aria-hidden="true"></p>
        ${this.roadmapChart(roadmap)}
        <article class="roadmap-milestone" data-roadmap-card aria-live="polite" aria-atomic="true"></article>
        ${this.personalizedRoadmap()}
        ${echo ? `<p>${es ? "Elegiste" : "You chose"} ${this.escape(echo)}.</p>` : ""}
        ${narrativeHtml}
        ${confidenceHtml}
        ${this.description(screen.rangeFraming)}
        <p><strong>${es ? "Cómo se calculó esta hoja de ruta" : "How this roadmap was calculated"}</strong></p><p>${this.escape(screen.methodology)}</p>
        <p class="legal-note">${this.escape(screen.disclaimer)}</p>
        ${this.workRequirements()}
        <div class="screen__actions roadmap-next">${this.button(screen.action, "data-advance data-roadmap-next hidden")}</div>`, "screen--roadmap screen--roadmap-result");
    }

    presentRoadmap(screen, replay) {
      const model = this.buildRoadmap();
      const config = this.config.roadmap;
      const card = this.main.querySelector("[data-roadmap-card]");
      const heading = this.main.querySelector("[data-roadmap-status]");
      const next = this.main.querySelector("[data-roadmap-next]");
      const line = this.main.querySelector("[data-roadmap-line]");
      const dot = this.main.querySelector("[data-roadmap-dot]");
      const band = this.main.querySelector("[data-roadmap-band]");
      const length = line.getTotalLength();
      const progress = (fraction) => {
        line.style.strokeDashoffset = String(1 - fraction);
        const point = line.getPointAtLength(length * fraction);
        dot.setAttribute("cx", point.x);
        dot.setAttribute("cy", point.y);
      };
      const labels = this.state.language === "es"
        ? {1:"Fundamentos de la capacitación",4:"Progreso inicial",8:"Desarrollo de constancia",12:"Rango mensual estimado"}
        : {1:"Training foundation",4:"Early progress",8:"Building consistency",12:"Estimated monthly range"};
      const milestone = (month, track) => {
        const value = month === 12 ? model.bounds.map((amount) => this.money(amount)).join("–") + "/mo"
          : month === 1 ? "" : this.money(Math.round(model.values[month - 1] / 100) * 100) + "/mo";
        card.innerHTML = `<span>${this.state.language === "es" ? "Mes" : "Month"} ${month}</span><h2>${labels[month]}</h2>${value ? `<strong>${this.escape(value)}</strong>` : ""}`;
        this.main.querySelector(`[data-month-marker="${month}"]`)?.classList.add("is-visible");
        if (track) this.track("roadmap_milestone_viewed", {month});
      };
      const finish = (track) => {
        progress(1);
        milestone(12, track);
        band.classList.add("is-visible");
        next.hidden = false;
        heading.textContent = "";
        this.state.roadmapRevealed = true;
        this.persist();
        if (track) this.track("roadmap_build_completed");
      };
      if (!replay) this.track("roadmap_build_started");
      if (replay || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        [1,4,8].forEach((month) => milestone(month, !replay));
        finish(!replay);
        return;
      }
      progress(0);
      milestone(1, true);
      heading.textContent = screen.loadingSteps[0];
      screen.loadingSteps.slice(1).forEach((step,index) => this.later(() => { heading.textContent = step; }, 350 * (index + 1)));
      const start = performance.now();
      const seen = new Set();
      const frame = (now) => {
        if (!line.isConnected) return;
        const elapsed = now - start;
        const fraction = Math.max(0, Math.min(1, (elapsed - 1400) / (config.milestones[12] - 1400)));
        progress(fraction);
        for (const month of [4,8]) {
          const marker = this.main.querySelector(`[data-month-marker="${month}"]`);
          if (!seen.has(month) && Number(dot.getAttribute("cx")) >= Number(marker.dataset.x)) {
            seen.add(month);
            milestone(month, true);
          }
        }
        if (elapsed >= config.duration) finish(true);
        else window.requestAnimationFrame(frame);
      };
      window.requestAnimationFrame(frame);
    }

    deriveScores(pacingOnly = false) {
      if (this.config.scoring) {
        let weighted = 0;
        const tags = [];
        const answers = {};
        for (const screen of this.config.screens) {
          if (!screen.scoringQuestionId) continue;
          const option = this.option(screen, this.answer(screen)?.value);
          if (!option || option.exit) continue;
          answers[screen.scoringQuestionId] = option.value;
          weighted += (option.points || 0) * (this.config.scoring.weights[screen.scoringQuestionId] || 0);
          if (option.tag) tags.push(option.tag);
        }
        const score = weighted / 4;
        const tier = score >= 95 ? "GOLD_LEAD" : score >= 85 ? "GOOD_LEAD" : "DEVELOPING";
        const selfEmployed = answers.q02 === "q02_03";
        const biabPotential = this.config.scoring.biab_any.some((id) => Object.values(answers).includes(id));
        if (selfEmployed) tags.push("SELF_EMPLOYED");
        if (biabPotential) tags.push("BIAB_POTENTIAL");
        if (tier === "GOLD_LEAD" && selfEmployed) tags.push("HIGH_PRIORITY_BIAB");
        return { primary: "SIDE_INCOME", confidence: "HIGH", secondary: null, theme: "MOMENTUM", fastTrack: false,
          confidenceSupport: false, score, tier, tags: Array.from(new Set(tags)), biabPotential, answers };
      }
      const totals = Array(12).fill(0);
      const maxima = Array(12).fill(0);
      const signals = Array(12).fill(0);
      for (const screen of this.config.screens) {
        if (screen.type === "roadmapSetup" || (pacingOnly && screen.key === "change_concern")) continue;
        const option = this.option(screen, this.answer(screen)?.value);
        if (!option?.score) continue;
        option.score.forEach((value, index) => {
          totals[index] += value;
          maxima[index] += Math.max(...screen.options.map((choice) => choice.score?.[index] || 0));
          if (value > 0) signals[index] += 1;
        });
      }
      const axes = ["BUSINESS","CAREER_CHANGE","SIDE_INCOME","EMPLOYMENT"];
      const signal = (screen, axis) => this.option(screen, this.answer(screen)?.value)?.score?.[axis] || 0;
      const diagnostics = this.config.screens.filter((screen) => screen.type !== "roadmapSetup").reverse();
      const workPath = this.answer(this.screenByKey("screen_20"))?.value;
      const preferences = workPath === "side" ? [2] : workPath === "full" ? [1,3] : [];
      const compare = (a,b) => totals[b] - totals[a] ||
        signal(this.screenByKey("primary_profile"),b) - signal(this.screenByKey("primary_profile"),a) ||
        (diagnostics.map((screen) => signal(screen,b) - signal(screen,a)).find(Boolean) || 0);
      const order = [0,1,2,3].sort((a,b) => compare(a,b) ||
        Number(preferences.includes(b)) - Number(preferences.includes(a)) ||
        Number(b === 2) - Number(a === 2));
      const themes = ["INCOME","OWNERSHIP","SECURITY","FAMILY","FRESH_START","MOMENTUM"];
      const themeIndex = [6,7,8,9,10,11].sort(compare)[0];
      const normalized = (index) => totals[index] / (maxima[index] || 1);
      const gate = this.config.score;
      const primary = totals[order[0]] ? axes[order[0]] : "SIDE_INCOME";
      const gap = totals[order[0]] ? (totals[order[0]]-totals[order[1]])/totals[order[0]] : 0;
      const confidence = gap > .15 ? "HIGH" : gap >= .08 ? "MEDIUM" : "LOW";
      return {primary, confidence, secondary: totals[order[0]] && (totals[order[0]]-totals[order[1]])/totals[order[0]] <= .08 ? axes[order[1]] : null, theme:themes[themeIndex-6],
        fastTrack:normalized(4)>=gate.fast && signals[4]>=gate.minSignals,
        confidenceSupport:normalized(5)>=gate.confidence && signals[5]>=gate.minSignals};
    }

    buildRoadmap() {
      const config = this.config.roadmap;
      const key = this.answer(this.screenByKey("preferred_work_path"))?.value;
      const path = config.paths[key];
      const [min,max] = path.bounds;
      // Ofir's 13Q pilot uses Q13 to select the economic band. Q6 belongs
      // to the separate study plan and must not alter the revenue curve.
      const center = (min + max) / 2;
      const bounds = [Math.max(min, Math.round(center * .9 / 100) * 100), Math.min(max, Math.round(center * 1.1 / 100) * 100)];
      const scores = this.deriveScores();
      const values = config.ramp.map((value) => center * value);
      return {path, values, bounds, scores, modelVersion:this.config.version};
    }

    personalizedRoadmap() {
      if (!this.config.scoring) return "";
      const selected = (questionId) => {
        const screen = this.config.screens.find((item) => item.scoringQuestionId === questionId);
        return screen ? this.option(screen, this.answer(screen)?.value) : null;
      };
      const q4 = selected("q04"), q5 = selected("q05"), q6 = selected("q06"), q8 = selected("q08"), q9 = selected("q09"), q11 = selected("q11");
      const pace = {q06_01:2,q06_02:4,q06_03:7,q06_04:12}[q6?.value] || 4;
      const schedule = pace === 2 ? "four 30-minute sessions" : pace === 4 ? "four one-hour sessions" : pace === 7 ? "focused blocks totaling about seven hours" : "focused blocks totaling about twelve hours";
      return `<div class="personal-roadmap-grid">
        <article><h2>Your first goal</h2><p>${this.escape(q11?.roadmap || "Complete your first lesson and choose a practical milestone.")}</p></article>
        <article><h2>Your weekly plan</h2><p>Plan ${this.escape(schedule)} each week. NALA will add a calendar estimate after the full course workload is validated.</p></article>
        <article><h2>A practical next step</h2><p>${this.escape(q4?.roadmap || "Start with one manageable step.")}</p></article>
        <article><h2>How to make learning fit</h2><p>${this.escape((q5 || q9)?.roadmap || "Use a weekly plan that fits your routine.")}</p></article>
        <article><h2>Suggested work route</h2><p>${this.escape(q8?.roadmap || "Compare employment and independent-work routes.")}</p></article>
      </div>`;
    }

    roadmapChart(model) {
      const width = 640, height = 230, left = 22, right = 110, bottom = 183, top = 15;
      const ceiling = model.path.bounds[1] * 1.12;
      const y = (value) => bottom - value / ceiling * (bottom-top);
      const points = model.values.map((value,index) => [left + index*(width-left-right)/11, y(value)]);
      const curve = points.reduce((path, point, index) => {
        if (index === 0) return `M ${point.join(" ")}`;
        const last = points[index-1];
        const middle = (last[0]+point[0])/2;
        return `${path} C ${middle} ${last[1]}, ${middle} ${point[1]}, ${point.join(" ")}`;
      }, "");
      const grid = [.25,.5,.75,1].map((fraction) => `<line class="chart-gridline" x1="${left}" x2="${width-28}" y1="${y(ceiling*fraction)}" y2="${y(ceiling*fraction)}"/>`).join("");
      const markers = [1,4,8,12].map((month) => {
        const [x,pointY] = points[month-1];
        return `<g class="roadmap-marker" data-month-marker="${month}" data-x="${x}"><circle cx="${x}" cy="${pointY}" r="5"/><text x="${x}" y="${height-13}" text-anchor="${month===1?"start":"middle"}">Month ${month}</text></g>`;
      }).join("");
      return `<div class="roadmap-chart" role="img" aria-label="Illustrative 12-month service revenue roadmap. Milestones at months 1, 4, 8 and 12."><svg viewBox="0 0 ${width} ${height}" aria-hidden="true">${grid}
        <rect class="roadmap-band" data-roadmap-band x="${points[11][0]-14}" y="${y(model.bounds[1])}" width="78" height="${y(model.bounds[0])-y(model.bounds[1])}"/>
        <path class="chart-line" data-roadmap-line pathLength="1" d="${curve}" style="stroke-dasharray:1;stroke-dashoffset:1"/>${markers}
        <circle class="roadmap-dot" data-roadmap-dot r="6" cx="${points[0][0]}" cy="${points[0][1]}"/></svg></div>`;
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
      const residence = this.answer(this.screenByKey("screen_20"))?.residenceState;
      const enrollmentMessage = this.config.enrollment[residence] === "HOLD" ? "Course enrollment is not currently available in Louisiana. You can still view your Personal Roadmap." : "You can explore your Personal Roadmap. Course enrollment in your state is currently under review.";
      const assurances = screen.assurances.map((item) => `<li>${this.escape(item)}</li>`).join("");
      const body = `
        <div class="final-key" aria-hidden="true"><span></span></div>
        ${this.title(screen.title)}
        ${this.description(screen.description)}
        ${screen.roadmapReady ? `<div class="final-divider"><span></span><strong>${this.escape(screen.roadmapReady)}</strong><span></span></div>` : ""}
        <ul class="included-list">${included}</ul>
        <div class="screen__actions">${this.button(screen.action, "data-final-cta", "primary-button--final")}</div>
        <p data-enrollment-status tabindex="-1" role="status" hidden>${this.escape(enrollmentMessage)}</p>
        <button type="button" class="text-button" data-back-roadmap hidden>Back to My Roadmap</button>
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

  async function boot() {
    const root = document.querySelector("[data-advisor]");
    if (!root || root.dataset.initialized === "true") return;
    root.dataset.initialized = "true";
    try {
      const [response, scoringResponse] = await Promise.all([
        fetch(new URL("config/funnel.v4.1.json?v=4.1.8", document.baseURI)),
        fetch(new URL("data/NALA_13Q_Scoring.json?v=13Q-pilot-1", document.baseURI))
      ]);
      if (!response.ok || !scoringResponse.ok) throw new Error("Funnel configuration unavailable");
      const config = await response.json();
      const scoring = await scoringResponse.json();
      applyOfirSpec(config, scoring);
      if (new URLSearchParams(window.location.search).get("lang") === "es") localizeSpanish(config);
      window.nalaCareerAdvisor = new NalaCareerAdvisor(root, config);
    } catch (error) {
      root.querySelector("[data-main]").textContent = "The assessment is temporarily unavailable. Please reload to try again.";
      console.error(error);
    }
  }

  function applyOfirSpec(config, scoring) {
    config.version = "4.1.8-ofir-13q-pilot-1";
    config.storageKey = "nala_personal_roadmap_ofir_13q_pilot_1";
    config.progressSteps = 16;
    config.scoring = scoring;
    const screenIds = {q01:"S02",q02:"S03",q03:"S04",q04:"S05",q05:"S06",q06:"S07",q07:"S08",q08:"S09",q09:"S17",q10:"S18",q11:"S19",q12:"S20",q13:"S21"};
    for (const question of scoring.questions) {
      const screen = config.screens.find((item) => item.id === screenIds[question.id]);
      if (!screen) continue;
      screen.scoringQuestionId = question.id;
      screen.questionId = question.id.toUpperCase();
      screen.step = `Question ${Number(question.id.slice(1))} of 13`;
      if (question.id === "q10" || question.id === "q13") screen.question = question.label;
      else screen.title = question.label;
      if (question.id === "q12") {
        screen.residence = question.choices[0].label + " (Optional)";
        screen.locality = question.choices[1].label + " (Optional)";
        continue;
      }
      screen.options = question.choices.map((choice) => ({
        value: choice.id, label: choice.label, points: choice.points, tag: choice.tag,
        reason: choice.reason, roadmap: choice.roadmap, response: choice.roadmap, answerId: choice.id
      }));
      if (question.id === "q01") screen.options.unshift({value:"under_18",label:"Under 18",exit:"UNDER_18",answerId:"under_18"});
    }
    const paths = config.roadmap.paths;
    paths.q13_01 = Object.assign(paths.side, {hours:"5–10 hours/week"});
    paths.q13_02 = Object.assign(paths.balanced, {hours:"over 10 to 20 hours/week"});
    paths.q13_03 = Object.assign(paths.full, {hours:"more than 20 hours/week"});
    const result = config.screens.find((item) => item.id === "S22");
    if (result) {
      result.subhead = "Based on the goals, preferences and work path you shared with us.";
      result.methodology = "This planning scenario uses your selected work-hours band and a $225 average ticket. The graph models the first 12 months of the work phase, separate from course completion. Estimated monthly service revenue is gross revenue before expenses, taxes and fees.";
    }
  }

  function localizeSpanish(config) {
    document.documentElement.lang = "es";
    config.app.chapter = "Asesor profesional";
    config.app.continueLabel = "Continuar";
    config.app.defaultResponse = "Tu respuesta ayuda a crear tu hoja de ruta.";
    config.app.insightLabel = "¿Sabías que?";

    const translations = {
      S01: ["Tu próximo capítulo", "Tu futuro puede estar más cerca de lo que imaginas.", "Responde unas preguntas breves y descubre si la cerrajería puede convertirse en tu próxima oportunidad.", "Esta experiencia dura unos 3 minutos y ofrece una evaluación personalizada basada en tus respuestas.", "Continuar"],
      S02: ["Conociéndote", "Selecciona tu rango de edad", "Esto nos ayuda a personalizar tu hoja de ruta.", null, null, ["16–35", "35–65", "65+"]],
      S03: ["Tu punto de partida", "¿Cuál opción describe mejor tu situación actual?", "", null, null, ["Trabajo a tiempo completo", "Trabajo a tiempo parcial", "Trabajo por cuenta propia", "Soy estudiante", "Estoy jubilado/a", "Actualmente estoy entre empleos"]],
      S04: ["Lo que más importa", "¿Qué te gustaría mejorar ahora mismo?", "Elige la respuesta que mejor refleje tu situación actual.", null, null, ["Ganar más dinero", "Tener más libertad y control de mi tiempo", "Construir un futuro más seguro", "Mejorar la vida de mi familia", "Aprender una habilidad valiosa", "Comenzar un nuevo capítulo"]],
      S05: ["Planifica tu apoyo", "¿Cuál es tu mayor inquietud al hacer un cambio?", "", null, null, ["No tengo suficiente tiempo", "Elegir el camino equivocado", "Me falta experiencia", "Tal vez no tenga éxito", "Quizá sea demasiado mayor", "Las decisiones importantes me abruman"]],
      S06: ["Preparación para aprender", "¿Qué te ayuda a mantener el compromiso con el aprendizaje?", "Elige la respuesta que mejor te represente.", null, null, ["Seguir un plan claro paso a paso", "Aprender a mi propio ritmo", "Conocer el resultado final", "Ver mi progreso", "Recibir apoyo cuando lo necesito", "Integrar el aprendizaje en mi rutina"]],
      S07: ["Tu horario", "¿Cuánto tiempo puedes dedicar a aprender cada semana?", "", null, null, ["Menos de 3 horas", "3–5 horas", "5–10 horas", "Más de 10 horas"]],
      S08: ["Fortalezas personales", "¿Cuál de estas frases te describe mejor?", "Elige la frase que más se parezca a ti.", null, null, ["Cumplo lo que me propongo", "Encuentro soluciones", "Trabajo duro por metas valiosas", "Disfruto aprender y mejorar", "Las personas pueden contar conmigo", "Las decisiones correctas cambian el futuro"]],
      S09: ["Tu forma de trabajar", "¿Qué tipo de trabajo te resulta más natural?", "", null, null, ["Trabajar de forma independiente", "Trabajar en equipo", "Una combinación de ambos", "Todavía lo estoy descubriendo"]],
      S17: ["Aprendizaje moderno", "¿Qué estilo de aprendizaje te resulta más natural hoy?", "", null, null, ["Clases con horario fijo", "Libros y manuales impresos", "Aprendizaje flexible en casa y a mi ritmo", "Repetir las lecciones hasta sentir confianza", "La flexibilidad es lo más importante"]],
      S18: ["Tu futuro", "Imagina esto...", "Una familia que no conoces espera a alguien en quien pueda confiar. Minutos después, sonríe porque tú llegaste para ayudar.", null, null, ["Orgullo", "Alivio", "Más confianza", "Preparación para la próxima llamada", "Todo lo anterior"]],
      S19: ["Tu meta", "¿Cómo se vería el éxito al principio?", "", null, null, ["Ganar ingresos adicionales", "Construir una nueva carrera", "Trabajar por cuenta propia", "Crear más estabilidad", "Tener más libertad"]],
      S20: ["Tu lugar de trabajo previsto", "¿Dónde trabajarás como cerrajero/a?", null, null, "Continuar"],
      S21: ["Tu hoja de ruta personal", "Construyamos tu hoja de ruta personal.", "Antes compartiste lo que más te importa. Ahora convertiremos esas metas en una hoja de ruta personal.", null, "Crear mi hoja de ruta", ["Ingresos adicionales — 5–10 horas/semana", "Equilibrado — 10–20 horas/semana", "Tiempo completo — más de 20 horas/semana"]],
      S22: ["Tu hoja de ruta personal", "Tu hoja de ruta personal", null, null, "Ver el siguiente paso"],
      S23: ["NALA", "Tu futuro ya te está esperando.", "Tú tomas la decisión de avanzar. NALA aporta la estructura de capacitación y la orientación.", null, "Continuar"],
      S24: ["Tu decisión", "¿Estás listo/a?", "Ya viste la oportunidad y construiste tu hoja de ruta. Ahora debes decidir si quieres comenzar.", null, "Sí, estoy listo/a"]
    };

    config.screens.forEach((screen) => {
      const t = translations[screen.id];
      if (!t) return;
      if (t[0] != null) screen.chapter = t[0];
      if (t[1] != null) screen.title = t[1];
      if (t[2] != null) screen.description = t[2];
      if (t[3] != null) screen.supporting = t[3];
      if (t[4] != null) screen.action = t[4];
      if (Array.isArray(t[5]) && Array.isArray(screen.options)) {
        screen.options.forEach((option, index) => { if (t[5][index]) option.label = t[5][index]; });
      }
      if (screen.step) screen.step = screen.step.replace("Question", "Pregunta").replace("of", "de");
      if (screen.question && t[1]) screen.question = t[1];
    });

    const location = config.screens.find((screen) => screen.id === "S20");
    if (location) {
      location.residence = "¿Dónde vives actualmente? (Opcional)";
      location.locality = "¿En qué ciudad o condado planeas trabajar? (Opcional)";
    }
    const roadmap = config.screens.find((screen) => screen.id === "S22");
    if (roadmap) {
      roadmap.loadingSteps = ["Creando tu hoja de ruta personal…", "Revisando tus metas…", "Adaptando tu ruta de trabajo…", "Preparando tu hoja de ruta…"];
      roadmap.disclaimer = "Los resultados individuales varían. Las estimaciones son ilustrativas y no garantizan ingresos, clientes, empleo ni resultados comerciales.";
      roadmap.metric = "Ingresos mensuales estimados por servicios";
      roadmap.subhead = "Basado en las metas, preferencias y ruta de trabajo que compartiste.";
      roadmap.methodology = "Tu hoja de ruta personal es una estimación ilustrativa basada en la información que proporcionaste, la ruta elegida y supuestos documentados del sector. Los ingresos mensuales estimados son ingresos brutos antes de gastos e impuestos.";
      roadmap.rangeFraming = "Tu hoja de ruta muestra un rango ilustrativo basado en la ruta y los supuestos de planificación seleccionados.";
    }
    const reveal = config.screens.find((screen) => screen.id === "S23");
    if (reveal) {
      reveal.secondTitle = "Estamos aquí para ayudarte a abrir esa puerta.";
      reveal.support = "El programa de NALA enseña cerrajería paso a paso, desde los fundamentos hasta habilidades profesionales prácticas.";
    }
    const final = config.screens.find((screen) => screen.id === "S24");
    if (final) final.closing = "Comienza con la capacitación y desarrolla la habilidad paso a paso.";
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
}());


