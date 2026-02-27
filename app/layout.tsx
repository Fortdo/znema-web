import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/app/AuthContext";
import MainHeader from "./MainHeader";

export const metadata: Metadata = {
  title: "Znema Action",
  description: "Internal video streaming for company",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body className="min-h-screen bg-znema-bg text-znema-yellow-soft">
        <AuthProvider>
          <MainHeader />

          <div className="min-h-screen">{children}</div>

          <footer className="border-t border-zinc-800 mt-8">
            <div className="max-w-5xl mx-auto px-4 py-8 text-sm text-zinc-400 space-y-4">
              <p className="text-base text-zinc-300">
                มีคำถามเกี่ยวกับการใช้งาน?{" "}
                <a href="#" className="underline hover:text-yellow-200">
                  ติดต่อทีม Znema Action
                </a>
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <a href="#" className="hover:underline">ศูนย์ช่วยเหลือ</a>
                <a href="#" className="hover:underline">คำถามที่พบบ่อย (FAQ)</a>
                <a href="/account" className="hover:underline">บัญชีของฉัน</a>
                <a href="#" className="hover:underline">แพ็กเกจและราคา</a>
                <a href="#" className="hover:underline">เงื่อนไขการใช้งาน</a>
                <a href="#" className="hover:underline">นโยบายความเป็นส่วนตัว</a>
                <a href="#" className="hover:underline">การใช้คุกกี้</a>
                <a href="#" className="hover:underline">ข้อมูลบริษัท</a>
                <a href="#" className="hover:underline">ติดต่อฝ่ายไอที</a>
                <a href="#" className="hover:underline">สถานะระบบบริการ</a>
              </div>

              <p className="text-[10px] text-zinc-500">© 2025 Znema Video. All rights reserved.</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
