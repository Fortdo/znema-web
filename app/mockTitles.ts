// ปรับ path/ชื่อไฟล์ให้ตรงของคุณ เช่น src/data/mockTitles.ts
export type Title = {
  id: string;
  name: string;
  category: string;      // ประเภทหนัง เช่น Action, Drama
  zone: "zmovie" | "zseries"; // หมวดหลัก (ใช้กับหน้า Category)
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
};

export const TITLES: Title[] = [
  {
    id: "2",
    name: "Sample Movie 2",
    category: "Movie",
    zone: "zmovie",
    description: "ตัวอย่างภาพยนตร์ทั่วไป.",
    thumbnailUrl:
      "https://images.pexels.com/photos/6898859/pexels-photo-6898859.jpeg?auto=compress&cs=tinysrgb&w=800",
    videoUrl: "https://www.w3schools.com/html/movie.mp4",
  },
  {
    id: "4",
    name: "Sample Series 1",
    category: "Series",
    zone: "zseries",
    description: "ซีรีส์ตัวอย่างสำหรับทดสอบ UI.",
    thumbnailUrl:
      "https://images.pexels.com/photos/5701233/pexels-photo-5701233.jpeg?auto=compress&cs=tinysrgb&w=800",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
  },
];
