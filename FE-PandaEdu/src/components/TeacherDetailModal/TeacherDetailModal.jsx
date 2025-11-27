import { useTeacherById } from "@/hooks/useTeacher";
import React from "react";

const TeacherDetailModal = ({ teacherId, onClose }) => {
    const { data, isLoading, error } = useTeacherById(teacherId);
    const t = data || {};

    return (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">

            <div className="bg-white rounded-xl shadow-xl w-[440px] p-6 relative">

                <button
                    onClick={onClose}
                    className="absolute top-3 right-3 text-gray-500 hover:text-gray-900"
                >
                    ✖
                </button>

                <h2 className="text-xl font-bold text-teal-700 mb-4">
                    👨‍🏫 Thông tin giáo viên
                </h2>

                {isLoading ? (
                    <p>Đang tải...</p>
                ) : error ? (
                    <p className="text-red-500">Không thể tải dữ liệu.</p>
                ) : (
                    <div className="space-y-3">

                        <div>
                            <p className="text-sm text-gray-500">Họ tên</p>
                            <p className="font-medium">{t.name}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Email</p>
                            <p>{t.email}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Điện thoại</p>
                            <p>{t.phone || "—"}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Chuyên môn</p>
                            <p>
                                {t.teacher_profile?.subjects?.join(", ") ||
                                    "Chưa cập nhật"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Chứng chỉ</p>
                            <p>
                                {t.teacher_profile?.certificates?.join(", ") ||
                                    "Chưa có"}
                            </p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Kinh nghiệm</p>
                            <p>{t.teacher_profile?.experience_years || 0} năm</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500">Giới thiệu</p>
                            <p>{t.teacher_profile?.bio || "—"}</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TeacherDetailModal;