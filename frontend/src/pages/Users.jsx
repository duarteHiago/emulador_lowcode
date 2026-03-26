import React, { useEffect, useState } from 'react'
import styled from 'styled-components'

const Page = styled.div`padding: 32px;`

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  h1 { font-size: 26px; font-weight: 700; }
  p { color: #666; margin-top: 4px; font-size: 14px; }
`

const Btn = styled.button`
  background: ${p => p.danger ? '#e74c3c' : p.secondary ? '#f0f2f5' : '#6c63ff'};
  color: ${p => p.secondary ? '#444' : '#fff'};
  border: none;
  border-radius: 8px;
  padding: ${p => p.small ? '6px 12px' : '10px 20px'};
  font-size: ${p => p.small ? '12px' : '14px'};
  cursor: pointer;
  font-weight: 600;
  transition: opacity 0.2s;
  &:hover { opacity: 0.85; }
`

const Table = styled.table`
  width: 100%;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  border-collapse: collapse;
  overflow: hidden;

  th { background: #f8f9fb; padding: 14px 16px; text-align: left; font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
  td { padding: 14px 16px; border-top: 1px solid #f0f2f5; font-size: 14px; }
  tr:hover td { background: #fafbff; }
`

const Badge = styled.span`
  background: ${p => p.role === 'admin' ? '#6c63ff20' : '#3ecf8e20'};
  color: ${p => p.role === 'admin' ? '#6c63ff' : '#3ecf8e'};
  padding: 3px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
`

const Modal = styled.div`
  position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; z-index: 100;
`

const ModalBox = styled.div`
  background: #fff; border-radius: 16px; padding: 32px; width: 420px; box-shadow: 0 20px 60px rgba(0,0,0,0.2);
  h2 { font-size: 18px; margin-bottom: 20px; }
`

const Field = styled.div`
  margin-bottom: 16px;
  label { display: block; font-size: 12px; color: #666; margin-bottom: 6px; font-weight: 600; }
  input, select {
    width: 100%; padding: 10px 12px; border: 1px solid #e0e0e0; border-radius: 8px; font-size: 14px; outline: none;
    &:focus { border-color: #6c63ff; }
  }
`

const Actions = styled.div`display: flex; gap: 10px; justify-content: flex-end; margin-top: 24px;`

const empty = { name: '', email: '', role: 'estudante' }

export default function Users() {
  const [users, setUsers] = useState([])
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [err, setErr] = useState('')

  const load = () => fetch('/api/users').then(r => r.json()).then(setUsers)
  useEffect(() => { load() }, [])

  const openNew = () => { setForm(empty); setEditing(null); setErr(''); setModal(true) }
  const openEdit = (u) => { setForm({ name: u.name, email: u.email, role: u.role }); setEditing(u.id); setErr(''); setModal(true) }

  const save = async () => {
    setErr('')
    const url = editing ? `/api/users/${editing}` : '/api/users'
    const method = editing ? 'PUT' : 'POST'
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
    const data = await res.json()
    if (!res.ok) { setErr(data.error); return }
    setModal(false)
    load()
  }

  const del = async (id) => {
    if (!confirm('Excluir usuário?')) return
    await fetch(`/api/users/${id}`, { method: 'DELETE' })
    load()
  }

  return (
    <Page>
      <Header>
        <div>
          <h1>Usuários</h1>
          <p>Cadastro de estudantes e solicitantes</p>
        </div>
        <Btn onClick={openNew}>+ Novo Usuário</Btn>
      </Header>

      <Table>
        <thead>
          <tr>
            <th>#</th><th>Nome</th><th>Email</th><th>Tipo</th><th>Cadastrado em</th><th>Ações</th>
          </tr>
        </thead>
        <tbody>
          {users.length === 0 && <tr><td colSpan={6} style={{textAlign:'center',color:'#aaa',padding:'40px'}}>Nenhum usuário cadastrado</td></tr>}
          {users.map(u => (
            <tr key={u.id}>
              <td style={{color:'#aaa'}}>{u.id}</td>
              <td><strong>{u.name}</strong></td>
              <td>{u.email}</td>
              <td><Badge role={u.role}>{u.role}</Badge></td>
              <td style={{color:'#aaa',fontSize:'13px'}}>{u.created_at}</td>
              <td>
                <Btn small secondary onClick={() => openEdit(u)} style={{marginRight:6}}>Editar</Btn>
                <Btn small danger onClick={() => del(u.id)}>Excluir</Btn>
              </td>
            </tr>
          ))}
        </tbody>
      </Table>

      {modal && (
        <Modal onClick={e => e.target === e.currentTarget && setModal(false)}>
          <ModalBox>
            <h2>{editing ? 'Editar Usuário' : 'Novo Usuário'}</h2>
            {err && <p style={{color:'#e74c3c',fontSize:'13px',marginBottom:'12px'}}>{err}</p>}
            <Field>
              <label>Nome completo</label>
              <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Ex: João Silva" />
            </Field>
            <Field>
              <label>Email</label>
              <input value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="email@exemplo.com" />
            </Field>
            <Field>
              <label>Tipo de usuário</label>
              <select value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                <option value="estudante">Estudante</option>
                <option value="solicitante">Solicitante</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
            <Actions>
              <Btn secondary onClick={() => setModal(false)}>Cancelar</Btn>
              <Btn onClick={save}>{editing ? 'Salvar' : 'Cadastrar'}</Btn>
            </Actions>
          </ModalBox>
        </Modal>
      )}
    </Page>
  )
}
