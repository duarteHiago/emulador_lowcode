import React, { useState, useEffect } from 'react'

// ─── LiveStatsCard ────────────────────────────────────────────────────────────
// Shows a real stat from /api/stats

export function LiveStatsCard({ props: p }) {
  const [value, setValue] = useState('—')
  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(data => {
      const map = { totalUsers: data.totalUsers, totalRequests: data.totalRequests, pendente: data.pendente, emAnalise: data.emAnalise, concluida: data.concluida }
      setValue(map[p.stat] ?? '—')
    })
  }, [p.stat])
  return (
    <div style={{ background: p.bgColor || '#f5f4ff', border: `3px solid ${p.color || '#6c63ff'}`, borderRadius: 12, padding: '16px 20px', height: '100%', boxSizing: 'border-box' }}>
      <div style={{ fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>{p.label || 'Stat'}</div>
      <div style={{ fontSize: 36, fontWeight: 700, color: p.color || '#6c63ff', lineHeight: 1 }}>{value}</div>
    </div>
  )
}

// ─── LiveUsersTable ───────────────────────────────────────────────────────────
// Full CRUD table for users

const ROLE_STYLE = {
  estudante:   { background: '#e8f5e9', color: '#2e7d32' },
  solicitante: { background: '#e3f2fd', color: '#1565c0' },
  admin:       { background: '#ede7f6', color: '#6c63ff' },
}

export function LiveUsersTable() {
  const [users, setUsers] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', role: 'estudante' })
  const [editing, setEditing] = useState(null)
  const [err, setErr] = useState('')

  const load = () => fetch('/api/users').then(r => r.json()).then(setUsers)
  useEffect(() => { load() }, [])

  const openNew = () => { setForm({ name: '', email: '', role: 'estudante' }); setEditing(null); setErr(''); setModal(true) }
  const openEdit = u => { setForm({ name: u.name, email: u.email, role: u.role }); setEditing(u.id); setErr(''); setModal(true) }

  const save = async () => {
    setErr('')
    const url = editing ? `/api/users/${editing}` : '/api/users'
    const res = await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const data = await res.json()
    if (!res.ok) { setErr(data.error); return }
    setModal(false); load()
  }

  const del = async id => {
    if (!confirm('Excluir usuário?')) return
    await fetch(`/api/users/${id}`, { method: 'DELETE' }); load()
  }

  const th = { padding: '12px 16px', textAlign: 'left', fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700, borderBottom: '1px solid #f0f2f5' }
  const td = { padding: '13px 16px', borderBottom: '1px solid #f8f9fb', fontSize: 14, verticalAlign: 'middle' }

  return (
    <div style={{ fontFamily: 'Segoe UI, sans-serif', height: '100%', overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ color: '#888', fontSize: 13 }}>{users.length} usuário(s)</span>
        <button onClick={openNew} style={{ background: '#6c63ff', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ Novo Usuário</button>
      </div>
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: '#f8f9fb' }}>
            {['#','Nome','Email','Tipo','Cadastrado em','Ações'].map(h => <th key={h} style={th}>{h}</th>)}
          </tr></thead>
          <tbody>
            {users.length === 0 && <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: '#ccc', padding: 40 }}>Nenhum usuário cadastrado</td></tr>}
            {users.map(u => (
              <tr key={u.id} style={{ transition: 'background 0.15s' }} onMouseEnter={e => e.currentTarget.style.background='#fafbff'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <td style={{ ...td, color: '#bbb' }}>{u.id}</td>
                <td style={{ ...td, fontWeight: 600 }}>{u.name}</td>
                <td style={{ ...td, color: '#666' }}>{u.email}</td>
                <td style={td}><span style={{ ...ROLE_STYLE[u.role], padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{u.role}</span></td>
                <td style={{ ...td, color: '#aaa', fontSize: 12 }}>{u.created_at}</td>
                <td style={td}>
                  <button onClick={() => openEdit(u)} style={{ background: '#f0f2f5', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, marginRight: 6, fontWeight: 600 }}>Editar</button>
                  <button onClick={() => del(u.id)} style={{ background: '#ffeaea', color: '#e74c3c', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div onClick={e => e.target === e.currentTarget && setModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 420, boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <h2 style={{ fontSize: 18, marginBottom: 20, color: '#1a1a2e' }}>{editing ? 'Editar Usuário' : 'Novo Usuário'}</h2>
            {err && <p style={{ color: '#e74c3c', fontSize: 13, marginBottom: 14, background: '#ffeaea', padding: '8px 12px', borderRadius: 8 }}>{err}</p>}
            {[{l:'Nome completo',k:'name',t:'text',ph:'Ex: João Silva'},{l:'Email',k:'email',t:'email',ph:'email@exemplo.com'}].map(f => (
              <div key={f.k} style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 5, fontWeight: 700 }}>{f.l}</label>
                <input type={f.t} value={form[f.k]} onChange={e => setForm({...form,[f.k]:e.target.value})} placeholder={f.ph}
                  style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #e0e0e0', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
              </div>
            ))}
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 5, fontWeight: 700 }}>Tipo</label>
              <select value={form.role} onChange={e => setForm({...form,role:e.target.value})}
                style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #e0e0e0', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit' }}>
                <option value="estudante">Estudante</option>
                <option value="solicitante">Solicitante</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24 }}>
              <button onClick={() => setModal(false)} style={{ padding: '10px 20px', background: '#f0f2f5', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>Cancelar</button>
              <button onClick={save} style={{ padding: '10px 20px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>{editing ? 'Salvar' : 'Cadastrar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── LiveRequestsTable ────────────────────────────────────────────────────────

const STATUS_STYLE = {
  pendente:    { background: '#fff8e1', color: '#f6a623', border: '1.5px solid #f6a62340' },
  'em analise':{ background: '#fce4ec', color: '#e74c3c', border: '1.5px solid #e74c3c40' },
  concluida:   { background: '#e8f5e9', color: '#2ecc71', border: '1.5px solid #2ecc7140' },
}

const STATUS_LABELS = { pendente: '⏳ Pendente', 'em analise': '🔍 Em Análise', concluida: '✅ Concluída' }

export function LiveRequestsTable() {
  const [requests, setRequests] = useState([])
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState('todos')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', user_id: '', status: 'pendente' })
  const [editing, setEditing] = useState(null)
  const [err, setErr] = useState('')

  const load = () => {
    fetch('/api/requests').then(r => r.json()).then(setRequests)
    fetch('/api/users').then(r => r.json()).then(setUsers)
  }
  useEffect(() => { load() }, [])

  const filtered = filter === 'todos' ? requests : requests.filter(r => r.status === filter)

  const openNew = () => { setForm({ title: '', description: '', user_id: '', status: 'pendente' }); setEditing(null); setErr(''); setModal(true) }
  const openEdit = r => { setForm({ title: r.title, description: r.description, user_id: r.user_id, status: r.status }); setEditing(r.id); setErr(''); setModal(true) }

  const save = async () => {
    setErr('')
    const url = editing ? `/api/requests/${editing}` : '/api/requests'
    const res = await fetch(url, { method: editing ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const data = await res.json()
    if (!res.ok) { setErr(data.error); return }
    setModal(false); load()
  }

  const updateStatus = async (id, status) => {
    await fetch(`/api/requests/${id}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    load()
  }

  const del = async id => {
    if (!confirm('Excluir solicitação?')) return
    await fetch(`/api/requests/${id}`, { method: 'DELETE' }); load()
  }

  const th = { padding: '12px 16px', textAlign: 'left', fontSize: 11, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700, borderBottom: '1px solid #f0f2f5' }
  const td = { padding: '13px 16px', borderBottom: '1px solid #f8f9fb', fontSize: 14, verticalAlign: 'middle' }

  return (
    <div style={{ fontFamily: 'Segoe UI, sans-serif', height: '100%', overflow: 'auto' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {['todos','pendente','em analise','concluida'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              padding: '6px 14px', borderRadius: 20, border: `1.5px solid ${filter===f?'#6c63ff':'#e0e0e0'}`,
              background: filter===f?'#6c63ff10':'#fff', color: filter===f?'#6c63ff':'#666',
              fontSize: 12, cursor: 'pointer', fontWeight: filter===f?700:400
            }}>{f==='todos'?'Todos':STATUS_LABELS[f]}</button>
          ))}
        </div>
        <button onClick={openNew} style={{ background: '#6c63ff', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 18px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>+ Nova Solicitação</button>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 2px 12px rgba(0,0,0,0.07)', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr style={{ background: '#f8f9fb' }}>
            {['#','Título','Solicitante','Status','Criado em','Ações'].map(h => <th key={h} style={th}>{h}</th>)}
          </tr></thead>
          <tbody>
            {filtered.length === 0 && <tr><td colSpan={6} style={{ ...td, textAlign: 'center', color: '#ccc', padding: 40 }}>Nenhuma solicitação encontrada</td></tr>}
            {filtered.map(r => (
              <tr key={r.id} onMouseEnter={e => e.currentTarget.style.background='#fafbff'} onMouseLeave={e => e.currentTarget.style.background='transparent'}>
                <td style={{ ...td, color: '#bbb' }}>{r.id}</td>
                <td style={td}>
                  <div style={{ fontWeight: 600 }}>{r.title}</div>
                  <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>{r.description?.slice(0,60)}{r.description?.length>60?'...':''}</div>
                </td>
                <td style={{ ...td, color: '#666' }}>{r.user_name || '—'}</td>
                <td style={td}>
                  <select value={r.status} onChange={e => updateStatus(r.id, e.target.value)}
                    style={{ border: 'none', borderRadius: 20, padding: '4px 10px', fontSize: 12, fontWeight: 700, cursor: 'pointer', outline: 'none', ...STATUS_STYLE[r.status] }}>
                    <option value="pendente">⏳ Pendente</option>
                    <option value="em analise">🔍 Em Análise</option>
                    <option value="concluida">✅ Concluída</option>
                  </select>
                </td>
                <td style={{ ...td, color: '#aaa', fontSize: 12 }}>{r.created_at}</td>
                <td style={td}>
                  <button onClick={() => openEdit(r)} style={{ background: '#f0f2f5', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, marginRight: 6, fontWeight: 600 }}>Editar</button>
                  <button onClick={() => del(r.id)} style={{ background: '#ffeaea', color: '#e74c3c', border: 'none', borderRadius: 6, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <div onClick={e => e.target === e.currentTarget && setModal(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 9999 }}>
          <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 480, boxShadow: '0 24px 64px rgba(0,0,0,0.2)' }}>
            <h2 style={{ fontSize: 18, marginBottom: 20, color: '#1a1a2e' }}>{editing ? 'Editar Solicitação' : 'Nova Solicitação'}</h2>
            {err && <p style={{ color: '#e74c3c', fontSize: 13, marginBottom: 14, background: '#ffeaea', padding: '8px 12px', borderRadius: 8 }}>{err}</p>}
            {[{l:'Título',k:'title',t:'text',ph:'Ex: Solicitação de material'},{l:'Descrição',k:'description',t:'textarea',ph:'Descreva a solicitação...'}].map(f => (
              <div key={f.k} style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 5, fontWeight: 700 }}>{f.l}</label>
                {f.t === 'textarea'
                  ? <textarea value={form[f.k]} onChange={e => setForm({...form,[f.k]:e.target.value})} placeholder={f.ph} rows={3}
                      style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #e0e0e0', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', resize: 'vertical', fontFamily: 'inherit' }} />
                  : <input type="text" value={form[f.k]} onChange={e => setForm({...form,[f.k]:e.target.value})} placeholder={f.ph}
                      style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #e0e0e0', borderRadius: 8, fontSize: 14, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }} />
                }
              </div>
            ))}
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 5, fontWeight: 700 }}>Solicitante</label>
              <select value={form.user_id} onChange={e => setForm({...form,user_id:e.target.value})}
                style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #e0e0e0', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit' }}>
                <option value="">Selecione um usuário</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
              </select>
            </div>
            {editing && (
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 12, color: '#666', marginBottom: 5, fontWeight: 700 }}>Status</label>
                <select value={form.status} onChange={e => setForm({...form,status:e.target.value})}
                  style={{ width: '100%', padding: '10px 12px', border: '1.5px solid #e0e0e0', borderRadius: 8, fontSize: 14, outline: 'none', fontFamily: 'inherit' }}>
                  <option value="pendente">⏳ Pendente</option>
                  <option value="em analise">🔍 Em Análise</option>
                  <option value="concluida">✅ Concluída</option>
                </select>
              </div>
            )}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 24 }}>
              <button onClick={() => setModal(false)} style={{ padding: '10px 20px', background: '#f0f2f5', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>Cancelar</button>
              <button onClick={save} style={{ padding: '10px 20px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>{editing ? 'Salvar' : 'Criar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
