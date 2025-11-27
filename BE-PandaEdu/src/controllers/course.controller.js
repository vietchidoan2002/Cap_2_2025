const User = require("../models/User.model");
const Course = require("../models/Course.model");
const Enrollment = require("../models/Enrollment.model");
const Lesson = require("../models/Lesson.model");

const ApiRes = require("../res/apiRes");

exports.getCoursesForAdmin = async (req, res) => {
  const { title, page, limit, targetLevel, status } = req.query;

  const filter = {};
  if (title) {
    filter.title = { $regex: title, $options: "i" };
  }
  if (targetLevel) {
    filter.targetLevel = targetLevel;
  }
  if (status) {
    filter.status = status;
  }
  const skip = (page - 1) * limit;
  const courses = await Course.find(filter)
    .sort({ createdAt: -1 })
    .skip(parseInt(skip))
    .limit(parseInt(limit));

  return ApiRes.success(res, "Lấy danh sách khóa học thành công", courses);
};

exports.getCoursesForTeacher = async (req, res) => {
  const { title, page = 1, limit = 10, targetLevel, status } = req.query;

  const filter = { assignedTeacher: req.user.id };

  if (title) {
    filter.title = { $regex: title, $options: "i" };
  }
  if (targetLevel) {
    filter.targetLevel = targetLevel;
  }
  if (status) {
    filter.status = status;
  }

  const pageNumber = parseInt(page);
  const limitNumber = parseInt(limit);
  const skip = (pageNumber - 1) * limitNumber;

  const [courses, total] = await Promise.all([
    Course.find(filter)
      .populate("assignedTeacher", "name email phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber)
      .lean(),
    Course.countDocuments(filter),
  ]);

  // Nếu bạn đã có ApiRes.successWithMeta thì dùng cái này
  return ApiRes.successWithMeta(
    res,
    "Lấy danh sách khóa học thành công",
    courses,
    {
      page: pageNumber,
      limit: limitNumber,
      total,
      totalPages: Math.ceil(total / limitNumber),
    }
  );
};

exports.getCoursesForStudent = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;
  const userId = req.user.id;
  const enrollmentDocs = await Enrollment.find({ user: userId }).select(
    "course"
  );
  const courses = await Course.find({
    _id: { $in: enrollmentDocs.map((doc) => doc.course) },
  })
    .populate("assignedTeacher", "name email phone")
    .sort({ createdAt: -1 })
    .skip(parseInt(skip))
    .limit(parseInt(limit));
  return ApiRes.success(res, "Lấy danh sách khóa học thành công", courses);
};

exports.getCourseUsers = async (req, res) => {
  const { courseId } = req.params;
  const enrollments = await Enrollment.find({ course: courseId }).populate(
    "user",
    "name email role"
  );
  const users = enrollments.map((enrollment) => enrollment.user);
  return ApiRes.success(
    res,
    "Lấy danh sách người dùng của khóa học thành công",
    users
  );
};

exports.getCourseDetails = async (req, res) => {
  const { courseId } = req.params;
  const user = req.user;
  if (user.role === "student") {
    const enrollment = await Enrollment.findOne({
      course: courseId,
      user: user.id,
    });
    if (!enrollment) {
      return ApiRes.error(res, "Bạn chưa đăng ký khóa học này", 403);
    }
  }

  const course = await Course.findById(courseId).populate(
    "assignedTeacher",
    "name email"
  );
  if (!course) {
    return ApiRes.error(res, "Không tìm thấy khóa học", 404);
  }

  if (user.role === "teacher") {
    if (course.assignedTeacher._id.toString() !== user.id) {
      return ApiRes.error(res, "Bạn không có quyền truy cập khóa học này", 403);
    }
  }
  const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 });
  return ApiRes.success(res, "Lấy chi tiết khóa học thành công", {
    course,
    lessons,
  });
};

exports.createCourseForTeacher = async (req, res) => {
  try {
    const { title, assignedTeacher, ...rest } = req.body;

    const teacher = await User.findById(assignedTeacher).select("role");
    if (!teacher || teacher.role !== "teacher") {
      return res
        .status(400)
        .json({
          message:
            "Không tìm thấy teacher hoặc assignedTeacher phải là teacher",
        });
    }
    const doc = await Course.create({
      title,
      assignedTeacher,
      createdBy: req.user._id,
      ...rest,
    });

    await doc.save();
    res.status(201).json(doc);
  } catch (error) {
    console.error("Lỗi khi tạo khóa học:", error);
    res.status(500).json({ error: "Lỗi máy chủ nội bộ" });
  }
};

exports.updateCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const {
      title,
      assignedTeacher,
      description,
      targetLevel,
      thumbnail,
      status,
    } = req.body;

    const course = await Course.findById(courseId);
    if (!course) {
      return ApiRes.error(res, "Không tìm thấy khóa học", 404);
    }

    // Check permissions
    if (req.user.role === "teacher") {
      // Teacher can only update their own courses
      if (course.assignedTeacher.toString() !== req.user.id) {
        return ApiRes.error(
          res,
          "Bạn không có quyền cập nhật khóa học này",
          403
        );
      }
    }
    // Admin can update any course

    // If changing assignedTeacher, verify it's a valid teacher
    if (
      assignedTeacher &&
      assignedTeacher !== course.assignedTeacher.toString()
    ) {
      const teacher = await User.findById(assignedTeacher).select("role");
      if (!teacher || teacher.role !== "teacher") {
        return ApiRes.error(
          res,
          "Không tìm thấy teacher hoặc assignedTeacher phải là teacher",
          400
        );
      }
    }

    // Update fields
    const allowedFields = [
      "title",
      "assignedTeacher",
      "description",
      "targetLevel",
      "thumbnail",
      "status",
    ];
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        course[field] = req.body[field];
      }
    });

    await course.save();

    const updatedCourse = await Course.findById(courseId).populate(
      "assignedTeacher",
      "name email phone"
    );
    return ApiRes.success(res, "Cập nhật khóa học thành công", updatedCourse);
  } catch (error) {
    console.error("Lỗi khi cập nhật khóa học:", error);
    return ApiRes.error(res, "Lỗi máy chủ nội bộ", 500);
  }
};

exports.addStudentToCourseByEmail = async (req, res) => {
  try {
    const { studentEmail, courseId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }
    const student = await User.findOne({
      email: studentEmail,
      role: "student",
    });
    if (!student) {
      return res
        .status(404)
        .json({
          message: "Không tìm thấy học sinh hoặc không phải vai trò student",
        });
    }
    const existingEnrollment = await Enrollment.findOne({
      user: student._id,
      course: course._id,
    });
    if (existingEnrollment) {
      return res
        .status(400)
        .json({ message: "Học sinh đã tham gia khóa học này" });
    }
    const doc = await Enrollment.create({
      user: student._id,
      course: course._id,
    });
    await doc.save();
    await Course.findByIdAndUpdate(course._id, {
      $inc: { "stats.enrolledCount": 1 },
    }).exec();
    res
      .status(200)
      .json({
        message: "Thêm học sinh vào khóa học thành công",
        enrollment: doc,
      });
  } catch (error) {
    console.error("Lỗi khi thêm học sinh vào khóa học:", error);
    res.status(500).json({ error: "Lỗi máy chủ nội bộ" });
  }
};

exports.kickStudentFromCourseByEmail = async (req, res) => {
  try {
    const { studentEmail, courseId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: "Không tìm thấy khóa học" });
    }
    const student = await User.findOne({
      email: studentEmail,
      role: "student",
    });
    if (!student) {
      return res
        .status(404)
        .json({
          message: "Không tìm thấy học sinh hoặc không phải vai trò student",
        });
    }

    const deleted = await Enrollment.findOneAndDelete({
      user: student._id,
      course: course._id,
    });
    if (!deleted) {
      return res
        .status(400)
        .json({ message: "Học sinh không tham gia khóa học này" });
    }
    await Course.findByIdAndUpdate(course._id, {
      $inc: { "stats.enrolledCount": -1 },
    }).exec();
    res.status(200).json({ message: "Xóa học sinh khỏi khóa học thành công" });
  } catch (error) {
    console.error("Lỗi khi xóa học sinh khỏi khóa học:", error);
    res.status(500).json({ error: "Lỗi máy chủ nội bộ" });
  }
};
