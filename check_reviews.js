const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function check() {
  const reviews = await prisma.review.findMany();
  console.log("Found " + reviews.length + " reviews.");
  if (reviews.length > 0) {
    console.log(reviews);
  }
}
check().finally(() => prisma.$disconnect());
