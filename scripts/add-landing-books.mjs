// Creates database products for the books hardcoded in components/shop/BookshopHome.tsx,
// so they can be saved to a cart and ordered. Only creates what is missing; never edits.
//   node scripts/add-landing-books.mjs         -> the 3 hero books
//   node scripts/add-landing-books.mjs --all   -> also the 7 sample shelf books
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const HERO = [
  ["sps-english-past-papers", "English", "Unsolved Past Papers", 650, "/images/covers/english.jpg"],
  ["sps-physics-past-papers", "Physics", "Past Papers", 850, "/images/covers/physics.jpg"],
  ["sps-urdu-past-papers", "Urdu", "Unsolved Past Papers", 950, "/images/covers/urdu.jpg"],
];
const SHELF = [
  ["sps-pak-studies-2059", "Pakistan Studies 2059 — Annotated Edition", "Paper 1 & 2 · Examiner Commentary & Source Maps", 1850],
  ["sps-islamiyat-2058", "Islamiyat 2058 — Primary Texts & Notes", "Surah Passages, Hadith Chains & Thematic Guides", 1650],
  ["sps-physics-9702", "A-Level Physics 9702 — Mechanics & Fields", "Worked Derivations & Paper 4 Long-Form Drills", 2250],
  ["sps-mdcat-bio", "MDCAT Biology — High-Yield Atlas", "PMDC Syllabus · Line-by-Line Textbook Synthesis", 1950],
  ["sps-math-4024", "Mathematics 4024 — Non-Calculator Companion", "Paper 1 Mastery · Geometry, Vectors & Number", 1550],
  ["sps-urdu-3248", "Urdu Second Language 3248 — Comprehension", "Summary Craft, Idioms & Translation Drills", 1450],
  ["sps-ecat-chem", "ECAT & NET Chemistry — Physical & Organic", "Stoichiometry, Mechanisms & Rapid Recall Cards", 1750],
];

const books = process.argv.includes("--all") ? [...HERO, ...SHELF] : HERO;

try {
  for (const [id, name, shortDescription, regularPrice, image] of books) {
    if (await prisma.product.findUnique({ where: { id }, select: { id: true } })) {
      console.log(`already there: ${id}`);
      continue;
    }
    await prisma.product.create({
      data: {
        id,
        slug: id,
        name,
        shortDescription,
        regularPrice,
        ...(image && { media: { create: { url: image, isMain: true } } }),
      },
    });
    console.log(`added: ${id}`);
  }
} finally {
  await prisma.$disconnect();
}
