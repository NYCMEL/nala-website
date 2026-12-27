/**
 * MTK Hierarchy - Material Design Course Hierarchy Component
 * A reusable, accessible hierarchy component with event-driven architecture
 * Uses wc.js library for PubSub and utilities
 */
(function () {

/**
 * MTKHierarchy Class
 * Manages the hierarchy UI, data binding, and event handling
 */
class MTKHierarchy {
    constructor(config) {
        this.config = config;
        this.element = null;
        this.elements = {};
        this.initialized = false;
        this.activeResource = null;
        this.activeQuiz = null;
        this.openModules = new Set();
        this.openLessons = new Set();
        this._vimeoApiLoading = false;
        this._vimeoApiCallbacks = [];

        // Add IDs to items that don't have them
        this.ensureIds();
        // this.enforceRegisteredAccessCaps();

        // Bind methods
        this.onMessage = this.onMessage.bind(this);
        this.handleModuleClick = this.handleModuleClick.bind(this);
        this.handleLessonClick = this.handleLessonClick.bind(this);
        this.handleResourceClick = this.handleResourceClick.bind(this);
        this.handleQuizClick = this.handleQuizClick.bind(this);
        this.handleQuizStart = this.handleQuizStart.bind(this);
        this.enableNextModule = this.enableNextModule.bind(this);
        this.goToPurchaseSection = this.goToPurchaseSection.bind(this);

        // Wait for DOM to be ready
        this.waitForElement();
    }

    /**
     * Return true if the current logged-in role is registered (unpaid).
     */
    isRegisteredRole() {
        const user = (typeof wc !== 'undefined' && wc.session && wc.session.user)
            ? wc.session.user
            : null;
        const role = user && user.role ? String(user.role).toLowerCase() : '';
        const hasPremium = !!(user && Number(user.has_premium) === 1);
        const hasBusiness = !!(user && Number(user.has_business_in_a_box) === 1);
        return role === 'registered' && !hasPremium && !hasBusiness;
    }

    /**
     * Hard-cap registered users to intro + first 3 lessons (lesson_no 0..3)
     * regardless of overly-permissive payloads.
     */
    /**
     * Optional safety cap for truly free users only.
     * Disabled for now because it can override legitimate DB/API progress.
     */
    enforceRegisteredAccessCaps() {
        return;
    }

    /**
     * Ensure all items have IDs and types (only fills missing values)
     * IMPORTANT: Uses IDs from JSON input - does NOT create new unique IDs
     * Fallback IDs follow M1, M2, M3 format for modules
     */
    ensureIds() {
        if (!this.config || !Array.isArray(this.config)) return;

        let globalModuleCounter = 1;

        this.config.forEach((course, cIdx) => {
            if (!course.modules) return;

            course.modules.forEach((module, mIdx) => {
                if (!module.id) {
                    module.id = `M${globalModuleCounter}`;
                }
                globalModuleCounter++;

                if (!module.lessons) return;

                module.lessons.forEach((lesson, lIdx) => {
                    if (!lesson.id) {
                        lesson.id = `${module.id}-L${lIdx + 1}`;
                    }

                    if (!lesson.resources) return;

                    lesson.resources.forEach((resource, rIdx) => {
                        if (!resource.id) {
                            resource.id = `${lesson.id}-R${rIdx + 1}`;
                        }

                        if (!resource.type) {
                            resource.type = 'photo';
                        }
                    });
                });

                if (module.quiz && !module.quiz.id) {
                    module.quiz.id = `${module.id}-Quiz`;
                }
            });
        });
    }

    /**
     * Wait for hierarchy element to be available in DOM
     */
    waitForElement() {
        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Waiting for DOM element...");
        }

        const observer = new MutationObserver((mutations, obs) => {
            this.element = document.querySelector('.mtk-hierarchy');

            if (this.element) {
                if (typeof wc !== 'undefined') {
                    wc.log("MTKHierarchy: Element found via MutationObserver");
                }
                obs.disconnect();
                this.init();
            }
        });

        const checkElement = () => {
            this.element = document.querySelector('.mtk-hierarchy');

            if (this.element) {
                if (typeof wc !== 'undefined') {
                    wc.log("MTKHierarchy: Element found immediately");
                }
                this.init();
            } else {
                if (typeof wc !== 'undefined') {
                    wc.log("MTKHierarchy: Element not found, starting observer...");
                }
                observer.observe(document.documentElement, {
                    childList: true,
                    subtree: true
                });
            }
        };

        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', checkElement);
        } else {
            checkElement();
        }
    }

    /**
     * Initialize the hierarchy
     */
    init() {
        if (this.initialized) return;

        if (typeof wc !== 'undefined') {
            wc.group("MTKHierarchy: Initializing");
        }

        this.cacheElements();
        this.subscribeToEvents();
        this.render();
        this.attachEventListeners();

        this.initialized = true;

        if (typeof wc !== 'undefined') {
            wc.groupEnd();
        }

        wc.publish('mtk-hierarchy:initialized', {
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Cache DOM elements for performance
     */
    cacheElements() {
        this.elements = {
            result: this.element.querySelector('#mtkHierarchyResult'),
            lhs: this.element.querySelector('.mtk-hierarchy-lhs'),
            rhs: this.element.querySelector('.mtk-hierarchy-rhs')
        };

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Elements cached", this.elements);
        }
    }

    /**
     * Subscribe to hierarchy events
     */
    subscribeToEvents() {
        this.subscribe('mtk-hierarchy:refresh', this.onMessage);
        this.subscribe('mtk-hierarchy:load-resource', this.onMessage);
        this.subscribe('mtk-hierarchy:expand-all', this.onMessage);
        this.subscribe('mtk-hierarchy:collapse-all', this.onMessage);
        this.subscribe('mtk-msgs:button-click', (message, data) => {
            if (data && data.action === 'go-to-purchase-course') {
                this.goToPurchaseSection();
            }
        });

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Subscribed to events");
        }
    }

    /**
     * Handle incoming messages from event subscriptions
     */
    onMessage(message, data) {
        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Message received", message, data);
        }

        const { type, payload } = data || {};

        switch (type) {
        case 'refresh':
            this.render();
            break;

        case 'load-resource':
            if (payload && payload.resourceId) {
                this.loadResourceById(payload.resourceId);
            }
            break;

        case 'expand-all':
            this.expandAll();
            break;

        case 'collapse-all':
            this.collapseAll();
            break;

        default:
            if (typeof wc !== 'undefined') {
                wc.warn(`Unknown message type: ${type}`);
            }
        }
    }

    /**
     * Render the hierarchy
     */
    render() {
        if (typeof wc !== 'undefined') {
            wc.group("MTKHierarchy: Rendering");
        }

        this.renderCourses();
        this.renderPendingQuizResult();

        if (typeof wc !== 'undefined') {
            wc.groupEnd();
        }

        wc.publish('mtk-hierarchy:rendered', {
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Render courses
     */
    renderCourses() {
        if (!this.elements.lhs || !this.config || !Array.isArray(this.config)) {
            if (typeof wc !== 'undefined') {
                wc.warn("MTKHierarchy: Cannot render courses - missing element or config");
            }
            return;
        }

        const coursesHTML = this.config.map(course => this.renderCourse(course)).join('');
        this.elements.lhs.innerHTML = coursesHTML;

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Courses rendered", this.config.length);
        }
    }

    renderPendingQuizResult() {
        const el = this.elements.result;
        if (!el) return;

        if (!(typeof window !== 'undefined' && typeof wc !== 'undefined' && wc.pendingGlobalMessage)) {
            el.hidden = true;
            el.innerHTML = '';
            return;
        }

        const messageConfig = wc.pendingGlobalMessage || {};
        const type = messageConfig.type === 'success' ? 'success' : 'info';
        const icon = messageConfig.icon || (type === 'success' ? 'check_circle' : 'info');
        const message = messageConfig.message || '';

        el.className = `mtk-hierarchy__result mtk-hierarchy__result--${type}`;
        el.innerHTML = `
          <div class="mtk-hierarchy__result-body">
            <span class="material-icons mtk-hierarchy__result-icon">${this.escapeHtml(icon)}</span>
            <div class="mtk-hierarchy__result-text">${this.escapeHtml(message)}</div>
          </div>
          <button type="button" class="mtk-hierarchy__result-close" aria-label="Close result message">
            <span class="material-icons">close</span>
          </button>
        `;
        el.hidden = false;

        const closeBtn = el.querySelector('.mtk-hierarchy__result-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                wc.pendingGlobalMessage = null;
                el.hidden = true;
                el.innerHTML = '';
            }, { once: true });
        }
    }

    /**
     * Render a single course
     */
    renderCourse(course) {
        if (!course.modules) return '';

        const modulesHTML = course.modules.map(module => this.renderModule(module)).join('');
        return modulesHTML;
    }

    /**
     * Render modules
     */
    renderModules() {
        this.renderCourses();
    }

    /**
     * Render a single module
     */
    renderModule(module) {
        const disabledClass = !module.access ? 'mtk-module--disabled' : '';
        const isOpen = this.openModules.has(module.id);
        const openClass = isOpen ? 'mtk-module__toggle--open' : '';
        const bodyOpenClass = isOpen ? 'mtk-module__body--open' : '';
        const moduleTitle = this.escapeHtml(module.title);

        const lessonsHTML = module.lessons ? module.lessons.map(lesson =>
            this.renderLesson(lesson, module.id)
        ).join('') : '';

        const quizHTML = module.quiz ? this.renderQuiz(module.quiz, module.id) : '';

        return `
      <div class="mtk-module ${disabledClass}"
           data-module-id="${module.id}"
           data-module-title="${moduleTitle}"
           data-testid="module-${module.id}">
        <div class="mtk-module__header"
             role="button"
             tabindex="0"
             aria-expanded="${isOpen}"
             aria-label="Module: ${moduleTitle}">
          <span class="material-icons">folder</span>
          <span class="mtk-module__title">${moduleTitle}</span>
          <span class="mtk-module__toggle ${openClass}">
            <span class="material-icons">expand_more</span>
          </span>
        </div>
        <div class="mtk-module__body ${bodyOpenClass}">
          ${lessonsHTML}
          ${quizHTML}
        </div>
      </div>
    `;
    }

    /**
     * Render a quiz link
     */
    renderQuiz(quiz, moduleId) {
        const disabledClass = !quiz.access ? 'mtk-quiz--disabled' : '';
        const activeClass = this.activeQuiz === quiz.id ? 'mtk-quiz--active' : '';
        const quizTitle = this.escapeHtml(quiz.title);
        const quizLessonNo = Number.isFinite(Number(quiz.lesson_no)) ? Number(quiz.lesson_no) : '';

        return `
      <div class="mtk-quiz ${disabledClass} ${activeClass}"
           data-quiz-id="${quiz.id}"
           data-module-id="${moduleId}"
           data-quiz-title="${quizTitle}"
           data-lesson-no="${quizLessonNo}"
           data-testid="quiz-${quiz.id}"
           role="button"
           tabindex="0"
           aria-label="Exam: ${quizTitle}">
        <span class="mtk-quiz__icon material-icons">quiz</span>
        <span class="mtk-quiz__title">${quizTitle}</span>
        <span class="mtk-quiz__badge material-icons">arrow_forward</span>
      </div>
    `;
    }

    /**
     * Render a single lesson
     */
    renderLesson(lesson, moduleId) {
        const disabledClass = !lesson.access ? 'mtk-lesson--disabled' : '';
        const lessonKey = `${moduleId}-${lesson.id}`;
        const isActive = this.openLessons.has(lessonKey);
        const activeClass = isActive ? 'mtk-lesson--active' : '';
        const lessonTitle = this.escapeHtml(lesson.title);
        const lessonNo = Number.isFinite(Number(lesson.lesson_no)) ? Number(lesson.lesson_no) : '';
        const primaryResource = this.findPrimaryLessonResource(moduleId, lesson.id);
        const icon = primaryResource && primaryResource.type === 'page'
            ? 'workspace_premium'
            : 'play_circle_outline';

        return `
      <div class="mtk-lesson ${disabledClass} ${activeClass}"
           data-lesson-id="${lesson.id}"
           data-module-id="${moduleId}"
           data-lesson-no="${lessonNo}"
           data-lesson-title="${lessonTitle}"
           data-testid="lesson-${lessonNo !== '' ? lessonNo : lesson.id}">
        <div class="mtk-lesson__header"
             role="button"
             tabindex="0"
             aria-expanded="${isActive}"
             aria-label="Lesson: ${lessonTitle}">
          <span class="material-icons">${icon}</span>
          <span class="mtk-lesson__title">${lessonTitle}</span>
        </div>
      </div>
    `;
    }

    /**
     * Render a single resource
     */
    renderResource(resource, moduleId, lessonId) {
        const disabledClass = !resource.access ? 'mtk-resource--disabled' : '';
        const activeClass = this.activeResource === resource.id ? 'mtk-resource--active' : '';
        const resourceDescription = this.escapeHtml(resource.description);

        const icon = resource.type === 'video' ? 'play_circle_outline' : resource.type === 'page' ? 'workspace_premium' : 'image';
        const statusIcon = resource.processed ? '<span class="mtk-resource__status"><span class="material-icons">visibility</span></span>' : '';

        return `
      <div class="mtk-resource ${disabledClass} ${activeClass}"
           data-resource-id="${resource.id}"
           data-lesson-id="${lessonId}"
           data-module-id="${moduleId}"
           data-resource-type="${resource.type}"
           data-resource-description="${resourceDescription}"
           data-testid="resource-${resource.id}"
           role="button"
           tabindex="0"
           aria-label="${resource.type}: ${resourceDescription}">
        <span class="mtk-resource__icon material-icons">${icon}</span>
        <span class="mtk-resource__title">${resourceDescription}</span>
        ${statusIcon}
      </div>
    `;
    }

    /**
     * Attach event listeners
     */
    attachEventListeners() {
        if (!this.elements.lhs) return;

        this.elements.lhs.addEventListener('click', (e) => {
            console.log('📍 LHS Click detected:', e.target);

            const moduleHeader = e.target.closest('.mtk-module__header');
            if (moduleHeader) {
                console.log('→ Module header clicked');
                this.handleModuleClick(e, moduleHeader);
                return;
            }

            const lessonHeader = e.target.closest('.mtk-lesson__header');
            if (lessonHeader) {
                console.log('→ Lesson header clicked');
                this.handleLessonClick(e, lessonHeader);
                return;
            }

            const resource = e.target.closest('.mtk-resource');
            if (resource) {
                console.log('→ Resource clicked, disabled?', resource.classList.contains('mtk-resource--disabled'));
                if (!resource.classList.contains('mtk-resource--disabled')) {
                    this.handleResourceClick(e, resource);
                }
                return;
            }

            const quiz = e.target.closest('.mtk-quiz');
            if (quiz) {
                console.log('→ Quiz element found!');
                console.log('→ Quiz disabled?', quiz.classList.contains('mtk-quiz--disabled'));
                if (!quiz.classList.contains('mtk-quiz--disabled')) {
                    console.log('→ Calling handleQuizClick...');
                    this.handleQuizClick(e, quiz);
                } else {
                    console.log('→ Quiz is disabled, not calling handler');
                }
                return;
            }

            console.log('→ No matching element found');
        });

        this.elements.lhs.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.target.click();
            }
        });

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Event listeners attached");
        }
    }

    /**
     * Handle quiz click - delegate to mtk_pager
     */
    handleQuizClick(event, quizElement) {
        let module = $(quizElement).attr("data-module-id");

        // CONSUMED BY QUIZ
        wc.quizModule = module;

        wc.log("handleQuizClick > Module:", module);

        wc.pages.show("quiz", { forceReload: true });
    }

    /**
     * Handle module header click
     */
    handleModuleClick(event, moduleHeader) {
        const moduleElement = moduleHeader.closest('.mtk-module');

        if (moduleElement.classList.contains('mtk-module--disabled')) {
            if (typeof wc !== 'undefined') {
                wc.warn("MTKHierarchy: Module is disabled (access=false)");
            }
            return;
        }

        const moduleId = moduleElement.dataset.moduleId;

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Module clicked", moduleId);
        }

        const isOpen = this.openModules.has(moduleId);
        if (isOpen) {
            this.openModules.delete(moduleId);
        } else {
            this.openModules.add(moduleId);
        }

        const toggle = moduleHeader.querySelector('.mtk-module__toggle');
        const body = moduleElement.querySelector('.mtk-module__body');

        if (isOpen) {
            toggle.classList.remove('mtk-module__toggle--open');
            body.classList.remove('mtk-module__body--open');
            moduleHeader.setAttribute('aria-expanded', 'false');
        } else {
            toggle.classList.add('mtk-module__toggle--open');
            body.classList.add('mtk-module__body--open');
            moduleHeader.setAttribute('aria-expanded', 'true');
        }

        wc.publish('mtk-hierarchy:module-toggled', {
            moduleId,
            isOpen: !isOpen,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Handle lesson header click
     * Accordion behaviour: closes all other open lessons, opens only the selected one.
     */
    handleLessonClick(event, lessonHeader) {
        const lessonElement = lessonHeader.closest('.mtk-lesson');
        const moduleId = lessonElement.dataset.moduleId;
        const lessonId = lessonElement.dataset.lessonId;
        const lessonNo = Number(lessonElement.dataset.lessonNo);

        if (lessonElement.classList.contains('mtk-lesson--disabled')) {
            if (typeof wc !== 'undefined') {
                wc.warn("MTKHierarchy: Lesson is disabled (access=false)");
            }
            this.showLockedContentPrompt(moduleId, lessonId);
            return;
        }

        const lessonKey = `${moduleId}-${lessonId}`;
        const primaryResource = this.findPrimaryLessonResource(moduleId, lessonId);

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Lesson clicked", lessonKey);
        }

        this.openLessons.clear();
        this.openLessons.add(lessonKey);
        this.enableLessonResources(moduleId, lessonId);
        this.render();

        if (primaryResource && primaryResource.type === 'page' && primaryResource.url === 'final') {
            if (typeof wc !== 'undefined' && wc.pages) {
                wc.pages.show('final');
            }
        } else {
            this.displayLessonResources(moduleId, lessonId);
        }

        this.handleTestModeLessonAdvance(lessonNo, moduleId, lessonId);

        wc.publish('mtk-hierarchy:lesson-toggled', {
            moduleId,
            lessonId,
            isOpen: true,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Load Vimeo player API once and invoke callback when ready.
     */
    ensureVimeoApi(callback) {
        if (typeof window !== 'undefined' && window.Vimeo && window.Vimeo.Player) {
            callback();
            return;
        }

        this._vimeoApiCallbacks.push(callback);
        if (this._vimeoApiLoading) return;
        this._vimeoApiLoading = true;

        const existing = document.querySelector('script[data-vimeo-player-api="1"], script[src*="player.vimeo.com/api/player.js"]');
        if (existing) {
            existing.addEventListener('load', () => this.flushVimeoApiCallbacks());
            existing.addEventListener('error', () => this.clearVimeoApiCallbacks());
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://player.vimeo.com/api/player.js';
        script.async = true;
        script.setAttribute('data-vimeo-player-api', '1');

        script.onload = () => {
            this.flushVimeoApiCallbacks();
        };

        script.onerror = () => {
            this.clearVimeoApiCallbacks();
            wc.warn('MTKHierarchy: failed to load Vimeo API');
        };

        document.head.appendChild(script);
    }

    flushVimeoApiCallbacks() {
        this._vimeoApiLoading = false;
        const callbacks = this._vimeoApiCallbacks.slice();
        this._vimeoApiCallbacks = [];
        callbacks.forEach(fn => {
            try { fn(); } catch (e) { wc.warn('MTKHierarchy: Vimeo callback error', e); }
        });
    }

    clearVimeoApiCallbacks() {
        this._vimeoApiLoading = false;
        this._vimeoApiCallbacks = [];
    }

    /**
     * Find lesson_no for a resource id.
     */
    findLessonContextForResource(resourceId) {
        if (!this.config || !Array.isArray(this.config)) return null;
        for (const course of this.config) {
            if (!course.modules) continue;
            for (const module of course.modules) {
                if (!module.lessons) continue;
                for (const lesson of module.lessons) {
                    if (!lesson.resources) continue;
                    if (lesson.resources.some(r => r.id === resourceId)) {
                        return {
                            moduleId: module.id,
                            lessonId: lesson.id,
                            lessonNo: Number.isFinite(Number(lesson.lesson_no)) ? Number(lesson.lesson_no) : null
                        };
                    }
                }
            }
        }
        return null;
    }

    /**
     * Advance progress only when the lesson video is fully watched (Vimeo ended).
     */
    attachVideoCompletionTracking(lessonNo, moduleId, lessonId) {
        if (!Number.isFinite(Number(lessonNo))) return;
        if (typeof wc === 'undefined' || typeof wc.lessonComplete !== 'function') return;
        if (!wc.session || !wc.session.user) return;

        if (wc.testingDisableVideoGate === true) {
            wc.log('MTKHierarchy: skipping Vimeo completion tracking in test mode', {
                lesson_no: Number(lessonNo),
                moduleId,
                lessonId
            });
            return;
        }

        const iframe = this.elements && this.elements.rhs
            ? this.elements.rhs.querySelector('.mtk-video-container iframe')
            : null;
        if (!iframe) return;
        if (iframe.dataset.progressBound === '1') return;
        iframe.dataset.progressBound = '1';

        this.ensureVimeoApi(() => {
            if (!(window.Vimeo && window.Vimeo.Player)) return;
            let completed = false;
            const completeLesson = (source) => {
                if (completed) return;
                completed = true;
                const current = Number(wc.session.user.current_lesson);
                const previousCurrent = Number.isFinite(current) ? current : Number(lessonNo);
                wc.lessonComplete(Number(lessonNo), Number(lessonNo), (err, result) => {
                    if (err) {
                        wc.warn('MTKHierarchy: lessonComplete failed on video end', err);
                        completed = false;
                        return;
                    }
                    this.syncProgressAfterCompletion(moduleId, lessonId, previousCurrent, result);
                    wc.log('MTKHierarchy: video-ended progress sync', {
                        lesson_no: Number(lessonNo),
                        source,
                        previous_current: previousCurrent,
                        response: result
                    });
                });
            };

            try {
                const player = new window.Vimeo.Player(iframe);
                player.on('ended', () => completeLesson('ended'));
                player.on('timeupdate', (data) => {
                    if (data && Number(data.percent) >= 0.98) {
                        completeLesson('timeupdate');
                    }
                });
            } catch (err) {
                wc.warn('MTKHierarchy: could not attach Vimeo completion tracking', err);
            }
        });
    }

    /**
     * Enable all resources in a lesson when it's expanded
     */
    enableLessonResources(moduleId, lessonId) {
        if (this.isRegisteredRole()) {
            if (typeof wc !== 'undefined') {
                wc.log("MTKHierarchy: registered role - keeping resource access from API payload");
            }
            return;
        }

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Enabling all resources for lesson", moduleId, lessonId);
        }

        for (const course of this.config) {
            if (!course.modules) continue;

            const module = course.modules.find(m => m.id === moduleId);
            if (!module || !module.lessons) continue;

            const lesson = module.lessons.find(l => l.id === lessonId);
            if (!lesson || !lesson.resources) continue;

            lesson.resources.forEach(resource => {
                if (!resource.access) {
                    resource.access = true;

                    if (typeof wc !== 'undefined') {
                        wc.log("MTKHierarchy: Enabled resource", resource.id);
                    }
                }
            });

            const resourceElements = this.elements.lhs.querySelectorAll(
                `[data-lesson-id="${lessonId}"][data-module-id="${moduleId}"].mtk-resource`
            );

            resourceElements.forEach(resourceElement => {
                resourceElement.classList.remove('mtk-resource--disabled');
            });

            if (typeof wc !== 'undefined') {
                wc.log(`MTKHierarchy: Enabled ${resourceElements.length} resources in UI`);
            }

            wc.publish('mtk-hierarchy:lesson-resources-enabled', {
                moduleId,
                lessonId,
                resourceCount: lesson.resources.length,
                timestamp: new Date().toISOString()
            });

            return;
        }
    }

        /**
     * Handle resource click
     */
    handleResourceClick(event, resourceElement) {
        const resourceId = resourceElement.dataset.resourceId;
        const lessonId = resourceElement.dataset.lessonId;
        const moduleId = resourceElement.dataset.moduleId;

        if (resourceElement.classList.contains('mtk-resource--disabled')) {
            if (typeof wc !== 'undefined') {
                wc.warn("MTKHierarchy: Resource is disabled (access=false)");
            }
            this.showLockedContentPrompt(moduleId, lessonId);
            return;
        }

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Resource clicked", resourceId);
        }

        const resource = this.findResource(moduleId, lessonId, resourceId);

        if (!resource) {
            if (typeof wc !== 'undefined') {
                wc.warn("MTKHierarchy: Resource not found", resourceId);
            }
            return;
        }

        const allResources = this.elements.lhs.querySelectorAll('.mtk-resource');
        allResources.forEach(r => r.classList.remove('mtk-resource--active'));

        this.activeResource = resourceId;
        resourceElement.classList.add('mtk-resource--active');

        if (!resource.processed) {
            resource.processed = true;

            if (!resourceElement.querySelector('.mtk-resource__status')) {
                const statusHTML = '<span class="mtk-resource__status"><span class="material-icons">visibility</span></span>';
                resourceElement.insertAdjacentHTML('beforeend', statusHTML);
            }
        }

        if (resource.type === 'page' && resource.url === 'final') {
            if (typeof wc !== 'undefined') {
                wc.pages.show('final');
            }

            wc.publish('mtk-hierarchy:resource-clicked', {
                moduleId,
                lessonId,
                resourceId,
                resource,
                timestamp: new Date().toISOString()
            });
            return;
        }

        this.displayResource(resource);

        wc.publish('mtk-hierarchy:resource-clicked', {
            moduleId,
            lessonId,
            resourceId,
            resource,
            timestamp: new Date().toISOString()
        });
    }
/**
     * Handle quiz start button click
     */
    handleQuizStart(moduleId, quizUrl) {
        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Starting quiz for module", moduleId);
        }

        const moduleElement = this.elements.lhs.querySelector(`[data-module-id="${moduleId}"]`);

        if (moduleElement) {
            const moduleHeader = moduleElement.querySelector('.mtk-module__header');

            if (moduleHeader) {
                moduleHeader.style.background = '#a98212';
                moduleHeader.style.backgroundImage = 'none';

                if (typeof wc !== 'undefined') {
                    wc.log("MTKHierarchy: Module background changed to green (completed)");
                }

                for (const course of this.config) {
                    if (!course.modules) continue;

                    const module = course.modules.find(m => m.id === moduleId);
                    if (module) {
                        module.completed = true;
                        break;
                    }
                }

                wc.publish('mtk-hierarchy:module-completed', {
                    moduleId,
                    timestamp: new Date().toISOString()
                });
            }
        }

        window.open(quizUrl, '_blank');
    }

    /**
     * Enable the next disabled module.
     * Scans all modules across all courses in order and enables
     * the first one with access: false.
     *
     * Call this publicly from outside, e.g.:
     *   window.MTKHierarchy.enableNextModule();
     */
    enableNextModule() {
        if (this.isRegisteredRole()) {
            if (typeof wc !== 'undefined') {
                wc.log("MTKHierarchy: registered role - skipping client-side module unlock");
            }
            return;
        }

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: enableNextModule called");
        }

        if (!this.config || !Array.isArray(this.config)) {
            if (typeof wc !== 'undefined') {
                wc.warn("MTKHierarchy: enableNextModule - no config available");
            }
            return;
        }

        const allModules = [];
        this.config.forEach(course => {
            if (!course.modules) return;
            course.modules.forEach(module => {
                allModules.push(module);
            });
        });

        const nextModule = allModules.find(m => !m.access);

        if (!nextModule) {
            if (typeof wc !== 'undefined') {
                wc.log("MTKHierarchy: enableNextModule - no disabled modules found");
            }
            return;
        }

        nextModule.access = true;

        const nextModuleEl = this.elements.lhs
            ? this.elements.lhs.querySelector(`[data-module-id="${nextModule.id}"]`)
            : null;

        if (nextModuleEl) {
            nextModuleEl.classList.remove('mtk-module--disabled');

            const nextModuleHeader = nextModuleEl.querySelector('.mtk-module__header');
            if (nextModuleHeader) {
                nextModuleHeader.style.cursor = 'pointer';
            }

            if (typeof wc !== 'undefined') {
                wc.log("MTKHierarchy: enableNextModule - enabled in DOM:", nextModule.id, nextModule.title);
            }
        } else {
            if (typeof wc !== 'undefined') {
                wc.warn("MTKHierarchy: enableNextModule - DOM element not found for", nextModule.id);
            }
        }

        wc.publish('mtk-hierarchy:module-enabled', {
            moduleId: nextModule.id,
            moduleTitle: nextModule.title,
            timestamp: new Date().toISOString()
        });
    }

    /**
     * Find a resource by IDs
     */
    findResource(moduleId, lessonId, resourceId) {
        if (!this.config || !Array.isArray(this.config)) return null;

        for (const course of this.config) {
            if (!course.modules) continue;

            const module = course.modules.find(m => m.id === moduleId);
            if (!module) continue;

            const lesson = module.lessons.find(l => l.id === lessonId);
            if (!lesson) continue;

            return lesson.resources.find(r => r.id === resourceId);
        }

        return null;
    }

    /**
     * Find the primary resource for a lesson.
     * Prefer a final page resource, then the first accessible video, then photo,
     * then the first available resource as a fallback.
     */
    findPrimaryLessonResource(moduleId, lessonId) {
        if (!this.config || !Array.isArray(this.config)) return null;

        for (const course of this.config) {
            if (!course.modules) continue;

            const module = course.modules.find(m => m.id === moduleId);
            if (!module) continue;

            const lesson = module.lessons.find(l => l.id === lessonId);
            if (!lesson || !Array.isArray(lesson.resources) || lesson.resources.length === 0) {
                return null;
            }

            return lesson.resources.find(r => r.access && r.type === 'page' && r.url === 'final')
                || lesson.resources.find(r => r.access && r.type === 'video')
                || lesson.resources.find(r => r.access && r.type === 'photo')
                || lesson.resources.find(r => r.access)
                || lesson.resources[0];
        }

        return null;
    }

    /**
     * Display all resources from a lesson in the RHS
     */
    displayLessonResources(moduleId, lessonId) {
        if (!this.config || !Array.isArray(this.config)) return;

        for (const course of this.config) {
            if (!course.modules) continue;

            const module = course.modules.find(m => m.id === moduleId);
            if (!module) continue;

            const lesson = module.lessons.find(l => l.id === lessonId);
            if (!lesson || !lesson.resources) continue;

            const videos = lesson.resources.filter(r => r.type === 'video' && r.access);
            const photos = lesson.resources.filter(r => r.type === 'photo' && r.access);

            if (typeof wc !== 'undefined') {
                wc.log("MTKHierarchy: Displaying lesson resources", lesson.title, "Videos:", videos.length, "Photos:", photos.length);
            }

            let contentHTML = '<div class="mtk-hierarchy-rhs__content">';
            contentHTML += `<h2>${this.escapeHtml(lesson.title)}</h2>`;

            let firstVideo = null;
            if (videos.length > 0) {
                firstVideo = videos[0];
                contentHTML += `<p style="color: var(--mtk-text-secondary); margin-bottom: 1rem;">${this.escapeHtml(firstVideo.description)}</p>`;
                contentHTML += `
          <div class="mtk-video-container">
            <iframe src="${this.sanitizeUrl(firstVideo.url)}"
                    allowfullscreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    title="${this.escapeHtml(firstVideo.description)}">
            </iframe>
          </div>
        `;
            }

            const cylinderViewer = firstVideo ? this.buildCylinderViewer(lesson.lesson_no) : '';
            contentHTML += cylinderViewer;
            if (photos.length > 0) {
                contentHTML += this.buildPhotoGallery(photos, lesson.title);
            } else if (firstVideo && !cylinderViewer) {
                contentHTML += this.buildLessonExtra(lesson.lesson_no);
            }

            if (videos.length === 0 && photos.length === 0) {
                contentHTML += '<p style="color: var(--mtk-text-secondary);">No accessible content available for this lesson.</p>';
            }

            contentHTML += '</div>';

            this.elements.rhs.innerHTML = contentHTML;
            this.bindPhotoGalleryEvents();

            if (firstVideo && Number.isFinite(Number(lesson.lesson_no))) {
                this.attachVideoCompletionTracking(Number(lesson.lesson_no), moduleId, lessonId);
            }

            return;
        }
    }

    /**
     * Display resource content in RHS
     */
    displayResource(resource) {
        if (!this.elements.rhs) return;

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Displaying resource", resource);
        }

        if (resource && resource.type === 'page' && resource.url === 'final') {
            if (typeof wc !== 'undefined' && wc.pages) {
                wc.pages.show('final');
            }
            return;
        }

        const allResources = this.getAllResourcesForCurrentLesson(resource);
        const videos = allResources.filter(r => r.type === 'video' && r.access);
        const photos = allResources.filter(r => r.type === 'photo' && r.access);

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Videos:", videos.length, "Photos:", photos.length);
        }

        let contentHTML = '<div class="mtk-hierarchy-rhs__content">';
        contentHTML += `<h2>${this.escapeHtml(resource.description)}</h2>`;

        let firstVideo = null;
        if (videos.length > 0) {
            firstVideo = videos[0];
            contentHTML += `
        <div class="mtk-video-container">
          <iframe src="${this.sanitizeUrl(firstVideo.url)}"
                  allowfullscreen
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  title="${this.escapeHtml(firstVideo.description)}">
          </iframe>
        </div>
      `;
        }

        const lessonContext = this.findLessonContextForResource(resource.id);
        const cylinderViewer = firstVideo && lessonContext ? this.buildCylinderViewer(lessonContext.lessonNo) : '';
        contentHTML += cylinderViewer;
        if (photos.length > 0) {
            contentHTML += this.buildPhotoGallery(photos, resource.description);
        } else if (firstVideo && lessonContext && !cylinderViewer) {
            contentHTML += this.buildLessonExtra(lessonContext.lessonNo);
        }

        if (videos.length === 0 && photos.length === 0) {
            contentHTML += '<p style="color: var(--mtk-text-secondary);">No accessible content available.</p>';
        }

        contentHTML += '</div>';

        this.elements.rhs.innerHTML = contentHTML;
        this.bindPhotoGalleryEvents();

        if (firstVideo && lessonContext && Number.isFinite(Number(lessonContext.lessonNo))) {
            this.attachVideoCompletionTracking(Number(lessonContext.lessonNo), lessonContext.moduleId, lessonContext.lessonId);
        }
    }

    buildCylinderViewer(lessonNo) {
        const titles = {
            6: 'Pin-tumbler cylinder',
            7: 'Key-in-knob cylinder',
            8: 'Mortise cylinder',
            9: 'Rim and mortise cylinders',
            10: 'Euro-profile cylinder'
        };
        const number = Number(lessonNo);
        const title = titles[number];
        if (!title) return '';
        const poster = number === 6 ? 'L6-Pin-tumbler-cylinder1.jpg' : `cylinder-${number}.webp`;
        return `
          <section class="mtk-images-section mtk-cylinder-reference" aria-label="Interactive 3D">
            <div class="mtk-images-section__header">
              <h3 class="mtk-images-section__title">Interactive 3D</h3>
            </div>
            <button type="button" class="mtk-image-item mtk-lock-reference mtk-cylinder-reference__tile"
                    data-lock-viewer="cylinder-${number}.html${number === 6 ? '?v=8' : '?v=6'}" aria-haspopup="dialog">
              <img src="media/${poster}" alt="" loading="lazy">
              <span>${title} · Open interactive 3D</span>
            </button>
          </section>
        `;
    }

    buildLessonExtra(lessonNo) {
        const extra = nalaLessonExtras[lessonNo];
        if (!extra) return '';
        const [title, body] = extra;
        const details = nalaLessonExtraDetails[lessonNo];
        const references = (details?.sources || []).map(([label, url]) =>
            `<li><a href="${this.escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${this.escapeHtml(label)}</a></li>`
        ).join('');
        return `
          <details class="mtk-lesson-extra">
            <summary>Worth Knowing</summary>
            <h3>${this.escapeHtml(title)}</h3>
            <p>${this.escapeHtml(body)}</p>
            ${details ? `
              <h4>Background</h4>
              <p>${this.escapeHtml(details.background)}</p>
              <h4>Common issues</h4>
              <p>${this.escapeHtml(details.issues)}</p>
            ` : ''}
            ${references ? `<h4>Further reading</h4><ul>${references}</ul>` : ''}
          </details>
        `;
    }

    buildPhotoGallery(photos, contextTitle = '') {
        if (!Array.isArray(photos) || photos.length === 0) return '';

        const reference = photos.find(photo => /(?:^|\/)(L3-Deadbolt1\.jpg|L4-Doorknob1\.gif)$/i.test(photo.url));
        const hasLockViewer = Boolean(reference);
        const isDoorknob = reference && /L4-Doorknob1\.gif$/i.test(reference.url);
        const poster = isDoorknob ? 'lesson-4-doorknob.webp?v=2' : 'lesson-3-lock-diagram.webp?v=2';
        const viewer = isDoorknob ? 'lesson-4-doorknob-viewer.html?v=8' : 'lesson-3-lock-viewer.html?v=11';
        let galleryHTML = `
      <section class="mtk-images-section" aria-label="${hasLockViewer ? 'Lesson references' : 'Reference photos'}">
        <div class="mtk-images-section__header${hasLockViewer ? ' mtk-lock-reference-headings' : ''}">
          <h3 class="mtk-images-section__title">Reference Photos</h3>
          ${hasLockViewer ? '<h3 class="mtk-images-section__title">Interactive 3D</h3>' : ''}
        </div>
        <div class="mtk-images-gallery${hasLockViewer ? ' mtk-lock-reference-gallery' : ''}">
    `;

        photos.forEach((photo, index) => {
            const caption = this.normalizePhotoCaption(photo.description, index);
            const altText = this.buildPhotoAltText(caption, contextTitle, index);
            const imageUrl = this.resolvePhotoUrl(photo.url);
            const escapedImageUrl = this.escapeHtml(imageUrl);

            galleryHTML += `
          <button type="button"
                  class="mtk-image-item"
                  data-full-src="${escapedImageUrl}"
                  data-alt="${this.escapeHtml(altText)}"
                  aria-label="Enlarge reference photo ${index + 1}">
            <span class="mtk-image-item__media">
              <img src="${escapedImageUrl}"
                   alt="${this.escapeHtml(altText)}"
                   loading="lazy">
            </span>
          </button>
        `;
        });

        if (hasLockViewer) {
            galleryHTML += `
              <button type="button" class="mtk-image-item mtk-lock-reference"
                      data-lock-viewer="${viewer}" aria-haspopup="dialog">
                <img src="media/${poster}" alt="" width="1400" height="${isDoorknob ? 850 : 817}" loading="lazy">
                <span>Open interactive 3D model</span>
              </button>
            `;
        }

        galleryHTML += `
        </div>
      </section>
    `;

        return galleryHTML;
    }

    normalizePhotoCaption(description, index) {
        const raw = String(description || '').trim();
        if (!raw || /^photo$/i.test(raw)) {
            return `Reference photo ${index + 1}`;
        }
        return raw;
    }

    resolvePhotoUrl(url) {
        const cleanUrl = this.sanitizeUrl(url);
        if (!cleanUrl) return '';
        if (/^(?:https?:|data:|\/|\.\/|\.\.\/)/i.test(cleanUrl)) {
            return cleanUrl;
        }
        return `../media/${cleanUrl}`;
    }

    buildPhotoAltText(caption, contextTitle, index) {
        const cleanContext = String(contextTitle || '').trim();
        if (cleanContext) {
            return `${cleanContext} - ${caption}`;
        }
        return `Lesson reference photo ${index + 1}: ${caption}`;
    }

    bindPhotoGalleryEvents() {
        if (!this.elements || !this.elements.rhs) return;

        const viewerButton = this.elements.rhs.querySelector('[data-lock-viewer]');
        viewerButton?.addEventListener('click', () => this.openLockViewer(viewerButton));

        const buttons = this.elements.rhs.querySelectorAll('.mtk-image-item[data-full-src]');
        buttons.forEach(button => {
            button.addEventListener('click', () => {
                this.openPhotoLightbox(button.dataset.fullSrc, button.dataset.alt || 'Reference photo');
            });
        });
    }

    openLockViewer(trigger) {
        const dialog = document.createElement('dialog');
        dialog.className = 'mtk-lock-viewer';
        dialog.setAttribute('aria-label', 'Interactive 3D lock model');
        dialog.innerHTML = `
          <div class="mtk-lock-viewer__bar">
            <strong>Interactive 3D lock model</strong>
            <button type="button" autofocus>Close</button>
          </div>
          <iframe title="Interactive 3D lock model" src="media/${this.escapeHtml(trigger.dataset.lockViewer)}"></iframe>
        `;
        dialog.querySelector('button').addEventListener('click', () => dialog.close());
        dialog.addEventListener('click', event => {
            if (event.target === dialog) dialog.close();
        });
        dialog.addEventListener('close', () => {
            dialog.remove();
            trigger.focus();
        });
        document.body.appendChild(dialog);
        dialog.showModal();
    }

    openPhotoLightbox(src, altText) {
        if (!src) return;

        this.closePhotoLightbox();

        const lightbox = document.createElement('div');
        lightbox.className = 'mtk-photo-lightbox';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.setAttribute('aria-label', 'Reference photo preview');
        lightbox.innerHTML = `
          <button type="button" class="mtk-photo-lightbox__close" aria-label="Close preview">
            <span class="material-icons">close</span>
          </button>
          <img class="mtk-photo-lightbox__image"
               src="${this.sanitizeUrl(src)}"
               alt="${this.escapeHtml(altText || 'Reference photo')}">
        `;

        const close = () => this.closePhotoLightbox();
        lightbox.addEventListener('click', event => {
            if (event.target === lightbox) close();
        });

        const closeButton = lightbox.querySelector('.mtk-photo-lightbox__close');
        if (closeButton) closeButton.addEventListener('click', close);

        this._photoLightboxKeyHandler = event => {
            if (event.key === 'Escape') close();
        };
        document.addEventListener('keydown', this._photoLightboxKeyHandler);

        (this.element || document.body).appendChild(lightbox);
        if (closeButton) closeButton.focus();
    }

    closePhotoLightbox() {
        const existing = document.querySelector('.mtk-photo-lightbox');
        if (existing) existing.remove();

        if (this._photoLightboxKeyHandler) {
            document.removeEventListener('keydown', this._photoLightboxKeyHandler);
            this._photoLightboxKeyHandler = null;
        }
    }

    /**
     * Get all resources for the current lesson
     */
    getAllResourcesForCurrentLesson(resource) {
        if (!this.config || !Array.isArray(this.config)) return [resource];

        for (const course of this.config) {
            if (!course.modules) continue;

            for (const module of course.modules) {
                for (const lesson of module.lessons) {
                    if (lesson.resources && lesson.resources.some(r => r.id === resource.id)) {
                        return lesson.resources;
                    }
                }
            }
        }

        return [resource];
    }

    /**
     * Load resource by ID (used by external event load-resource)
     */
    loadResourceById(resourceId) {
        if (!this.config || !Array.isArray(this.config)) return;

        for (const course of this.config) {
            if (!course.modules) continue;

            for (const module of course.modules) {
                for (const lesson of module.lessons) {
                    const resource = lesson.resources.find(r => r.id === resourceId);
                    if (resource) {
                        if (!resource.access) {
                            if (typeof wc !== 'undefined') {
                                wc.warn('MTKHierarchy: Skipping loadResourceById for disabled resource', resourceId);
                            }
                            return;
                        }

                        this.openModules.add(module.id);
                        this.openLessons.add(`${module.id}-${lesson.id}`);

                        this.activeResource = resourceId;
                        resource.processed = true;

                        this.render();
                        this.displayResource(resource);

                        return;
                    }
                }
            }
        }
    }

    /**
     * Expand all modules and lessons
     */
    expandAll() {
        if (!this.config || !Array.isArray(this.config)) return;

        this.config.forEach(course => {
            if (!course.modules) return;

            course.modules.forEach(module => {
                if (module.access) {
                    this.openModules.add(module.id);
                    module.lessons.forEach(lesson => {
                        if (lesson.access) {
                            this.openLessons.add(`${module.id}-${lesson.id}`);
                        }
                    });
                }
            });
        });
        this.render();
    }

    /**
     * Collapse all modules and lessons
     */
    collapseAll() {
        this.openModules.clear();
        this.openLessons.clear();
        this.render();
    }

    /**
     * Reset hierarchy to a specific module and lesson position.
     *
     * role     - 'student' | 'admin'
     *            admin  → unlocks every module, lesson, resource and quiz; clears processed flags
     *            student → resets to the given moduleId / lessonNo position
     * moduleId - target module ID (e.g. 'M3')   [ignored for admin]
     * lessonNo - 1-based lesson index within that module  [ignored for admin]
     *
     * Usage:
     *   window.MTKHierarchy.reset('student', 'M3', 2)
     *   window.MTKHierarchy.reset('admin')
     */
    reset(role, moduleId, lessonNo) {
        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: reset() called", { role, moduleId, lessonNo });
        }

        if (!this.config || !Array.isArray(this.config)) return;

        // ── 1. Clear all open/active state ───────────────────────────────
        this.openModules.clear();
        this.openLessons.clear();
        this.activeResource = null;
        this.activeQuiz = null;

        // ── 2. Walk config and set access flags ──────────────────────────
        this.config.forEach(course => {
            if (!course.modules) return;

            course.modules.forEach(module => {

                if (role === 'admin') {
                    // Admin: unlock everything
                    module.access = true;
                    module.completed = false;
                    if (module.quiz) module.quiz.access = true;

                    if (module.lessons) {
                        module.lessons.forEach(lesson => {
                            lesson.access = true;
                            if (lesson.resources) {
                                lesson.resources.forEach(r => {
                                    r.access = true;
                                    r.processed = false;
                                });
                            }
                        });
                    }

                } else {
                    // Student: reset to given moduleId + lessonNo
                    const isTargetModule = module.id === moduleId;

                    module.completed = false;
                    if (module.quiz) module.quiz.access = false;

                    if (isTargetModule) {
                        module.access = true;

                        if (module.lessons) {
                            module.lessons.forEach((lesson, idx) => {
                                const lessonIndex = idx + 1; // 1-based
                                lesson.access = lessonIndex <= lessonNo;

                                if (lesson.resources) {
                                    lesson.resources.forEach(r => {
                                        r.access = lessonIndex <= lessonNo;
                                        r.processed = false;
                                    });
                                }
                            });
                        }
                    } else {
                        // All other modules: only first lesson accessible
                        if (module.lessons) {
                            module.lessons.forEach((lesson, idx) => {
                                lesson.access = idx === 0;
                                if (lesson.resources) {
                                    lesson.resources.forEach(r => {
                                        r.access = idx === 0;
                                        r.processed = false;
                                    });
                                }
                            });
                        }
                    }
                }
            });
        });

        // ── 3. Clear RHS ─────────────────────────────────────────────────
        if (this.elements.rhs) {
            this.elements.rhs.innerHTML = '';
        }

        // ── 4. Re-render ─────────────────────────────────────────────────
        this.render();

        // ── 5. Publish ───────────────────────────────────────────────────
        wc.publish('mtk-hierarchy:reset', {
            role,
            moduleId,
            lessonNo,
            timestamp: new Date().toISOString()
        });

        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: reset() complete", { role, moduleId, lessonNo });
        }
    }

    /**
     * Escape HTML to prevent XSS
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Sanitize URL
     */
    sanitizeUrl(url) {
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return url;
        }
        return url;
    }

    t(key, fallback) {
        if (typeof window !== 'undefined' && window.i18n && typeof window.i18n.t === 'function') {
            const value = window.i18n.t(key);
            return value === key ? fallback : value;
        }
        return fallback;
    }

    showLockedContentPrompt(moduleId, lessonId) {
        const lesson = findLessonInHierarchy(moduleId, lessonId);
        const lessonNo = lesson && Number.isFinite(Number(lesson.lesson_no))
            ? Number(lesson.lesson_no)
            : null;
        const isRegisteredLockedLesson = this.isRegisteredRole() && Number.isFinite(lessonNo) && lessonNo >= 4;

        if (typeof MTKMsgs === 'undefined') return;

        if (isRegisteredLockedLesson) {
            MTKMsgs.show({
                type: 'info',
                icon: 'lock',
                message: this.t(
                    'hierarchy.upgradePrompt',
                    'This lesson is part of the paid course. Upgrade to Premium to continue with the full locksmith training program.'
                ),
                buttons: [
                    {
                        label: this.t('hierarchy.upgradeButton', 'View Course Options'),
                        action: 'go-to-purchase-course'
                    }
                ],
                closable: true
            });
            return;
        }

        MTKMsgs.show({
            type: 'info',
            icon: 'info',
            message: (typeof wc !== 'undefined' && wc.msg && wc.msg.lessonLocked)
                ? wc.msg.lessonLocked
                : 'Please finish the current lesson video before moving on to the next lesson.',
            closable: true,
            timer: 4
        });
    }

    handleTestModeLessonAdvance(lessonNo, moduleId, lessonId) {
        if (wc.testingDisableVideoGate !== true) return;
        if (!Number.isFinite(Number(lessonNo))) return;
        if (typeof wc === 'undefined' || typeof wc.lessonComplete !== 'function') return;
        if (!wc.session || !wc.session.user) return;

        const current = Number(wc.session.user.current_lesson);
        if (!Number.isFinite(current)) return;

        wc.lessonComplete(Number(lessonNo), current, (err, result) => {
            if (err) {
                wc.warn('MTKHierarchy: test-mode lessonComplete failed on lesson click', err);
                return;
            }
            this.syncProgressAfterCompletion(moduleId, lessonId, current, result);
            wc.log('MTKHierarchy: test-mode click progress sync', {
                lesson_no: Number(lessonNo),
                previous_current: current,
                response: result
            });
        });
    }

    syncProgressAfterCompletion(moduleId, lessonId, previousCurrent, result) {
        const nextCurrent = (result && Number.isFinite(Number(result.current_lesson)))
            ? Number(result.current_lesson)
            : previousCurrent;

        if (wc.session && wc.session.user && Number.isFinite(nextCurrent)) {
            wc.session.user.current_lesson = nextCurrent;
        }

        this.applyCurrentLessonAccess(nextCurrent);
        this.render();

        if (typeof wc.getSession === 'function') {
            wc.getSession((loggedIn, session) => {
                if (!loggedIn || !session || !session.user) return;

                const refreshedCurrent = Number(session.user.current_lesson);
                if (Number.isFinite(refreshedCurrent)) {
                    this.applyCurrentLessonAccess(refreshedCurrent);
                    this.render();
                }

                if (wc.pages && typeof wc.pages.refresh === 'function') {
                    wc.pages.refresh('dashboard', { showPage: false });
                }
            }).catch((err) => {
                wc.warn('MTKHierarchy: session refresh after completion failed', err);
            });
        }

        wc.publish('mtk-hierarchy:lesson-completed', {
            moduleId,
            lessonId,
            previousCurrent,
            currentLesson: nextCurrent,
            advanced: !!(result && result.advanced === true),
            reason: result && result.reason ? result.reason : null,
            timestamp: new Date().toISOString()
        });
    }

    applyCurrentLessonAccess(currentLesson) {
        if (!this.config || !Array.isArray(this.config) || !Number.isFinite(Number(currentLesson))) {
            return;
        }

        const effectiveCurrent = Number(currentLesson);
        const lastStandardLessonNo = this.getLastStandardLessonNumber();
        const certificationUnlocked = this.isCertificationUnlocked(effectiveCurrent, lastStandardLessonNo);

        this.config.forEach(course => {
            if (!course.modules) return;

            course.modules.forEach(module => {
                let moduleHasAccess = false;

                if (Array.isArray(module.lessons)) {
                    module.lessons.forEach(lesson => {
                        const lessonNo = Number(lesson.lesson_no);
                        const isCertificationLesson = this.isCertificationLesson(lesson);
                        const lessonHasAccess = isCertificationLesson
                            ? certificationUnlocked
                            : Number.isFinite(lessonNo) ? lessonNo <= effectiveCurrent : !!lesson.access;

                        lesson.access = lessonHasAccess;
                        lesson.processed = isCertificationLesson
                            ? certificationUnlocked
                            : Number.isFinite(lessonNo) ? lessonNo < effectiveCurrent : !!lesson.processed;

                        if (Array.isArray(lesson.resources)) {
                            lesson.resources.forEach(resource => {
                                resource.access = lessonHasAccess;
                                resource.processed = isCertificationLesson
                                    ? certificationUnlocked
                                    : Number.isFinite(lessonNo) ? lessonNo < effectiveCurrent : !!resource.processed;
                            });
                        }

                        if (lessonHasAccess) {
                            moduleHasAccess = true;
                        }
                    });
                }

                if (module.quiz && typeof module.quiz === 'object') {
                    const quizLessonNo = Number(module.quiz.lesson_no);
                    const moduleLastLessonNo = this.getModuleLastStandardLessonNumber(module);
                    const quizUsesPlaceholderNo = Number.isFinite(quizLessonNo) && quizLessonNo >= 100;
                    const quizHasAccess = quizUsesPlaceholderNo && Number.isFinite(moduleLastLessonNo)
                        ? effectiveCurrent > moduleLastLessonNo
                        : Number.isFinite(quizLessonNo) ? quizLessonNo <= effectiveCurrent : !!module.quiz.access;
                    module.quiz.access = quizHasAccess;
                    if (quizHasAccess) {
                        moduleHasAccess = true;
                    }
                }

                module.access = moduleHasAccess;
            });
        });
    }

    getModuleLastStandardLessonNumber(module) {
        if (!module || !Array.isArray(module.lessons)) {
            return null;
        }

        let maxLessonNo = null;

        module.lessons.forEach(lesson => {
            if (this.isCertificationLesson(lesson)) {
                return;
            }

            const lessonNo = Number(lesson.lesson_no);
            if (!Number.isFinite(lessonNo)) {
                return;
            }

            if (maxLessonNo === null || lessonNo > maxLessonNo) {
                maxLessonNo = lessonNo;
            }
        });

        return maxLessonNo;
    }

    getLastStandardLessonNumber() {
        if (!this.config || !Array.isArray(this.config)) {
            return null;
        }

        let maxLessonNo = null;

        this.config.forEach(course => {
            if (!Array.isArray(course.modules)) return;

            course.modules.forEach(module => {
                if (!Array.isArray(module.lessons)) return;

                module.lessons.forEach(lesson => {
                    if (this.isCertificationLesson(lesson)) return;

                    const lessonNo = Number(lesson.lesson_no);
                    if (!Number.isFinite(lessonNo)) return;

                    maxLessonNo = maxLessonNo === null ? lessonNo : Math.max(maxLessonNo, lessonNo);
                });
            });
        });

        return maxLessonNo;
    }

    isCertificationLesson(lesson) {
        if (!lesson || typeof lesson !== 'object') {
            return false;
        }

        if (String(lesson.lesson_no || '').toLowerCase() === 'certification') {
            return true;
        }

        const title = String(lesson.title || '').toLowerCase();
        return title.indexOf('receive your certification') !== -1;
    }

    isCertificationUnlocked(currentLesson, lastStandardLessonNo) {
        if (!Number.isFinite(Number(currentLesson))) {
            return false;
        }

        if (!Number.isFinite(Number(lastStandardLessonNo))) {
            return false;
        }

        return Number(currentLesson) > Number(lastStandardLessonNo);
    }

    goToPurchaseSection() {
        if (typeof wc !== 'undefined' && wc.pages && typeof wc.pages.show === 'function') {
            wc.pages.show('dashboard');
        }

        const scrollToPurchaseCards = () => {
            const purchaseSection = document.querySelector('.mtk-dashboard__subscriptions');
            if (!purchaseSection) return false;
            purchaseSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            return true;
        };

        if (scrollToPurchaseCards()) return;

        let attempts = 0;
        const timer = setInterval(() => {
            attempts += 1;
            if (scrollToPurchaseCards() || attempts >= 20) {
                clearInterval(timer);
            }
        }, 150);
    }

    /**
     * Subscribe to event using wc.subscribe or fallback
     */
    subscribe(event, callback) {
        if (typeof wc !== 'undefined' && wc.subscribe) {
            return wc.subscribe(event, callback);
        } else {
            console.log('subscribe:', event);
            return function() {};
        }
    }

    /**
     * Destroy the hierarchy and clean up
     */
    destroy() {
        if (typeof wc !== 'undefined') {
            wc.log("MTKHierarchy: Destroying");
        }

        this.elements = {};
        this.element = null;
        this.initialized = false;
        this.openModules.clear();
        this.openLessons.clear();

        wc.publish('mtk-hierarchy:destroyed', {
            timestamp: new Date().toISOString()
        });
    }
}

