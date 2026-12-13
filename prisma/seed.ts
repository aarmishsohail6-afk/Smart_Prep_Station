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
  // SAMPLE CATEGORIES
  // ============================================
  const kitchenCategory = await prisma.category.upsert({
    where: { slug: "kitchen-gadgets" },
    update: {},
    create: {
      name: "Kitchen Gadgets",
      slug: "kitchen-gadgets",
      description: "Smart tools for your kitchen",
      
    },
  });

  const deskCategory = await prisma.category.upsert({
    where: { slug: "desk-organizers" },
    update: {},
    create: {
      name: "Desk Organizers",
      slug: "desk-organizers",
      description: "Keep your workspace clean and productive",
      
    },
  });

  const bathroomCategory = await prisma.category.upsert({
    where: { slug: "bathroom-essentials" },
    update: {},
    create: {
      name: "Bathroom Essentials",
      slug: "bathroom-essentials",
      description: "Everyday bathroom must-haves",
      
    },
  });

  console.log("✅ Categories created");

  // ============================================
  // SAMPLE PRODUCTS
  // ============================================
  const products = [
    {
      name: "Toothpaste Squeezer Pro",
      slug: "toothpaste-squeezer-pro",
      shortDescription: "Never waste toothpaste again",
      description:
        "The ultimate toothpaste squeezer that rolls up your tube perfectly every time. Made from premium ABS plastic with a smooth rolling mechanism.",
      regularPrice: 599,
      salePrice: 399,
      categoryId: bathroomCategory.id,
      isFeatured: true,
      tags: ["bathroom", "toothpaste", "organizer"],
    },
    {
      name: "Smart Desk Cable Organizer",
      slug: "smart-desk-cable-organizer",
      shortDescription: "Tame your cable chaos",
      description:
        "A sleek cable management solution for your desk. Holds up to 6 cables in place with strong adhesive backing.",
      regularPrice: 899,
      salePrice: 649,
      categoryId: deskCategory.id,
      isFeatured: true,
      tags: ["desk", "cables", "organizer"],
    },
    {
      name: "Herb Scissors 5-Blade",
      slug: "herb-scissors-5-blade",
      shortDescription: "Chop herbs 5x faster",
      description:
        "Professional kitchen scissors with 5 stainless steel blades. Chop herbs, vegetables, and more with one snip.",
      regularPrice: 1299,
      salePrice: 999,
      categoryId: kitchenCategory.id,
      isFeatured: true,
      tags: ["kitchen", "scissors", "cooking"],
    },
    {
      name: "Magnetic Spice Jar Set",
      slug: "magnetic-spice-jar-set",
      shortDescription: "Keep spices organized and accessible",
      description:
        "Set of 12 magnetic spice jars that stick to any metal surface. Clear lids for easy identification.",
      regularPrice: 2499,
      salePrice: 1899,
      categoryId: kitchenCategory.id,
      isFeatured: false,
      tags: ["kitchen", "spices", "organization"],
    },
    {
      name: "Foldable Phone Stand",
      slug: "foldable-phone-stand",
      shortDescription: "Adjustable stand for any device",
      description:
        "Compact foldable phone and tablet stand with 360 degree rotation. Fits in your pocket when folded.",
      regularPrice: 799,
      salePrice: 549,
      categoryId: deskCategory.id,
      isFeatured: false,
      tags: ["desk", "phone", "stand"],
    },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...product,
        sku: `TRD-${product.slug.toUpperCase().substring(0, 8)}`,
        
      },
    });
  }

  console.log("✅ Sample products created");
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
