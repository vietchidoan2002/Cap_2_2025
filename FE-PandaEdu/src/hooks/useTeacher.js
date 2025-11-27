import axiosInstance from "@/network/httpRequest";
import { useQuery } from "@tanstack/react-query";

/* -------------------- Query Keys -------------------- */
const TEACHER_KEYS = {
  all: ["teachers"],
  list: (role) => [...TEACHER_KEYS.all, "list", role],
  detail: (id) => [...TEACHER_KEYS.all, "detail", id],
  courses: (id) => [...TEACHER_KEYS.all, "courses", id],
};

/* -------------------- API -------------------- */
const teacherApi = {
  // GET LIST — chỉ lấy teacher
  getAllTeachers: async ({ role }) => {
    const response = await axiosInstance.get("/users/get-users", {
      params: role ? { role } : {},
    });
    return response.data.data.users; // array teacher
  },

  // GET DETAIL
  getTeacherById: async (id) => {
    const res = await axiosInstance.get(`/users/get-user/${id}`);
    return res.data.data; // object teacher
  },

  // GET COURSES TEACHER PHỤ TRÁCH
  getTeacherCourses: async (id) => {
    const res = await axiosInstance.get(`/course/teacher/${id}`);
    return res.data.data;
  },
};

/* -------------------- HOOKS -------------------- */
export const useTeachers = (role = "teacher") =>
  useQuery({
    queryKey: TEACHER_KEYS.list(role),
    queryFn: () => teacherApi.getAllTeachers({ role }),
  });

export const useTeacherById = (teacherId) =>
  useQuery({
    queryKey: TEACHER_KEYS.detail(teacherId),
    queryFn: () => teacherApi.getTeacherById(teacherId),
    enabled: !!teacherId,
  });

export const useTeacherCourses = (teacherId) =>
  useQuery({
    queryKey: TEACHER_KEYS.courses(teacherId),
    queryFn: () => teacherApi.getTeacherCourses(teacherId),
    enabled: !!teacherId,
  });

export { teacherApi, TEACHER_KEYS };
