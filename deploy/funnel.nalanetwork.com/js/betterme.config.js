window.NALA_V4_CONFIG = {
    version: "4.2.4",
  storageKey: "nala_personal_roadmap_v4",
  homeUrl: "https://nalanetwork.com/",
  checkoutUrl: "https://nalanetwork.com/#register",
  progressSteps: 21,
  analyticsNamespace: "nala_v4",
  app: {
    title: "NALA Personal Roadmap",
    chapter: "Career Advisor",
    continueLabel: "Continue",
    insightLabel: "Did you know?"
  },
  screens: [
    {
      id: "01",
      type: "welcome",
      chapter: "Your next chapter",
      title: "Your future may be closer than you think.",
      description: "Complete 21 short steps and discover whether locksmithing could become your next opportunity.",
      supporting: "This experience takes about 3 minutes and is designed to provide a personalized assessment based on your answers.",
      action: "Start My Assessment",
      secondary: "No commitment. Just a few questions."
    },
    {
      id: "02",
      type: "dob",
      chapter: "Getting to know you",
      step: "Question 1 of 21",
      key: "dob_eligibility",
      title: "What is your date of birth?",
      description: "We use this only to confirm eligibility and personalize your assessment.",
      adultMessage: "Age eligibility confirmed.",
      minorMessage: "This program is currently available for adults aged 18 and over.",
      minorAction: "Return Home"
    },
    {
      id: "03",
      type: "guidedChoice",
      chapter: "Your starting point",
      step: "Question 2 of 21",
      key: "employment_status",
      selectionEvent: "employment_selected",
      title: "Which option best describes your current situation?",
      description: "There are no right or wrong answers. We simply want to personalize your experience.",
      insight: "Thousands of people begin learning a new profession every year—not because they have to, but because they want more freedom, flexibility, and options for the future.",
      options: [
        { value: "full_time", label: "I work full-time", flag: "employed_full_time", response: "Great. Many of our students started while working full-time." },
        { value: "part_time", label: "I work part-time", flag: "employed_part_time", response: "That can give you extra flexibility while learning." },
        { value: "self_employed", label: "I'm self-employed", flag: "self_employed", response: "Many business owners choose to add another valuable skill to their toolkit." },
        { value: "retired", label: "I'm retired", flag: "retired", response: "Many people discover that retirement is the perfect time to learn something new and stay active." },
        { value: "between_jobs", label: "I'm currently between jobs", flag: "between_jobs", response: "Sometimes an unexpected change becomes the beginning of a completely new opportunity." },
        { value: "other", label: "Other", flag: "employment_other", response: "Thank you. We'll personalize the rest of your experience accordingly." }
      ]
    },
    {
      id: "04",
      type: "guidedChoice",
      chapter: "What matters most",
      step: "Question 3 of 21",
      key: "primary_motivation",
      selectionEvent: "motivation_selected",
      title: "If you could improve just ONE thing in your life right now... what would it be?",
      description: "Choose the answer that feels most true for you today.",
      insight: "Many people who successfully change careers don't start because they know exactly what they want... they start because they know something has to change.",
      options: [
        { value: "money", label: "Earn more money", flag: "money", response: "Money matters. There is absolutely nothing wrong with wanting to earn more. The real question is how to do it wisely and build something that lasts." },
        { value: "freedom", label: "Have more freedom and control over my time", flag: "freedom", response: "More freedom often starts with having more choices." },
        { value: "security", label: "Build a more secure future", flag: "security", response: "Building a practical skill today can create more confidence about tomorrow." },
        { value: "family", label: "Create a better life for my family", flag: "family", response: "Wanting a better future for your family is one of the strongest motivations anyone can have." },
        { value: "growth", label: "Learn a valuable new skill", flag: "growth", response: "The best investment is often the one you make in yourself." },
        { value: "new_beginning", label: "Start a completely new chapter in my life", flag: "new_beginning", response: "Every great story has a chapter where someone decides to start again." }
      ]
    },
    {
      id: "05",
      type: "guidedChoice",
      chapter: "Planning your support",
      step: "Question 4 of 21",
      key: "change_concern",
      selectionEvent: "concern_selected",
      title: "What would help a new direction feel practical for you?",
      description: "Choose the kind of support that would be most useful right now.",
      insight: "A useful plan starts by fitting the learning experience to the person—not by making assumptions about them.",
      options: [
        { value: "time", label: "A schedule that fits the time I have available.", flag: "time", response: "A realistic schedule makes it easier to build steady momentum." },
        { value: "direction", label: "Clear information before I choose a direction.", flag: "informed_decision", response: "Good decisions begin with clear information and practical expectations." },
        { value: "experience", label: "A beginner-friendly starting point.", flag: "beginner_support", response: "A step-by-step starting point can turn a new subject into a learnable skill." },
        { value: "confidence", label: "Opportunities to practice and build confidence.", flag: "confidence_support", response: "Confidence can grow naturally through guided practice and visible progress." },
        { value: "flexibility", label: "Flexibility to learn at my own pace.", flag: "flexible_support", response: "A flexible pace lets learning fit the life you already have." },
        { value: "steps", label: "A simple sequence of manageable next steps.", flag: "structured_support", response: "Clear next steps make it easier to focus on one milestone at a time." }
      ]
    },
    {
      id: "06",
      type: "guidedChoice",
      chapter: "Learning readiness",
      step: "Question 5 of 21",
      key: "learning_readiness",
      selectionEvent: "answer_selected",
      title: "When you decide to learn something important, what usually helps you stay committed?",
      description: "Choose the answer that feels most true for you.",
      insight: "Successful learners rarely study more—they study consistently.",
      options: [
        { value: "structure", label: "Having a clear step-by-step plan.", flag: "structure", weight: 9, response: "A clear plan often makes big goals feel much easier to achieve." },
        { value: "self_paced", label: "Being able to learn at my own pace.", flag: "self_paced", weight: 10, response: "Learning at your own pace allows many people to stay consistent over time." },
        { value: "goal_oriented", label: "Knowing exactly what I'll achieve by the end.", flag: "goal_oriented", weight: 8, response: "Knowing where you're going makes every step more meaningful." },
        { value: "progress", label: "Seeing real progress along the way.", flag: "progress", weight: 8, response: "Small wins create lasting motivation." },
        { value: "support", label: "Knowing that support is available whenever I need it.", flag: "support", weight: 9, response: "Knowing you're not alone often makes all the difference." },
        { value: "flexible", label: "Being able to fit learning into my daily routine.", flag: "flexible", weight: 10, response: "Learning becomes much easier when it fits your lifestyle—not the other way around." }
      ]
    },
    {
      id: "07",
      type: "guidedChoice",
      chapter: "Personal strengths",
      step: "Question 6 of 21",
      key: "personal_strength",
      selectionEvent: "answer_selected",
      title: "Which of these statements describes you best?",
      description: "Choose the statement that feels most like you.",
      insight: "The profession you choose is important—but your mindset is often even more important.",
      options: [
        { value: "persistence", label: "When I decide to do something, I usually don't give up.", flag: "persistence", weight: 10, response: "Persistence is one of the strongest predictors of long-term success." },
        { value: "problem_solver", label: "I always try to find a solution instead of giving up.", flag: "problem_solver", weight: 10, response: "People who focus on solutions often overcome challenges faster than they expect." },
        { value: "commitment", label: "I'm willing to work hard when I know the goal is worth it.", flag: "commitment", weight: 9, response: "Working hard toward a meaningful goal is a powerful advantage." },
        { value: "growth", label: "I enjoy improving myself and learning new things.", flag: "growth", weight: 9, response: "People who enjoy learning often continue growing throughout their lives." },
        { value: "responsibility", label: "People can usually count on me when something is important.", flag: "responsibility", weight: 10, response: "Responsibility and consistency are qualities that open many doors." },
        { value: "future_mindset", label: "I believe the right decision can completely change a person's future.", flag: "future_mindset", weight: 8, response: "Many life-changing journeys begin with one thoughtful decision." }
      ]
    },
    {
      id: "08",
      type: "factsChoice",
      chapter: "Facts first",
      step: "Question 7 of 21",
      key: "market_understanding",
      selectionEvent: "market_understanding_selected",
      title: "To help plan a path that fits you, what would you want to understand first about a new profession?",
      response: "Your answer tells us what evidence and guidance to emphasize in your roadmap. Here is a quick market snapshot for context—not a test.",
      facts: [
        { value: "≈18,700", label: "Locksmith and safe-repairer jobs in the United States", source: "U.S. Bureau of Labor Statistics (2025)", sourceUrl: "https://www.bls.gov/ooh/about/data-for-occupations-not-covered-in-detail.htm" },
        { value: "297.5M", label: "registered motor vehicles in the United States", source: "FHWA (2024)", sourceUrl: "https://www.fhwa.dot.gov/policyinformation/statistics/2024/" },
        { value: "27M+", label: "AAA emergency roadside calls in 2024", source: "AAA (2024)", sourceUrl: "https://newsroom.aaa.com/" }
      ],
      question: "Which part would be most useful for you to explore next?",
      options: [
        { value: "demand", label: "The kinds of locksmith services customers request.", flag: "demand", weight: 8 },
        { value: "work_options", label: "The different ways locksmiths can work or build experience.", flag: "work_options", weight: 10 },
        { value: "opportunity", label: "How a beginner can turn training into a practical opportunity.", flag: "opportunity", weight: 10 },
        { value: "local_interest", label: "What the opportunity may look like in my area.", flag: "local_interest", weight: 10 }
      ],
      dynamicResponse: "That's exactly the right question. Every local market is different, and understanding your area is one of the smartest steps before making any career decision.",
      insight: "We ask this so your roadmap can emphasize the information you value most—not to test what you already know."
    },
    {
      id: "09",
      type: "discovery",
      chapter: "It starts at home",
      step: "Step 8 of 21",
      key: "residential_guess",
      selectionEvent: "market_guess_selected",
      title: "Every profession starts with understanding the market.",
      description: "This helps us understand which customer path feels most relevant to you.",
      question: "How interested would you be in helping homeowners with locks, keys and home access?",
      options: [
        { value: "residential_high", label: "Very interested—this feels like a natural place to start." },
        { value: "residential_open", label: "Open to it—I would like to learn what the work involves." },
        { value: "residential_other", label: "I would rather explore another customer path first." }
      ],
      revealValue: "145M+",
      revealLabel: "Housing Units",
      source: "According to U.S. Census Bureau data",
      sourceUrl: "https://www.census.gov/quickfacts/fact/table/US/RHI525223",
      meaning: "Residential work is one possible customer path. The market figure provides context, while your preference helps us shape the roadmap around work you may actually enjoy.",
      insight: "Big markets aren't built from one customer. They're built from millions of everyday situations.",
      transition: "Homes are only one part of the picture. Let's look at another market."
    },
    {
      id: "10",
      type: "discovery",
      chapter: "Vehicle market",
      step: "Question 9 of 21",
      key: "vehicle_guess",
      selectionEvent: "market_guess_selected",
      question: "How interested would you be in vehicle lockouts, keys and automotive access work?",
      options: [
        { value: "automotive_high", label: "Very interested—fast, practical service appeals to me." },
        { value: "automotive_open", label: "Open to it—I would like to understand the tools and training." },
        { value: "automotive_other", label: "I would rather focus on another type of locksmith work." }
      ],
      revealValue: "297.5M",
      revealLabel: "registered vehicles",
      source: "Source: Federal Highway Administration (2024)",
      sourceUrl: "https://www.fhwa.dot.gov/policyinformation/statistics/2024/",
      meaning: "Automotive access is another possible path. Your interest—not your ability to guess a statistic—is what helps us plan the experience."
    },
    {
      id: "11",
      type: "discovery",
      chapter: "Hotels",
      step: "Question 10 of 21",
      key: "hotel_guess",
      selectionEvent: "market_guess_selected",
      question: "How interested would you be in access and lock work for hotels or hospitality businesses?",
      options: [
        { value: "hospitality_high", label: "Very interested—ongoing business relationships appeal to me." },
        { value: "hospitality_open", label: "Open to it—I would like to learn how this work differs." },
        { value: "hospitality_other", label: "I would rather explore residential or automotive work first." }
      ],
      revealValue: "5.7M+",
      revealLabel: "hotel rooms",
      source: "Source: American Hotel & Lodging Association",
      sourceUrl: "https://www.ahla.com/about/our-industry",
      meaning: "Hospitality work can involve repeat access needs and business relationships. This context helps us understand whether that customer path belongs in your roadmap."
    },
    {
      id: "12",
      type: "discovery",
      chapter: "Commercial & institutions",
      step: "Question 11 of 21",
      key: "commercial_guess",
      selectionEvent: "market_guess_selected",
      question: "How interested would you be in locks and access systems for businesses and institutions?",
      options: [
        { value: "commercial_high", label: "Very interested—larger systems and business clients appeal to me." },
        { value: "commercial_open", label: "Open to it—I would like to build toward this kind of work." },
        { value: "commercial_other", label: "I would prefer to begin with a different customer path." }
      ],
      revealValue: "5.9M+",
      revealLabel: "commercial buildings",
      source: "Source: U.S. Energy Information Administration (CBECS)",
      sourceUrl: "https://www.eia.gov/consumption/commercial/data/2018/",
      meaning: "Commercial and institutional work is a path some locksmiths build toward over time. Your preference helps us plan the direction; the statistic simply provides market context."
    },
    {
      id: "13",
      type: "bigPicture",
      chapter: "The big picture",
      step: "Step 12 of 21",
      title: "YOU SEE A CITY.",
      secondTitle: "WE SEE AN ECONOMY.",
      action: "Continue"
    },
    {
      id: "14",
      type: "confidence",
      chapter: "Confidence building",
      step: "Step 13 of 21",
      key: "starting_challenge",
      selectionEvent: "confidence_answer_selected",
      title: "Every professional starts somewhere.",
      question: "What do you think would be the biggest challenge for you if you chose to become a locksmith?",
      description: "Your answer helps us emphasize the guidance and support that would be most useful to you.",
      options: [
        { value: "technical_skills", label: "Learning the technical skills." },
        { value: "no_experience", label: "Starting without any previous experience." },
        { value: "time", label: "Finding enough time to learn." },
        { value: "belief", label: "Believing they could actually do it." },
        { value: "fit", label: "Honestly... I think many of them felt it was the right profession for them." }
      ],
      revealIntro: "After helping thousands of students begin this journey... We discovered something surprising.",
      revealTitle: "Most people don't start with experience. They start with one simple tool. A screwdriver.",
      revealSupporting: "Everything else is learned step by step with the right guidance.",
      insight: "Every expert you meet today was once holding a screwdriver for the very first time.",
      closing: "Just... a screwdriver."
    },
    {
      id: "15",
      type: "modernLearning",
      chapter: "Modern learning",
      step: "Step 14 of 21",
      key: "learning_experience",
      selectionEvent: "learning_preference_selected",
      title: "Which learning experience feels most natural to you?",
      description: "Choose the format that best matches how you prefer to learn.",
      options: [
        { value: "classroom", label: "Learning in a classroom at fixed times." },
        { value: "manuals", label: "Learning mainly from books and printed manuals." },
        { value: "home", label: "Learning from home, at your own pace, whenever it fits your schedule." },
        { value: "replay", label: "Being able to replay lessons until you feel completely confident." },
        { value: "flexibility", label: "Everyone learns differently, but flexibility matters more than ever." }
      ],
      revealTitle: "The world has already changed.",
      changes: ["Movies moved to streaming.", "Banking moved to our phones.", "Even our wallets became digital.", "Professional learning changed too."],
      future: "Welcome to 2028.",
      insight: "Learning no longer has to fit your life. Modern learning fits around your life.",
      caption: "Some things belong in the past."
    },
    {
      id: "16",
      type: "meaning",
      chapter: "Your future",
      step: "Step 15 of 21",
      key: "service_call_feeling",
      selectionEvent: "future_feeling_selected",
      title: "Imagine this...",
      description: "A family you've never met is waiting for someone they can trust. A few minutes later... they're smiling because you showed up.",
      question: "How do you think you would feel after helping a family like this?",
      options: [
        { value: "proud", label: "Proud." },
        { value: "relieved", label: "Relieved." },
        { value: "confident", label: "More confident than ever." },
        { value: "ready", label: "Ready for the next service call." },
        { value: "all", label: "All of the above." }
      ],
      reveal: "The first service call rarely changes your life overnight. But it often changes the way you see yourself.",
      closing: "Not a bad feeling… Helping a family… And getting paid on your way home.",
      insight: "The best careers create value for others... And a better future for you."
    },
    {
      id: "17",
      type: "guidedChoice",
      chapter: "Your goal",
      step: "Step 16 of 21",
      key: "primary_profile",
      selectionEvent: "profile_selected",
      title: "How would you most like locksmithing to fit into your future?",
      description: "This sets the main theme of your roadmap. It does not lock you into one path.",
      insight: "The same skill can support different goals, so we use your preference to personalize the milestones and language you see.",
      options: [
        { value: "side_income", label: "Build flexible side income alongside what I already do.", flag: "SIDE_INCOME", response: "Your roadmap can emphasize flexibility, gradual progress and optionality." },
        { value: "career_change", label: "Create a path toward a new career.", flag: "CAREER_CHANGE", response: "Your roadmap can emphasize a clear transition, momentum and a practical new direction." },
        { value: "business", label: "Build toward owning a service business.", flag: "BUSINESS", response: "Your roadmap can emphasize independence, ownership and the steps involved in building a service path." },
        { value: "employment", label: "Develop skills for a structured professional role.", flag: "EMPLOYMENT", response: "Your roadmap can emphasize skill-building, professional experience and a structured path." }
      ]
    },
    {
      id: "18",
      type: "guidedChoice",
      chapter: "Your schedule",
      step: "Step 17 of 21",
      key: "available_learning_time",
      selectionEvent: "learning_time_selected",
      title: "How much time could you realistically set aside for learning each week?",
      description: "Choose the pace that would fit your life consistently. More time does not mean more potential—it only changes the timing of the plan.",
      insight: "Available learning time helps us estimate a realistic training pace without changing your long-term potential.",
      options: [
        { value: "two_to_four", label: "2–4 hours per week.", flag: "STEADY_PACE", weight: 4, response: "A steady weekly rhythm can build meaningful progress over time." },
        { value: "five_to_eight", label: "5–8 hours per week.", flag: "STANDARD_PACE", weight: 7, response: "That provides a practical balance between learning and your current schedule." },
        { value: "nine_to_twelve", label: "9–12 hours per week.", flag: "ACCELERATED_PACE", weight: 10, response: "That amount of time may support a faster learning pace while keeping the plan realistic." },
        { value: "varies", label: "My available time changes from week to week.", flag: "FLEXIBLE_PACE", weight: 6, response: "A flexible plan can adapt to changing weeks while keeping your progress moving." }
      ]
    },
    {
      id: "19",
      type: "guidedChoice",
      chapter: "Your pace",
      step: "Step 18 of 21",
      key: "preferred_learning_pace",
      selectionEvent: "pace_selected",
      title: "Once you have a clear plan, which pace feels right for you?",
      description: "There is no better answer. This helps us choose the timing and amount of guidance in your roadmap.",
      insight: "Pace changes how the roadmap unfolds, not the value of the goal or your ability to reach it.",
      options: [
        { value: "steady", label: "Steady and comfortable, with time to practice each step.", flag: "CONFIDENCE_SUPPORT", weight: 5, response: "Your roadmap can use a steady pace with extra reinforcement at each milestone." },
        { value: "balanced", label: "A balanced pace with clear weekly milestones.", flag: "STANDARD_READINESS", weight: 8, response: "Your roadmap can balance momentum with time to practice and review." },
        { value: "faster", label: "A faster pace when the steps and expectations are clear.", flag: "FAST_TRACK_SIGNAL", weight: 10, response: "Your answers may support earlier milestones, while keeping the same realistic work-path range." },
        { value: "explore", label: "I want to explore the material before choosing a pace.", flag: "EXPLORATORY", weight: 6, response: "Your roadmap can begin with orientation and let the pace become clearer as you learn." }
      ]
    },
    {
      id: "20",
      type: "roadmapSetup",
      chapter: "Your Personal Roadmap",
      step: "Step 19 of 21",
      key: "preferred_work_path",
      selectionEvent: "work_path_selected",
      title: "Earlier, you shared what matters most to you. Now let's build your Personal Roadmap.",
      description: "Your roadmap isn't based on guesses. It's built using your answers together with real industry data.",
      dataCards: [
        { icon: "vehicle", label: "Average Vehicle Unlock", lines: ["≈ 6–9 min", "≈ $280–350"] },
        { icon: "home", label: "Average House Lockout", lines: ["Average industry pricing"] },
        { icon: "chart", label: "Industry Demand", lines: ["AAA", "BLS", "Current market averages"] },
        { icon: "clock", label: "Your Preferred Work Path", lines: ["Choose what fits your life"] }
      ],
      question: "Once you've completed the program... Which work path feels right for you?",
      options: [
        { value: "side", label: "Side Income", detail: "5–10 hours/week", tone: "green" },
        { value: "balanced", label: "Balanced", detail: "10–20 hours/week", tone: "blue" },
        { value: "full", label: "Full Time", detail: "20+ hours/week", tone: "violet" }
      ],
      action: "Build My Personal Roadmap"
    },
    {
      id: "21",
      type: "roadmap",
      chapter: "Your Personal Roadmap",
      step: "Step 20 of 21",
      title: "Building Your Personal Roadmap...",
      loadingSteps: ["Reviewing your goals...", "Matching your preferred work path...", "Comparing current industry data...", "Creating your roadmap..."],
      revealTitle: "Your Personal Roadmap",
      basis: ["Your goals", "Your preferred work path", "Average industry pricing", "Current market demand"],
      disclaimer: "This roadmap is an estimate based on your selections and current market averages. It is designed to help you plan your journey and is not a guarantee of results.",
      averageNote: "This roadmap represents a realistic average—not a ceiling.",
      beyondNote: "Many professional locksmiths build beyond these numbers through consistency, experience and reputation.",
      closing: "Every big journey begins with a single decision.",
      action: "Continue"
    },
    {
      id: "22",
      type: "brandReveal",
      chapter: "NALA",
      step: "Step 21 of 21",
      title: "Your future is already waiting.",
      secondTitle: "We're just here to help you unlock it.",
      description: "Thousands of small decisions can change a life. Sometimes, all it takes is making the first one.",
      support: "From your first lesson... To your first real service call... We'll be with you every step of the way.",
      action: "Continue",
      transition: "Ready?"
    },
    {
      id: "23",
      type: "final",
      chapter: "Your decision",
      title: "You've come this far for a reason.",
      description: "Your future won't be decided by what you read today... It will be decided by what you choose to do next.",
      roadmapReady: "Your Personal Roadmap is ready.",
      included: ["Professional Online Training", "Step-by-Step Learning Platform", "Professional Certificate", "Professional Starter Kit", "Lifetime Access to Future Updates", "Community Support"],
      action: "Yes, I'm Ready.",
      closing: "One decision. A lifetime of possibilities.",
      assurances: ["Secure Checkout", "Flexible Payment Options", "Learn at Your Own Pace"]
    }
  ],
  roadmap: {
    averageServiceValue: 280,
    paths: {
      side: {
        label: "Side Income",
        hours: "5–10 hours/week",
        monthlyCalls: [1, 1, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9]
      },
      balanced: {
        label: "Balanced",
        hours: "10–20 hours/week",
        monthlyCalls: [1, 2, 3, 4, 6, 8, 10, 12, 14, 16, 17, 18]
      },
      full: {
        label: "Full Time",
        hours: "20+ hours/week",
        monthlyCalls: [2, 3, 5, 7, 10, 13, 16, 19, 22, 24, 26, 27]
      }
    }
  }
};
