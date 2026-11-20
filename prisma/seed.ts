import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('[Seed] Seeding database with initial AiR data...');

  // 1. Seed or find demo user
  const demoUser = await prisma.user.upsert({
    where: { email: 'pilot@air.spatial' },
    update: {},
    create: {
      id: 'demo-user-1',
      name: 'Spatial Explorer',
      email: 'pilot@air.spatial',
      preferences: {
        create: {
          theme: 'blue',
          gestureSensitivity: 1.0,
          soundEnabled: true,
          reducedMotion: false,
        },
      },
    },
  });
  console.log(`[Seed] Seeded User: ${demoUser.name} (${demoUser.id})`);

  // 2. Seed Structured Quizzes across CAT, SSC CGL & Academic categories
  const sampleQuizzes = [
    {
      id: 'quiz-cat-quant-1',
      title: 'CAT Quantitative Ability - Arithmetic & Ratio',
      category: 'cat',
      difficulty: 'intermediate',
      questions: JSON.stringify([
        {
          id: 'q-cat-1',
          question: 'A vessel contains 60 litres of milk. 12 litres of milk are taken out and replaced with water. This process is repeated once more. How much milk remains in the vessel?',
          options: ['36.4 litres', '38.4 litres', '40.2 litres', '42.0 litres'],
          correctOptionIndex: 1,
          explanation: 'Fraction remaining after each step = (60 - 12)/60 = 48/60 = 4/5. After 2 repetitions: 60 × (4/5)² = 60 × 16/25 = 38.4 litres.',
          hint: 'Use the formula: Initial × (1 - x/V)ⁿ.',
          topic: 'Ratios & Mixtures',
        },
        {
          id: 'q-cat-2',
          question: 'If log₂(x) + log₄(x) + log₁₆(x) = 21/4, what is the value of x?',
          options: ['8', '16', '32', '64'],
          correctOptionIndex: 0,
          explanation: 'Change of base: log₂(x) + 0.5log₂(x) + 0.25log₂(x) = (7/4)log₂(x) = 21/4 => log₂(x) = 3 => x = 8.',
          hint: 'Convert log₄(x) to (1/2)log₂(x).',
          topic: 'Logarithms',
        },
      ]),
    },
    {
      id: 'quiz-ssc-polity-1',
      title: 'SSC CGL General Awareness - Indian Polity & Constitution',
      category: 'ssc',
      difficulty: 'beginner',
      questions: JSON.stringify([
        {
          id: 'q-ssc-1',
          question: 'Under which constitutional amendment were the Fundamental Duties added to the Indian Constitution?',
          options: ['42nd Amendment (1976)', '44th Amendment (1978)', '86th Amendment (2002)', '73rd Amendment (1992)'],
          correctOptionIndex: 0,
          explanation: 'The 42nd Constitutional Amendment Act, 1976, added Part IV-A and Article 51A upon recommendation of the Swaran Singh Committee.',
          hint: 'Often termed the "Mini-Constitution".',
          topic: 'Indian Constitution',
        },
        {
          id: 'q-ssc-2',
          question: 'What is the radius of the incircle of a right-angled triangle with sides 6 cm, 8 cm, and 10 cm?',
          options: ['1 cm', '2 cm', '3 cm', '4 cm'],
          correctOptionIndex: 1,
          explanation: 'Inradius of a right triangle r = (a + b - c)/2 = (6 + 8 - 10)/2 = 4/2 = 2 cm.',
          hint: 'Formula: (Perpendicular + Base - Hypotenuse) / 2.',
          topic: 'Geometry Fundamentals',
        },
      ]),
    },
    {
      id: 'quiz-academic-math-1',
      title: 'General Academic - Coordinate Geometry & Algebra',
      category: 'academic',
      difficulty: 'beginner',
      questions: JSON.stringify([
        {
          id: 'q-acad-1',
          question: 'What is the distance between points (0, 0) and (3, 4) in the Cartesian plane?',
          options: ['4', '5', '6', '7'],
          correctOptionIndex: 1,
          explanation: 'Distance = √(3² + 4²) = √(9 + 16) = √25 = 5.',
          hint: 'Pythagorean distance formula: √(Δx² + Δy²).',
          topic: 'Coordinate Geometry',
        },
      ]),
    },
  ];

  for (const q of sampleQuizzes) {
    await prisma.quiz.upsert({
      where: { id: q.id },
      update: {
        title: q.title,
        category: q.category,
        difficulty: q.difficulty,
        questions: q.questions,
      },
      create: q,
    });
  }
  console.log('[Seed] Seeded Structured Quizzes.');

  // 3. Seed default sample calculation history
  const existingCalcs = await prisma.calculatorHistory.count();
  if (existingCalcs === 0) {
    await prisma.calculatorHistory.createMany({
      data: [
        {
          id: 'calc-seed-1',
          userId: demoUser.id,
          expression: '(25 × 4) + 12',
          result: '112',
          interactionMode: 'voice',
          createdAt: new Date(Date.now() - 3600000),
        },
        {
          id: 'calc-seed-2',
          userId: demoUser.id,
          expression: '125 ÷ 5',
          result: '25',
          interactionMode: 'finger',
          createdAt: new Date(Date.now() - 7200000),
        },
      ],
    });
    console.log('[Seed] Seeded initial calculator history.');
  }

  // 4. Seed system achievements (Arcade & General Learning)
  const systemAchievements = [
    {
      id: 'first-blood',
      name: 'Arcade Rookie',
      description: 'Complete your first touchless educational arcade game.',
      criteria: 'first_arcade_game',
    },
    {
      id: 'sharpshooter',
      name: 'Sharpshooter',
      description: 'Score 100% accuracy in any Math Blaster or Pattern Detective run.',
      criteria: 'perfect_accuracy',
    },
    {
      id: 'cosmic-explorer',
      name: 'Cosmic Explorer',
      description: 'Explore celestial bodies in Space Quest 3D with 2 or more stars.',
      criteria: 'space_quest_mastery',
    },
    {
      id: 'speed-demon',
      name: 'Speed Demon',
      description: 'Achieve a high score of 500 or more in any arcade challenge.',
      criteria: 'high_score_500',
    },
    {
      id: 'all-star',
      name: 'Tri-Star Champion',
      description: 'Unlock 3 stars across arcade challenges.',
      criteria: 'three_stars_earned',
    },
    {
      id: 'arcade-all-rounder',
      name: 'Arcade Polymath',
      description: 'Play at least 4 different educational arcade games.',
      criteria: 'arcade_diversity',
    },
    {
      id: 'ach-first-calc',
      name: 'Zero-Touch Mathelete',
      description: 'Successfully performed your first mid-air gesture calculation.',
      criteria: 'first_calculation',
    },
    {
      id: 'ach-airwrite-master',
      name: 'Spatial Calligrapher',
      description: 'Constructed an equation using continuous AirWrite strokes.',
      criteria: 'airwrite_completed',
    },
  ];

  for (const ach of systemAchievements) {
    await prisma.achievement.upsert({
      where: { id: ach.id },
      update: {
        name: ach.name,
        description: ach.description,
        criteria: ach.criteria,
      },
      create: ach,
    });
  }
  console.log(`[Seed] Synced ${systemAchievements.length} system achievements.`);

  console.log('[Seed] Database initialization complete.');
}

main()
  .catch((e) => {
    console.error('[Seed Error]', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
