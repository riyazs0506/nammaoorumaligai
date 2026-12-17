import { useEffect, useState } from 'react'
import { AdminHeader, Table } from '../../components/admin/AdminUI.jsx'
import { DemoNotice } from '../../components/ui/Bits.jsx'
import { listCustomers } from '../../services/productService.js'
import { useOrderStore } from '../../stores/orderStore.js'
import { formatDate, formatINR } from '../../utils/format.js'

export default function Customers() {
  const orders = useOrderStore((s) => s.orders)
  const [rows, setRows] = useState([])
  useEffect(() => { listCustomers().then((r) => setRows(r.data || [])) }, [orders])
  return (
    <div>
      <AdminHeader title="Customers" desc={`${rows.length} customers`} />
      <DemoNotice className="mb-4">All customers are fictitious demo profiles (example.com addresses) or accounts created in this browser.</DemoNotice>
      <Table caption="Customers" rowKey="email" rows={rows} columns={[
        { key: 'name', label: 'Name', render: (c) => <span className="font-medium text-deep">{c.name}</span> },
        { key: 'email', label: 'Email' },
        { key: 'phone', label: 'Phone' },
        { key: 'city', label: 'City' },
        { key: 'since', label: 'Since', render: (c) => formatDate(c.createdAt) },
        { key: 'orders', label: 'Orders', align: 'right' },
        { key: 'spent', label: 'Spent', align: 'right', render: (c) => formatINR(c.spent) },
      ]} />
    </div>
  )
}
