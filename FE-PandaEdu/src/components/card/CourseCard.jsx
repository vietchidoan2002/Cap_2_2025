const FALLBACK_THUMB =
  "https://scontent.fsgn2-4.fna.fbcdn.net/v/t39.30808-6/299716965_544143907503966_8308327635397283980_n.png?_nc_cat=101&ccb=1-7&_nc_sid=cc71e4&_nc_ohc=WW1FCWFCyYcQ7kNvwFx1L21&_nc_oc=AdmGYenTO0yiMiDYqJ0wg6E8LK3vRTKNnKH8uKrPAKlZIlpFRDkCTsmkjnBrJtu3LFA&_nc_zt=23&_nc_ht=scontent.fsgn2-4.fna&_nc_gid=B6Y2CLBhY1rNr_2OHqJw8w&oh=00_AfiIabBxjtu2Whx84hPKGSz8oIfwCxZ8iUZNW4RYhoizxw&oe=69227409";

const CourseCard = ({ course, teacherName }) => {
  const {
    title,
    thumbnail,
    targetLevel,
    description,
    status,
    stats = {},
  } = course || {};

  const {
    lessonCount = 0,
    enrolledCount = 0,
    ratingAvg = 0,
    ratingCount = 0,
  } = stats;

  const isActive = status === "active";

  const handleImgError = (e) => {
    e.target.onerror = null;
    e.target.src = FALLBACK_THUMB;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden flex flex-col h-full">
      {/* Image */}
      <div className="relative w-full aspect-[16/9]">
        <img
          src={thumbnail || FALLBACK_THUMB}
          alt={title || "Khóa học"}
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={handleImgError}
        />
      </div>

      {/* Content */}
      <div className="p-4 flex-1 flex flex-col">
        {/* Title + status */}
        <div className="flex justify-between items-start gap-2">
          <div className="space-y-1">
            <h2 className="font-semibold text-gray-900 text-sm line-clamp-2">
              {title}
            </h2>
            {targetLevel && (
              <span className="inline-flex items-center text-[11px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-600 font-medium">
                {targetLevel}
              </span>
            )}
          </div>

          <span
            className={`text-[11px] px-2 py-0.5 rounded-full whitespace-nowrap font-medium ${
              isActive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-gray-100 text-gray-500"
            }`}
          >
            {isActive ? "Đang mở" : "Bản nháp"}
          </span>
        </div>

        {/* Description */}
        {description && (
          <p className="mt-2 text-xs text-gray-600 line-clamp-2">
            {description}
          </p>
        )}

        {/* Stats */}
        <div className="mt-3 grid grid-cols-3 gap-2 text-[11px] text-gray-600">
          <div>
            <p className="text-gray-400">Bài học</p>
            <p className="font-semibold text-gray-800">{lessonCount}</p>
          </div>
          <div>
            <p className="text-gray-400">Học viên</p>
            <p className="font-semibold text-gray-800">{enrolledCount}</p>
          </div>
          <div>
            <p className="text-gray-400">Đánh giá</p>
            {ratingCount > 0 ? (
              <p className="font-semibold text-gray-800">
                {ratingAvg.toFixed(1)}/5
              </p>
            ) : (
              <p className="font-semibold text-gray-800">Chưa có</p>
            )}
          </div>
        </div>

        {/* Teacher + rating detail (đẩy xuống đáy) */}
        <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between gap-4 text-[11px] text-gray-600">
          <div className="truncate">
            <p className="text-gray-400">Giáo viên</p>
            <p className="font-medium text-gray-800 truncate">
              {teacherName || "Đang cập nhật"}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
