import { PrismaClient, UserRole } from '@prisma/client';
import { PasswordHelper } from '../src/utils/password';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean up existing data
  await prisma.refreshToken.deleteMany();
  await prisma.job.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned up existing data');

  // Create admin user
  const adminPassword = await PasswordHelper.hash('Admin123!');
  const adminUser = await prisma.user.create({
    data: {
      email: 'admin@exprismcore.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      role: UserRole.ADMIN,
      isActive: true,
    },
  });

  console.log('👑 Created admin user:', adminUser.email);

  // Create moderator user
  const moderatorPassword = await PasswordHelper.hash('Moderator123!');
  const moderatorUser = await prisma.user.create({
    data: {
      email: 'moderator@exprismcore.com',
      password: moderatorPassword,
      firstName: 'Moderator',
      lastName: 'User',
      role: UserRole.MODERATOR,
      isActive: true,
    },
  });

  console.log('🛡️ Created moderator user:', moderatorUser.email);

  // Create regular users
  const regularUsers = [];
  const sampleUsers = [
    {
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
    },
    {
      email: 'jane.smith@example.com',
      firstName: 'Jane',
      lastName: 'Smith',
    },
    {
      email: 'bob.wilson@example.com',
      firstName: 'Bob',
      lastName: 'Wilson',
    },
    {
      email: 'alice.brown@example.com',
      firstName: 'Alice',
      lastName: 'Brown',
    },
    {
      email: 'charlie.davis@example.com',
      firstName: 'Charlie',
      lastName: 'Davis',
    },
  ];

  for (const userData of sampleUsers) {
    const password = await PasswordHelper.hash('User123!');
    const user = await prisma.user.create({
      data: {
        email: userData.email,
        password,
        firstName: userData.firstName,
        lastName: userData.lastName,
        role: UserRole.USER,
        isActive: true,
      },
    });
    regularUsers.push(user);
    console.log('👤 Created user:', user.email);
  }

  // Create sample jobs
  const sampleJobs = [
    {
      name: 'send-welcome-email',
      data: {
        to: 'john.doe@example.com',
        subject: 'Welcome to ExprismCore!',
        template: 'welcome',
        data: { name: 'John' },
      },
      userId: regularUsers[0].id,
    },
    {
      name: 'process-user-data',
      data: {
        userId: regularUsers[1].id,
        operation: 'profile-update',
        data: { firstName: 'Jane', lastName: 'Smith' },
      },
      userId: regularUsers[1].id,
    },
    {
      name: 'send-notification',
      data: {
        userId: regularUsers[2].id,
        type: 'system-update',
        message: 'System maintenance scheduled',
        data: { maintenanceTime: '2024-01-15T02:00:00Z' },
      },
      userId: regularUsers[2].id,
    },
    {
      name: 'cleanup-expired-tokens',
      data: {
        type: 'refresh-tokens',
        olderThan: '7d',
      },
    },
    {
      name: 'generate-report',
      data: {
        type: 'user-activity',
        dateRange: { start: '2024-01-01', end: '2024-01-31' },
        format: 'pdf',
      },
    },
  ];

  for (const jobData of sampleJobs) {
    const job = await prisma.job.create({
      data: {
        name: jobData.name,
        data: jobData.data,
        userId: jobData.userId,
        status: 'PENDING',
        priority: Math.floor(Math.random() * 5) + 1,
        maxAttempts: 3,
      },
    });
    console.log('📋 Created job:', job.name);
  }

  // Create sample refresh tokens
  const refreshTokens = [
    {
      token: 'sample-refresh-token-1',
      userId: adminUser.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
    },
    {
      token: 'sample-refresh-token-2',
      userId: moderatorUser.id,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    {
      token: 'expired-refresh-token',
      userId: regularUsers[0].id,
      expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    },
  ];

  for (const tokenData of refreshTokens) {
    const token = await prisma.refreshToken.create({
      data: tokenData,
    });
    console.log('🔑 Created refresh token for user:', token.userId);
  }

  console.log('✅ Database seeding completed successfully!');
  console.log('\n📊 Summary:');
  console.log(`   👑 Admin users: 1`);
  console.log(`   🛡️ Moderator users: 1`);
  console.log(`   👤 Regular users: ${regularUsers.length}`);
  console.log(`   📋 Jobs: ${sampleJobs.length}`);
  console.log(`   🔑 Refresh tokens: ${refreshTokens.length}`);

  console.log('\n🔐 Default passwords:');
  console.log('   Admin: Admin123!');
  console.log('   Moderator: Moderator123!');
  console.log('   Users: User123!');

  console.log('\n🚀 You can now start the application with:');
  console.log('   npm run dev');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

