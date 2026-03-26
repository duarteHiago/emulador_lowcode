const fs = require('fs')
const path = require('path')

const DB_PATH = path.join(__dirname, '../data.json')

function load() {
  if (!fs.existsSync(DB_PATH)) {
    const initial = { users: [], requests: [], pages: [], _seq: { users: 0, requests: 0, pages: 0 } }
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2))
    return initial
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'))
}

function save(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
}

function now() {
  return new Date().toLocaleString('pt-BR')
}

const db = {
  getUsers() {
    return load().users.sort((a, b) => b.id - a.id)
  },
  createUser({ name, email, role = 'estudante' }) {
    const data = load()
    if (data.users.find(u => u.email === email)) throw new Error('Email já cadastrado')
    data._seq.users++
    const user = { id: data._seq.users, name, email, role, created_at: now() }
    data.users.push(user)
    save(data)
    return user
  },
  updateUser(id, { name, email, role }) {
    const data = load()
    const idx = data.users.findIndex(u => u.id === Number(id))
    if (idx === -1) throw new Error('Usuário não encontrado')
    data.users[idx] = { ...data.users[idx], name, email, role }
    save(data)
    return data.users[idx]
  },
  deleteUser(id) {
    const data = load()
    data.users = data.users.filter(u => u.id !== Number(id))
    save(data)
  },

  getRequests() {
    const data = load()
    return data.requests
      .sort((a, b) => b.id - a.id)
      .map(r => {
        const user = data.users.find(u => u.id === r.user_id)
        return { ...r, user_name: user?.name || null, user_email: user?.email || null }
      })
  },
  createRequest({ title, description, user_id }) {
    const data = load()
    data._seq.requests++
    const req = { id: data._seq.requests, title, description, user_id: Number(user_id), status: 'pendente', created_at: now(), updated_at: now() }
    data.requests.push(req)
    save(data)
    const user = data.users.find(u => u.id === req.user_id)
    return { ...req, user_name: user?.name || null }
  },
  updateRequestStatus(id, status) {
    const data = load()
    const idx = data.requests.findIndex(r => r.id === Number(id))
    if (idx === -1) throw new Error('Solicitação não encontrada')
    data.requests[idx].status = status
    data.requests[idx].updated_at = now()
    save(data)
    const user = data.users.find(u => u.id === data.requests[idx].user_id)
    return { ...data.requests[idx], user_name: user?.name || null }
  },
  updateRequest(id, { title, description, status, user_id }) {
    const data = load()
    const idx = data.requests.findIndex(r => r.id === Number(id))
    if (idx === -1) throw new Error('Solicitação não encontrada')
    data.requests[idx] = { ...data.requests[idx], title, description, status, user_id: Number(user_id), updated_at: now() }
    save(data)
    const user = data.users.find(u => u.id === data.requests[idx].user_id)
    return { ...data.requests[idx], user_name: user?.name || null }
  },
  deleteRequest(id) {
    const data = load()
    data.requests = data.requests.filter(r => r.id !== Number(id))
    save(data)
  },

  getPages() {
    return load().pages.sort((a, b) => a.id - b.id)
  },
  createPage({ name }) {
    const data = load()
    data._seq.pages++
    const page = { id: data._seq.pages, name, elements: [], created_at: now() }
    data.pages.push(page)
    save(data)
    return page
  },
  updatePage(id, { name, elements }) {
    const data = load()
    const idx = data.pages.findIndex(p => p.id === Number(id))
    if (idx === -1) throw new Error('Página não encontrada')
    data.pages[idx] = { ...data.pages[idx], name, elements }
    save(data)
    return data.pages[idx]
  },
  deletePage(id) {
    const data = load()
    data.pages = data.pages.filter(p => p.id !== Number(id))
    save(data)
  },

  getStats() {
    const data = load()
    return {
      totalUsers: data.users.length,
      totalRequests: data.requests.length,
      pendente: data.requests.filter(r => r.status === 'pendente').length,
      emAnalise: data.requests.filter(r => r.status === 'em analise').length,
      concluida: data.requests.filter(r => r.status === 'concluida').length,
    }
  },

  initDefaultPages() {
    const data = load()
    if (data.pages.length > 0) return

    const defaults = [
      {
        name: 'Dashboard',
        elements: [
          { id: 'd1', type: 'menu', x: 0, y: 0, w: 920, h: 52, props: { items: 'Dashboard|/page/1, Usuários|/page/2, Solicitações|/page/3', bgColor: '#1a1a2e', textColor: '#ffffff' } },
          { id: 'd2', type: 'heading', x: 30, y: 74, w: 500, h: 52, props: { content: 'Dashboard', fontSize: 28, color: '#1a1a2e', bold: true } },
          { id: 'd3', type: 'text', x: 30, y: 130, w: 500, h: 26, props: { content: 'Visão geral da plataforma em tempo real', fontSize: 14, color: '#888888', bold: false } },
          { id: 'd4', type: 'divider', x: 0, y: 166, w: 920, h: 1, props: { color: '#e0e0e0', thickness: 1 } },
          { id: 'd5', type: 'stats-card', x: 30, y: 186, w: 200, h: 110, props: { stat: 'totalUsers', label: 'Usuários', color: '#6c63ff', bgColor: '#f5f4ff' } },
          { id: 'd6', type: 'stats-card', x: 250, y: 186, w: 200, h: 110, props: { stat: 'totalRequests', label: 'Solicitações', color: '#3ecf8e', bgColor: '#f0fdf8' } },
          { id: 'd7', type: 'stats-card', x: 470, y: 186, w: 200, h: 110, props: { stat: 'pendente', label: 'Pendentes', color: '#f6a623', bgColor: '#fffbf0' } },
          { id: 'd8', type: 'stats-card', x: 690, y: 186, w: 200, h: 110, props: { stat: 'concluida', label: 'Concluídas', color: '#2ecc71', bgColor: '#f0fff8' } },
        ]
      },
      {
        name: 'Usuários',
        elements: [
          { id: 'u1', type: 'menu', x: 0, y: 0, w: 920, h: 52, props: { items: 'Dashboard|/page/1, Usuários|/page/2, Solicitações|/page/3', bgColor: '#1a1a2e', textColor: '#ffffff' } },
          { id: 'u2', type: 'heading', x: 30, y: 74, w: 500, h: 52, props: { content: 'Usuários', fontSize: 28, color: '#1a1a2e', bold: true } },
          { id: 'u3', type: 'text', x: 30, y: 130, w: 500, h: 26, props: { content: 'Cadastro de estudantes e solicitantes', fontSize: 14, color: '#888888', bold: false } },
          { id: 'u4', type: 'divider', x: 0, y: 166, w: 920, h: 1, props: { color: '#e0e0e0', thickness: 1 } },
          { id: 'u5', type: 'users-table', x: 30, y: 186, w: 860, h: 460, props: {} },
        ]
      },
      {
        name: 'Solicitações',
        elements: [
          { id: 's1', type: 'menu', x: 0, y: 0, w: 920, h: 52, props: { items: 'Dashboard|/page/1, Usuários|/page/2, Solicitações|/page/3', bgColor: '#1a1a2e', textColor: '#ffffff' } },
          { id: 's2', type: 'heading', x: 30, y: 74, w: 500, h: 52, props: { content: 'Solicitações', fontSize: 28, color: '#1a1a2e', bold: true } },
          { id: 's3', type: 'text', x: 30, y: 130, w: 500, h: 26, props: { content: 'Gerencie e acompanhe as solicitações', fontSize: 14, color: '#888888', bold: false } },
          { id: 's4', type: 'divider', x: 0, y: 166, w: 920, h: 1, props: { color: '#e0e0e0', thickness: 1 } },
          { id: 's5', type: 'requests-table', x: 30, y: 186, w: 860, h: 500, props: {} },
        ]
      }
    ]

    defaults.forEach(({ name, elements }) => {
      data._seq.pages++
      data.pages.push({ id: data._seq.pages, name, elements, created_at: now() })
    })

    save(data)
  }
}

module.exports = db
