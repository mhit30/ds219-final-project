import { useState } from 'react'
import { validExpense } from './csv.js'

const NEW = '__new'
const empty = { date: new Date().toISOString().slice(0, 10), amount: '', category: '', note: '' }

export default function ExpenseForm({ categories, onAdd }) {
  const [form, setForm] = useState(empty)
  const [error, setError] = useState('')
  const [custom, setCustom] = useState(false)
  const typing = custom || categories.length === 0
  const set = e => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = e => {
    e.preventDefault()
    const expense = validExpense(form)
    if (!expense) return setError('Enter a valid date, a positive amount and a category.')
    onAdd(expense)
    setForm({ ...empty, date: form.date })
    setError('')
    setCustom(false)
  }

  return (
    <form onSubmit={submit} className="inline-form">
      <input type="date" name="date" value={form.date} onChange={set} />
      <input type="number" name="amount" step="0.01" placeholder="Amount" value={form.amount} onChange={set} />
      {typing
        ? <input name="category" placeholder="New category" value={form.category} onChange={set} autoFocus={custom}
            onBlur={() => !form.category && setCustom(false)} />
        : <select name="category" value={form.category} onChange={e => e.target.value === NEW ? setCustom(true) : set(e)}>
            <option value="">Category</option>
            {categories.map(c => <option key={c}>{c}</option>)}
            <option value={NEW}>+ New category…</option>
          </select>}
      <input name="note" placeholder="Note (optional)" value={form.note} onChange={set} />
      <button>Add</button>
      {error && <p className="error">{error}</p>}
    </form>
  )
}
