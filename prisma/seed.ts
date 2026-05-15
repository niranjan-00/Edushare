import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.adminLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.feedback.deleteMany();
  await prisma.groupResource.deleteMany();
  await prisma.groupMessage.deleteMany();
  await prisma.groupMember.deleteMany();
  await prisma.studyGroup.deleteMany();
  await prisma.savedResource.deleteMany();
  await prisma.download.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.resource.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // Create admin user
  const adminPasswordHash = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      email: 'admin@edushare.com',
      passwordHash: adminPasswordHash,
      fullName: 'System Administrator',
      role: 'admin',
      isActive: true,
      isVerified: true,
    },
  });
  console.log(`✅ Created admin user: ${admin.username}`);

  // Create demo student user
  const demoPasswordHash = await bcrypt.hash('demo123', 10);
  const demoStudent = await prisma.user.create({
    data: {
      username: 'demo_student',
      email: 'demo@edushare.com',
      passwordHash: demoPasswordHash,
      fullName: 'Demo Student',
      role: 'student',
      isActive: true,
      isVerified: true,
      bio: 'I love learning and sharing knowledge!',
    },
  });
  console.log(`✅ Created demo student: ${demoStudent.username}`);

  // Create 8 categories
  const categoriesData = [
    { name: 'Computer Science', description: 'Programming, algorithms, and software engineering', icon: 'Monitor', color: '#10B981' },
    { name: 'Mathematics', description: 'Calculus, linear algebra, and statistics', icon: 'Calculator', color: '#6366F1' },
    { name: 'Physics', description: 'Mechanics, thermodynamics, and quantum physics', icon: 'Atom', color: '#F59E0B' },
    { name: 'Literature', description: 'Classic and contemporary literary works', icon: 'BookOpen', color: '#EC4899' },
    { name: 'Business', description: 'Management, marketing, and entrepreneurship', icon: 'Briefcase', color: '#8B5CF6' },
    { name: 'Engineering', description: 'Electrical, mechanical, and civil engineering', icon: 'Wrench', color: '#EF4444' },
    { name: 'Medicine', description: 'Anatomy, pharmacology, and clinical studies', icon: 'Heart', color: '#14B8A6' },
    { name: 'Languages', description: 'English, Spanish, French, and more', icon: 'Globe', color: '#F97316' },
  ];

  const categories = [];
  for (const catData of categoriesData) {
    const category = await prisma.category.create({ data: catData });
    categories.push(category);
  }
  console.log(`✅ Created ${categories.length} categories`);

  // Create 8 sample resources
  const resourcesData = [
    {
      title: 'Introduction to Data Structures',
      description: 'Comprehensive guide covering arrays, linked lists, trees, and graphs with code examples in Python and Java.',
      fileUrl: '/uploads/data-structures-guide.pdf',
      fileType: 'pdf',
      fileSize: 2048000,
      semester: 'Fall 2024',
      subject: 'CS201',
      tags: '["data structures", "algorithms", "python"]',
      status: 'approved',
      categoryId: categories[0].id,
      uploaderId: demoStudent.id,
    },
    {
      title: 'Calculus II - Integration Techniques',
      description: 'Detailed notes on integration methods including substitution, integration by parts, partial fractions, and more.',
      fileUrl: '/uploads/calculus2-integration.pdf',
      fileType: 'pdf',
      fileSize: 1536000,
      semester: 'Spring 2024',
      subject: 'MATH202',
      tags: '["calculus", "integration", "math"]',
      status: 'approved',
      categoryId: categories[1].id,
      uploaderId: demoStudent.id,
    },
    {
      title: 'Quantum Mechanics Fundamentals',
      description: 'Lecture notes covering wave functions, Schrödinger equation, and quantum states with solved problems.',
      fileUrl: '/uploads/quantum-mechanics.pdf',
      fileType: 'pdf',
      fileSize: 3072000,
      semester: 'Fall 2024',
      subject: 'PHYS301',
      tags: '["quantum", "physics", "wave functions"]',
      status: 'approved',
      categoryId: categories[2].id,
      uploaderId: admin.id,
    },
    {
      title: 'Shakespeare Study Guide',
      description: 'Analysis of major Shakespeare works including Hamlet, Macbeth, and Othello with character studies and themes.',
      fileUrl: '/uploads/shakespeare-guide.pdf',
      fileType: 'pdf',
      fileSize: 1024000,
      semester: 'Spring 2024',
      subject: 'LIT101',
      tags: '["shakespeare", "literature", "analysis"]',
      status: 'approved',
      categoryId: categories[3].id,
      uploaderId: demoStudent.id,
    },
    {
      title: 'Marketing Strategy Template',
      description: 'Template and framework for developing comprehensive marketing strategies with case studies.',
      fileUrl: '/uploads/marketing-strategy.docx',
      fileType: 'docx',
      fileSize: 512000,
      semester: 'Fall 2024',
      subject: 'BUS301',
      tags: '["marketing", "strategy", "business"]',
      status: 'approved',
      categoryId: categories[4].id,
      uploaderId: demoStudent.id,
    },
    {
      title: 'Circuit Analysis Handbook',
      description: 'Complete reference for DC and AC circuit analysis with practical examples and laboratory exercises.',
      fileUrl: '/uploads/circuit-analysis.pdf',
      fileType: 'pdf',
      fileSize: 2560000,
      semester: 'Spring 2024',
      subject: 'EE201',
      tags: '["circuits", "engineering", "electronics"]',
      status: 'approved',
      categoryId: categories[5].id,
      uploaderId: admin.id,
    },
    {
      title: 'Human Anatomy Atlas',
      description: 'Visual guide to human anatomy covering all major systems with labeled diagrams and clinical correlations.',
      fileUrl: '/uploads/anatomy-atlas.pdf',
      fileType: 'pdf',
      fileSize: 4096000,
      semester: 'Fall 2024',
      subject: 'MED201',
      tags: '["anatomy", "medicine", "physiology"]',
      status: 'approved',
      categoryId: categories[6].id,
      uploaderId: demoStudent.id,
    },
    {
      title: 'Spanish for Beginners',
      description: 'Interactive Spanish language course covering grammar, vocabulary, and conversation practice.',
      fileUrl: '/uploads/spanish-beginners.pdf',
      fileType: 'pdf',
      fileSize: 768000,
      semester: 'Spring 2024',
      subject: 'LANG101',
      tags: '["spanish", "language", "beginner"]',
      status: 'approved',
      categoryId: categories[7].id,
      uploaderId: demoStudent.id,
    },
  ];

  for (const resData of resourcesData) {
    await prisma.resource.create({ data: resData });
  }
  console.log(`✅ Created ${resourcesData.length} sample resources`);

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
