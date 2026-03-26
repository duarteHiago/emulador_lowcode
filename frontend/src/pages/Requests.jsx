import React, { useEffect, useState } from 'react'
import styled from 'styled-components'

const Page = styled.div`padding: 32px;`
const Header = styled.div`
  display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px;
  h1 { font-size: 26px; font-weight: 700; }
  p { color: #666; margin-top: 4px; font-size: 14px; }
`
const Btn = styled.button`
  background: ${p => p.danger ? '#e74c3c' : p.secondary ? '#f0f2f5' : '#6c63ff'};
  color: ${p => p.secondary ? '#444' : '#fff'};
  border: none; border-radius: 8px;
  padding: ${p => p.small ? '5px 10px' : '10px 20px'};
  font-size: ${p => p.small ? '12px' : '14px'};
  cursor: pointer; font-weight: 600; transition: opacity 0.2s;
  &:hover { opacity: 0.85; }
`
const Filters = styled.div`display: flex; gap: 8px; margin-bottom: 20px; flex-wrap: wrap;`
const FilterBtn = styled.button`
  padding: 6px 16px; border-radius: 20px; border: 1.5px solid ${p => p.active ? '#6c63ff' : '#e0e0e0'};
  background: ${p => p.active ? '#6c63ff10' : '#fff'}; color: ${p => p.active ? '#6c63ff' : '#666'};
  font-size: 13px; cursor: pointer; font-weight: ${p => p.active ? '600' : '400'};
`
const Table = styled.table`
  width: 100%; background: #fff; border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06); border-collapse: collapse; overflow: hidden;
  th { background: #f8f9fb; padding: 14px 16px; text-align: left; font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
  td { padding: 14px 16px; border-top: 1px solid #f0f2f5; font-size: 14px; }
  tr:hover td { background: #fafbff; }
`
const statusColors = {
  'pendente': { bg: '#f6a62320', color: '#f6a623' },
  'em analise': { bg: '#e74c3c20', color: '#e74c3c' },
  'concluida': { bg: '#2ecc7120', color: '#2ecc71' },
}
const Badge = styled.span`
  background: ${p => statusColors[p.status]?.bg || '#eee'};
  color: ${p => statusColors[p.status]?.color || '#666'};
  padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600;
`
const Modal = styled.div`position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 100;`
const ModalBox = styled.div`background: #fff; border-radius: 16px; padding: 32px; width: 480px; box-shadow: 0 20px 60px rgba(0,0,0,0.2); h2 { font-size: 18px; margin-bottom: 20px; }`
const Field = styled.div`
  margin-bottom: 16px;
  label { display: block; font-size: 12px; color: #666; margin-bottom: 6px; font-weight: 600; }
  input, select, textarea { width: 100%; padding: 10px 12px; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 14px; outline: none; font-family: inherit; &:focus { border-color: #6c63ff; } }
  textarea { resize: vertical; min-height: 80px; }
`
const Actions = styled.div`display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px;`

const empty = { title: '', description: '', user_id: '', status: 'pendente' }

export default function Requests() {
  const [requests, setRequests] = useState([])
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState('todos')
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [err, setErr] = useState('')

  const load = () => {
    fetch('/api/requests').then(r => r.json()).then(setRequests)
    fetch('/api/users').then(r => r.json()).then(setUsers)
  }
  useEffect(() => { load() }, [])

  const filtered = filter === 'todos' ? requests : requests.filter(r => r.status === filter)

  const openNew = () => { setForm(empty); setEditing(null); setErr(''); setModal(true) }
  const openEdit = (r) => {
    setForm({ title: r.title, description: r.description, user_id: r.user_id, status: r.status })
    setEditing(r.id); setErr(''); setModal(true)
  }

  const save = async () => {
    setErr('')
    const url = editing ? `/api/requests/${editing}` : '/api/requests'
    const method = editing ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const data = await res.json()
    if (!res.ok) { setErr(data.error); return }
    setModal(false); load()
  }

  const updateStatus = async (id, status) => {
    await fetch(`/api/requests/${id}/status`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status }) })
    load()
  }

  const del = async (id) => {
    if (!confirm('Excluir solicitação?')) return
    await fetch(`/api/requests/${id}`, { method: 'DELETE' }); load()
  }

  return (
    <Page>
      <Header>
        <div><h1>Solicitações</h1><p>Gerencie e acompanhe as solicitações</p></div>
        <Btn onClick={openNew}>+ Nova Solicitação</Btn>
      </Header>

      <Filters>
        {['todos','pendente','em analise','concluida'].map(f => (
          <FilterBtn key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f === 'todos' ? 'Todos' : f.charAt(0).toUpperCase() + f.slice(1)}
          </FilterBtn>
        ))}
      </Filters>

      <Table>
        <thead>
          <tr><th>#</th><th>Título</th><th>Solicitante</th><th>Status</th><th>Criado em</th><th>Ações</th></tr>
        </thead>
        <tbody>
          {filtered.length === 0 && <tr><td colSpan={6} style={{textAlign:'center',color:'#aaa',padding:'40px'}}>Nenhuma solicitação encontrada</td></tr>}
          {filtered.map(r => (
            <tr key={r.id}>
              <td style={{color:'#aaa'}}>{r.id}</td>
              <td>
                <strong>{r.title}</strong>
                <br/><span style={{fontSize:'12px',color:'#999'}}>{r.description.slice(0,60)}{r.description.length > 60 ? '...' : ''}</span>
              </td>
              <td>{r.user_name || <span style={{color:'#ccc'}}>—</span>}</td>
              <td>
                <select
                  value={r.status}
                  onChange={e => updateStatus(r.id, e.target.value)}
                  style={{border:'none',background:'none',cursor:'pointer',fontWeight:'600',
                    color: statusColors[r.status]?.color, fontSize:'13px'}}
                >
                  <option value="pendente">⏳ Pendente</option>
                  <option value="em analise">🔍 Em Análise</option>
                  <option value="concluida">✅ Concluída</option>
                </select>
              </td>
              <td style={{color:'#aaa',fontSize:'13px'}}>{r.created_at}</td>
              <td>
                <Btn small secondary onClick={() => openEdit(r)} style={{marginRight:6}}>Editar</Btn>
                <Btn small danger onClick={() => del(r.id)}>Excluir</Btn>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {modal && (
        <Modal onClick={e => e.target === e.currentTarget && setModal(false)}>
          <ModalBox>
            <h2>{editing ? 'Editar Solicitação' : 'Nova Solicitação'}</h2>
            {err && <p style={{color:'#e74c3c',fontSize:'13px',marginBottom:'12px'}}>{err}</p>}
            <Field>
              <label>Título</label>
              <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Ex: Solicitação de material didático" />
            </Field>
            <Field>
              <label>Descrição</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Descreva a solicitação..." />
            </Field>
            <Field>
              <label>Solicitante</label>
              <select value={form.user_id} onChange={e => setForm({...form, user_id: e.target.value})}>
                <option value="">Selecione um usuário</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
              </select>
            </Field>
            {editing && (
              <Field>
                <label>Status</label>
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}>
                  <option value="pendente">Pendente</option>
                  <option value="em analise">Em Análise</option>
                  <option value="concluida">Concluída</option>
                </select>
              </Field>
            )}
            <Actions>
              <Btn secondary onClick={() => setModal(false)}>Cancelar</Btn>
              <Btn onClick={save}>{editing ? 'Salvar' : 'Criar'}</Btn>
            </Actions>
          </ModalBox>
        </Modal>
      )}
    </Page>
  )
}
