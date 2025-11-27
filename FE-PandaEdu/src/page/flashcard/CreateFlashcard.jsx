import useFetchAllGrammars from "@/hooks/useFetchAllGrammars";
import useFetchAllVocabularies from "@/hooks/useFetchAllVocabularies";
import axiosInstance from "@/network/httpRequest";
import { LoadingOverlay } from "@mantine/core";
import AddIcon from "@mui/icons-material/Add";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import BookIcon from "@mui/icons-material/Book";
import ChatBubbleIcon from "@mui/icons-material/ChatBubble";
import CloseIcon from "@mui/icons-material/Close";
import SaveIcon from "@mui/icons-material/Save";
import SearchIcon from "@mui/icons-material/Search";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

const CreateFlashcard = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItem, setSelectedItem] = useState([]);
  const [flashcards, setFlashcards] = useState([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [deckName, setDeckName] = useState("");
  const [view, setView] = useState("create");
  const [flashcardType, setFlashcardType] = useState("vocabulary");
  const [isSaving, setIsSaving] = useState(false);

  const { data: vocabularies = [], isLoading: isLoadingVocab } =
    useFetchAllVocabularies();
  const { data: grammars = [], isLoading: isLoadingGrammar } =
    useFetchAllGrammars();

  // Filter data theo search
  const filteredData = (
    flashcardType === "vocabulary" ? vocabularies : grammars
  )?.filter((item) => {
    const str = JSON.stringify(item).toLowerCase();
    return str.includes(searchTerm.toLowerCase());
  });

  // Add/remove chọn
  const addToSelected = (item) => {
    if (!selectedItem.find((s) => s._id === item._id)) {
      setSelectedItem([...selectedItem, item]);
    }
  };
  const removeFromSelected = (id) =>
    setSelectedItem(selectedItem.filter((i) => i._id !== id));

  // Tạo preview flashcards
  const createFlashcards = () => {
    if (!deckName.trim() || selectedItem.length === 0) return;

    let newCards = [];
    if (flashcardType === "vocabulary") {
      newCards = selectedItem.map((v) => ({
        id: v._id,
        front: { text: v.chinese, subtext: v.pinyin },
        back: {
          text: v.vietnamese,
          example: v.example?.chinese ?? "",
          translation: v.example?.vietnamese ?? "",
        },
      }));
    } else {
      newCards = selectedItem.map((g) => ({
        id: g._id,
        front: { text: g.structure, subtext: g.level },
        back: {
          text: g.explanation,
          example: g.examples?.[0]?.chinese ?? "",
          translation: g.examples?.[0]?.vietnamese ?? "",
        },
      }));
    }

    setFlashcards(newCards);
    setView("preview");
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  // next/prev
  const nextCard = () => {
    if (currentCardIndex < flashcards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1);
      setIsFlipped(false);
    }
  };
  const prevCard = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1);
      setIsFlipped(false);
    }
  };

  // Lưu flashcard
  const handleSaveFlashCard = async () => {
    try {
      if (!deckName.trim() || selectedItem.length === 0) {
        alert("Vui lòng nhập tên bộ thẻ và chọn ít nhất 1 mục!");
        return;
      }

      setIsSaving(true);

      // 1️⃣ Tạo deck
      const deckRes = await axiosInstance.post("/flashcards/decks/create", {
        title: deckName.trim(),
        description: `Bộ flashcard ${
          flashcardType === "vocabulary" ? "từ vựng" : "ngữ pháp"
        }`,
        tags: [flashcardType],
      });
      const deckId = deckRes?.data?.data?._id;
      if (!deckId) throw new Error("Không tạo được deck.");

      // 2️⃣ Tạo flashcards
      const requests = selectedItem.map((item) => {
        if (flashcardType === "vocabulary") {
          return axiosInstance.post("/flashcards/flashcards/create", {
            deckId,
            type: "vocabulary",
            frontText: item.chinese,
            backText: item.vietnamese,
            vocabularyData: {
              chinese: item.chinese,
              pinyin: item.pinyin,
              vietnamese: item.vietnamese,
              audioUrl: item.audioUrl ?? "",
              note: item.note ?? "",
              level: item.level ?? "",
              wordType: item.wordType ?? "",
            },
          });
        } else {
          return axiosInstance.post("/flashcards/flashcards/create", {
            deckId,
            type: "grammar",
            frontText: item.structure,
            backText: item.explanation,
            grammarData: {
              structure: item.structure,
              explanation: item.explanation,
              note: item.note ?? "",
              level: item.level ?? "",
            },
          });
        }
      });

      await Promise.all(requests);
      alert("Tạo flashcards thành công!");
      navigate(-1);
    } catch (err) {
      console.error(err);
      alert(err?.response?.data?.message ?? "Lỗi khi lưu flashcards!");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full min-h-screen bg-gray-50 relative">
      <LoadingOverlay
        visible={isLoadingVocab || isLoadingGrammar || isSaving}
        overlayBlur={2}
      />

      <div className="w-full max-w-[1440px] mx-auto px-4 py-6">
        <div className="bg-white shadow-sm rounded-lg">
          <div className="bg-red-600 text-white p-4 rounded-t-lg">
            <h1 className="text-xl font-bold">Tạo Flashcards</h1>
          </div>

          {view === "create" && (
            <div className="p-6">
              <div className="flex space-x-4 mb-6">
                <button
                  onClick={() => setFlashcardType("vocabulary")}
                  className={`flex items-center px-6 py-2.5 rounded-lg ${
                    flashcardType === "vocabulary"
                      ? "bg-red-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  <BookIcon className="h-5 w-5 mr-2" /> Từ vựng
                </button>
                <button
                  onClick={() => setFlashcardType("grammar")}
                  className={`flex items-center px-6 py-2.5 rounded-lg ${
                    flashcardType === "grammar"
                      ? "bg-red-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  <ChatBubbleIcon className="h-5 w-5 mr-2" /> Ngữ pháp
                </button>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tên bộ thẻ
                </label>
                <input
                  value={deckName}
                  onChange={(e) => setDeckName(e.target.value)}
                  placeholder="Nhập tên bộ flashcard"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:border-red-500"
                />
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <SearchIcon className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={`Tìm kiếm ${
                    flashcardType === "vocabulary" ? "từ vựng" : "ngữ pháp"
                  }`}
                  className="w-full pl-10 p-3 border border-gray-300 rounded-lg focus:border-red-500"
                />
              </div>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Available */}
                <div className="border rounded-lg">
                  <div className="p-4 border-b bg-gray-50 font-medium">
                    {flashcardType === "vocabulary"
                      ? "Từ vựng có sẵn"
                      : "Ngữ pháp có sẵn"}
                  </div>
                  <div className="max-h-[600px] overflow-y-auto divide-y">
                    {filteredData.length ? (
                      filteredData.map((item) => (
                        <div
                          key={item._id}
                          className="flex justify-between p-4 hover:bg-gray-50"
                        >
                          <div>
                            <div className="font-medium">
                              {flashcardType === "vocabulary"
                                ? item.chinese
                                : item.title}{" "}
                              <span className="text-gray-500">
                                ({item.level})
                              </span>
                            </div>
                            <div className="text-sm text-gray-500">
                              {flashcardType === "vocabulary"
                                ? item.vietnamese
                                : item.explanation.slice(0, 60) + "..."}
                            </div>
                          </div>
                          <button
                            onClick={() => addToSelected(item)}
                            className="p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700"
                          >
                            <AddIcon className="h-5 w-5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-gray-500">
                        Không tìm thấy kết quả
                      </div>
                    )}
                  </div>
                </div>

                {/* Selected */}
                <div className="border rounded-lg">
                  <div className="p-4 border-b bg-gray-50 font-medium">
                    {flashcardType === "vocabulary"
                      ? "Từ vựng đã chọn"
                      : "Ngữ pháp đã chọn"}{" "}
                    ({selectedItem.length})
                  </div>
                  <div className="max-h-[600px] overflow-y-auto divide-y">
                    {selectedItem.length ? (
                      selectedItem.map((item) => (
                        <div
                          key={item._id}
                          className="flex justify-between p-4 hover:bg-gray-50"
                        >
                          <div>
                            <div className="font-medium">
                              {flashcardType === "vocabulary"
                                ? item.chinese
                                : item.title}{" "}
                              <span className="text-gray-500">
                                ({item.level})
                              </span>
                            </div>
                            <div className="text-sm text-gray-500">
                              {flashcardType === "vocabulary"
                                ? item.vietnamese
                                : item.explanation.slice(0, 60) + "..."}
                            </div>
                          </div>
                          <button
                            onClick={() => removeFromSelected(item._id)}
                            className="p-1.5 rounded-full bg-red-600 text-white hover:bg-red-700"
                          >
                            <CloseIcon className="h-5 w-5" />
                          </button>
                        </div>
                      ))
                    ) : (
                      <div className="p-4 text-center text-gray-500">
                        Chưa chọn mục nào
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <button
                  onClick={createFlashcards}
                  disabled={!deckName.trim() || selectedItem.length === 0}
                  className={`w-full ${
                    !deckName.trim() || selectedItem.length === 0
                      ? "bg-gray-200 cursor-not-allowed"
                      : "bg-red-600 hover:bg-red-700 text-white"
                  } py-3 rounded-lg font-medium`}
                >
                  Tạo Flashcards
                </button>
              </div>
            </div>
          )}

          {view === "preview" && (
            <div className="p-6">
              <div className="flex justify-between mb-6">
                <h2 className="text-xl font-semibold">
                  {deckName} ({currentCardIndex + 1}/{flashcards.length})
                </h2>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setView("create")}
                    className="px-4 py-2 bg-gray-100 rounded-lg"
                  >
                    Quay lại
                  </button>
                  <button
                    onClick={handleSaveFlashCard}
                    disabled={isSaving}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
                  >
                    {isSaving ? "Đang lưu..." : "Lưu"}
                  </button>
                </div>
              </div>

              {flashcards.length > 0 && (
                <div className="flex flex-col items-center justify-center min-h-[400px]">
                  <div
                    className={`relative w-[500px] h-[300px] transition-transform duration-500 transform ${
                      isFlipped ? "rotate-y-180" : ""
                    }`}
                    onClick={() => setIsFlipped(!isFlipped)}
                  >
                    {/* Front */}
                    <div className="absolute w-full h-full bg-red-600 text-white flex flex-col justify-center items-center rounded-xl shadow-lg backface-hidden p-8">
                      <div className="text-4xl font-bold mb-4">
                        {flashcards[currentCardIndex].front.text}
                      </div>
                      <div className="text-xl opacity-80">
                        {flashcards[currentCardIndex].front.subtext}
                      </div>
                    </div>
                    {/* Back */}
                    <div className="absolute w-full h-full bg-white text-gray-800 flex flex-col justify-center items-center rounded-xl shadow-lg backface-hidden p-8 transform rotate-y-180">
                      <div className="text-2xl font-bold mb-2 text-center">
                        {flashcards[currentCardIndex].back.text}
                      </div>
                      <div className="text-lg italic text-gray-600 text-center">
                        {flashcards[currentCardIndex].back.example}
                      </div>
                      <div className="text-gray-500 mt-2 text-center">
                        {flashcards[currentCardIndex].back.translation}
                      </div>
                    </div>
                  </div>

                  <div className="flex space-x-6 mt-8">
                    <button
                      onClick={prevCard}
                      disabled={currentCardIndex === 0}
                      className={`p-3 rounded-full ${
                        currentCardIndex === 0
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : "bg-red-600 text-white hover:bg-red-700"
                      }`}
                    >
                      <ArrowBackIcon />
                    </button>
                    <button
                      onClick={nextCard}
                      disabled={currentCardIndex === flashcards.length - 1}
                      className={`p-3 rounded-full ${
                        currentCardIndex === flashcards.length - 1
                          ? "bg-gray-200 text-gray-400 cursor-not-allowed"
                          : "bg-red-600 text-white hover:bg-red-700"
                      }`}
                    >
                      <ArrowForwardIcon />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        .rotate-y-180 { transform: rotateY(180deg); }
        .backface-hidden { backface-visibility: hidden; }
      `}</style>
    </div>
  );
};

export default CreateFlashcard;
