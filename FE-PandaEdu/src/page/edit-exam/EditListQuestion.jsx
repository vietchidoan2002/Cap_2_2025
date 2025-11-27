/* eslint-disable react-hooks/exhaustive-deps */
import { saveQuestions } from "@/components/edit-exam/api/questionService";
import ChildQuestionsForm from "@/components/edit-exam/questionList/ChildQuestionsForm";
import { formSchema } from "@/components/edit-exam/questionList/schemaValidate";
import useFetchExamData from "@/hooks/useFetchExamData";
import { uploadImage } from "@/util/firebase/firebaseUtils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Progress } from "@mantine/core";
import { Add, ArrowBack, Delete } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import HSKPreview from "@/components/edit-exam/HSKPreview";

function EditListQuestion() {
  const { examId } = useParams();
  const location = useLocation();
  const isStartTimeOver = location.state;
  const navigate = useNavigate();
  const [imgUrls, setImgUrls] = useState({});
  const [audioUrl, setAudioUrl] = useState({});
  const [progress, setProgress] = useState();

  const { data: examData } = useFetchExamData(examId);

  const defaultSingleQuestion = {
    parentQuestion: "",
    imgUrl: "",
    paragraph: "",
    type: "",
    point: 0,
    instruction: "",
    audioUrl: "",
    childQuestions: [
      {
        id: "",
        content: "",
        options: [],
        correctAnswer: "",
      },
    ],
  };

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      questions: [defaultSingleQuestion],
    },
    resolver: zodResolver(formSchema),
    mode: "onChange",
  });

  const { fields: questionFields, append, remove } = useFieldArray({
    control,
    name: "questions",
  });

  useEffect(() => {
    if (examData) {
      reset({
        questions: examData.questions || [defaultSingleQuestion],
      });
    }
  }, [examData, reset]);

  const handleAudioChange = async (e, qIndex) => {
    if (isStartTimeOver) return;
    const file = e.target.files[0];
    if (file) {
      const url = await uploadImage(file, (p) => setProgress(p));
      setValue(`questions.${qIndex}.audioUrl`, url, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setAudioUrl((prev) => ({ ...prev, [qIndex]: url }));
    }
  };

  const handleThumbnailChange = async (e, qIndex) => {
    if (isStartTimeOver) return;
    const file = e.target.files[0];
    if (file) {
      const url = await uploadImage(file, () => {});
      setValue(`questions.${qIndex}.imgUrl`, url, {
        shouldValidate: true,
        shouldDirty: true,
      });
      setImgUrls((prev) => ({ ...prev, [qIndex]: url }));
    }
  };

  const onSubmit = async (data) => {
    if (isStartTimeOver) {
      alert("Không thể chỉnh sửa vì thời gian bắt đầu đã qua.");
      return;
    }
    const res = await saveQuestions(examId, data.questions);
    if (res.status === 200) {
      alert("Lưu câu hỏi thành công");
      navigate(-1);
    }
  };

  const watchedQuestions = useWatch({ control, name: "questions" });

  return (
    <div className="w-full my-6">
      {/* ===== Header ===== */}
      <div className="flex items-center gap-4 mb-4">
        <button
          className="p-2 text-primary rounded-full shadow-sm hover:bg-gray-100"
          onClick={() => navigate(`/manage-document/exam/edit/${examId}`)}
          title="Quay lại"
          type="button"
        >
          <ArrowBack />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-primary">
            Chỉnh sửa câu hỏi (theo layout HSK)
          </h1>
          {isStartTimeOver && (
            <p className="text-red-600 text-sm mt-1">
              Đã quá giờ bắt đầu, không thể chỉnh sửa.
            </p>
          )}
        </div>
      </div>

      <hr className="my-4" />

      {/* ===== PREVIEW layout HSK2 giống Upload ===== */}
      <div className="border border-gray-300 p-4 rounded shadow bg-white">
        <h2 className="font-bold text-lg mb-3">Preview theo layout HSK2:</h2>
        <HSKPreview
          questions={watchedQuestions || []}
          reading1Images={examData?.reading1Images || []}
          reading2WordBank={examData?.reading2WordBank || []}
          reading4BankFirst={examData?.reading4BankFirst || []}
          reading4BankSecond={examData?.reading4BankSecond || []}
        />
      </div>

      <hr className="my-6" />

      {/* ===== FORM EDIT ===== */}
      <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-8">
        {questionFields.map((question, qIndex) => (
          <div
            key={question.id}
            className="border border-gray-300 border-solid rounded-lg p-4 shadow bg-white"
            id={`q${qIndex}`}
          >
            {/* ===== Part header ===== */}
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-primary">
                Part {qIndex + 1}
              </h2>

              <button
                type="button"
                onClick={() => remove(qIndex)}
                className={`second-btn flex items-center gap-2 ${
                  isStartTimeOver ? "opacity-60 cursor-not-allowed" : ""
                }`}
                disabled={isStartTimeOver}
              >
                <Delete /> Xóa Part {qIndex + 1}
              </button>
            </div>

            {/* Parent title */}
            <div className="mb-4">
              <label className="font-semibold block mb-2">Tiêu đề Part:</label>
              <input
                {...register(`questions.${qIndex}.parentQuestion`)}
                placeholder="VD: HSK2 - 听力 第一部分"
                className="border border-gray-300 p-3 w-full rounded"
                disabled={isStartTimeOver}
              />
              {errors.questions?.[qIndex]?.parentQuestion && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.questions[qIndex].parentQuestion.message}
                </p>
              )}
            </div>

            {/* Paragraph */}
            <div className="mb-4">
              <label className="font-semibold block mb-2">
                Đoạn văn / hướng dẫn:
              </label>
              <textarea
                {...register(`questions.${qIndex}.paragraph`)}
                placeholder="Đoạn văn bản / hướng dẫn cho Part"
                className="border border-gray-300 h-24 p-3 w-full rounded"
                disabled={isStartTimeOver}
              />
              {errors.questions?.[qIndex]?.paragraph && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.questions[qIndex].paragraph.message}
                </p>
              )}
            </div>

            {/* Image */}
            <div className="mb-4 border border-gray-200 rounded p-4">
              <label className="block font-bold text-gray-700 mb-2">
                Hình ảnh (nếu có)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleThumbnailChange(e, qIndex)}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                disabled={isStartTimeOver}
              />
              {progress > 0 && progress < 100 && (
                <Progress value={progress} className="mt-2" />
              )}

              {(question?.imgUrl || imgUrls[qIndex]) && (
                <div className="flex justify-center mt-3">
                  <img
                    src={question.imgUrl || imgUrls[qIndex]}
                    alt={`Thumbnail Preview ${qIndex + 1}`}
                    className="max-h-64 object-contain rounded"
                  />
                </div>
              )}
            </div>

            {/* Audio */}
            <div className="mb-6 border border-gray-200 rounded p-4">
              <label className="block font-bold text-gray-700 mb-2">
                Audio file (nếu có)
              </label>
              <input
                type="file"
                accept="audio/*"
                onChange={(e) => handleAudioChange(e, qIndex)}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                disabled={isStartTimeOver}
              />

              {(question.audioUrl || audioUrl[qIndex]) && (
                <audio
                  controls
                  className="mt-3 w-full"
                  src={question.audioUrl || audioUrl[qIndex]}
                >
                  Your browser does not support the audio element.
                </audio>
              )}
            </div>

            {/* Child questions */}
            <div className="border-t border-dashed border-gray-300 pt-4">
              <ChildQuestionsForm
                control={control}
                register={register}
                errors={errors}
                nestIndex={qIndex}
                isStartTimeOver={isStartTimeOver}
              />
            </div>
          </div>
        ))}

        {/* Add part */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => append(defaultSingleQuestion)}
            className={`flex items-center gap-2 px-4 py-3 rounded-md duration-150 ${
              isStartTimeOver
                ? "bg-gray-400 text-gray-700 cursor-not-allowed"
                : "bg-blue-100 text-blue-700 hover:bg-blue-200"
            }`}
            disabled={isStartTimeOver}
          >
            <Add fontSize="small" /> Thêm phần câu hỏi mới
          </button>
        </div>

        {/* Errors */}
        {Object.keys(errors).length > 0 && (
          <p className="text-red-600 text-center font-semibold">
            Vui lòng sửa các lỗi validation trước khi lưu.
          </p>
        )}

        {/* Submit */}
        <div className="flex justify-end">
          <button
            type="submit"
            className={`primary-btn ${
              isStartTimeOver ? "bg-gray-400 text-gray-700 cursor-not-allowed" : ""
            }`}
            disabled={isStartTimeOver || isSubmitting}
          >
            Lưu bài thi
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditListQuestion;