import { useState } from 'react'
import AddExpenses from './AddExpenses.jsx'
import { useStored } from './storage.js'
import Budgets from './Budgets.jsx'
import Charts from './Charts.jsx'
import Chip from './Chip.jsx'

export default function App() {
  const [expenses, setExpenses] = useStored('expenses', [])
  const [budgets, setBudgets] = useStored('budgets', {})
  const latest = expenses.map(x => x.date.slice(0, 7)).sort().pop()
  const [month, setMonth] = useState(latest || new Date().toISOString().slice(0, 7))

  const [selected, setSelected] = useState(new Set())
  // Keep each expense's original index so selections survive the date sort.
  const sorted = expenses.map((x, i) => ({ ...x, i })).sort((a, b) => b.date.localeCompare(a.date))
  const toggle = i => setSelected(s => { const n = new Set(s); n.has(i) ? n.delete(i) : n.add(i); return n })
  const allSelected = sorted.length > 0 && selected.size === sorted.length
  const deleteSelected = () => {
    setExpenses(prev => prev.filter((_, i) => !selected.has(i)))
    setSelected(new Set())
  }
  const categories = [...new Set([...Object.keys(budgets), ...expenses.map(x => x.category)])].sort()
  const total = expenses.reduce((sum, x) => sum + x.amount, 0)
  // Jump to the newest added month so imported spending is visible right away.
  const addExpenses = rows => {
    setExpenses(prev => [...prev, ...rows])
    const newest = rows.map(x => x.date.slice(0, 7)).sort().pop()
    if (newest) setMonth(newest)
  }
  // Clearing expenses also drops custom categories that never got a budget.
  const clearAll = () => {
    setExpenses([])
    setSelected(new Set())
    setBudgets(b => Object.fromEntries(Object.entries(b).filter(([, v]) => v > 0)))
  }

  return (
    <>
    <header><div><h1>Budget Tracker</h1><p>Track spending and stay on budget.</p></div></header>
    <main>
      <AddExpenses categories={categories} onAdd={addExpenses} />
      <Budgets expenses={expenses} budgets={budgets} setBudgets={setBudgets} month={month} setMonth={setMonth} />
      <Charts expenses={expenses} budgets={budgets} month={month} />
      <section>
        <div className="head">
          <h2>Expenses <span className="muted">· {sorted.length} totaling ${total.toFixed(2)}</span></h2>
          <div className="row">
            {selected.size > 0 && <button className="danger" onClick={deleteSelected}>Delete selected ({selected.size})</button>}
            {sorted.length > 0 && <button className="ghost" onClick={clearAll}>Clear all</button>}
          </div>
        </div>
        {sorted.length === 0 ? <p>No expenses yet.</p> : (
          <table>
            <thead><tr><th><input type="checkbox" checked={allSelected} onChange={() => setSelected(new Set(allSelected ? [] : sorted.map(x => x.i)))} /></th><th>Date</th><th>Category</th><th>Note</th><th className="num">Amount</th></tr></thead>
            <tbody>
              {sorted.map(x => (
                <tr key={x.i}><td><input type="checkbox" checked={selected.has(x.i)} onChange={() => toggle(x.i)} /></td><td>{x.date}</td><td><Chip name={x.category} /></td><td className="muted">{x.note}</td><td className="num">${x.amount.toFixed(2)}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </main>
    </>
  )
}
