// src/page/Practice/Exam/examResults.jsx
import { useExamResult } from '@/hooks/useExam'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Modal,
  Button,
  Paper,
  Text,
  Title,
  Badge,
  Group,
  Container,
} from '@mantine/core'
import { useDisclosure } from '@mantine/hooks'
import { useState, useMemo } from 'react'

const normalizeOption = (opt, idx) => {
  const labels = ['A', 'B', 'C', 'D', 'E', 'F']

  if (typeof opt === 'string') {
    // "a. 对", "A) 什么"...
    const m = opt.match(/^([A-Fa-f])\s*[.\uFF0E、)]?\s*(.+)$/)
    if (m) {
      return {
        id: m[1].toLowerCase(),
        text: m[2].trim(),
      }
    }
    return {
      id: labels[idx].toLowerCase(),
      text: opt,
    }
  }

  return {
    id:
      (opt.id && String(opt.id).toLowerCase()) ||
      labels[idx].toLowerCase(),
    text: opt.text || '',
  }
}

const skillLabel = (skill) => {
  if (skill === 'listening') return 'Nghe'
  if (skill === 'reading') return 'Đọc'
  if (skill === 'writing' || skill === 'writing_essay') return 'Viết'
  return skill
}

const ExamResultPage = () => {
  const { attemptId } = useParams()
  const navigate = useNavigate()

  const { data: result, isLoading } = useExamResult(attemptId)
  const [opened, { open, close }] = useDisclosure(false)
  const [selectedQuestion, setSelectedQuestion] = useState(null)

  // --------- luôn luôn gọi useMemo, dùng trực tiếp result ----------
  const mergedSections = useMemo(() => {
    const exam = result?.exam
    const sectionResults = result?.sectionResults || []

    if (!exam || !Array.isArray(exam.sections)) return []

    let globalIndex = 1

    return exam.sections.map((section, sIdx) => {
      const sr =
        sectionResults.find((r) => r.skill === section.skill) ||
        sectionResults[sIdx]

      const questions = (section.questions || []).map((q, qIdx) => {
        const ansRec = sr?.answers?.[qIdx] || {}

        const qOptions = (q.options || []).map((o, idx) =>
          normalizeOption(o, idx),
        )

        const userAnswer = ansRec.answer || ''
        const correctAnswer = (q.correctAnswer || '').toString()
        const isCorrect = !!ansRec.isCorrect
        const pointsEarned = ansRec.pointsEarned ?? 0

        const uiQuestion = {
          _id: ansRec.questionId || q._id || `${section.skill}-${qIdx}`,
          globalIndex: globalIndex++,
          sectionSkill: section.skill,
          content: q.content || '',
          options: qOptions,
          correctAnswer,
          userAnswer,
          isCorrect,
          score: pointsEarned,
        }

        return uiQuestion
      })

      return {
        id: section._id || `${section.skill}-${sIdx}`,
        skill: section.skill,
        title: section.title || section.skill,
        questions,
      }
    })
  }, [result])

  // --------- các biến phụ thuộc result (không phải hook) ----------
  const exam = result?.exam
  const score = result?.score || {}
  const sectionResults = result?.sectionResults || []
  const skillScores = result?.skillScores || null
  const timeSpentMinutes = result?.timeSpentMinutes

  const totalScore = score.totalPoints ?? 0
  const maxPoints = score.maxPoints ?? 0
  const percentage = score.percentage ?? 0
  const passed = !!score.passed

  const openModal = (question) => {
    setSelectedQuestion(question)
    open()
  }

  // --------- early returns CHỈ dùng giá trị, không có hook phía dưới ----------
  if (isLoading) {
    return (
      <div className="py-10 text-center text-gray-500">
        Đang tải kết quả...
      </div>
    )
  }

  if (!result) {
    return (
      <div className="py-10 text-center text-red-600">
        Không tìm thấy kết quả bài thi
      </div>
    )
  }

  return (
    <Container size="md" px="sm">
      <Paper shadow="md" radius="md" p="lg" withBorder>
        <Title order={2} align="center" mb="md" c="red">
          Kết quả bài thi:{' '}
          <span className="text-black">{exam?.title}</span>
        </Title>

        {/* Tổng quan điểm + thời gian + trạng thái */}
        <Group
          position="center"
          spacing="xl"
          grow
          style={{
            backgroundColor: '#f9fafb',
            padding: '1.5rem',
            borderRadius: '0.75rem',
            boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.05)',
          }}
          mb="xl"
          wrap="wrap"
        >
          <div style={{ textAlign: 'center', flex: '1 1 180px' }}>
            <Text size="sm" c="gray.7" fw={500}>
              Điểm số
            </Text>
            <Text size="xl" fw={700} style={{ color: '#059669' }}>
              {totalScore} / {maxPoints}
            </Text>
            <Text size="sm" c="gray.6">
              {typeof percentage === 'number'
                ? `${percentage.toFixed(1)}%`
                : `${percentage}%`}
            </Text>
          </div>

          <div style={{ textAlign: 'center', flex: '1 1 180px' }}>
            <Text size="sm" c="gray.7" fw={500}>
              Thời gian làm bài
            </Text>
            <Text size="xl" fw={700} style={{ color: '#dc2626' }}>
              {typeof timeSpentMinutes === 'number'
                ? `${timeSpentMinutes} phút`
                : 'Không xác định'}
            </Text>
          </div>

          <div style={{ textAlign: 'center', flex: '1 1 180px' }}>
            <Text size="sm" c="gray.7" fw={500}>
              Trạng thái
            </Text>
            <Badge
              color={passed ? 'green' : 'red'}
              size="lg"
              variant="filled"
            >
              {passed ? 'Đạt' : 'Chưa đạt'}
            </Badge>
          </div>
        </Group>

        {/* Điểm theo kỹ năng */}
        {skillScores && (
          <Group position="center" spacing="lg" mb="md" grow>
            <div style={{ textAlign: 'center' }}>
              <Text size="xs" c="gray.6">
                Nghe
              </Text>
              <Text fw={600}>{skillScores.listening ?? 0}</Text>
            </div>
            <div style={{ textAlign: 'center' }}>
              <Text size="xs" c="gray.6">
                Đọc
              </Text>
              <Text fw={600}>{skillScores.reading ?? 0}</Text>
            </div>
            <div style={{ textAlign: 'center' }}>
              <Text size="xs" c="gray.6">
                Viết
              </Text>
              <Text fw={600}>{skillScores.writing ?? 0}</Text>
            </div>
          </Group>
        )}

        {/* DANH SÁCH CÂU HỎI THEO SECTION */}
        {mergedSections.map((section) => (
          <div key={section.id} className="mt-6 space-y-4">
            <Title order={4}>
              {skillLabel(section.skill)} ({section.questions.length} câu)
            </Title>

            {section.questions.map((q) => (
              <Paper
                key={q._id}
                p="md"
                shadow="xs"
                radius="md"
                className="cursor-pointer transition hover:bg-gray-50"
                withBorder
                onClick={() => openModal(q)}
              >
                <Group position="apart" wrap="wrap">
                  <Text fw={500}>
                    Câu {q.globalIndex}:{' '}
                    <span className="whitespace-pre-wrap">
                      {q.content}
                    </span>
                  </Text>
                  <Badge
                    color={q.isCorrect ? 'green' : 'red'}
                    variant="filled"
                    size="md"
                  >
                    {q.isCorrect ? 'Đúng' : 'Sai'} - {q.score} điểm
                  </Badge>
                </Group>
              </Paper>
            ))}
          </div>
        ))}

        <Group mt="xl" position="center" grow>
          <Button color="gray" onClick={() => navigate('/practice/exam')}>
            🔙 Quay lại danh sách
          </Button>
          <Button
            color="red"
            onClick={() => navigate(`/practice/exam/${exam?._id}`)}
          >
            📄 Xem chi tiết đề thi
          </Button>
        </Group>
      </Paper>

      {/* MODAL CHI TIẾT CÂU HỎI */}
      <Modal size={800} opened={opened} onClose={close}>
        {selectedQuestion && (
          <div className="px-4 py-2">
            <h2 className="mb-4 text-2xl font-semibold text-primary">
              Chi tiết câu hỏi {selectedQuestion.globalIndex}
            </h2>
            {selectedQuestion.isCorrect ? (
              <p className="mb-4 w-fit rounded-3xl bg-green-500 px-6 py-2 text-sm font-bold text-white">
                Đúng
              </p>
            ) : (
              <p className="mb-4 w-fit rounded-3xl bg-primary px-6 py-2 text-sm font-bold text-white">
                Sai
              </p>
            )}

            <p className="mb-4 whitespace-pre-wrap">
              {selectedQuestion.content}
            </p>

            {/* Có options => multiple choice / Đúng Sai */}
            {selectedQuestion.options &&
            selectedQuestion.options.length > 0 ? (
              <>
                <div className="flex flex-col gap-3">
                  {selectedQuestion.options.map((option, index) => {
                    const id = option.id.toLowerCase()
                    const user = (selectedQuestion.userAnswer || '')
                      .toString()
                      .toLowerCase()
                    const correct = (selectedQuestion.correctAnswer || '')
                      .toString()
                      .toLowerCase()

                    const isUserAnswer = id === user
                    const isCorrectAnswer = id === correct
                    const isWrongAnswer = isUserAnswer && !isCorrectAnswer

                    return (
                      <div
                        key={index}
                        className="flex items-center gap-2"
                      >
                        <span
                          className={`flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                            isCorrectAnswer
                              ? 'border-green-500 bg-green-100'
                              : isWrongAnswer
                              ? 'border-red-500 bg-red-100'
                              : 'border-gray-300'
                          }`}
                        >
                          {isUserAnswer && (
                            <div
                              className={`h-2 w-2 rounded-full ${
                                isCorrectAnswer
                                  ? 'bg-green-500'
                                  : 'bg-red-500'
                              }`}
                            ></div>
                          )}
                        </span>
                        <span
                          className={`whitespace-pre-wrap ${
                            isCorrectAnswer
                              ? 'font-bold text-green-500'
                              : isWrongAnswer
                              ? 'font-bold text-red-500'
                              : ''
                          }`}
                        >
                          {option.id.toUpperCase()}. {option.text}
                        </span>
                      </div>
                    )
                  })}
                </div>

                {!selectedQuestion.isCorrect && (
                  <p className="mt-4 font-bold text-green-500">
                    Đáp án đúng là:{' '}
                    {selectedQuestion.correctAnswer
                      ?.toString()
                      .toUpperCase()}
                  </p>
                )}
              </>
            ) : (
              // Không có options: dạng điền A–F / viết câu / điền Hán tự
              <div className="mt-4 space-y-2">
                <p>
                  <span className="font-semibold">Câu trả lời của bạn: </span>
                  {selectedQuestion.userAnswer
                    ? selectedQuestion.userAnswer
                    : '(bỏ trống)'}
                </p>
                <p className="font-semibold text-green-600">
                  Đáp án đúng: {selectedQuestion.correctAnswer || '—'}
                </p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </Container>
  )
}

export default ExamResultPage