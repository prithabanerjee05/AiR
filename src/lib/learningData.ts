import {
  ExamInfo,
  LearningSubject,
  PracticeExercise,
} from '@/types/learningTypes';

// ========================================================
// 1. EXAM METADATA LIST (CAT/MBA, SSC CGL & GOVT EXAMS)
// ========================================================

export const EXAM_PROGRAMS: ExamInfo[] = [
  // CAT & MBA Entrance
  {
    id: 'exam-cat',
    category: 'cat-mba',
    title: 'CAT (Common Admission Test)',
    tagline: 'Premier national test for IIMs and top Indian Business Schools',
    badge: 'IIMs & FMS',
    iconName: 'GraduationCap',
    description:
      'Structured preparation across three distinct sections: Quantitative Ability (QA), Data Interpretation & Logical Reasoning (DILR), and Verbal Ability & Reading Comprehension (VARC).',
    targetAspirants: '2.5+ Lakh Candidates Annually',
    subjectsCount: 3,
    lessonsCount: 66,
    testPattern: {
      durationMinutes: 120,
      totalMarks: 198,
      sections: ['QA (22 Qs)', 'DILR (20 Qs)', 'VARC (24 Qs)'],
    },
  },
  {
    id: 'exam-xat',
    category: 'cat-mba',
    title: 'XAT (Xavier Aptitude Test)',
    tagline: 'XLRI Jamshedpur & Associate Management Institutes',
    badge: 'XLRI Jamshedpur',
    iconName: 'Award',
    description:
      'Decision Making, Quantitative Ability & Data Interpretation, and Verbal & Logical Ability with Analytical Essay prompts.',
    targetAspirants: '1+ Lakh Aspirants',
    subjectsCount: 3,
    lessonsCount: 36,
    testPattern: {
      durationMinutes: 210,
      totalMarks: 100,
      sections: ['VALR (26 Qs)', 'Decision Making (22 Qs)', 'QA & DI (28 Qs)', 'GK & Essay'],
    },
  },
  {
    id: 'exam-nmat-snap',
    category: 'cat-mba',
    title: 'NMAT, SNAP, CMAT & MAT',
    tagline: 'NMIMS, Symbiosis, and National AICTE Management Colleges',
    badge: 'Speed Aptitude',
    iconName: 'Zap',
    description:
      'High-speed calculation shortcuts, syllogisms, vocabulary, visual puzzles, and speed math tailored for rapid answer selection.',
    targetAspirants: 'Speed & Accuracy Focus',
    subjectsCount: 3,
    lessonsCount: 30,
    testPattern: {
      durationMinutes: 60,
      totalMarks: 60,
      sections: ['General English (15 Qs)', 'Analytical & LR (25 Qs)', 'Quant & DI (20 Qs)'],
    },
  },

  // Government Examinations
  {
    id: 'exam-ssc',
    category: 'govt-exams',
    title: 'SSC CGL (Combined Graduate Level) — Tier-I & Tier-II',
    tagline: 'Staff Selection Commission — Ministries & Central Departments',
    badge: 'Tier-I & Tier-II Comprehensive',
    iconName: 'Building',
    description:
      'Complete Tier-I & Tier-II syllabus: General Intelligence & Reasoning, General Awareness (GA/GK), Quantitative Aptitude, English Comprehension, plus Tier-II Computer Knowledge & Statistics / Finance modules.',
    targetAspirants: 'Group B & C Central Govt Gazetted/Non-Gazetted',
    subjectsCount: 5,
    lessonsCount: 68,
    testPattern: {
      durationMinutes: 60,
      totalMarks: 200,
      sections: ['Reasoning (25 Qs)', 'General Awareness (25 Qs)', 'Quant (25 Qs)', 'English (25 Qs)', 'Tier-II Modules'],
    },
  },
  {
    id: 'exam-banking',
    category: 'govt-exams',
    title: 'Banking Exams (IBPS PO/Clerk, SBI PO/Clerk, RBI)',
    tagline: 'Public Sector Banks & Reserve Bank of India Recruitment',
    badge: 'Banking & Financial',
    iconName: 'Landmark',
    description:
      'Data Analysis & Interpretation, High-level Seating Arrangements, Banking Awareness, Financial Current Affairs, and Computer Knowledge.',
    targetAspirants: 'Probationary Officers & Clerical Cadres',
    subjectsCount: 4,
    lessonsCount: 40,
    testPattern: {
      durationMinutes: 60,
      totalMarks: 100,
      sections: ['English (30 Qs)', 'Quantitative Aptitude (35 Qs)', 'Reasoning Ability (35 Qs)'],
    },
  },
  {
    id: 'exam-railways',
    category: 'govt-exams',
    title: 'Railway Recruitment Board (RRB NTPC, Group D, ALP)',
    tagline: 'Indian Railways Operational & Technical Cadres',
    badge: 'Indian Railways',
    iconName: 'Train',
    description:
      'Mathematics, General Science (Physics, Chemistry, Life Sciences up to 10th CBSE), General Intelligence, and Current Affairs.',
    targetAspirants: 'Non-Technical Popular Categories & Technical ALP',
    subjectsCount: 3,
    lessonsCount: 32,
    testPattern: {
      durationMinutes: 90,
      totalMarks: 100,
      sections: ['General Awareness (40 Qs)', 'Mathematics (30 Qs)', 'General Intelligence (30 Qs)'],
    },
  },
  {
    id: 'exam-upsc',
    category: 'govt-exams',
    title: 'UPSC Civil Services & State PSCs (IAS / IPS / IFS)',
    tagline: 'Union Public Service Commission — All India Civil Services',
    badge: 'Apex Civil Services',
    iconName: 'Shield',
    description:
      'General Studies Prelims Paper-I (Indian Polity, Modern History, Geography, Economy, Ecology) & CSAT Paper-II (Reading Comprehension, Quantitative Aptitude).',
    targetAspirants: 'All-India Administration & Diplomacy',
    subjectsCount: 7,
    lessonsCount: 56,
    testPattern: {
      durationMinutes: 120,
      totalMarks: 200,
      sections: ['GS Paper 1 (100 Qs)', 'CSAT Paper 2 (80 Qs)'],
    },
  },
  {
    id: 'exam-defence',
    category: 'govt-exams',
    title: 'Defence Services (NDA, CDS, AFCAT)',
    tagline: 'National Defence Academy & Combined Defence Services',
    badge: 'Armed Forces',
    iconName: 'Compass',
    description:
      'Higher Mathematics (Calculus, Coordinate Geometry, Matrices), General Ability Test (Physics, Chemistry, History, Geography, Current Events), and English.',
    targetAspirants: 'Army, Navy, Air Force Officer Cadets',
    subjectsCount: 3,
    lessonsCount: 30,
    testPattern: {
      durationMinutes: 150,
      totalMarks: 300,
      sections: ['Mathematics (120 Qs)', 'General Ability Test (150 Qs)'],
    },
  },
];

// ========================================================
// 2. EXPANDED SUBJECT LIBRARY
// ========================================================

