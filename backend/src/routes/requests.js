const express = require('express')
const router = express.Router()
const db = require('../database')

router.get('/', (req, res) => {
  res.json(db.getRequests())
})

router.post('/', (req, res) => {
  const { title, description, user_id } = req.body
  if (!title || !description || !user_id) return res.status(400).json({ error: 'Campos obrigatórios ausentes' })
  try {
    const row = db.createRequest({ title, description, user_id })
    res.status(201).json(row)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.put('/:id/status', (req, res) => {
  const { status } = req.body
  const valid = ['pendente', 'em analise', 'concluida']
  if (!valid.includes(status)) return res.status(400).json({ error: 'Status inválido' })
  try {
    const row = db.updateRequestStatus(req.params.id, status)
    res.json(row)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.put('/:id', (req, res) => {
  try {
    const row = db.updateRequest(req.params.id, req.body)
    res.json(row)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.delete('/:id', (req, res) => {
  db.deleteRequest(req.params.id)
  res.json({ ok: true })
})

module.exports = router
