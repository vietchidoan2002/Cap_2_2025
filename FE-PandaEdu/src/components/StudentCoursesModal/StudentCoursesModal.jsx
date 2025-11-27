import { useStudentCourses } from "@/hooks/useAdminDashboard";
import React from "react";

const StudentCoursesModal = ({ student, onClose }) => {
  const { data, isLoading, error } = useStudentCourses(student?.id);
  const courses = data || [];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl p-6 w-[650px] relative">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-500 hover:text-gray-900"
        >
          ✖
        </button>

        <h2 className="text-xl font-bold text-teal-700 mb-5">
          📘 Khoá học của {student.name}
        </h2>

        {isLoading ? (
          <p>Đang tải dữ liệu...</p>
        ) : error ? (
          <p className="text-red-500">Không thể tải.</p>
        ) : courses.length === 0 ? (
          <p className="text-gray-600">Chưa ghi danh khoá học nào.</p>
        ) : (
          <ul className="space-y-4">
            {courses.map((item) => (
              <li
                key={item._id}
                className="bg-[#F0FAFF] border rounded-lg p-4 flex items-center hover:bg-[#E6F7F7] transition"
              >
                <img
                  src={item.course.thumb}
                  alt={item.course.name}
                  className="w-16 h-16 rounded-md object-cover mr-4 shadow"
                />
                <div>
                  <p className="font-semibold text-lg">{item.course.name}</p>
                  <p className="text-sm text-gray-600">
                    Loại: {item.course.type} • Sĩ số: {item.course.stu_num}
                  </p>
                  <p className="text-xs text-gray-500">
                    Ghi danh:{" "}
                    {new Date(item.enrolledAt).toLocaleDateString("vi-VN")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default StudentCoursesModal;
