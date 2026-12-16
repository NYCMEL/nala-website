window.bettermeConfig = {
    scoringUrl: "data/NALA_13Q_Scoring.json",
    app: {
        name: "nala-personal-roadmap", brand: "NALA", brandLogo: "assets/nala-logo-black.png",
        headerTitle: "Personal Roadmap", backLabel: "Go back", backText: "<", menuLabel: "Open menu",
        continueText: "CONTINUE", completedTitle: "Your Personal Roadmap",
        completedText: "Built around your goals, schedule, and preferred work path.", restartText: "START OVER",
        disclaimer: "Individual results vary. Estimates are illustrative and are not guarantees of income, customers, employment, or business performance."
    },
    result: {
        eyebrow: "Personalized recommendation", goalTitle: "Your First Goal", scheduleTitle: "Your Weekly Plan",
        concernTitle: "A Practical Next Step", preferenceTitle: "How To Make Learning Fit",
        revenueTitle: "Estimated Monthly Service Revenue", routeTitle: "Suggested Work Route", nextTitle: "What Comes Next",
        ctaLabels: { training: "See What Comes Next", biab: "Explore Business in a Box" }
    },
    intro: {
        type: 3, key: "intro", icon: "N", title: "Build your personal locksmith roadmap.",
        paragraphs: [
            "Answer 13 short questions and NALA will build a practical first plan around your circumstances and goals.",
            "Your answers personalize the roadmap. Internal lead scores are never shown and never change course access or pricing."
        ]
    },
    engine: {
        revenueBands: {
            q13_01: { label: "Side Income", low: 3000, high: 4500 },
            q13_02: { label: "Balanced", low: 5000, high: 7500 },
            q13_03: { label: "Full Time", low: 8000, high: 12000 }
        },
        weeklyHours: { q06_01: 2, q06_02: 4, q06_03: 7, q06_04: 12 },
        chartFactors: [0, 0.08, 0.18, 0.30, 0.42, 0.55, 0.66, 0.76, 0.84, 0.90, 0.95, 1]
    }
};
