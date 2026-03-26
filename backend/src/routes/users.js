const express = require('express')
const router = express.Router()
const db = require('../database')

router.get('/', (req, res) => {
  res.json(db.getUsers())
})

router.post('/', (req, res) => {
  const { name, email, role } = req.body
  if (!name || !email) return res.status(400).json({ error: 'Nome e email são obrigatórios' })
  try {
    const user = db.createUser({ name, email, role })
    res.status(201).json(user)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.put('/:id', (req, res) => {
  try {
    const user = db.updateUser(req.params.id, req.body)
    res.json(user)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.delete('/:id', (req, res) => {
  db.deleteUser(req.params.id)
  res.json({ ok: true })
})

module.exports = router
