import { Link } from 'react-router-dom'
import { ExternalLink } from 'lucide-react'
import { AdminHeader, Table } from '../../components/admin/AdminUI.jsx'
import { useProductStore } from '../../stores/productStore.js'
import { articles } from '../../data/articles.js'
import { formatDate } from '../../utils/format.js'

export default function Journal() {
  const status = useProductStore((s) => s.articleStatus)
  const setStatus = useProductStore((s) => s.setArticleStatus)
  return (
    <div>
      <AdminHeader title="Journal" desc="Publish or unpublish articles. Draft articles are hidden from the journal and return a 404." />
      <Table caption="Articles" rowKey="slug" rows={articles} columns={[
        { key: 'title', label: 'Title', render: (a) => <span className="font-semibold text-deep">{a.title}</span> },
        { key: 'category', label: 'Category' },
        { key: 'date', label: 'Date', render: (a) => formatDate(a.date) },
        { key: 'status', label: 'Status', render: (a) => (
          <select value={status[a.slug] || 'published'} onChange={(e) => setStatus(a.slug, e.target.value)} className="field h-9 w-auto" aria-label={`Status for ${a.title}`}>
            <option value="published">Published</option><option value="draft">Draft</option>
          </select>
        ) },
        { key: 'view', label: <span className="sr-only">View</span>, align: 'right', render: (a) => <Link to={`/journal/${a.slug}`} className="inline-flex items-center gap-1 text-xs underline">View<ExternalLink className="h-3 w-3" /></Link> },
      ]} />
    </div>
  )
}