// ─── Initialization ───────────────────────────────────────────────────────────

function buildLocalLessonMap(parts) {
    const map = new Map();
    if (!Array.isArray(parts)) return map;

    parts.forEach(part => {
        (part.modules || []).forEach(module => {
            (module.lessons || []).forEach(lesson => {
                const lessonNo = Number(lesson.lesson_no);
                if (!Number.isFinite(lessonNo)) return;

                const videoDescriptions = (lesson.resources || [])
                    .filter(r => r && r.type === 'video')
                    .map(r => (r.description || '').trim())
                    .filter(Boolean);

                map.set(lessonNo, {
                    title: (lesson.title || '').trim(),
                    videoDescriptions
                });
            });
        });
    });

    return map;
}

function overlayTitlesFromLocalConfig(sessionParts, localParts) {
    if (!Array.isArray(sessionParts) || !Array.isArray(localParts)) return sessionParts;

    const lessonMap = buildLocalLessonMap(localParts);
    if (!lessonMap.size) return sessionParts;

    sessionParts.forEach(part => {
        (part.modules || []).forEach(module => {
            (module.lessons || []).forEach(lesson => {
                const lessonNo = Number(lesson.lesson_no);
                if (!Number.isFinite(lessonNo)) return;

                const local = lessonMap.get(lessonNo);
                if (!local) return;

                if (local.title) lesson.title = local.title;

                const remoteVideoResources = (lesson.resources || []).filter(r => r && r.type === 'video');
                remoteVideoResources.forEach((res, idx) => {
                    const localDescription = local.videoDescriptions[idx];
                    if (localDescription) res.description = localDescription;
                });
            });
        });
    });

    return sessionParts;
}

