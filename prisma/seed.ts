import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // ============================================
  // ADMIN USER
  // ============================================
  const hashedPassword = await bcrypt.hash("admin123", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@SmartPrep Station.com" },
    update: {},
    create: {
      email: "admin@SmartPrep Station.com",
      name: "SPS Admin",
      password: hashedPassword,
      role: "ADMIN",
      emailVerified: new Date(),
    },
  });
  console.log("✅ Admin user created:", admin.email);

  // ============================================
  // CATEGORY (the store sells study materials only)
  // ============================================
  await prisma.category.upsert({
    where: { slug: "study-materials" },
    update: {},
    create: {
      name: "Study Materials",
      slug: "study-materials",
      description: "Printed AKU-EB study bundles",
      isActive: true,
    },
  });
  console.log("✅ Category ready: study-materials");
  console.log("🎉 Seeding complete!");
  console.log("");
  console.log("📋 Admin Login:");
  console.log("   Email: admin@SmartPrep Station.com");
  console.log("   Password: admin123");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
