import { useTeacherCourses } from "@/hooks/useTeacher";
import React from "react";

const TeacherCoursesModal = ({ teacherId, onClose }) => {
    const { data, isLoading, error } = useTeacherCourses(teacherId);
    const courses = data || [];

    return (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-xl p-6 w-[600px] relative">

                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-900"
                >
                    ✖
                </button>

                <h2 className="text-xl font-bold text-teal-700 mb-4">
                    📘 Khóa học giáo viên phụ trách
                </h2>

                {isLoading ? (
                    <p>Đang tải...</p>
                ) : error ? (
                    <p className="text-red-500">Không thể tải dữ liệu.</p>
                ) : courses.length === 0 ? (
                    <p className="text-gray-600">Chưa có khóa học nào.</p>
                ) : (
                    <ul className="space-y-3">
                        {courses.map((c) => (
                            <li
                                key={c._id}
                                className="border p-4 rounded-lg bg-[#F0FAFF] hover:bg-[#E6F7F7] transition"
                            >
                                <p className="font-semibold text-lg">{c.name}</p>
                                <p className="text-sm text-gray-600">
                                    Sĩ số: {c.stu_num}
                                </p>
                                <p className="text-xs text-gray-500">
                                    Ngày tạo:{" "}
                                    {new Date(c.createdAt).toLocaleDateString("vi-VN")}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default TeacherCoursesModal;