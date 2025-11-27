import { Navigate } from "react-router-dom";

// import { useNavigate } from "react-router-dom";
import AdminLayOut from "../layout/AdminLayout";
import MainLayout from "../layout/MainLayout";
import Forbiden from "../page/forbiden/Forbiden";
import ChinesePracticeUI from "../page/Home/Home";
import Login from "../page/Login/Login";
import PageNotFound from "../page/not-found/PageNotFound";

import ProtectedRoute from "./ProtectedRoute";
import TeacherCourse from "../page/teacher-course/TeacherCourse";
import ManageDocumentLayout from "../layout/ManageDocumentLayout";
import ManageFlashcard from "../page/manage-document/ManageFlashcard";
import FlashcardDetail from "../page/FlashcardDetail/FlashcardDetail";
import CreateFlashcard from "../page/flashcard/CreateFlashcard";
import Vocabularies from "../page/Vocabulary/Vocabularies";
import AddVocabulary from "../page/Vocabulary/AddVocabulary";
import VocabularyDetail from "../page/Vocabulary/VocabularyDetail";
import ManageExam from "../page/manage-document/ManageExam";
import PracticeLayout from "../layout/PracticeLayout";
import Deck from "../page/Practice/flashcard/Deck";
import EditExam from "../page/edit-exam/EditExam";
import Course from "../page/admin/pages/Course/Course";
import CreateAccount from "../page/admin/pages/CreateAccount/CreateAccount";
import NewCourse from "../components/new-course/NewCourse";
import Student from "../page/admin/pages/Student/Student";
import Teacher from "../page/admin/pages/Teacher/Teacher";
import AdminCourseDetail from "../page/admin/pages/Course/AdminCourseDetail";
import ExamReport from "../page/exam-report/ExamReport";
import ExamListPage from "../page/Practice/Exam/examList";
import ExamDetailPage from "../page/Practice/Exam/examDetail";
import ExamDoingPage from "../page/Practice/Exam/examDoing";
import ExamResultPage from "../page/Practice/Exam/examResults";

// Public routes không cần bảo vệ
export const publicRoutes = [
  {
    path: "/",
    element: <MainLayout />,
    children: [{ index: true, element: <ChinesePracticeUI /> }],
  },
  {
    path: "login",
    element: <Login />,
  },
  {
    path: "not-allowed",
    element: <Forbiden />,
  },
  {
    path: "*",
    element: <PageNotFound />,
  },
];

// Admin routes, chỉ cho role ADMIN
export const adminRoutes = [
  {
    path: "/admin",
    element: (
      <ProtectedRoute element={<AdminLayOut />} allowedRoles={["admin"]} />
    ),
    children: [
      {
        index: true,
        element: <Navigate to="courses" replace />,
      },
      //     {
      //         path: 'main',
      //         element: <MainDash />,
      //     },
      {
        path: "students",
        element: <Student />,
      },
      {
        path: "teachers",
        element: <Teacher />,
      },
      {
        path: "courses",
        element: <Course />,
      },
      {
        path: "create-account",
        element: <CreateAccount />,
      },
      {
        path: "courses/:courseId",
        element: <AdminCourseDetail />,
      },
      {
        path: "new-course",
        element: <NewCourse isEditMode={false} />,
      },
      {
        path: "edit/:courseId",
        element: <NewCourse isEditMode={true} />,
      },
    ],
  },
];

// // Teacher routes, chỉ cho role TEACHER
export const teacherRoutes = [
  {
    path: "/teacher",
    element: (
      <ProtectedRoute element={<MainLayout />} allowedRoles={["teacher"]} />
    ),
    children: [
      { index: true, element: <TeacherCourse /> },
      //     {
      //         path: 'new-course',
      //         element: <NewCourse isEditMode={false} />,
      //     },
      //     {
      //         path: 'edit-course/:courseId',
      //         element: <NewCourse isEditMode={true} />,
      //     },
    ],
  },
  // {
  //     path: '/teacher/edit/:courseId',
  //     element: (
  //         <ProtectedRoute
  //             element={<EditCourseLayout />}
  //             allowedRoles={['teacher']}
  //         />
  //     ),
  //     children: [
  //         { index: true, element: <EditCourse /> },
  //         { path: 'vocabulary', element: <EditVocabulary /> },
  //         { path: 'grammar', element: <EditGrammar /> },
  //         {
  //             path: 'question/:lessonId/:renshuuId',
  //             element: <EditQuestion isRevisionMode={true} />,
  //         },
  //         {
  //             path: 'students',
  //             element: <CourseStudentTable />,
  //         },
  //     ],
  // },

  {
    path: "/manage-document",
    element: (
      <ProtectedRoute
        element={<MainLayout isFooter={false} />}
        allowedRoles={["teacher"]}
      />
    ),
    children: [
      {
        path: "",
        element: <ManageDocumentLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="flashcard" replace />,
          },
          { path: "flashcard", element: <ManageFlashcard /> },
          {
            path: "flashcard/create-flashcard",
            element: <CreateFlashcard />,
          },
          //   {
          //       path: 'flashcard/edit/:deckId',
          //       element: <EditFlashcard />,
          //   },
          {
            path: "flashcard/study/:deckId",
            element: <FlashcardDetail />,
          },
          { path: "exam", element: <ManageExam /> },
          { path: "exam/edit/:examId", element: <EditExam /> },
            {
                path: 'exam/edit/:examId/report',
                element: <ExamReport />,
            },
          //   {
          //       path: 'exam/edit/:examId/report/:studentId',
          //       element: <ReportDetails />,
          //   },
          //   {
          //       path: 'exam/edit/:examId/:questionId',
          //       element: <EditQuestion />,
          //   },
          { path: "vocab", element: <Vocabularies /> },
          {
            path: "vocab/create-vocab",
            element: <AddVocabulary />,
          },
          {
            path: "vocab/study/:id",
            element: <VocabularyDetail />,
          },
          //   {
          //       path: 'vocab/edit/:id',
          //       element: <EditFlashcard />,
          //   },
          //   { path: 'kanji', element: <Kanji /> },
          //   {
          //       path: 'kanji/create-kanji',
          //       element: <AddKanji />,
          //   },
        ],
      },
      //   {
      //       path: 'exam/edit/:examId/questions',
      //       element: <EditListQuestion />,
      //   },
    ],
  },
];

