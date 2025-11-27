import { useStudents } from "@/hooks/useStudents";
import axiosInstance from "@/network/httpRequest";
import {
  Avatar,
  Input,
  Menu,
  Modal,
  Switch,
  Badge,
  Divider,
  ScrollArea,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import {
  Add,
  ArrowBack,
  Clear,
  Delete,
  Settings,
  PictureAsPdf,
  School,
  Person,
  PlayCircle,
  MenuBook,
} from "@mui/icons-material";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import Swal from "sweetalert2";
import { jsPDF } from "jspdf";
import { useTeachers } from "@/hooks/useTeacher";
import { useCourseById } from "@/hooks/useCourses";

function AdminCourseDetail() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const courseId = state?.course?._id;

  // API mới trả về { course, lessons }
  const { data: courseDetail, refetch: refetchCourse } =
    useCourseById(courseId);

  const course = courseDetail?.course || courseDetail;
  const lessons = courseDetail?.lessons || [];

  // Modal mở/đóng
  const [opened, { open, close }] = useDisclosure(false);
  const [teacherModalOpened, { open: openTeacher, close: closeTeacher }] =
    useDisclosure(false);

  // Học viên
  const { data: students } = useStudents();
  const [studentSearchTerm, setStudentSearchTerm] = useState("");
  const [selectedStudents, setSelectedStudents] = useState([]);

  // Giáo viên (chỉ chọn 1)
  const { data: teachers } = useTeachers();
  const [teacherSearchTerm, setTeacherSearchTerm] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  // Lọc danh sách học viên theo tìm kiếm
  const filteredStudents = useMemo(() => {
    if (!students) return [];
    const term = studentSearchTerm.trim().toLowerCase();
    if (!term) return [];
    return students.filter((s) => s.email.toLowerCase().includes(term));
  }, [students, studentSearchTerm]);

  // Lọc danh sách giáo viên theo tìm kiếm
  const filteredTeachers = useMemo(() => {
    if (!teachers) return [];
    const term = teacherSearchTerm.trim().toLowerCase();
    if (!term) return [];
    return teachers.filter((t) => t.email.toLowerCase().includes(term));
  }, [teachers, teacherSearchTerm]);

  // Danh sách học viên đã đăng ký
  const { data: enrolledStudents, refetch } = useQuery({
    queryKey: ["enrolledStudents", courseId],
    queryFn: async () => {
      const res = await axiosInstance.get(
        `/courses/get-course-users/${courseId}`
      );
      return res.data.data;
    },
    enabled: !!courseId,
  });

  // Lưu học viên được chọn vào khóa học
  const onSaveEnrollStudents = async () => {
    if (!selectedStudents.length) {
      toast.error("Chưa chọn học viên nào!");
      return;
    }
  
    try {
      // gửi nhiều request theo từng email
      const results = await Promise.allSettled(
        selectedStudents.map((student) =>
          axiosInstance.post("/courses/add-student", {
            courseId,
            studentEmail: student.email, // <-- đúng field backend cần
          })
        )
      );
  
      const successCount = results.filter(r => r.status === "fulfilled").length;
      const failCount = results.length - successCount;
  
      if (successCount > 0) {
        toast.success(`Đã thêm ${successCount} học viên thành công!`);
      }
      if (failCount > 0) {
        toast.error(`${failCount} học viên thêm thất bại (có thể đã có trong khóa).`);
      }
  
      close();
      setStudentSearchTerm("");
      setSelectedStudents([]);
      refetch();
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra, vui lòng thử lại!");
    }
  };

  const onSaveEnrollTeachers = async () => {
    if (!selectedTeacher) {
      toast.error("Vui lòng chọn một giáo viên!");
      return;
    }
    const payload = { courseId, teacherId: selectedTeacher._id };
    try {
      const response = await axiosInstance.post(
        `course/teacher/enroll`,
        payload
      );
      if (response.status === 200) {
        toast.success("Đã thêm giáo viên thành công!");
        closeTeacher();
        setTeacherSearchTerm("");
        setSelectedTeacher(null);
        refetchCourse();
      } else toast.error("Có lỗi xảy ra, vui lòng thử lại!");
    } catch (error) {
      console.error(error);
      toast.error("Có lỗi xảy ra, vui lòng thử lại!");
    }
  };

  // Xóa học viên khỏi khóa học
  const onUnrollStudent = async (studentId) => {
    const confirmResult = await Swal.fire({
      title: "Xác nhận xóa học viên",
      text: "Bạn có chắc muốn xóa học viên này khỏi khóa học?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d32f2f",
      cancelButtonColor: "#888",
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
    });

    if (confirmResult.isConfirmed) {
      try {
        const payload = { courseId, studentId };
        const response = await axiosInstance.post(`course/unenroll`, payload);
        if (response.status === 200) {
          toast.success("Đã xóa học viên thành công!");
          refetch();
        } else toast.error("Có lỗi xảy ra, vui lòng thử lại!");
      } catch (error) {
        console.error(error);
        toast.error("Có lỗi xảy ra, vui lòng thử lại!");
      }
    }
  };

  // Generate PDF danh sách học viên
  const generatePDF = () => {
    const doc = new jsPDF();
    doc.setFont("times");
    doc.setFontSize(18);
    doc.text(`Danh sách học viên khóa ${course?.title || "HSK"}`, 20, 20);

    doc.setFontSize(12);
    let currentY = 30;
    enrolledStudents?.forEach((student, index) => {
      doc.text(
        `${index + 1}. ${student.name} - ${student.email}`,
        20,
        currentY
      );
      currentY += 8;
    });

    doc.save("hsk_danh_sach_hoc_vien.pdf");
  };

  const toggleCourseVisibility = async (id) => {
    const response = await axiosInstance.put(`course/visibility/${id}`);
    if (response.status === 200) {
      refetchCourse();
      return true;
    }
    throw new Error("Chỉnh sửa trạng thái hiển thị khóa học thất bại");
  };

  const deleteCourse = async (id) => {
    const response = await axiosInstance.delete(`course/${id}`);
    if (response.status === 200) {
      navigate("/admin/courses");
      return true;
    }
    throw new Error("Xóa khóa học thất bại");
  };

  const levelLabel =
    course?.targetLevel || course?.title?.match(/HSK\s?\d/i)?.[0] || "HSK";

  const lessonCount = course?.stats?.lessonCount ?? lessons.length ?? 0;
  const enrolledCount =
    course?.stats?.enrolledCount ?? enrolledStudents?.length ?? 0;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#fff7f7] via-white to-white">
      <div className="max-w-6xl mx-auto px-4 py-6">
        <ToastContainer
          hideProgressBar
          autoClose={3000}
          style={{ marginTop: "80px" }}
        />

        {/* Header */}
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="p-2 rounded-full hover:bg-red-50 transition text-red-600"
              title="Quay lại"
            >
              <ArrowBack fontSize="small" />
            </button>

            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-extrabold text-gray-900">
                  Chi tiết khóa học
                </h1>
                <Badge color="red" variant="filled" radius="sm">
                  {levelLabel}
                </Badge>
                {course?.status === "active" && (
                  <Badge color="green" variant="light" radius="sm">
                    Đang hoạt động
                  </Badge>
                )}
              </div>
              <div className="text-gray-600 text-sm">
                Quản trị khóa luyện thi HSK
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Menu shadow="md" width={220}>
              <Menu.Target>
                <button
                  type="button"
                  className="p-2 rounded-full hover:bg-gray-100 transition text-gray-700"
                >
                  <Settings />
                </button>
              </Menu.Target>

              <Menu.Dropdown>
                <Menu.Item py={8}>
                  <Switch
                    label="Hiển thị"
                    // nếu backend chưa trả isVisible thì fallback theo status
                    defaultChecked={
                      course?.isVisible ?? course?.status === "active"
                    }
                    labelPosition="left"
                    color="red"
                    onChange={async (e) => {
                      const isVisible = e.currentTarget.checked;

                      const confirmResult = await Swal.fire({
                        title: "Xác nhận thay đổi",
                        text: `Bạn có chắc muốn ${
                          isVisible ? "hiển thị" : "ẩn"
                        } khóa học này?`,
                        icon: "question",
                        showCancelButton: true,
                        confirmButtonColor: "#d32f2f",
                        cancelButtonColor: "#aaa",
                        confirmButtonText: "Xác nhận",
                        cancelButtonText: "Hủy",
                      });

                      if (confirmResult.isConfirmed) {
                        try {
                          await toggleCourseVisibility(courseId);
                          toast.success(
                            `Khóa học đã được ${
                              isVisible ? "hiển thị" : "ẩn"
                            } thành công!`
                          );
                        } catch (error) {
                          console.log(error);
                          toast.error("Có lỗi xảy ra, vui lòng thử lại!");
                        }
                      } else e.preventDefault();
                    }}
                  />
                </Menu.Item>

                <Menu.Item py={8}>
                  <Link
                    to={`/admin/edit/${courseId}`}
                    className="text-gray-800"
                  >
                    Chỉnh sửa khóa học
                  </Link>
                </Menu.Item>

                <Menu.Item
                  py={8}
                  onClick={async () => {
                    const result = await Swal.fire({
                      title: "Xác nhận xóa khóa học",
                      text: "Bạn có chắc chắn muốn xóa khóa học này? Hành động này không thể hoàn tác.",
                      icon: "warning",
                      showCancelButton: true,
                      confirmButtonText: "Xóa",
                      cancelButtonText: "Hủy",
                      confirmButtonColor: "#d32f2f",
                      cancelButtonColor: "#3085d6",
                    });

                    if (result.isConfirmed) {
                      try {
                        await deleteCourse(courseId);
                        toast.success("Khóa học đã được xóa!");
                        navigate("/admin/courses");
                      } catch (err) {
                        console.log(err);
                        toast.error(
                          "Không thể xóa khóa học. Vui lòng thử lại!"
                        );
                      }
                    }
                  }}
                >
                  <span className="text-sm font-semibold text-red-600">
                    Xoá khóa học
                  </span>
                </Menu.Item>
              </Menu.Dropdown>
            </Menu>
          </div>
        </div>

        {/* Course cover */}
        <div className="bg-white border border-red-100 shadow-sm rounded-2xl p-5 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              {course?.thumbnail ? (
                <img
                  src={course.thumbnail}
                  alt={course.title}
                  className="w-24 h-24 rounded-xl object-cover border border-gray-100"
                />
              ) : (
                <div className="w-24 h-24 rounded-xl bg-red-50 flex items-center justify-center text-red-600">
                  <School />
                </div>
              )}

              <div>
                <div className="text-gray-500 text-sm">Tên khóa học</div>
                <div className="text-xl font-bold text-gray-900">
                  {course?.title || "---"}
                </div>

                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <Badge color="red" variant="light">
                    {levelLabel}
                  </Badge>
                  <Badge color="gray" variant="light">
                    {lessonCount} bài học
                  </Badge>
                  <Badge color="gray" variant="light">
                    {enrolledCount} học viên
                  </Badge>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={open}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center gap-2 shadow-sm"
              >
                <Add fontSize="small" /> Thêm học viên
              </button>

              <button
                type="button"
                onClick={openTeacher}
                className="px-4 py-2 rounded-xl bg-[#f6c343] hover:bg-[#e7b632] text-gray-900 font-semibold flex items-center gap-2 shadow-sm"
              >
                <Add fontSize="small" /> Thêm giáo viên
              </button>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5 mb-6">
          <h2 className="text-base font-bold text-gray-900 mb-2">
            Mô tả khóa học
          </h2>
          <p className="leading-7 text-gray-800 whitespace-pre-wrap">
            {course?.description || "Chưa có mô tả."}
          </p>
        </div>

        {/* Teacher */}
        <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5 mb-6">
          <h2 className="text-base font-bold text-gray-900 mb-3">
            Giáo viên phụ trách
          </h2>

          {course?.assignedTeacher ? (
            <div className="flex items-center gap-4">
              <Avatar
                size="lg"
                radius="xl"
                src={course.assignedTeacher.avatar}
              />
              <div className="flex flex-col">
                <span className="text-gray-900 font-semibold">
                  {course.assignedTeacher.name}
                </span>
                <span className="text-gray-600 text-sm">
                  {course.assignedTeacher.email}
                </span>
                <Badge mt={6} color="red" variant="light" radius="sm">
                  Giảng viên HSK
                </Badge>
              </div>
            </div>
          ) : (
            <p className="text-gray-500 italic">
              Chưa có giáo viên nào phụ trách khóa học này.
            </p>
          )}
        </div>

        {/* Lessons */}
        <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MenuBook className="text-red-600" />
              <h2 className="text-base font-bold text-gray-900">
                Danh sách bài học
              </h2>
              <Badge color="red" variant="filled" radius="sm">
                {lessonCount}
              </Badge>
            </div>

            <button
              type="button"
              className="px-3 py-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 font-semibold flex items-center gap-2"
              onClick={() =>
                navigate(`/admin/lessons/create`, { state: { courseId } })
              }
            >
              <Add fontSize="small" /> Thêm bài học
            </button>
          </div>

          {lessons?.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lessons.map((lesson) => (
                <div
                  key={lesson._id}
                  className="border border-gray-100 rounded-xl p-4 hover:shadow-sm transition bg-[#fffdf7]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">
                        Bài {lesson.order}
                      </div>
                      <div className="text-lg font-bold text-gray-900">
                        {lesson.title}
                      </div>
                      <div className="text-sm text-gray-700 mt-1 line-clamp-2">
                        {lesson.description}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2">
                      <Badge
                        color={lesson.status === "active" ? "green" : "gray"}
                        variant="light"
                        radius="sm"
                      >
                        {lesson.status === "active" ? "Đang mở" : "Ẩn"}
                      </Badge>

                      <Badge
                        color={lesson.video_url ? "red" : "gray"}
                        variant="light"
                        radius="sm"
                        leftSection={<PlayCircle fontSize="small" />}
                      >
                        {lesson.video_url ? "Có video" : "Chưa có video"}
                      </Badge>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-4">
                    <button
                      type="button"
                      className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold"
                      onClick={() =>
                        navigate(`/admin/lessons/${lesson._id}`, {
                          state: { lesson },
                        })
                      }
                    >
                      Xem chi tiết
                    </button>

                    <button
                      type="button"
                      className="px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-800 text-sm font-semibold"
                      onClick={() =>
                        navigate(`/admin/lessons/edit/${lesson._id}`, {
                          state: { lesson },
                        })
                      }
                    >
                      Sửa bài
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center text-gray-500 italic">
              Chưa có bài học nào trong khóa này.
            </div>
          )}
        </div>

        {/* Students */}
        <div className="bg-white border border-gray-100 shadow-sm rounded-2xl p-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <Person className="text-red-600" />
              <h2 className="text-base font-bold text-gray-900">
                Học viên đã đăng ký
              </h2>
              <Badge color="red" variant="filled" radius="sm">
                {enrolledStudents?.length || 0}
              </Badge>
            </div>

            <button
              type="button"
              onClick={generatePDF}
              className="px-3 py-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 font-semibold flex items-center gap-2 w-fit"
            >
              <PictureAsPdf fontSize="small" /> Xuất PDF danh sách
            </button>
          </div>

          <div className="w-full overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-700 border border-gray-200 rounded-xl overflow-hidden">
              <thead className="bg-red-50 text-red-700 uppercase text-xs">
                <tr>
                  <th className="px-4 py-3 w-[60px]">#</th>
                  <th className="px-4 py-3">Học viên</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Ngày đăng ký</th>
                  <th className="px-4 py-3 w-[80px]"></th>
                </tr>
              </thead>
              <tbody className="bg-white">
                {enrolledStudents?.length > 0 ? (
                  enrolledStudents.map((student, index) => (
                    <tr
                      key={student._id}
                      className={`border-t hover:bg-gray-50 transition ${
                        index % 2 === 0 ? "bg-white" : "bg-[#fffdf7]"
                      }`}
                    >
                      <td className="px-4 py-3 font-semibold text-gray-900">
                        {index + 1}
                      </td>

                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar size="sm" radius="xl" src={student.avatar} />
                          <span className="font-medium text-gray-900">
                            {student.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3">{student.email}</td>

                      <td className="px-4 py-3">
                        {new Date(student.enrolledAt).toLocaleString("vi-VN")}
                      </td>

                      <td className="px-4 py-3">
                        <button
                          type="button"
                          className="text-red-500 hover:text-red-700"
                          onClick={() => onUnrollStudent(student._id)}
                          title="Xóa học viên"
                        >
                          <Delete fontSize="small" />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-8 text-center text-gray-500 italic"
                    >
                      Không có học viên nào đã đăng ký.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal thêm học viên */}
        <Modal
          closeOnClickOutside={false}
          opened={opened}
          onClose={close}
          title="Thêm học viên vào khóa HSK"
          size="650px"
          radius="lg"
          zIndex={10000}
          withinPortal
        >
          <Input
            placeholder="Nhập email học viên (VD: abc@gmail.com)"
            value={studentSearchTerm}
            onChange={(e) => setStudentSearchTerm(e.currentTarget.value)}
            rightSectionPointerEvents="all"
            mt="md"
            size="md"
            radius="md"
            rightSection={
              <Clear
                onClick={() => setStudentSearchTerm("")}
                style={{ cursor: "pointer" }}
              />
            }
          />

          <Divider my="md" label="Kết quả tìm kiếm" />

          <ScrollArea h={220}>
            {filteredStudents?.length > 0 ? (
              filteredStudents.map((student) => {
                const isAdded = selectedStudents.some(
                  (s) => s._id === student._id
                );
                return (
                  <div
                    key={student._id}
                    className="flex items-center justify-between px-3 py-3 border-b border-gray-100 hover:bg-gray-50 rounded-md"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar size="sm" radius="xl" src={student.avatar} />
                      <div className="flex flex-col">
                        <span className="text-gray-900 font-medium">
                          {student.name}
                        </span>
                        <span className="text-gray-600 text-xs">
                          {student.email}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={isAdded}
                      onClick={() =>
                        setSelectedStudents((prev) =>
                          isAdded ? prev : [...prev, student]
                        )
                      }
                      className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${
                        isAdded
                          ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                          : "bg-red-600 text-white hover:bg-red-700"
                      }`}
                    >
                      {isAdded ? "Đã thêm" : "Thêm"}
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="text-center text-gray-500 italic py-8">
                Nhập email để tìm học viên.
              </p>
            )}
          </ScrollArea>

          <Divider my="md" label="Danh sách đã chọn" />

          <div className="flex items-center justify-between mb-3">
            <span className="text-gray-800 font-semibold">
              {selectedStudents.length} học viên đã chọn
            </span>

            {selectedStudents.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedStudents([])}
                className="text-sm text-red-600 hover:underline"
              >
                Xoá tất cả
              </button>
            )}
          </div>

          <ScrollArea h={180}>
            {selectedStudents.length > 0 ? (
              selectedStudents.map((student) => (
                <div
                  key={student._id}
                  className="flex justify-between items-center px-3 py-2 rounded-md hover:bg-gray-50"
                >
                  <div className="flex items-center gap-3">
                    <Avatar size="sm" radius="xl" src={student.avatar} />
                    <div className="flex flex-col">
                      <span className="text-gray-900 font-medium">
                        {student.name}
                      </span>
                      <span className="text-gray-600 text-xs">
                        {student.email}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedStudents((prev) =>
                        prev.filter((s) => s._id !== student._id)
                      )
                    }
                    className="text-red-500 hover:text-red-700"
                    title="Bỏ chọn"
                  >
                    <Delete fontSize="small" />
                  </button>
                </div>
              ))
            ) : (
              <p className="text-center text-gray-500 italic py-6">
                Chưa chọn học viên nào.
              </p>
            )}
          </ScrollArea>

          {selectedStudents.length > 0 && (
            <button
              type="button"
              onClick={onSaveEnrollStudents}
              className="w-full mt-4 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              Lưu danh sách học viên
            </button>
          )}
        </Modal>

        {/* Modal thêm giáo viên */}
        <Modal
          closeOnClickOutside={false}
          opened={teacherModalOpened}
          onClose={closeTeacher}
          title="Thêm giáo viên phụ trách HSK"
          size="650px"
          radius="lg"
          zIndex={10000}
          withinPortal
        >
          <Input
            placeholder="Nhập email giáo viên"
            value={teacherSearchTerm}
            onChange={(e) => setTeacherSearchTerm(e.currentTarget.value)}
            rightSectionPointerEvents="all"
            mt="md"
            size="md"
            radius="md"
            rightSection={
              <Clear
                onClick={() => setTeacherSearchTerm("")}
                style={{ cursor: "pointer" }}
              />
            }
          />

          <Divider my="md" label="Kết quả tìm kiếm" />

          <ScrollArea h={220}>
            {filteredTeachers?.length > 0 ? (
              filteredTeachers.map((teacher) => {
                const isChosen = selectedTeacher?._id === teacher._id;
                return (
                  <div
                    key={teacher._id}
                    className="flex items-center justify-between px-3 py-3 border-b border-gray-100 hover:bg-gray-50 rounded-md"
                  >
                    <div className="flex items-center gap-3">
                      <Avatar size="sm" radius="xl" src={teacher.avatar} />
                      <div className="flex flex-col">
                        <span className="text-gray-900 font-medium">
                          {teacher.name}
                        </span>
                        <span className="text-gray-600 text-xs">
                          {teacher.email}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedTeacher(teacher)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${
                        isChosen
                          ? "bg-gray-100 text-gray-500"
                          : "bg-[#f6c343] text-gray-900 hover:bg-[#e7b632]"
                      }`}
                    >
                      {isChosen ? "Đã chọn" : "Chọn"}
                    </button>
                  </div>
                );
              })
            ) : (
              <p className="text-center text-gray-500 italic py-8">
                Nhập email để tìm giáo viên.
              </p>
            )}
          </ScrollArea>

          <Divider my="md" label="Giáo viên đã chọn" />

          {selectedTeacher ? (
            <div className="flex justify-between items-center px-3 py-3 rounded-md bg-[#fff8e1] border border-[#f6c343]">
              <div className="flex items-center gap-3">
                <Avatar size="md" radius="xl" src={selectedTeacher.avatar} />
                <div className="flex flex-col">
                  <span className="text-gray-900 font-semibold">
                    {selectedTeacher.name}
                  </span>
                  <span className="text-gray-700 text-xs">
                    {selectedTeacher.email}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedTeacher(null)}
                className="text-red-500 hover:text-red-700"
                title="Bỏ chọn"
              >
                <Delete fontSize="small" />
              </button>
            </div>
          ) : (
            <p className="text-center text-gray-500 italic py-6">
              Chưa chọn giáo viên nào.
            </p>
          )}

          {selectedTeacher && (
            <button
              type="button"
              onClick={onSaveEnrollTeachers}
              className="w-full mt-4 px-4 py-2.5 rounded-xl bg-[#f6c343] hover:bg-[#e7b632] text-gray-900 font-bold"
            >
              Lưu giáo viên phụ trách
            </button>
          )}
        </Modal>
      </div>
    </div>
  );
}

export default AdminCourseDetail;
