const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const settings = await prisma.siteSettings.findFirst();

  const newBanners = [
    {
      id: '1',
      title: 'Ace Your AKU-EB Exams',
      subtitle: 'Access premium past papers, expert notes, and complete SLO-based resources to secure your top grades.',
      buttonText: 'Shop Resources',
      buttonLink: '/products',
      bgColor: '#050226',
      imageUrl: '',
    },
    {
      id: '2',
      title: 'Comprehensive Study Resources',
      subtitle: 'Everything you need from high-yield notes to complete syllabus coverage, curated by top educators.',
      buttonText: 'See New Arrivals',
      buttonLink: '/products?sort=newest',
      bgColor: '#09043d',
      imageUrl: '',
    },
    {
      id: '3',
      title: 'Instant Digital Access',
      subtitle: 'Download your study materials instantly and start preparing for your exams right away.',
      buttonText: 'Shop & Save',
      buttonLink: '/products',
      bgColor: '#0d0659',
      imageUrl: '',
    },
  ];

  if (settings) {
    await prisma.siteSettings.update({
      where: { id: settings.id },
      data: { heroBanners: newBanners }
    });
    console.log('Updated database banners.');
  } else {
    // If no settings exist, it's safer to just let the defaults in the file take over
    // rather than trying to construct a full valid SiteSettings row which might fail validation.
    console.log('No database settings found. Using file defaults.');
  }
}

main().finally(() => prisma.$disconnect());
