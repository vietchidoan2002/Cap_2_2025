import StudentCard from "@/components/card/StudentCard";
import StudentCoursesModal from "@/components/StudentCoursesModal/StudentCoursesModal";
import StudentDetailModal from "@/components/StudentDetailModal/StudentDetailModal";
import { useStudents } from "@/hooks/useStudents";
import AddIcon from "@mui/icons-material/Add";
import { useState } from "react";

const transformStudentData = (s) => ({
  id: s._id,
  name: s.name,
  email: s.email,
  avatar: s.avatar || "/default-avatar.png",
  phone: s.phone,
  status: s.status,
  learningLevel: s.student_profile?.learning_level || "N/A",
  progress: s.student_profile?.progress ?? 0,
});

const Student = () => {
  const { data, isLoading, error } = useStudents("student");
  const students = (data || []).map(transformStudentData);

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showCoursesModal, setShowCoursesModal] = useState(false);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#E6F7F7]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-teal-400"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-500 text-center mt-10">
        Không thể tải dữ liệu.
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
              👨‍🎓 Học viên HSK
            </h1>
            <p className="text-gray-600 mt-1">
              Danh sách học viên trong hệ thống
            </p>
          </div>

          <button className="flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white px-5 py-3 rounded-lg shadow transition">
            <AddIcon /> Thêm học viên
          </button>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {students.map((student) => (
            <StudentCard
              key={student.id}
              student={student}
              onViewDetail={() => {
                setSelectedStudent(student);
                setShowDetailModal(true);
              }}
              onViewCourses={() => {
                setSelectedStudent(student);
                setShowCoursesModal(true);
              }}
            />
          ))}
        </div>
      </div>

      {showDetailModal && selectedStudent && (
        <StudentDetailModal
          studentId={selectedStudent.id}
          onClose={() => setShowDetailModal(false)}
        />
      )}

      {showCoursesModal && selectedStudent && (
        <StudentCoursesModal
          student={selectedStudent}
          onClose={() => setShowCoursesModal(false)}
        />
      )}
    </div>
  );
};

export default Student;
