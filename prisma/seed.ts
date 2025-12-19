import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create roles
  const adminRole = await prisma.role.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: {
      name: 'ADMIN',
      displayName: 'Administrator',
      description: 'Full system access',
      permissions: [
        'users:read',
        'users:write',
        'users:delete',
        'subscriptions:read',
        'subscriptions:write',
        'payments:read',
        'forms:read',
        'forms:write',
        'forms:delete',
        'admin:read',
        'admin:write',
        'community:moderate',
        'events:read',
        'events:write',
        'events:delete',
      ],
    },
  });

  const subadminRole = await prisma.role.upsert({
    where: { name: 'SUBADMIN' },
    update: {},
    create: {
      name: 'SUBADMIN',
      displayName: 'Sub Administrator',
      description: 'Data collection and form management',
      permissions: [
        'forms:read',
        'forms:write',
        'submissions:read',
        'submissions:write',
      ],
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'USER' },
    update: {},
    create: {
      name: 'USER',
      displayName: 'Regular User',
      description: 'Standard member access',
      permissions: [
        'profile:read',
        'profile:write',
        'community:read',
        'community:write',
        'events:read',
      ],
    },
  });

  console.log('✅ Roles created');

  // Create default admin user
  const adminPassword = await argon2.hash('admin123456'); // Change in production!
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@barakahub.com' },
    update: {},
    create: {
      email: 'admin@barakahub.com',
      phone: '+251911234567', // Default admin phone number
      phoneVerified: true,
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'User',
      emailVerified: true,
      isActive: true,
      roleId: adminRole.id,
    },
  });

  // Create subscription for admin
  await prisma.subscription.upsert({
    where: { userId: adminUser.id },
    update: {},
    create: {
      userId: adminUser.id,
      tier: 'LIFETIME',
      status: 'ACTIVE',
      startDate: new Date(),
    },
  });

  console.log('✅ Default admin user created');
  console.log('   Email: admin@barakahub.com');
  console.log('   Phone: +251911234567');
  console.log('   Password: admin123456');

  // Create sample regions (Ethiopian structure)
  const addisAbaba = await prisma.region.upsert({
    where: { id: 'addis-ababa-city' },
    update: {},
    create: {
      id: 'addis-ababa-city',
      type: 'city',
      name: 'Addis Ababa',
      code: 'AA',
    },
  });

  const bole = await prisma.region.upsert({
    where: { id: 'bole-subcity' },
    update: {},
    create: {
      id: 'bole-subcity',
      type: 'subcity',
      name: 'Bole',
      code: 'AA-BO',
      parentId: addisAbaba.id,
    },
  });

  const kirkos = await prisma.region.upsert({
    where: { id: 'kirkos-subcity' },
    update: {},
    create: {
      id: 'kirkos-subcity',
      type: 'subcity',
      name: 'Kirkos',
      code: 'AA-KI',
      parentId: addisAbaba.id,
    },
  });

  console.log('✅ Sample regions created');

  // Create sample mosque
  const sampleMosque = await prisma.mosque.upsert({
    where: { id: 'anwar-mosque' },
    update: {},
    create: {
      id: 'anwar-mosque',
      name: 'Anwar Mosque',
      address: 'Bole, Addis Ababa',
      regionId: bole.id,
      latitude: 9.005401,
      longitude: 38.763611,
    },
  });

  console.log('✅ Sample mosque created');

  // Create sample events
  const sampleEvent = await prisma.event.create({
    data: {
      title: 'Eid al-Adha Community Gathering',
      description: 'Join us for a community celebration of Eid al-Adha',
      startDate: new Date('2024-06-16T08:00:00Z'),
      location: 'Anwar Mosque, Addis Ababa',
      latitude: '9.005401',
      longitude: '38.763611',
      isPublished: true,
    },
  });

  console.log('✅ Sample event created');

  // Create sample news
  const sampleNews = await prisma.news.create({
    data: {
      title: 'Welcome to Baraka Hub',
      content: 'We are excited to launch Baraka Hub, a digital platform for the Ethiopian Muslim community.',
      excerpt: 'Launch announcement for Baraka Hub platform',
      author: 'Admin',
      isPublished: true,
    },
  });

  console.log('✅ Sample news created');

  // Create sample form
  const sampleForm = await prisma.form.create({
    data: {
      title: 'Community Survey',
      description: 'Help us understand community needs',
      createdById: adminUser.id,
      isActive: true,
      fields: {
        create: [
          {
            type: 'TEXT',
            label: 'Full Name',
            name: 'fullName',
            required: true,
            order: 0,
            validation: {},
            options: null,
            conditionalLogic: null,
            metadata: {},
          },
          {
            type: 'TEXTAREA',
            label: 'Feedback',
            name: 'feedback',
            required: false,
            order: 1,
            validation: {},
            options: null,
            conditionalLogic: null,
            metadata: {},
          },
          {
            type: 'SELECT',
            label: 'Age Group',
            name: 'ageGroup',
            required: true,
            order: 2,
            validation: {},
            options: [
              { label: '18-25', value: '18-25' },
              { label: '26-35', value: '26-35' },
              { label: '36-50', value: '36-50' },
              { label: '50+', value: '50+' },
            ],
            conditionalLogic: null,
            metadata: {},
          },
        ],
      },
    },
  });

  console.log('✅ Sample form created');

  console.log('🎉 Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

