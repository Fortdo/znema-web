import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const titles = [
    {
      id: '2',
      name: 'Sample Movie',
      category: 'Movie',
      zone: 'zmovie',
      description: 'ตัวอย่างหนังสำหรับทดสอบการค้นหาและหน้า title.',
      thumbnailUrl:
        'https://images.pexels.com/photos/799131/pexels-photo-799131.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://www.w3schools.com/html/movie.mp4',
    },
    {
      id: '4',
      name: 'Sample Music',
      category: 'Music',
      zone: 'zmusic',
      description: 'ตัวอย่างเพลง/วิดีโอสำหรับทดสอบการเล่น.',
      thumbnailUrl:
        'https://images.pexels.com/photos/164745/pexels-photo-164745.jpeg?auto=compress&cs=tinysrgb&w=1200',
      videoUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    },
  ];

  for (const t of titles) {
    await prisma.title.upsert({
      where: { id: t.id },
      update: t,
      create: t,
    });
  }
}

main()
  .finally(async () => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
