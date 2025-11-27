// src/components/card/TeacherCard.jsx

import React, { useState } from "react";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import axiosInstance from "@/network/httpRequest";
import Swal from "sweetalert2";

const TeacherCard = ({ teacher, onStatusUpdated }) => {
    const [showDropdown, setShowDropdown] = useState(false);
    const [ setLoading] = useState(false);

    const statusColors = {
        active: "bg-green-100 text-green-700 border border-green-300",
        pending: "bg-yellow-100 text-yellow-700 border border-yellow-300",
        blocked: "bg-red-100 text-red-700 border border-red-300",
    };

    const handleStatusChange = async (newStatus) => {
        if (newStatus === teacher.status) return;

        setLoading(true);
        try {
            await axiosInstance.patch(`/admin/teachers/${teacher.id}/status`, {
                status: newStatus,
            });

            onStatusUpdated?.(teacher.id, newStatus);

            Swal.fire({
                icon: "success",
                title: "Cập nhật thành công!",
                text: `Trạng thái đã đổi sang "${newStatus}".`,
            });
        } catch (error) {
            Swal.fire({
                icon: "error",
                title: "Lỗi!",
                text: "Không thể cập nhật trạng thái.",
            },error);
        } finally {
            setLoading(false);
            setShowDropdown(false);
        }
    };

    return (
        <div className="relative bg-white shadow-md rounded-xl border p-5 hover:shadow-xl transition-all duration-200">

            {/* Nút 3 chấm */}
            <div className="absolute top-3 right-3">
                <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="p-1 rounded-full hover:bg-gray-100"
                >
                    <MoreVertIcon fontSize="small" />
                </button>

                {showDropdown && (
                    <div className="absolute right-0 mt-2 bg-white border rounded-lg shadow z-20 w-32">
                        {["active", "pending", "blocked"].map((status) => (
                            <button
                                key={status}
                                onClick={() => handleStatusChange(status)}
                                className={`block w-full px-3 py-2 text-left text-sm hover:bg-gray-100 ${
                                    teacher.status === status
                                        ? "font-semibold text-blue-600"
                                        : ""
                                }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Avatar + Name */}
            <div className="flex flex-col items-center mt-3">
                <img
                    src={teacher.avatar}
                    alt={teacher.name}
                    className="w-20 h-20 rounded-full object-cover shadow border border-gray-200"
                />

                <h2 className="text-lg font-semibold mt-3 text-gray-800">
                    {teacher.name}
                </h2>

                <p className="text-sm text-gray-500">{teacher.email}</p>
                <p className="text-xs text-gray-400">{teacher.phone}</p>
            </div>

            {/* Tags */}
            <div className="mt-4 flex flex-wrap gap-2 justify-center">
                {teacher.subjects.length > 0 ? (
                    teacher.subjects.map((s, i) => (
                        <span
                            key={i}
                            className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-full"
                        >
                            {s}
                        </span>
                    ))
                ) : (
                    <span className="text-xs text-gray-400">
                        Chưa cập nhật chuyên môn
                    </span>
                )}
            </div>

            {/* Experience */}
            <div className="mt-4 text-center text-sm text-gray-600">
                🎓 {teacher.experienceYears} năm kinh nghiệm
            </div>

            {/* Status */}
            <div className="mt-4 flex justify-center">
                <span
                    className={`text-xs px-3 py-1 rounded-full font-semibold ${statusColors[teacher.status]}`}
                >
                    {teacher.status}
                </span>
            </div>
        </div>
    );
};

export default TeacherCard;