// // Student routes, chỉ cho role STUDENT
// export const studentRoutes = [
//     {
//         path: '/courses',
//         element: (
//             <ProtectedRoute
//                 element={<MainLayout />}
//                 allowedRoles={['student']}
//             />
//         ),
//         children: [
//             {
//                 index: true,
//                 element: <StudentCourse />,
//             },
//         ],
//     },
//     {
//         path: '/courses/:courseId',
//         element: (
//             <ProtectedRoute
//                 element={<CourseDetail />}
//                 allowedRoles={['student']}
//             />
//         ),
//     },
// ]

// // Profile routes, mọi user đã đăng nhập đều có thể truy cập, bạn có thể mở rộng kiểm soát roles nếu cần
// export const profileRoutes = [
//     {
//         path: '/profile',
//         element: (
//             <ProtectedRoute
//                 element={<ProfieLayout />}
//                 allowedRoles={['admin', 'teacher', 'student']}
//             />
//         ),
//         children: [
//             {
//                 index: true,
//                 element: <ProfileUser />,
//             },
//         ],
//     },
// ]

// // Kanji routes, nếu muốn bảo vệ, bạn có thể thêm ProtectedRoute hoặc để public tùy yêu cầu
// export const kanjiRoutes = [
//     {
//         path: '/kanji',
//         element: <KanjiLayout />,
//         children: [
//             {
//                 index: true,
//                 element: <KanjiPage />,
//             },
//             {
//                 path: '/kanji/:kanjiId',
//                 element: <KanjiDetail />,
//             },
//             {
//                 path: '/kanji/:kanjiId/stroke-practice',
//                 element: <KanjiStrokePractice />,
//             },
//         ],
//     },
// ]

// // Event routes
// export const eventRoutes = [
//     {
//         path: '/event',
//         element: <KanjiLayout />,
//         children: [
//             {
//                 index: true,
//                 element: <Event />,
//             },
//         ],
//     },
// ]

// // Practice routes, tùy bạn có thể add role protection nếu muốn
export const practiceRoutes = [
  {
    path: "/practice",
    element: <MainLayout />,
    children: [
      {
        path: "",
        element: <PracticeLayout />,
        children: [
          {
            index: true,
            element: <Navigate to="flashcard" replace />,
          },
          { path: "flashcard", element: <Deck /> },
          // { path: 'flashcard/:deckId', element: <Flashcard /> },
          // { path: 'vocabulary', element: <VocabularyList /> },
          // { path: 'vocabulary/:id', element: <VocabularyDetail /> },

          // { path: 'memory', element: <MemoryCardGame /> },
          // { path: 'mini-rpg', element: <MiniRPGGame /> },

          // { path: 'voice', element: <Voice /> },
          // { path: 'renshuu', element: <Renshuu /> },
          // { path: 'translate', element: <Translate /> },

          {
              path: 'exam',
              children: [
                  {
                      index: true,
                      element: <ExamListPage />,
                  },
                  {
                      path: ':exam_id',
                      element: <ExamDetailPage />,
                  },
                  // // {
                  // //     path: 'doing/:attemptId',
                  // //     element: <ExamDoingPage />,
                  // // },
                  {
                      path: 'result/:attemptId',
                      element: <ExamResultPage />,
                  },
              ],
          },
        ],
      },
    ],
  },
  {
      path: 'practice/exam/doing/:exam_id',
      element: <ExamDoingPage />,
  },
];
