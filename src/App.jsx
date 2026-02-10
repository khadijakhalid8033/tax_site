import { useState } from 'react'
import './index.css'

export default function App() {
  const [role, setRole] = useState(null)

  if (!role) return <Login onLogin={setRole} />

  return (
    <div className="container">
      <div className="header">
        <h1>TaxSmart Demo Dashboard</h1>
        <button className="logout" onClick={() => setRole(null)}>
          Logout
        </button>
      </div>

      {role === 'admin' ? <AdminDashboard /> : <UserDashboard />}
    </div>
  )
}

function Login({ onLogin }) {
  return (
    <div className="login-wrapper">
      <div className="login-card">
        <h2>Login</h2>
        <button className="mb-4" onClick={() => onLogin('user')}>
          Personal / Company Login
        </button>
        <button onClick={() => onLogin('admin')}>
          Admin Login
        </button>
      </div>
    </div>
  )
}

function UserDashboard() {
  const [businessIncome, setBusinessIncome] = useState('')
  const [otherIncome, setOtherIncome] = useState('')
  const [deductions, setDeductions] = useState('')
  const [saved, setSaved] = useState(false)

  const grossIncome =
    (Number(businessIncome) || 0) + (Number(otherIncome) || 0)

  // Consolidated Relief Allowance (CRA)
  const cra = Math.max(200000, grossIncome * 0.21)

  const chargeableIncome =
    Math.max(0, grossIncome - (Number(deductions) || 0))

  const taxableIncome = Math.max(0, chargeableIncome - cra)

  const calculateTax = (income) => {
    let tax = 0

    const bands = [
      { limit: 300000, rate: 0.07 },
      { limit: 300000, rate: 0.11 },
      { limit: 500000, rate: 0.15 },
      { limit: 500000, rate: 0.19 },
      { limit: 1600000, rate: 0.21 },
      { limit: Infinity, rate: 0.24 },
    ]

    for (let i = 0; i < bands.length; i++) {
      if (income <= 0) break
      const taxable = Math.min(bands[i].limit, income)
      tax += taxable * bands[i].rate
      income -= taxable
    }

    return Math.round(tax)
  }

  const taxPayable = calculateTax(taxableIncome)

  const handleSave = () => {
    const record = {
      businessIncome,
      otherIncome,
      deductions,
      taxPayable,
      date: new Date().toLocaleString(),
    }

    const existing =
      JSON.parse(localStorage.getItem('taxRecords') || '[]')

    existing.push(record)
    localStorage.setItem('taxRecords', JSON.stringify(existing))

    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="card">
      <h2>Personal / Company Tax Data</h2>

      <label>Business Income (₦)</label>
      <input
        type="number"
        placeholder="Enter amount"
        value={businessIncome}
        onChange={(e) => setBusinessIncome(e.target.value)}
      />

      <label>Other Income (₦)</label>
      <input
        type="number"
        placeholder="Enter amount"
        value={otherIncome}
        onChange={(e) => setOtherIncome(e.target.value)}
      />

      <label>Total Allowable Deductions (₦)</label>
      <input
        type="number"
        placeholder="Enter amount"
        value={deductions}
        onChange={(e) => setDeductions(e.target.value)}
      />

      <label>Tax Payable (₦)</label>
      <input type="number" value={taxPayable} disabled />

      <button className="mt-4" onClick={handleSave}>
        Save Record
      </button>

      {saved && (
        <p className="text-muted mt-2">
          ✔ Record saved successfully
        </p>
      )}
    </div>
  )
}

function AdminDashboard() {
  return (
    <div className="card">
      <h2>Admin Dashboard</h2>
      <p className="text-muted mb-4">
        Only admins can view submitted tax records
      </p>

      <table>
        <thead>
          <tr>
            <th>Taxpayer</th>
            <th>Gross Income</th>
            <th>Tax Payable</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Company Ltd 001</td>
            <td>₦15,000,000</td>
            <td>₦1,200,000</td>
          </tr>
          <tr>
            <td>User1</td>
            <td>₦1,000,000</td>
            <td>₦200,000</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
