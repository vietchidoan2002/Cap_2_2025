import { zodResolver } from '@hookform/resolvers/zod'
import { Add, Delete } from '@mui/icons-material'
import { useFieldArray, useForm } from 'react-hook-form'
import { useParams } from 'react-router-dom'
import { z } from 'zod'
import {
    createQuestionExam,
    createQuestionRevision,
    updateQuestionExam,
    updateQuestionRevision,
} from './api/questionService'

const questionSchema = z.object({
    content: z.string().min(1, 'Câu hỏi không được để trống'),
    options: z
        .array(
            z.object({
                id: z.string(),
                text: z.string().min(1, 'Đáp án không được để trống'),
            })
        )
        .min(2, 'Phải có ít nhất 2 đáp án'),
    correctAnswer: z.string().min(1, 'Phải chọn một đáp án đúng'),
})

function QuestionInputForm({
    question = null,
    onSaveCallback,
    isRevisionMode,
}) {
    const { examId, lessonId, renshuuId } = useParams()

    const {
        register,
        handleSubmit,
        control,
        setValue,
        watch,
        formState: { errors, isSubmitting },
        reset,
    } = useForm({
        resolver: zodResolver(questionSchema),
        defaultValues: {
            content: question?.content || '',
            options: question?.options || [
                { id: 'a', text: '' },
                { id: 'b', text: '' },
            ],
            correctAnswer: question?.correctAnswer || '',
        },
        mode: 'onChange',
    })

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'options',
    })

    const correctAnswer = watch('correctAnswer')

    const generateOptionId = (index) => String.fromCharCode(97 + index)

    const onSubmit = async (data) => {
        data.type = 'multiple_choice'
        let res = null

        if (question && !isRevisionMode) {
            res = await updateQuestionExam(examId, question?.id, data)
        }
        if (!question && !isRevisionMode) {
            res = await createQuestionExam(examId, data)
        }

        if (question && isRevisionMode) {
            data._id = question?._id
            const payload = {
                lessonId,
                renshuuId,
                question: data,
            }
            res = await updateQuestionRevision(payload)
        }

        if (!question && isRevisionMode) {
            const payload = { lessonId, question: data }
            res = await createQuestionRevision(payload)
        }

        if (res?.status === 200) {
            alert('Question saved successfully')
            reset()
            onSaveCallback?.()
        }
    }

    const handleRemoveOption = (index) => {
        const id = generateOptionId(index)
        if (correctAnswer === id) setValue('correctAnswer', '')
        remove(index)
    }

    const handleAddOption = () => {
        const newId = generateOptionId(fields.length)
        append({ id: newId, text: '' })
        setValue(`options.${fields.length}.id`, newId)
    }

    return (
        <form className="my-6" onSubmit={handleSubmit(onSubmit)}>
            {/* ===== Card giống UploadQuestionsFile ===== */}
            <div className="border border-gray-300 p-4 rounded shadow bg-white">
                <h2 className="text-xl font-bold text-primary mb-4">
                    Nhập câu hỏi
                </h2>

                {/* Câu hỏi */}
                <div className="mb-4">
                    <label className="font-semibold block mb-2">Câu hỏi:</label>
                    <input
                        type="text"
                        className={`w-full border rounded p-3 ${
                            errors.content ? 'border-red-500' : 'border-gray-300'
                        }`}
                        {...register('content')}
                        placeholder="Nhập câu hỏi"
                    />
                    {errors.content && (
                        <p className="text-red-500 text-sm mt-1">
                            {errors.content.message}
                        </p>
                    )}
                </div>

                {/* Đáp án */}
                <div className="mb-2">
                    <label className="font-semibold block mb-3">
                        Đáp án (click radio để chọn đáp án đúng):
                    </label>

                    <div className="flex flex-col gap-3">
                        {fields.map((field, index) => {
                            const id = generateOptionId(index)
                            const isCorrect = correctAnswer === id

                            return (
                                <div
                                    key={field.id}
                                    className={`border rounded p-3 flex items-center gap-3 ${
                                        isCorrect
                                            ? 'border-black bg-green-50'
                                            : 'border-gray-200'
                                    }`}
                                >
                                    {/* badge chữ A/B/C giống Upload */}
                                    <span className="inline-flex h-9 w-9 items-center justify-center border-2 border-black font-bold text-lg">
                                        {id.toUpperCase()}
                                    </span>

                                    <input
                                        type="text"
                                        className={`flex-1 border rounded p-2 ${
                                            errors.options?.[index]?.text
                                                ? 'border-red-500'
                                                : 'border-gray-300'
                                        }`}
                                        {...register(`options.${index}.text`)}
                                        placeholder={`Nhập đáp án ${index + 1}`}
                                    />

                                    {/* radio */}
                                    <input
                                        type="radio"
                                        name="correctAnswer"
                                        className="w-4 h-4 cursor-pointer"
                                        value={id}
                                        checked={isCorrect}
                                        onChange={() =>
                                            setValue('correctAnswer', id)
                                        }
                                    />

                                    {/* delete */}
                                    <button
                                        type="button"
                                        className="rounded-full hover:bg-gray-200 p-2 duration-150 text-red-500"
                                        title="Xóa đáp án"
                                        onClick={() =>
                                            handleRemoveOption(index)
                                        }
                                    >
                                        <Delete fontSize="small" />
                                    </button>

                                    {errors.options?.[index]?.text && (
                                        <p className="text-red-500 text-sm">
                                            {errors.options[index].text.message}
                                        </p>
                                    )}
                                </div>
                            )
                        })}
                    </div>

                    <div className="mt-4">
                        <button
                            type="button"
                            disabled={fields.length >= 6}
                            onClick={handleAddOption}
                            className="second-btn flex items-center gap-2"
                            title="Thêm đáp án"
                        >
                            <Add fontSize="small" />
                            Thêm đáp án
                        </button>
                        {errors.options && fields.length < 2 && (
                            <p className="text-red-500 text-sm mt-1">
                                Phải có ít nhất 2 đáp án.
                            </p>
                        )}
                    </div>

                    {errors.correctAnswer && (
                        <p className="text-red-500 text-sm mt-2">
                            {errors.correctAnswer.message}
                        </p>
                    )}
                </div>

                <div className="mt-6 flex justify-end">
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="primary-btn"
                    >
                        Lưu câu hỏi
                    </button>
                </div>
            </div>
        </form>
    )
}

export default QuestionInputForm