import { useState } from "react";
import TeacherCard from "@/components/card/TeacherCard";
import TeacherCoursesModal from "@/components/TeacherCoursesModal/TeacherCoursesModal";
import TeacherDetailModal from "@/components/TeacherDetailModal/TeacherDetailModal";
import { useTeachers } from "@/hooks/useTeacher";
import AddIcon from "@mui/icons-material/Add";
import LibraryBooksIcon from "@mui/icons-material/LibraryBooks";
import VisibilityIcon from "@mui/icons-material/Visibility";

const transformTeacherData = (teacher) => ({
    id: teacher._id,
    name: teacher.name,
    email: teacher.email,
    avatar:
        teacher.avatar ||
        "https://cdn-icons-png.flaticon.com/512/4140/4140048.png",
    phone: teacher.phone,
    status: teacher.status,

    experienceYears: teacher.teacher_profile?.experience_years ?? 0,
    subjects: teacher.teacher_profile?.subjects ?? [],
    certificates: teacher.teacher_profile?.certificates ?? [],
    bio: teacher.teacher_profile?.bio ?? "",
});

const Teacher = () => {
    const { data, isLoading, error } = useTeachers();
    const teachers = (data || []).map(transformTeacherData);

    const [selectedTeacher, setSelectedTeacher] = useState(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showCoursesModal, setShowCoursesModal] = useState(false);

    const handleViewDetail = (teacher) => {
        setSelectedTeacher(teacher);
        setShowDetailModal(true);
    };

    const handleViewCourses = (teacher) => {
        setSelectedTeacher(teacher);
        setShowCoursesModal(true);
    };

    const handleCloseModals = () => {
        setSelectedTeacher(null);
        setShowDetailModal(false);
        setShowCoursesModal(false);
    };

    /* Loading UI */
    if (isLoading) {
        return (
            <div className="flex justify-center items-center min-h-screen bg-[#E6F7F7]">
                <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-teal-400"></div>
            </div>
        );
    }

    /* Error UI */
    if (error) {
        return (
            <div className="text-red-600 text-center mt-10">
                Lỗi tải dữ liệu giáo viên.
            </div>
        );
    }

    return (
        <div className="bg-[#E6F7F7] min-h-screen p-8">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="flex justify-between items-center mb-10">
                    <div>
                        <h1 className="text-3xl font-bold text-teal-700">
                            👨‍🏫 Giáo viên HSK
                        </h1>
                        <p className="text-gray-600 mt-1">
                            Danh sách giáo viên giảng dạy tiếng Trung – HSK Dashboard
                        </p>
                    </div>

                    <button className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg px-5 py-3 shadow-md transition-transform transform hover:scale-105">
                        <AddIcon fontSize="medium" />
                        Thêm Giáo Viên
                    </button>
                </div>

                {/* Grid Teacher Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                    {teachers.map((teacher) => (
                        <div
                            key={teacher.id}
                            className="bg-white rounded-xl shadow-lg border border-gray-200 p-6 hover:shadow-xl transition duration-200"
                        >
                            {/* Teacher Card */}
                            <TeacherCard teacher={teacher} />

                            <div className="mt-5 flex justify-between pt-3 border-t">
                                <button
                                    onClick={() => handleViewDetail(teacher)}
                                    className="flex items-center text-teal-600 hover:text-teal-800 text-sm font-semibold"
                                >
                                    <VisibilityIcon fontSize="small" className="mr-1" />
                                    Chi tiết
                                </button>

                                <button
                                    onClick={() => handleViewCourses(teacher)}
                                    className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-semibold"
                                >
                                    <LibraryBooksIcon fontSize="small" className="mr-1" />
                                    Khóa học
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Modals */}
            {showDetailModal && selectedTeacher && (
                <TeacherDetailModal
                    teacherId={selectedTeacher.id}
                    onClose={handleCloseModals}
                />
            )}

            {showCoursesModal && selectedTeacher && (
                <TeacherCoursesModal
                    teacherId={selectedTeacher.id}
                    onClose={handleCloseModals}
                />
            )}
        </div>
    );
};

export default Teacher;