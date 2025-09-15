// prisma/seed.ts
import { PrismaClient, City, PropertyType, BHK, Purpose, Timeline, Source } from '@prisma/client';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

// Helper function to get a random enum value
function getRandomEnum<T extends object>(e: T): T[keyof T] {
  const values = Object.values(e);
  const randomIndex = Math.floor(Math.random() * values.length);
  return values[randomIndex];
}

async function main() {
  console.log('Start seeding...');

  // User ID from your actions.ts file
  const userId = '52c6ca00-a604-4ec5-b2c9-09f44e76d914';

  // Check if the user exists
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    console.error(`User with ID ${userId} not found. Please ensure this user exists in your database.`);
    return;
  }
  
  const leadsToCreate = 15;
  const createdLeads = [];

  for (let i = 0; i < leadsToCreate; i++) {
    const propertyType = getRandomEnum(PropertyType);
    const isResidential = propertyType === 'Apartment' || propertyType === 'Villa';
    
    const leadData = {
      fullName: faker.person.fullName(),
      email: faker.internet.email().toLowerCase(),
      phone: faker.phone.number().replace(/\D/g, '').slice(0, 12),
      city: getRandomEnum(City),
      propertyType: propertyType,
      bhk: isResidential ? getRandomEnum(BHK) : null,
      purpose: getRandomEnum(Purpose),
      timeline: getRandomEnum(Timeline),
      source: getRandomEnum(Source),
      notes: faker.lorem.sentence(),
      ownerId: userId,
    };
    createdLeads.push(prisma.buyer.create({ data: leadData }));
  }

  // Use Promise.all to create all leads concurrently
  await Promise.all(createdLeads);

  console.log(`Seeding finished. Created ${leadsToCreate} leads.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });