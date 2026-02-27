import React from 'react';

function MovieCard({ title, posterUrl, rating, year }) {
  return (
    // โครงสร้างการ์ดหลัก: กำหนดกว้าง, สีพื้นหลัง, ขอบมน, เงา, และเอฟเฟกต์ Hover
    <div className="w-[220px] bg-[#1e1e1e] rounded-xl overflow-hidden shadow-md hover:-translate-y-2 hover:shadow-2xl transition-all duration-300 cursor-pointer text-white group">
      
      {/* รูปภาพหน้าปก */}
      <img 
        src={posterUrl} 
        alt={`หน้าปกภาพยนตร์เรื่อง ${title}`} 
        className="w-full h-[330px] object-cover block group-hover:opacity-90 transition-opacity" 
      />
      
      {/* พื้นที่ข้อมูลด้านล่าง */}
      <div className="p-4">
        {/* ชื่อหนัง: ใช้ truncate เพื่อตัดคำอัตโนมัติถ้าชื่อยาวเกินไป */}
        <h3 className="mb-2 text-lg font-semibold truncate" title={title}>
          {title}
        </h3>
        
        {/* ข้อมูลคะแนนและปี: จัดซ้ายขวาด้วย flex และ justify-between */}
        <div className="flex justify-between text-sm text-gray-400">
          <span className="flex items-center gap-1">
            <span className="text-yellow-400">⭐</span> {rating}
          </span>
          <span>{year}</span>
        </div>
      </div>

    </div>
  );
}

export default MovieCard;