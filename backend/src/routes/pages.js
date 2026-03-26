const express = require('express')
const router = express.Router()
const db = require('../database')

router.get('/', (req, res) => {
  res.json(db.getPages())
})

router.post('/', (req, res) => {
  const { name } = req.body
  if (!name) return res.status(400).json({ error: 'Nome obrigatório' })
  const page = db.createPage({ name })
  res.status(201).json(page)
})

router.put('/:id', (req, res) => {
  try {
    const page = db.updatePage(req.params.id, req.body)
    res.json(page)
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

router.delete('/:id', (req, res) => {
  db.deletePage(req.params.id)
  res.json({ ok: true })
})

module.exports = router
