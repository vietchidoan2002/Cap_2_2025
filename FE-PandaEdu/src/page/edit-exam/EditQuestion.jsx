import QuestionInputForm from "@/components/edit-exam/QuestionInputForm";
import HSKPreview from "@/components/edit-exam/HSKPreview";
import { ArrowBack } from "@mui/icons-material";
import { useLocation, useNavigate } from "react-router-dom";

function EditQuestion({ isRevisionMode = false }) {
  const location = useLocation();
  const navigate = useNavigate();
  const question = location.state;

  return (
    <div className="py-4">
      {/* Header giống EditExam/Upload */}
      <div className="flex items-center gap-4 mb-4">
        <button
          className="p-2 text-primary rounded-full shadow-sm hover:bg-gray-100"
          onClick={() => navigate(-1)}
          title="Quay lại"
        >
          <ArrowBack />
        </button>
        <div>
          <label className="font-bold text-2xl text-primary">
            Chỉnh sửa câu hỏi
          </label>
          {question?.content && (
            <p className="text-gray-500 italic mt-1">{question.content}</p>
          )}
        </div>
      </div>

      <hr className="my-4" />

      {/* Preview 1 part theo layout Upload (giống y hệt UI) */}
      {question && (
        <div className="border border-gray-300 p-4 rounded shadow bg-white mb-6">
          <h2 className="font-bold text-lg mb-3">Preview theo layout HSK2:</h2>
          <HSKPreview questions={[question]} />
        </div>
      )}

      {/* Form */}
      <QuestionInputForm
        isRevisionMode={isRevisionMode}
        question={question}
        onSaveCallback={() => navigate(-1, { replace: true })}
      />
    </div>
  );
}

export default EditQuestion;