function applyInitialProgressAccess(hierarchyInstance) {
    if (!hierarchyInstance || typeof hierarchyInstance.applyCurrentLessonAccess !== 'function') {
        return;
    }

    const currentLesson = (typeof wc !== 'undefined' &&
        wc.session &&
        wc.session.user &&
        Number.isFinite(Number(wc.session.user.current_lesson)))
        ? Number(wc.session.user.current_lesson)
        : null;

    if (!Number.isFinite(currentLesson)) {
        return;
    }

    hierarchyInstance.applyCurrentLessonAccess(currentLesson);
}

if (wc.testing) {
    // LOCAL MODE - Use window.app.hierarchy
    if (typeof window.app !== 'undefined' && window.app.hierarchy) {
        wc.log("MTKHierarchy: Local mode - using window.app.hierarchy");
        wc.log("testing:", wc.testing, window.app.hierarchy);

        if (window.i18n && typeof window.i18n.localizeHierarchyVideos === 'function') {
            window.i18n.localizeHierarchyVideos(window.app.hierarchy);
        }

        const hierarchy = new MTKHierarchy(window.app.hierarchy);
        applyInitialProgressAccess(hierarchy);
        window.MTKHierarchy = hierarchy;

        subscribeToEvents();

        if (typeof module !== 'undefined' && module.exports) {
            module.exports = { MTKHierarchy };
        }
    } else {
        console.error('Local mode but window.app.hierarchy is not defined. Please include mtk-hierarchy.config.js before mtk-hierarchy.js');
    }
} else if (wc.session && wc.session.hierarchy) {
    // REMOTE MODE
    wc.log("MTKHierarchy: Remote mode - fetching curriculum from API");

    const localHierarchy = (window.app && Array.isArray(window.app.hierarchy)) ? window.app.hierarchy : null;
    const remoteHierarchy = Array.isArray(wc.session.hierarchy.parts) ? wc.session.hierarchy.parts : [];
    const mergedHierarchy = overlayTitlesFromLocalConfig(remoteHierarchy, localHierarchy);

    if (window.i18n && typeof window.i18n.localizeHierarchyVideos === 'function') {
        window.i18n.localizeHierarchyVideos(mergedHierarchy);
    }

    window.app = window.app || {};
    window.app.hierarchy = mergedHierarchy;

    wc.log("MTKHierarchy: Curriculum loaded");
    wc.log("testing:", wc.testing, window.app.hierarchy);

    const hierarchy = new MTKHierarchy(window.app.hierarchy);
    applyInitialProgressAccess(hierarchy);
    window.MTKHierarchy = hierarchy;

    subscribeToEvents();

    if (typeof module !== 'undefined' && module.exports) {
        module.exports = { MTKHierarchy };
    }
}

/**
 * Helper: find lesson object in the hierarchy config by moduleId + lessonId
 */
function findLessonInHierarchy(moduleId, lessonId) {
    try {
        const parts = (window.app && window.app.hierarchy) ? window.app.hierarchy : null;
        if (!parts || !Array.isArray(parts)) return null;

        for (const part of parts) {
            if (!part.modules) continue;
            const mod = part.modules.find(m => m.id === moduleId);
            if (!mod || !mod.lessons) continue;
            const lesson = mod.lessons.find(l => l.id === lessonId);
            if (lesson) return lesson;
        }
        return null;
    } catch (e) {
        console.error("findLessonInHierarchy error:", e);
        return null;
    }
}

/**
 * Subscribe to hierarchy events for logging
 */
function subscribeToEvents() {
    if (typeof wc === 'undefined') return;

    wc.subscribe('mtk-hierarchy:resource-clicked', function(msg, data) {
        wc.info('🎯 Resource Clicked:', data);
    });

    wc.subscribe('mtk-hierarchy:module-toggled', function(msg, data) {
        wc.info('📂 Module Toggled:', data);
    });

    wc.subscribe('mtk-hierarchy:lesson-toggled', function(msg, data) {
        wc.info('📝 Lesson Toggled:', data);

        // Only act when OPENING a lesson (not when collapsing)
        if (!data || data.isOpen !== true) return;

        const moduleId = data.moduleId;
        const lessonId = data.lessonId;

        const lessonObj = findLessonInHierarchy(moduleId, lessonId);
        const lessonNo = lessonObj && Number.isFinite(Number(lessonObj.lesson_no)) ? Number(lessonObj.lesson_no) : null;

        const current = wc.session && wc.session.user && Number.isFinite(Number(wc.session.user.current_lesson))
            ? Number(wc.session.user.current_lesson)
            : null;

        wc.info('📝 Lesson No:', lessonNo, 'Current:', current);
    });
}

})(); // end IIFE — prevents MTKHierarchy class from polluting global scope
