import axiosInstance from '@/network/httpRequest'
import { LoadingOverlay } from '@mantine/core'
import { Add, Book, Delete, PlayArrow, Search } from '@mui/icons-material'
import { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import Swal from 'sweetalert2'

function Vocabularies() {
  // phân trang thực tế từ API
  const [page, setPage] = useState(1)
  const [limit] = useState(10)
  const [meta, setMeta] = useState({ currentPage: 1, totalPages: 1, totalItems: 0, itemsPerPage: 10 })

  const [searchTerm, setSearchTerm] = useState('')
  const [vocabularies, setVocabularies] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  // tải trang đầu
  useEffect(() => {
    let mounted = true
    const fetchFirstPage = async () => {
      setIsLoading(true)
      try {
        const res = await axiosInstance.get(`/vocabularies/my-vocabularies?page=1&limit=${limit}`)
        if (!mounted) return
        const data = res?.data?.data ?? []
        const m = res?.data?.meta
        setVocabularies(data)
        if (m) setMeta(m)
        setPage(1)
      } catch (e) {
        console.error('Error fetching vocabularies:', e)
      } finally {
        if (mounted) setIsLoading(false)
      }
    }
    fetchFirstPage()
    return () => { mounted = false }
  }, [limit])

  // load more
  const showMore = async () => {
    if (page >= meta.totalPages) return
    setIsLoadingMore(true)
    try {
      const next = page + 1
      const res = await axiosInstance.get(`/vocabularies/my-vocabularies?page=${next}&limit=${limit}`)
      const data = res?.data?.data ?? []
      const m = res?.data?.meta
      setVocabularies(prev => [...prev, ...data])
      if (m) setMeta(m)
      setPage(next)
    } catch (e) {
      console.error('Load more failed:', e)
    } finally {
      setIsLoadingMore(false)
    }
  }

  // tìm kiếm theo chinese/pinyin/vietnamese (client-side)
  const filteredVocabularies = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return vocabularies
    return vocabularies.filter(v =>
      (v.chinese ?? '').toLowerCase().includes(q) ||
      (v.pinyin ?? '').toLowerCase().includes(q) ||
      (v.vietnamese ?? '').toLowerCase().includes(q)
    )
  }, [vocabularies, searchTerm])

  const hasMore = page < (meta?.totalPages ?? 1)

  // xoá từ vựng
  const handleDeleteVocab = async (vocabularyId) => {
    const confirm = await Swal.fire({
      title: 'Xóa từ vựng?',
      text: 'Hành động này sẽ xóa từ vựng này.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#aaa',
      confirmButtonText: 'Xóa',
      cancelButtonText: 'Hủy',
    })

    if (!confirm.isConfirmed) return

    try {
      await axiosInstance.delete(`/vocabularies/delete/${vocabularyId}`)

      // Xoá khỏi danh sách hiện tại
      setVocabularies(prev => prev.filter(v => v._id !== vocabularyId))
      Swal.fire('Đã xóa!', 'Từ vựng đã được xóa.', 'success')
    } catch (error) {
      Swal.fire(
        'Lỗi!',
        error?.response?.data?.message || 'Không thể xóa từ vựng',
        'error'
      )
    }
  }

  return (
    <div className="max-w-7xl mx-auto p-6">
      <LoadingOverlay visible={isLoading} overlayBlur={3} />

      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-8">
        {/* Search */}
        <div className="relative w-full md:w-1/2 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="text-red-500" fontSize="medium" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Tìm kiếm (汉字 / pinyin / nghĩa Việt)…"
            className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-gray-300 focus:border-red-500 focus:ring-2 focus:ring-red-300 text-lg transition-all outline-none shadow-sm"
          />
        </div>

        <Link
          to="create-vocab"
          className="inline-flex items-center gap-3 bg-red-600 text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:bg-red-700 transition-colors text-lg whitespace-nowrap"
        >
          <Add fontSize="medium" /> Tạo từ vựng
        </Link>
      </div>

      <hr className="border-gray-300 mb-8" />

      {/* Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {filteredVocabularies?.length > 0 ? (
          filteredVocabularies.map((vocab) => (
            <div
              key={vocab._id}
              className="flex flex-col justify-between p-4 bg-white rounded-lg shadow-md hover:shadow-xl border border-transparent hover:border-red-500 transition-all duration-300 select-none"
            >
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="p-2 bg-red-50 text-red-600 rounded-md shadow-inner shadow-red-100">
                    <Book fontSize="medium" />
                  </div>
                  <h3 className="font-semibold text-lg truncate">
                    {/* 汉字 - Nghĩa */}
                    {vocab.chinese}{' '}
                    <span className="font-normal text-gray-700">
                      — {vocab.vietnamese}
                    </span>
                  </h3>
                </div>

                {/* pinyin + meta */}
                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                  {vocab.pinyin && <span className="italic">{vocab.pinyin}</span>}
                  {vocab.level && (
                    <span className="px-2 py-0.5 rounded-full bg-yellow-100 text-yellow-800 border border-yellow-300">
                      {vocab.level}
                    </span>
                  )}
                  {vocab.wordType && (
                    <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-300">
                      {vocab.wordType}
                    </span>
                  )}
                </div>

                {/* ví dụ (nếu có) */}
                {vocab.example?.chinese && (
                  <div className="mt-3 text-sm">
                    <div className="font-medium text-gray-800">{vocab.example.chinese}</div>
                    {vocab.example.pinyin && (
                      <div className="text-gray-500 italic">{vocab.example.pinyin}</div>
                    )}
                    {vocab.example.vietnamese && (
                      <div className="text-gray-600">{vocab.example.vietnamese}</div>
                    )}
                  </div>
                )}
              </div>

              {/* actions */}
              <div className="flex justify-end gap-3 mt-4">
                {/* Tuỳ route học */}
                <Link
                  to={`study/${vocab._id}`}
                  className="text-red-600 hover:bg-red-50 p-2 rounded transition"
                  title="Học ngay"
                >
                  <PlayArrow />
                </Link>
                <button
                  onClick={() => handleDeleteVocab(vocab._id)}
                  className="text-gray-400 hover:bg-red-50 hover:text-red-600 p-2 rounded transition"
                  title="Xóa"
                  aria-label={`Xóa từ vựng ${vocab.chinese}`}
                >
                  <Delete />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center col-span-full py-16 text-gray-500">
            Không tìm thấy từ vựng phù hợp
          </div>
        )}
      </div>

      {/* Show More */}
      {hasMore && (
        <button
          onClick={showMore}
          disabled={isLoadingMore}
          className="mt-8 mx-auto px-8 py-3 bg-red-600 text-white rounded-full font-semibold text-lg shadow-lg hover:bg-red-700 transition-colors block disabled:opacity-60"
        >
          {isLoadingMore ? 'Đang tải...' : 'Xem thêm'}
        </button>
      )}

      {/* Empty state (khi API trả rỗng) */}
      {!isLoading && vocabularies.length === 0 && (
        <div className="text-center py-20 select-none">
          <Book className="mx-auto text-red-200 mb-8" style={{ fontSize: '80px' }} />
          <h3 className="text-4xl font-extrabold text-red-600 mb-4">Chưa có từ vựng nào</h3>
          <p className="text-red-400 max-w-xl mx-auto mb-10 text-lg">
            Hãy tạo từ vựng đầu tiên của bạn để bắt đầu hành trình học tập!
          </p>
          <Link
            to="create-vocab"
            className="inline-block bg-red-600 text-white px-10 py-4 rounded-full font-bold text-xl shadow-lg hover:bg-red-700 transition-colors"
          >
            <Add fontSize="large" /> Tạo từ vựng
          </Link>
        </div>
      )}
    </div>
  )
}

export default Vocabularies