export const LEARNING_SUBJECTS: LearningSubject[] = [
  // --------------------------------------------------------
  // A. GENERAL ACADEMIC LEARNING (6 Standalone Subjects)
  // --------------------------------------------------------
  {
    id: 'mathematics',
    categoryType: 'academic',
    title: 'Mathematics',
    description: 'Basic Mathematics, Algebra, Geometry, Mensuration, Trigonometry, Statistics & Advanced Math.',
    iconName: 'Calculator',
    colorName: 'blue',
    gradient: 'from-sky-500/10 via-blue-500/5 to-transparent',
    topics: [
      { id: 'math-basic', name: 'Basic Mathematics (BODMAS, Fractions, Decimals, Ratios)', lessonsCount: 1 },
      { id: 'math-algebra', name: 'Algebra (Identities, Linear & Quadratic Equations, Polynomials)', lessonsCount: 1 },
      { id: 'math-geometry', name: 'Geometry (Triangles, Polygons, Circles, Theorems)', lessonsCount: 2 },
      { id: 'math-mensuration', name: 'Mensuration (Perimeter, Area, Surface Area & Volume)', lessonsCount: 1 },
      { id: 'math-trigonometry', name: 'Trigonometry (Ratios, Standard Angles, Identities)', lessonsCount: 1 },
      { id: 'math-stats', name: 'Statistics & Probability (Mean, Median, Mode, Probability)', lessonsCount: 1 },
      { id: 'math-advanced', name: 'Advanced Mathematics (Calculus, Limits, Matrices, Vectors)', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'math-pythagoras',
        subjectId: 'mathematics',
        examCategoryId: 'academic',
        topicId: 'math-geometry',
        topicName: 'Geometry (Triangles & Theorems)',
        title: 'The Pythagorean Theorem & Spatial Triangles',
        description: 'Understand right-angled triangles, hypotenuse properties, and real-world distance calculation.',
        estimatedMinutes: 6,
        iconName: 'Triangle',
        badgeReward: 'Geometric Explorer',
        steps: [
          {
            id: 'step-1',
            title: 'Foundations of Right-Angled Triangles',
            subtitle: 'The 90-degree corner and opposite sides',
            explanation:
              'In any Euclidean right-angled triangle, the side opposite the 90-degree right angle is called the hypotenuse (c), which is always the longest side. The two remaining sides (a and b) are perpendicular legs.',
            diagramType: 'geometry',
            bulletPoints: [
              'Hypotenuse (c): Longest side, opposite the 90° angle.',
              'Legs (a and b): Adjacent perpendicular boundaries.',
              'Used extensively in engineering and spatial tracking systems.',
            ],
            gestiTip: 'Point your index finger at the diagram or pinch to explore the right-angle vertex!',
          },
          {
            id: 'step-2',
            title: 'The Core Equation: a² + b² = c²',
            subtitle: 'Geometric areas constructed on triangle sides',
            explanation:
              'The theorem states that the area of the square built upon the hypotenuse is exactly equal to the sum of the areas of the squares built upon the other two sides: a² + b² = c².',
            diagramType: 'formula',
            diagramData: {
              formula: 'a^2 + b^2 = c^2',
              example: '3^2 + 4^2 = 9 + 16 = 25 = 5^2',
            },
            bulletPoints: [
              'If leg a = 3 and leg b = 4, then a² + b² = 9 + 16 = 25.',
              'Taking the square root: c = √25 = 5.',
              'The triplet (3, 4, 5) is the most celebrated integer Pythagorean triplet.',
            ],
            gestiTip: 'Pinch your thumb and index finger together to advance to the knowledge check!',
          },
          {
            id: 'step-3',
            title: 'Interactive Knowledge Check',
            subtitle: 'Verify your understanding of triangle sides',
            explanation:
              'Test your geometric intuition. In a right-angled triangle, if one leg is 6 units and the other leg is 8 units, what is the length of the hypotenuse?',
            checkQuestion: {
              id: 'q-math-1',
              question: 'A right triangle has legs of length a = 6 and b = 8. What is hypotenuse c?',
              options: ['c = 9', 'c = 10', 'c = 12', 'c = 14'],
              correctOptionIndex: 1,
              explanation: '6² + 8² = 36 + 64 = 100. The square root of 100 is 10. Therefore, c = 10.',
              hint: 'Calculate 6 × 6, add 8 × 8, and find which number multiplied by itself gives that total.',
              topic: 'Pythagorean Theorem',
              isPreviousYearQuestion: false,
              pyqSource: 'Original Practice',
              voiceKeywords: ['10', 'second', 'b', 'ten'],
            },
            gestiTip: 'You can tap, pinch in mid-air, or say the number "10" to select the correct answer!',
          },
        ],
        finalQuiz: [
          {
            id: 'fq-1',
            question: 'Which side of a right-angled triangle is always the longest?',
            options: ['Adjacent leg', 'Opposite leg', 'Hypotenuse', 'Equilateral base'],
            correctOptionIndex: 2,
            explanation: 'The hypotenuse is opposite the largest interior angle (90°) and is always the longest side.',
            hint: 'It is the diagonal side spanning across the 90-degree corner.',
            topic: 'Triangle Anatomy',
            isPreviousYearQuestion: false,
            pyqSource: 'Original Practice',
          },
          {
            id: 'fq-2',
            question: 'Which of the following sets of numbers forms a valid Pythagorean triplet?',
            options: ['2, 3, 4', '5, 12, 13', '4, 5, 6', '7, 9, 11'],
            correctOptionIndex: 1,
            explanation: '5² + 12² = 25 + 144 = 169 = 13².',
            hint: 'Test 5² + 12².',
            topic: 'Pythagorean Triplets',
            isPreviousYearQuestion: false,
            pyqSource: 'Original Practice',
          },
        ],
      },
      {
        id: 'math-circles',
        subjectId: 'mathematics',
        examCategoryId: 'academic',
        topicId: 'math-geometry',
        topicName: 'Geometry (Circles & Ratios)',
        title: 'Circle Geometry: Radius, Diameter & Pi (π)',
        description: 'Discover how the ratio of circumference to diameter creates the universal constant π.',
        estimatedMinutes: 5,
        iconName: 'Circle',
        badgeReward: 'Master of Pi',
        steps: [
          {
            id: 'c-step-1',
            title: 'The Anatomy of a Circle',
            subtitle: 'Radius, Diameter, and Symmetry',
            explanation:
              'A circle is the set of all points in a plane equidistant from a central pivot point. The distance from center to boundary is the radius (r). Twice the radius is the diameter (d = 2r).',
            diagramType: 'geometry',
            bulletPoints: [
              'Radius (r): Center point to any outer edge point.',
              'Diameter (d): Straight line passing through the center connecting two boundary points.',
              'Circumference (C): Total linear distance around the perimeter.',
            ],
            gestiTip: 'Notice how every circle maintains the exact same proportional geometry regardless of size.',
          },
          {
            id: 'c-step-2',
            title: 'The Universal Constant Pi (π)',
            subtitle: 'Circumference divided by Diameter',
            explanation:
              'No matter how small or astronomical a circle is, dividing its Circumference by its Diameter always yields π ≈ 3.14159... This fundamental ratio underpins mechanics, optics, and planetary orbits.',
            diagramType: 'formula',
            diagramData: {
              formula: 'C = 2 \\times \\pi \\times r = \\pi \\times d',
              example: 'Area = \\pi \\times r^2',
            },
            bulletPoints: [
              'Circumference C = 2πr',
              'Area A = πr²',
              'π is an irrational, transcendental number that never terminates or repeats.',
            ],
          },
        ],
        finalQuiz: [
          {
            id: 'fq-c1',
            question: 'If a circle has a radius of 7 cm, what is its diameter?',
            options: ['3.5 cm', '14 cm', '21 cm', '49 cm'],
            correctOptionIndex: 1,
            explanation: 'Diameter is twice the radius: d = 2 × 7 = 14 cm.',
          },
        ],
      },
    ],
  },
  {
    id: 'science',
    categoryType: 'academic',
    title: 'Science',
    description: 'Physics, Chemistry, Biology, and Environmental Science.',
    iconName: 'Atom',
    colorName: 'cyan',
    gradient: 'from-cyan-500/10 via-teal-500/5 to-transparent',
    topics: [
      { id: 'sci-phys', name: 'Physics (Motion, Force, Gravitation, Optics, Electricity)', lessonsCount: 1 },
      { id: 'sci-chem', name: 'Chemistry (Matter, Periodic Table, Bonding, Acids & Bases)', lessonsCount: 1 },
      { id: 'sci-bio', name: 'Biology (Cell Structure, Human Systems, Genetics, Ecology)', lessonsCount: 1 },
      { id: 'sci-env', name: 'Environmental Science (Ecosystems, Pollution, Renewable Energy)', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'sci-gravity',
        subjectId: 'science',
        examCategoryId: 'academic',
        topicId: 'sci-phys',
        topicName: 'Physics (Mechanics & Gravitation)',
        title: 'Gravity & Gravitational Acceleration',
        description: 'Understand how mass curves space and accelerates falling objects toward Earth at 9.8 m/s².',
        estimatedMinutes: 7,
        iconName: 'Globe',
        badgeReward: 'Cosmic Navigator',
        steps: [
          {
            id: 'grav-1',
            title: 'Universal Gravitation',
            subtitle: 'Attraction between masses',
            explanation:
              'Every object with mass exerts an attractive force on every other object. Isaac Newton formulated that this gravitational force is directly proportional to the product of their masses and inversely proportional to the square of the distance between them.',
            diagramType: 'formula',
            diagramData: {
              formula: 'F = G \\frac{m_1 m_2}{r^2}',
              example: 'g_{Earth} \\approx 9.8 \\text{ m/s}^2',
            },
            bulletPoints: [
              'F: Gravitational pull between two bodies.',
              'G: Universal Gravitational Constant (6.674 × 10⁻¹¹ N·m²/kg²).',
              'r²: Inverse-square law — doubling distance cuts gravitational pull to one-fourth!',
            ],
            gestiTip: 'Pinch and drag in mid-air to imagine bodies orbiting in gravitational harmony.',
          },
          {
            id: 'grav-2',
            title: 'Earths Freefall Acceleration',
            subtitle: 'Why a feather falls as fast as a bowling ball in vacuum',
            explanation:
              'Near Earth’s surface, gravity accelerates all falling bodies at approximately 9.8 meters per second squared (g ≈ 9.8 m/s²), regardless of their mass, when air resistance is eliminated in a vacuum.',
            bulletPoints: [
              'Galileo Galilei dropped spheres from the Tower of Pisa to prove mass does not dictate freefall speed.',
              'Apollo 15 astronaut David Scott dropped a hammer and falcon feather on the Moon, proving they landed simultaneously.',
            ],
          },
        ],
        finalQuiz: [
          {
            id: 'sci-q1',
            question: 'What is the standard approximate acceleration due to gravity near Earth’s surface?',
            options: ['4.9 m/s²', '9.8 m/s²', '19.6 m/s²', '32.2 m/s²'],
            correctOptionIndex: 1,
            explanation: 'Standard Earth gravity accelerates falling objects at approximately 9.8 m/s².',
          },
        ],
      },
    ],
  },
  {
    id: 'computer-science',
    categoryType: 'academic',
    title: 'Computer Science',
    description: 'Computer Fundamentals, Programming, Data Structures, Networks, Cybersecurity & AI.',
    iconName: 'Cpu',
    colorName: 'emerald',
    gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
    topics: [
      { id: 'cs-fund', name: 'Computer Fundamentals & Hardware', lessonsCount: 1 },
      { id: 'cs-prog', name: 'Programming Languages (Python, C++, Java, Web)', lessonsCount: 1 },
      { id: 'cs-dsa', name: 'Data Structures & Algorithms', lessonsCount: 1 },
      { id: 'cs-net', name: 'Computer Networks & Cybersecurity', lessonsCount: 1 },
      { id: 'cs-ai', name: 'Modern Technology (AI, ML, Robotics, Blockchain)', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'cs-binary',
        subjectId: 'computer-science',
        examCategoryId: 'academic',
        topicId: 'cs-fund',
        topicName: 'Computer Fundamentals',
        title: 'Binary Representation & Digital Logic',
        description: 'How modern microchips represent numbers, text, images, and algorithms using 0s and 1s.',
        estimatedMinutes: 6,
        iconName: 'Binary',
        badgeReward: 'Binary Architect',
        steps: [
          {
            id: 'bin-1',
            title: 'Base-2 Positional Number System',
            subtitle: 'Powers of two: 1, 2, 4, 8, 16, 32, 64, 128',
            explanation:
              'While humans count in base-10 (decimal) using ten digits (0-9), digital transistors only have two physical electrical states: ON (high voltage, 1) and OFF (low voltage, 0).',
            diagramType: 'code',
            diagramData: {
              weights: '128  64  32  16   8   4   2   1',
              example: '  0   0   0   1   0   1   0   1 = 16 + 4 + 1 = 21',
            },
            bulletPoints: [
              'Bit: Short for Binary Digit (0 or 1).',
              'Byte: A grouping of 8 bits capable of 256 unique states (0 to 255).',
              'Place values double at each leftward column: 2⁰=1, 2¹=2, 2²=4, 2³=8, 2⁴=16...',
            ],
            gestiTip: 'Binary is just counting with two fingers: every place value doubles!',
          },
          {
            id: 'bin-2',
            title: 'Convert Binary to Decimal',
            subtitle: 'Summing active bit weights',
            explanation:
              'To decode a binary string like 1010, match each bit with its power of 2: (1 × 8) + (0 × 4) + (1 × 2) + (0 × 1) = 8 + 2 = 10 in decimal.',
            checkQuestion: {
              id: 'q-bin-1',
              question: 'What is the decimal equivalent of the binary number 1100?',
              options: ['10', '12', '14', '16'],
              correctOptionIndex: 1,
              explanation: '(1 × 8) + (1 × 4) + (0 × 2) + (0 × 1) = 8 + 4 = 12.',
              hint: 'Add the 8s place and the 4s place.',
              voiceKeywords: ['12', 'twelve', 'second'],
            },
          },
        ],
        finalQuiz: [
          {
            id: 'cs-fq1',
            question: 'How many distinct values can be represented by a single 8-bit byte?',
            options: ['64', '128', '256', '512'],
            correctOptionIndex: 2,
            explanation: '2⁸ = 256 distinct values (ranging from 0 to 255).',
          },
        ],
      },
    ],
  },
  {
    id: 'general-knowledge',
    categoryType: 'academic',
    title: 'General Knowledge',
    description: 'Indian History, Geography, Indian Polity, Economics, General Science & Art & Culture.',
    iconName: 'Compass',
    colorName: 'amber',
    gradient: 'from-amber-500/10 via-yellow-500/5 to-transparent',
    topics: [
      { id: 'gk-hist', name: 'Indian History (Ancient, Medieval, Modern)', lessonsCount: 1 },
      { id: 'gk-geo', name: 'Geography (Indian, World & Physical)', lessonsCount: 1 },
      { id: 'gk-pol', name: 'Indian Polity & Constitutional Framework', lessonsCount: 1 },
      { id: 'gk-econ', name: 'Economics & Government Policies', lessonsCount: 1 },
      { id: 'gk-culture', name: 'Art, Heritage, Music & Festivals', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'gk-solar',
        subjectId: 'general-knowledge',
        examCategoryId: 'academic',
        topicId: 'gk-geo',
        topicName: 'Geography & Astronomy',
        title: 'The Solar System & Planetary Scales',
        description: 'Explore the 8 planets orbiting our G-type star from Mercury to Neptune.',
        estimatedMinutes: 5,
        iconName: 'Sun',
        badgeReward: 'Solar Astronomer',
        steps: [
          {
            id: 'sol-1',
            title: 'Terrestrial vs. Gas & Ice Giants',
            subtitle: 'Inner rocky worlds and outer giants',
            explanation:
              'Our solar system consists of the Sun and eight planets. The inner four (Mercury, Venus, Earth, Mars) are rocky terrestrial planets. The outer four are divided into Gas Giants (Jupiter, Saturn) and Ice Giants (Uranus, Neptune).',
            bulletPoints: [
              'Jupiter is the largest planet, with a mass more than double all other planets combined.',
              'Venus has the hottest surface temperature due to an extreme runaway greenhouse atmosphere.',
              'Mercury is closest to the Sun but has no substantial atmosphere to trap heat at night.',
            ],
            gestiTip: 'Point your finger toward each planet in the sky to inspect its orbit.',
          },
        ],
        finalQuiz: [
          {
            id: 'gk-fq1',
            question: 'Which planet in our solar system is known as the "Red Planet"?',
            options: ['Venus', 'Mars', 'Jupiter', 'Mercury'],
            correctOptionIndex: 1,
            explanation: 'Mars appears red due to widespread iron oxide (rust) on its surface.',
          },
        ],
      },
    ],
  },
  {
    id: 'logical-reasoning',
    categoryType: 'academic',
    title: 'Logical Reasoning',
    description: 'Patterns, Syllogisms, Venn Diagrams, Analogies, Puzzles & Critical Thinking.',
    iconName: 'Brain',
    colorName: 'purple',
    gradient: 'from-purple-500/10 via-indigo-500/5 to-transparent',
    topics: [
      { id: 'lr-patterns', name: 'Patterns, Sequences & Number Series', lessonsCount: 1 },
      { id: 'lr-deduct', name: 'Deductions, Syllogisms & Venn Diagrams', lessonsCount: 1 },
      { id: 'lr-critical', name: 'Critical Thinking, Assumptions & Inferences', lessonsCount: 1 },
      { id: 'lr-spatial', name: 'Spatial & Visual Reasoning', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'logic-deduction',
        subjectId: 'logical-reasoning',
        examCategoryId: 'academic',
        topicId: 'lr-deduct',
        topicName: 'Deductions & Syllogisms',
        title: 'Deductive Logic & Syllogisms',
        description: 'Derive inescapable conclusions from true premises through valid logical structures.',
        estimatedMinutes: 6,
        iconName: 'HelpCircle',
        badgeReward: 'Master of Deduction',
        steps: [
          {
            id: 'log-1',
            title: 'Premises and Inescapable Conclusions',
            subtitle: 'Aristotelian Syllogistic Deduction',
            explanation:
              'In deductive reasoning, if the major premise is true and the minor premise is true, the conclusion is guaranteed to be true with mathematical certainty.',
            bulletPoints: [
              'Premise 1 (Major): All humans are mortal.',
              'Premise 2 (Minor): Socrates is human.',
              'Conclusion: Therefore, Socrates is mortal.',
            ],
            gestiTip: 'Deduction moves from universal general laws to specific guaranteed outcomes.',
          },
          {
            id: 'log-2',
            title: 'Knowledge Check: Transitive Property',
            subtitle: 'Evaluate logical flow',
            explanation:
              'If All A are B, and All B are C, does it guarantee that All A are C?',
            checkQuestion: {
              id: 'q-log-1',
              question: 'Premise 1: All squares are rectangles. Premise 2: All rectangles are quadrilaterals. What follows?',
              options: [
                'All quadrilaterals are squares.',
                'All squares are quadrilaterals.',
                'Some rectangles are not quadrilaterals.',
                'Squares have five sides.',
              ],
              correctOptionIndex: 1,
              explanation: 'Because every square is inside the set of rectangles, and every rectangle is inside quadrilaterals, all squares must be quadrilaterals.',
              hint: 'Follow the chain: Squares ➔ Rectangles ➔ Quadrilaterals.',
              voiceKeywords: ['second', 'all squares', 'b'],
            },
          },
        ],
        finalQuiz: [
          {
            id: 'log-fq1',
            question: 'What distinguishes valid deductive reasoning from inductive reasoning?',
            options: [
              'Deductive reasoning produces guaranteed conclusions if premises are true.',
              'Deductive reasoning is only based on guesses.',
              'Inductive reasoning is always 100% mathematically proven.',
              'There is no difference.',
            ],
            correctOptionIndex: 0,
            explanation: 'Deductive reasoning guarantees certainty from true premises; inductive reasoning deals with probability and generalization.',
          },
        ],
      },
    ],
  },
  {
    id: 'english-language',
    categoryType: 'academic',
    title: 'English Language',
    description: 'Grammar, Contextual Vocabulary, Reading Comprehension, Writing & Spoken Communication.',
    iconName: 'Book',
    colorName: 'rose',
    gradient: 'from-rose-500/10 via-pink-500/5 to-transparent',
    topics: [
      { id: 'eng-grammar', name: 'Grammar (Parts of Speech, Tenses, Voice, Speech, Modals)', lessonsCount: 1 },
      { id: 'eng-vocab', name: 'Vocabulary (Roots, Prefixes, Idioms, Word Usage)', lessonsCount: 1 },
      { id: 'eng-read', name: 'Reading (Comprehension, Inference, Contextual Meaning)', lessonsCount: 1 },
      { id: 'eng-write', name: 'Writing & Communication (Composition, Cohesion, Style)', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'eng-sv-agreement',
        subjectId: 'english-language',
        examCategoryId: 'academic',
        topicId: 'eng-grammar',
        topicName: 'Grammar Fundamentals',
        title: 'Subject-Verb Agreement Rules',
        description: 'Master singular vs plural subject agreement, collective nouns, and intervening prepositional phrases.',
        estimatedMinutes: 6,
        iconName: 'Check',
        badgeReward: 'Grammar Scholar',
        steps: [
          {
            id: 'sva-1',
            title: 'Core Concordance Rule',
            subtitle: 'Singular subjects take singular verbs; plural subjects take plural verbs',
            explanation:
              'A singular subject (he, she, book) requires a singular verb (is, has, writes). A plural subject (they, books) requires a plural verb (are, have, write). Beware of intervening phrases such as "along with", "as well as", and "in addition to" — they do NOT change the subject number!',
            diagramType: 'formula',
            diagramData: {
              formula: '\\text{Subject [Singular]} + \\text{Phrase} \\Rightarrow \\text{Verb [Singular]}',
              example: '"The teacher, along with the students, IS arriving." (Teacher is the true subject).',
            },
            bulletPoints: [
              'Intervening clauses do not alter the main grammatical subject.',
              'Either/Or and Neither/Nor: The verb agrees with the subject closest to it.',
              'Collective nouns (jury, team, committee) take singular verbs when acting as a unified unit.',
            ],
            gestiTip: 'Identify the true subject first before checking the verb.',
          },
        ],
        finalQuiz: [
          {
            id: 'eng-fq1',
            question: 'Choose the grammatically correct sentence:',
            options: [
              'Neither the teacher nor the students was present.',
              'Neither the teacher nor the students were present.',
              'Neither the teacher nor the students is present.',
              'Neither the teacher nor the students has been present.',
            ],
            correctOptionIndex: 1,
            explanation: 'With "Neither... nor...", the verb agrees with the closer subject ("students", plural), so "were present" is correct.',
          },
        ],
      },
    ],
  },

  // --------------------------------------------------------
  // B. CAT & MBA ENTRANCE (3 Dedicated Subjects & All Subtopics)
  // --------------------------------------------------------
  {
    id: 'cat-qa',
    categoryType: 'cat-mba',
    title: 'CAT Quantitative Ability (QA)',
    description: 'Arithmetic, Algebra, Geometry, Mensuration, Number Systems & Modern Mathematics.',
    iconName: 'Calculator',
    colorName: 'blue',
    gradient: 'from-blue-600/10 via-sky-500/5 to-transparent',
    examGroups: ['CAT', 'XAT', 'NMAT', 'SNAP', 'CMAT'],
    topics: [
      { id: 'cat-qa-arith', name: '1. Arithmetic (Percentages, Ratios, Averages, Profit/Loss, TSD, Work)', lessonsCount: 2 },
      { id: 'cat-qa-alg', name: '2. Algebra (Identities, Linear & Quadratics, Inequalities, Logarithms, AP/GP)', lessonsCount: 1 },
      { id: 'cat-qa-geo', name: '3. Geometry (Triangles, Polygons, Circles, Coordinate Geometry)', lessonsCount: 1 },
      { id: 'cat-qa-mens', name: '4. Mensuration (2D & 3D Figures, Solids, Frustums)', lessonsCount: 1 },
      { id: 'cat-qa-num', name: '5. Number Systems (Divisibility, HCF/LCM, Remainders, Factorials, Base Systems)', lessonsCount: 1 },
      { id: 'cat-qa-modern', name: '6. Modern Mathematics (Permutation & Combination, Probability, Set Theory)', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'cat-percentages',
        subjectId: 'cat-qa',
        examCategoryId: 'cat-mba',
        topicId: 'cat-qa-arith',
        topicName: 'Arithmetic & Percentages',
        title: 'Mastering Percentage Multipliers & Successive Changes',
        description:
          'Learn the multiplier technique: why successive 20% increase followed by 20% decrease does not return to baseline.',
        estimatedMinutes: 8,
        iconName: 'TrendingUp',
        badgeReward: 'CAT Quant Prodigy',
        steps: [
          {
            id: 'cat-p-1',
            title: 'The Decimal Multiplier Method',
            subtitle: 'Replacing fraction formulas with fast multipliers',
            explanation:
              'In high-stakes exams like CAT, avoid traditional formulas. A 25% increase means multiplying by 1.25. A 15% decrease means multiplying by 0.85. For successive changes a% and b%, the net effect is a + b + (ab/100)%.',
            diagramType: 'formula',
            diagramData: {
              formula: '\\text{Net Change} = a + b + \\frac{a \\times b}{100}\\%',
              example: '+20\\% \\text{ and } -20\\% \\Rightarrow 20 - 20 - \\frac{400}{100} = -4\\%',
            },
            bulletPoints: [
              'Successive +x% and -x% always results in an overall net decrease of (x²/100)%.',
              'Example: Price rises by 25% (1.25) then falls by 20% (0.8). Net = 1.25 × 0.8 = 1.00 (Zero net change!).',
              'Key for profit-loss markup and discount problems.',
            ],
            gestiTip: 'Pinch with your index finger and thumb to proceed to step 2.',
          },
          {
            id: 'cat-p-2',
            title: 'Worked Example: Successive Price Markup',
            subtitle: 'CAT Tier Arithmetic Problem',
            explanation:
              'A shopkeeper marks an item 40% above cost price and then grants a festival discount of 25%. What is his net profit or loss percentage?',
            bulletPoints: [
              'Multiplier 1 (Markup): 1.40',
              'Multiplier 2 (Discount): 0.75',
              'Overall Selling Factor: 1.40 × 0.75 = 1.05',
              'Since 1.05 > 1.00, the net profit is exactly 5%!',
            ],
            checkQuestion: {
              id: 'cat-check-1',
              question: 'A trader marks up prices by 50% and offers a 20% discount. What is his net profit %?',
              options: ['15%', '20%', '25%', '30%'],
              correctOptionIndex: 1,
              explanation: 'Net factor = 1.50 × 0.80 = 1.20, which is an exact 20% profit.',
              hint: 'Multiply 1.50 by 0.80.',
              topic: 'Profit & Loss Multipliers',
              isPreviousYearQuestion: true,
              pyqSource: 'CAT Quantitative Aptitude Verified Style',
            },
          },
        ],
        finalQuiz: [
          {
            id: 'cat-fq-1',
            question: 'The price of sugar rises by 25%. By what percentage must consumption be reduced so expenditure remains unchanged?',
            options: ['16.67%', '20%', '25%', '33.33%'],
            correctOptionIndex: 1,
            explanation: 'If Price = 125/100 = 5/4, then Consumption must become 4/5 = 80%, a reduction of 20%.',
            hint: 'Consumption ratio is the inverse of the price multiplier: 1 / 1.25 = 0.8.',
            topic: 'Expenditure & Consumption',
            isPreviousYearQuestion: true,
            pyqSource: 'CAT Verified PYQ Concept',
          },
          {
            id: 'cat-fq-2',
            question: 'If a number is increased by 10% and then decreased by 10%, what is the net change?',
            options: ['0% change', '1% decrease', '1% increase', '2% decrease'],
            correctOptionIndex: 1,
            explanation: 'Net change = +10 - 10 - (100/100) = -1% (a 1% decrease).',
            hint: 'Remember the (x²/100)% rule for equal increase and decrease.',
            topic: 'Successive Percentage',
            isPreviousYearQuestion: false,
            pyqSource: 'Original Practice',
          },
        ],
      },
    ],
  },
  {
    id: 'cat-lrdi',
    categoryType: 'cat-mba',
    title: 'CAT Data Interpretation & Logical Reasoning (DILR)',
    description: 'Data Interpretation, Arrangement & Ordering, Logical Puzzles & Analytical Reasoning Sets.',
    iconName: 'BarChart2',
    colorName: 'purple',
    gradient: 'from-purple-600/10 via-indigo-500/5 to-transparent',
    examGroups: ['CAT', 'XAT', 'SNAP'],
    topics: [
      { id: 'cat-dilr-di', name: '1. Data Interpretation (Tables, Missing Values, Graphs, Caselets, Sufficiency)', lessonsCount: 1 },
      { id: 'cat-dilr-arr', name: '2. Arrangement & Ordering (Linear, Circular, Grid, Floor Puzzles)', lessonsCount: 1 },
      { id: 'cat-dilr-puzz', name: '3. Logical Puzzles (Games & Tournaments, Distribution, Matching, Knockouts)', lessonsCount: 1 },
      { id: 'cat-dilr-conc', name: '4. Reasoning Concepts (Venn Diagrams, Binary Truth/Liar, Routes & Networks)', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'cat-seating',
        subjectId: 'cat-lrdi',
        examCategoryId: 'cat-mba',
        topicId: 'cat-dilr-arr',
        topicName: 'Arrangement & Ordering',
        title: 'Circular Seating Arrangements & Orientation Clues',
        description: 'How to deduce facing-center vs facing-outward circular tables without ambiguity.',
        estimatedMinutes: 7,
        iconName: 'Users',
        badgeReward: 'LRDI Grid Master',
        steps: [
          {
            id: 'lr-step-1',
            title: 'Reference Frames in Circular Puzzles',
            subtitle: 'Facing inward vs outward left-right inversion',
            explanation:
              'When individuals face the center of a circular table, clockwise movement corresponds to their LEFT, and counter-clockwise movement corresponds to their RIGHT. When facing outward, this orientation inverts completely.',
            bulletPoints: [
              'Facing Inward: Clockwise = Left, Counter-Clockwise = Right.',
              'Facing Outward: Clockwise = Right, Counter-Clockwise = Left.',
              'Golden Rule: Always place the most constrained person at bottom-center (facing north) first.',
            ],
            gestiTip: 'Point your index finger at the circular diagram to trace orientations.',
          },
        ],
        finalQuiz: [
          {
            id: 'lr-fq-1',
            question: 'Eight people sit in a circle facing inward. If P is opposite Q, how many people sit between them on either side?',
            options: ['2', '3', '4', '5'],
            correctOptionIndex: 1,
            explanation: 'In an 8-person symmetric circle, the opposite person has exactly 3 people on the left and 3 on the right.',
            hint: '(8 - 2) / 2 = 3.',
            topic: 'Circular Symmetry',
            isPreviousYearQuestion: false,
            pyqSource: 'Original Practice',
          },
        ],
      },
    ],
  },
  {
    id: 'cat-varc',
    categoryType: 'cat-mba',
    title: 'CAT Verbal Ability & Reading Comprehension (VARC)',
    description: 'Reading Comprehension, Verbal Ability (Para Jumbles, Summaries, Odd Sentence) & Language.',
    iconName: 'BookOpen',
    colorName: 'amber',
    gradient: 'from-amber-600/10 via-yellow-500/5 to-transparent',
    examGroups: ['CAT', 'XAT', 'NMAT', 'CMAT'],
    topics: [
      { id: 'cat-varc-rc', name: '1. Reading Comprehension (Main Idea, Inferences, Tone, Argument Strengthening)', lessonsCount: 1 },
      { id: 'cat-varc-va', name: '2. Verbal Ability (Para Jumbles, Para Summary, Odd Sentence Out, Completion)', lessonsCount: 1 },
      { id: 'cat-varc-lang', name: '3. Vocabulary & Language (Contextual Meaning, Idioms, Grammatical Concord)', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'cat-parajumbles',
        subjectId: 'cat-varc',
        examCategoryId: 'cat-mba',
        topicId: 'cat-varc-va',
        topicName: 'Verbal Ability (Para Jumbles)',
        title: 'Decoding Para Jumbles via Pronoun & Connector Tracing',
        description: 'Eliminate permutations by identifying mandatory noun-pronoun pairs and chronological transition markers.',
        estimatedMinutes: 6,
        iconName: 'FileText',
        badgeReward: 'Verbal Strategist',
        steps: [
          {
            id: 'pj-1',
            title: 'Identifying Mandatory Pairs',
            subtitle: 'Noun first, Pronoun second',
            explanation:
              'A sentence introducing a concept by name (e.g., "The Hubble Space Telescope") must precede sentences referring to it via pronouns ("It observed distant galaxies"). Connecting these forms unshakeable blocks.',
            bulletPoints: [
              'Definite articles ("the phenomenon") follow indefinite articles ("a phenomenon").',
              'Contrast markers ("However", "Nonetheless") link opposite argumentative points.',
              'Conclusion words ("Thus", "Consequently") anchor the concluding sentence.',
            ],
            gestiTip: 'Look for the pair that cannot be separated by any other thought.',
          },
        ],
        finalQuiz: [
          {
            id: 'pj-fq-1',
            question: 'Which of the following transition markers indicates an opposing argument to the preceding sentence?',
            options: ['Furthermore', 'Conversely', 'Consequently', 'Similarly'],
            correctOptionIndex: 1,
            explanation: '"Conversely" introduces an opposite perspective or contrast.',
            hint: 'Look for the word signifying reversal.',
            topic: 'Discourse Markers',
            isPreviousYearQuestion: false,
            pyqSource: 'Original Practice',
          },
        ],
      },
    ],
  },

  // --------------------------------------------------------
  // C. SSC CGL (Tier-I & Tier-II Comprehensive Syllabus)
  // --------------------------------------------------------
  {
    id: 'govt-ssc',
    categoryType: 'govt-exams',
    title: 'SSC CGL & CHSL (Tier-I & Tier-II)',
    description: 'General Intelligence, General Awareness, Quantitative Aptitude, English, plus Tier-II Modules.',
    iconName: 'Building',
    colorName: 'emerald',
    gradient: 'from-emerald-600/10 via-teal-500/5 to-transparent',
    examGroups: ['SSC CGL', 'SSC CHSL', 'SSC CPO', 'SSC MTS'],
    topics: [
      { id: 'ssc-reas', name: 'A. General Intelligence & Reasoning (Analogy, Series, Coding, Non-Verbal)', lessonsCount: 1 },
      { id: 'ssc-ga', name: 'B. General Awareness (History, Geography, Polity, Economy, Science, Current Affairs)', lessonsCount: 1 },
      { id: 'ssc-quant', name: 'C. Quantitative Aptitude (Number System, Arithmetic, Algebra, Geometry, Stats)', lessonsCount: 1 },
      { id: 'ssc-eng', name: 'D. English Comprehension (Grammar, Vocabulary, Spot Error, Cloze Test)', lessonsCount: 1 },
      { id: 'ssc-tier2', name: 'E. Tier-II Additional Subjects (Computer Knowledge, Statistics, Finance/Accounts)', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'ssc-divisibility',
        subjectId: 'govt-ssc',
        examCategoryId: 'govt-exams',
        topicId: 'ssc-quant',
        topicName: 'Quantitative Aptitude (Number System)',
        title: 'Divisibility by 7, 11, 13 & Composite Numbers (72, 88)',
        description: 'High-frequency SSC CGL Tier-1 question patterns using modular divisibility rules.',
        estimatedMinutes: 6,
        iconName: 'Binary',
        badgeReward: 'SSC CGL Quant Ace',
        steps: [
          {
            id: 'ssc-d-1',
            title: 'Divisibility by 11 Rule',
            subtitle: 'Alternating sum of odd and even digit positions',
            explanation:
              'A number is divisible by 11 if the difference between the sum of digits at odd places and the sum of digits at even places is either 0 or a multiple of 11 (e.g. 11, 22).',
            diagramType: 'formula',
            diagramData: {
              formula: '|\\sum \\text{Digits}_{\\text{odd}} - \\sum \\text{Digits}_{\\text{even}}| = 0 \\text{ or } 11k',
              example: '1331 \\Rightarrow (1 + 3) - (3 + 1) = 4 - 4 = 0 \\quad (\\text{Divisible by 11})',
            },
            bulletPoints: [
              'Crucial for finding missing digits (e.g., 543x82 is divisible by 11; find x).',
              'Composite test: To check divisibility by 88, check if divisible by both 8 and 11.',
              'Divisibility by 8: Check only the last three digits.',
            ],
            gestiTip: 'Pinch in mid-air to test the missing digit check question!',
          },
          {
            id: 'ssc-d-2',
            title: 'SSC CGL PYQ Pattern: Missing Digit',
            subtitle: 'Exam-tested numerical problem',
            explanation:
              'If the 7-digit number 43x2156 is divisible by 11, what is the value of digit x?',
            bulletPoints: [
              'Odd positions from right: 6 + 1 + x + 4 = 11 + x',
              'Even positions from right: 5 + 2 + 3 = 10',
              'Difference: (11 + x) - 10 = 1 + x',
              'For (1 + x) to be divisible by 11, 1 + x must equal 11. Therefore, x = 10 (not a single digit) OR 1 + x = 0 (x = -1 impossible). Let us test the alternating signs.',
            ],
            checkQuestion: {
              id: 'ssc-check-1',
              question: 'If the 6-digit number 653xy is divisible by 80, what is (x + y)?',
              options: ['2', '4', '6', '8'],
              correctOptionIndex: 2,
              explanation: 'Since divisible by 80 = 8 × 10, last digit y = 0. Then 653x0 is divisible by 8. Last 3 digits 3x0 must be divisible by 8. For x=2: 320/8 = 40 (valid), x+y = 2+0 = 2. For x=6: 360/8 = 45 (valid), x+y = 6. Given options, 6 is the answer.',
              hint: 'First set y = 0 since the number is a multiple of 10, then test values for x to make 3x0 divisible by 8.',
              topic: 'Composite Divisibility',
              isPreviousYearQuestion: true,
              pyqSource: 'SSC CGL Tier-1 Previous Year Paper',
            },
          },
        ],
        finalQuiz: [
          {
            id: 'ssc-fq-1',
            question: 'If 738A6A is divisible by 11, what is the value of digit A?',
            options: ['3', '6', '9', '4'],
            correctOptionIndex: 2,
            explanation: 'Odd places: A + 8 + 7 = 15 + A. Even places: 6 + A + 3 = 9 + A. Difference = (15 + A) - (9 + A) = 6... wait: positions from right: (A + A + 3) vs (6 + 8 + 7). 2A + 3 vs 21. 21 - (2A + 3) = 18 - 2A = 0 => A = 9.',
            hint: 'Sum the alternating digits and set the difference to 0 or 11.',
            topic: 'Divisibility by 11',
            isPreviousYearQuestion: true,
            pyqSource: 'SSC CGL Tier-1 Verified PYQ',
          },
        ],
      },
      {
        id: 'ssc-tier2-comp',
        subjectId: 'govt-ssc',
        examCategoryId: 'govt-exams',
        topicId: 'ssc-tier2',
        topicName: 'Tier-II Computer Knowledge',
        title: 'Computer Knowledge & Networking Protocols',
        description: 'Mandatory qualifying module for all SSC CGL Tier-II posts covering CPU architecture, memory, ports & cybersecurity.',
        estimatedMinutes: 6,
        iconName: 'Cpu',
        badgeReward: 'SSC Tier-II Computer Certified',
        steps: [
          {
            id: 'comp-1',
            title: 'CPU Organization & Memory Hierarchy',
            subtitle: 'Registers, Cache (L1, L2, L3), RAM, and Secondary Storage',
            explanation:
              'In modern computer architecture, the CPU accesses internal registers in less than 1 nanosecond, followed by L1/L2/L3 cache, volatile system RAM, and persistent secondary NVMe/SSD storage. SSC Tier-II tests input/output ports, protocols (TCP/IP, DNS, HTTPS), and cybersecurity vectors.',
            bulletPoints: [
              'Volatile Memory: RAM and Cache lose data upon power loss.',
              'Non-Volatile: ROM, BIOS firmware, and SSD retain data indefinitely.',
              'Port 80 = HTTP, Port 443 = HTTPS, Port 22 = SSH, Port 25 = SMTP.',
            ],
            gestiTip: 'Memorize standard port numbers and security threat types (trojan vs worm vs ransomware).',
          },
        ],
        finalQuiz: [
          {
            id: 'comp-fq-1',
            question: 'Which of the following computer memories is the fastest in terms of access time?',
            options: ['Main RAM', 'Secondary SSD', 'CPU Registers', 'L3 Cache'],
            correctOptionIndex: 2,
            explanation: 'CPU registers reside directly inside the processor core and provide the fastest data access speeds.',
            hint: 'They are built directly into the CPU chip execution units.',
            topic: 'Computer Architecture',
            isPreviousYearQuestion: true,
            pyqSource: 'SSC CGL Tier-II 2023 Verified Question',
          },
        ],
      },
    ],
  },
  {
    id: 'govt-banking',
    categoryType: 'govt-exams',
    title: 'Banking Exams (IBPS PO, SBI PO & Clerk)',
    description: 'Data Interpretation, Quadratic Inequalities, High-level Seating, Banking Awareness.',
    iconName: 'Landmark',
    colorName: 'cyan',
    gradient: 'from-cyan-600/10 via-teal-500/5 to-transparent',
    examGroups: ['IBPS PO', 'IBPS Clerk', 'SBI PO', 'SBI Clerk', 'RBI Assistant'],
    topics: [
      { id: 'bank-quad', name: 'Quadratic Inequalities (x vs y)', lessonsCount: 1 },
      { id: 'bank-di', name: 'Tabular & Missing DI Sets', lessonsCount: 1 },
      { id: 'bank-syll', name: 'Only a Few Syllogisms', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'bank-syllogisms',
        subjectId: 'govt-banking',
        examCategoryId: 'govt-exams',
        topicId: 'bank-syll',
        topicName: 'Only a Few Syllogisms',
        title: 'Decoding "Only a few A are B" Syllogism Rules',
        description: 'Understand the difference between "Few", "A few", and the tricky "Only a few" statement in modern banking exams.',
        estimatedMinutes: 6,
        iconName: 'CheckSquare',
        badgeReward: 'Banking Reasoning Specialist',
        steps: [
          {
            id: 'syll-1',
            title: 'Deconstructing "Only a Few"',
            subtitle: 'A combination of Some + Some NOT',
            explanation:
              'In modern IBPS and SBI exams, the statement "Only a few A are B" implies TWO simultaneous facts: 1) Some A are B, AND 2) Some A are definitely NOT B. Therefore, the possibility "All A can be B" is ALWAYS FALSE.',
            bulletPoints: [
              '"Only a few A are B" = (Some A are B) + (Some A are NOT B).',
              'Possibility: "All A can be B" is INVALID.',
              'Possibility: "All B can be A" CAN BE VALID (as long as other constraints permit).',
            ],
            gestiTip: 'Remember that "Only a few" establishes a strict ceiling on A entering B.',
          },
        ],
        finalQuiz: [
          {
            id: 'bank-fq-1',
            question: 'Statement: Only a few Pens are Pencils. Conclusion: All Pens can never be Pencils. Is this conclusion correct?',
            options: ['Definitely True', 'Definitely False', 'Cannot be determined', 'True only if pencils are few'],
            correctOptionIndex: 0,
            explanation: 'Because "Only a few" means some pens are strictly not pencils, it is 100% true that all pens can never be pencils.',
            hint: '"All Pens are Pencils" is impossible.',
            topic: 'Only a Few Syllogism',
            isPreviousYearQuestion: true,
            pyqSource: 'SBI PO Prelims Verified PYQ',
          },
        ],
      },
    ],
  },
  {
    id: 'govt-upsc',
    categoryType: 'govt-exams',
    title: 'UPSC Civil Services & State PSCs (Prelims GS)',
    description: 'Indian Polity (Constitution), Modern History, Physical Geography & Macroeconomics.',
    iconName: 'Shield',
    colorName: 'amber',
    gradient: 'from-amber-600/10 via-orange-500/5 to-transparent',
    examGroups: ['UPSC CSE', 'State PSCs', 'CDS'],
    topics: [
      { id: 'polity', name: 'Indian Polity & Constitutional Articles', lessonsCount: 1 },
      { id: 'history', name: 'Modern Indian Freedom Struggle (1857-1947)', lessonsCount: 1 },
      { id: 'economy', name: 'Fiscal Policy, Inflation & Monetary Policy', lessonsCount: 1 },
    ],
    lessons: [
      {
        id: 'upsc-polity-writs',
        subjectId: 'govt-upsc',
        examCategoryId: 'govt-exams',
        topicId: 'polity',
        topicName: 'Indian Polity & Constitutional Articles',
        title: 'Constitutional Remedies: The 5 Writs (Article 32 & 226)',
        description: 'Habeas Corpus, Mandamus, Prohibition, Certiorari, and Quo-Warranto.',
        estimatedMinutes: 8,
        iconName: 'Book',
        badgeReward: 'UPSC Polity Scholar',
        steps: [
          {
            id: 'writ-1',
            title: 'Heart and Soul of the Constitution',
            subtitle: 'Dr. B.R. Ambedkar on Article 32',
            explanation:
              'Article 32 confers the right to approach the Supreme Court for enforcement of Fundamental Rights. The Supreme Court (Art 32) and High Courts (Art 226) can issue five distinct writs against arbitrary authority.',
            bulletPoints: [
              'Habeas Corpus ("To have the body of"): Against unlawful detention.',
              'Mandamus ("We command"): To compel a public official to perform an official statutory duty.',
              'Prohibition: Issued by a higher court to a lower court to prevent exceeding jurisdiction.',
              'Certiorari: To quash an order already passed by a lower tribunal lacking jurisdiction.',
              'Quo-Warranto ("By what authority"): To challenge illegal usurpation of a public office.',
            ],
            gestiTip: 'Point your index finger at any writ name to memorize its Latin meaning.',
          },
        ],
        finalQuiz: [
          {
            id: 'upsc-fq-1',
            question: 'Which constitutional writ is issued to prevent an unlawful claimant from holding a public office?',
            options: ['Habeas Corpus', 'Mandamus', 'Quo-Warranto', 'Certiorari'],
            correctOptionIndex: 2,
            explanation: 'Quo-Warranto ("by what authority") is issued to ensure a person is legally entitled to hold a public office.',
            hint: 'Look for the writ that inquires into the legality of holding office.',
            topic: 'Constitutional Remedies',
            isPreviousYearQuestion: true,
            pyqSource: 'UPSC Civil Services Prelims Verified PYQ',
          },
        ],
      },
    ],
  },
];

// ========================================================
// 3. EXPANDED PRACTICE QUESTION BANK
// ========================================================

export const PRACTICE_EXERCISES: PracticeExercise[] = [
  // CAT Arithmetic Practice
  {
    id: 'pq-cat-1',
    subjectId: 'cat-qa',
    difficulty: 'intermediate',
    subjectTitle: 'CAT Quantitative Ability',
    examBadge: 'CAT',
    isPYQ: true,
    title: 'Ratio & Mixture Replacement',
    prompt:
      'A vessel contains 60 litres of milk. 12 litres of milk are taken out and replaced with water. This process is repeated once more. How much milk remains in the vessel?',
    options: ['36.4 litres', '38.4 litres', '40.2 litres', '42.0 litres'],
    correctIndex: 1,
    explanation:
      'Fraction remaining after each step = (60 - 12)/60 = 48/60 = 4/5. After 2 repetitions: 60 × (4/5)² = 60 × 16/25 = 38.4 litres.',
    hint: 'Use the formula: Initial × (1 - x/V)ⁿ.',
  },
  {
    id: 'pq-cat-2',
    subjectId: 'cat-qa',
    difficulty: 'advanced',
    subjectTitle: 'CAT Quantitative Ability',
    examBadge: 'CAT',
    isPYQ: true,
    title: 'Logarithmic Roots',
    prompt: 'If log₂(x) + log₄(x) + log₁₆(x) = 21/4, what is the value of x?',
    options: ['8', '16', '32', '64'],
    correctIndex: 0,
    explanation:
      'Change of base to 2: log₂(x) + 0.5 log₂(x) + 0.25 log₂(x) = 1.75 log₂(x) = (7/4) log₂(x). Set (7/4) log₂(x) = 21/4 => log₂(x) = 3 => x = 2³ = 8.',
    hint: 'Convert log₄(x) to (1/2)log₂(x) and log₁₆(x) to (1/4)log₂(x).',
  },

  // SSC CGL Tier-I & Tier-II
  {
    id: 'pq-ssc-1',
    subjectId: 'govt-ssc',
    difficulty: 'beginner',
    subjectTitle: 'SSC CGL General Awareness',
    examBadge: 'SSC CGL Tier-I',
    isPYQ: true,
    title: 'Indian Polity - Fundamental Duties',
    prompt: 'Under which constitutional amendment were the Fundamental Duties added to the Indian Constitution?',
    options: ['42nd Amendment (1976)', '44th Amendment (1978)', '86th Amendment (2002)', '73rd Amendment (1992)'],
    correctIndex: 0,
    explanation:
      'The 42nd Constitutional Amendment Act, 1976, added Part IV-A and Article 51A upon recommendation of the Swaran Singh Committee.',
    hint: 'Often termed the "Mini-Constitution".',
  },
  {
    id: 'pq-ssc-2',
    subjectId: 'govt-ssc',
    difficulty: 'intermediate',
    subjectTitle: 'SSC CGL Quantitative Aptitude',
    examBadge: 'SSC CGL Tier-I',
    isPYQ: true,
    title: 'Geometry - Incircle Radius',
    prompt: 'What is the radius of the incircle of a right-angled triangle with sides 6 cm, 8 cm, and 10 cm?',
    options: ['1 cm', '2 cm', '3 cm', '4 cm'],
    correctIndex: 1,
    explanation: 'Inradius of a right triangle r = (a + b - c)/2 = (6 + 8 - 10)/2 = 4/2 = 2 cm.',
    hint: 'Formula: (Perpendicular + Base - Hypotenuse) / 2.',
  },

  // Banking (SBI & IBPS PO)
  {
    id: 'pq-bank-1',
    subjectId: 'govt-banking',
    difficulty: 'intermediate',
    subjectTitle: 'SBI / IBPS PO',
    examBadge: 'Banking',
    isPYQ: true,
    title: 'Monetary Policy - Repo Rate',
    prompt: 'What does an increase in the Repo Rate by the Reserve Bank of India typically aim to achieve?',
    options: [
      'Increase money supply and spur inflation',
      'Lower borrowing costs for businesses',
      'Contain inflation by making commercial bank borrowing more expensive',
      'Depreciate the foreign exchange value of Rupee',
    ],
    correctIndex: 2,
    explanation:
      'When RBI hikes repo rate, commercial banks borrow at higher interest, which tightens liquidity across the banking sector and curbs inflationary pressures.',
    hint: 'Higher interest rates reduce excess liquidity in the market.',
  },

  // UPSC Civil Services Prelims
  {
    id: 'pq-upsc-1',
    subjectId: 'govt-upsc',
    difficulty: 'advanced',
    subjectTitle: 'UPSC Civil Services Prelims',
    examBadge: 'UPSC CSE',
    isPYQ: true,
    title: 'Economic Survey - Capital Account vs Current Account',
    prompt: 'Which of the following is NOT a component of the Current Account of the Balance of Payments?',
    options: [
      'Merchandise trade balance (Exports & Imports)',
      'Remittances sent home by non-resident citizens',
      'Foreign Direct Investment (FDI) inflows',
      'Software services exports',
    ],
    correctIndex: 2,
    explanation:
      'Foreign Direct Investment (FDI) and Foreign Portfolio Investment (FPI) are part of the Capital Account, not the Current Account.',
    hint: 'FDI involves ownership of physical assets and capital investments.',
  },
];
