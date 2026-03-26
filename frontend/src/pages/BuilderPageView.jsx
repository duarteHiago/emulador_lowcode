import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { LiveStatsCard, LiveUsersTable, LiveRequestsTable } from '../components/LiveWidgets'

const Wrap = styled.div`
  position: relative;
  min-height: 600px;
  background: #fff;
`

const El = styled.div`
  position: absolute;
  left: ${p => p.x}px;
  top: ${p => p.y}px;
  width: ${p => p.w}px;
  min-height: ${p => p.h}px;
`

const Loading = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  color: #aaa;
  font-size: 14px;
`

function parseMenuItems(str = '') {
  return str.split(',').map(item => {
    const [label, route] = item.trim().split('|')
    return { label: label?.trim() || '', route: route?.trim() || '' }
  })
}

function RenderEl({ el, navigate }) {
  const p = el.props
  const go = (route) => { if (navigate && route && route !== '#') navigate(route) }

  switch (el.type) {
    case 'text':
      return <p style={{ fontSize: p.fontSize, color: p.color, fontWeight: p.bold ? '700' : '400', margin: 0, padding: '4px' }}>{p.content}</p>
    case 'heading':
      return <h1 style={{ fontSize: p.fontSize, color: p.color, fontWeight: p.bold ? '700' : '400', margin: 0, padding: '4px' }}>{p.content}</h1>
    case 'button':
      return (
        <button
          onClick={() => go(p.linkTo)}
          style={{
            background: p.bgColor, color: p.textColor, border: 'none',
            borderRadius: p.borderRadius, padding: '8px 20px',
            cursor: p.linkTo ? 'pointer' : 'default',
            fontWeight: '600', fontSize: 14, width: '100%', height: '100%'
          }}
        >
          {p.label}
        </button>
      )
    case 'input':
      return (
        <div style={{ padding: '2px' }}>
          {p.label && <label style={{ fontSize: 12, color: '#666', display: 'block', marginBottom: 4 }}>{p.label}</label>}
          <input placeholder={p.placeholder} style={{ width: '100%', padding: '8px 10px', border: `1px solid ${p.borderColor}`, borderRadius: 6, fontSize: 13, outline: 'none', boxSizing: 'border-box' }} />
        </div>
      )
    case 'image':
      return <img src={p.src} alt={p.alt} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: p.borderRadius, display: 'block' }} onError={e => { e.target.src = 'https://placehold.co/200x150' }} />
    case 'container':
      return <div style={{ background: p.bgColor, border: `1px solid ${p.borderColor}`, borderRadius: p.borderRadius, padding: p.padding, width: '100%', height: '100%' }} />
    case 'menu': {
      const items = parseMenuItems(p.items)
      return (
        <nav style={{ background: p.bgColor, display: 'flex', alignItems: 'center', gap: 24, padding: '0 24px', height: '100%', borderRadius: 4 }}>
          {items.map((item, i) => (
            <span
              key={i}
              onClick={() => go(item.route)}
              style={{ color: p.textColor, fontSize: 14, cursor: item.route && item.route !== '#' ? 'pointer' : 'default', fontWeight: i === 0 ? '600' : '400' }}
            >
              {item.label}
            </span>
          ))}
        </nav>
      )
    }
    case 'divider':
      return <div style={{ width: '100%', height: p.thickness, background: p.color }} />
    case 'badge':
      return <span style={{ background: p.bgColor, color: p.textColor, borderRadius: p.borderRadius, padding: '4px 12px', fontSize: 12, fontWeight: '600', display: 'inline-block' }}>{p.label}</span>
    case 'stats-card':
      return <LiveStatsCard props={p} />
    case 'users-table':
      return <LiveUsersTable />
    case 'requests-table':
      return <LiveRequestsTable />
    default:
      return <div style={{ background: '#eee', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#999' }}>{el.type}</div>
  }
}

export default function BuilderPageView({ defaultName }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [page, setPage] = useState(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    fetch('/api/pages')
      .then(r => r.json())
      .then(pages => {
        let found
        if (id) {
          found = pages.find(p => p.id === Number(id))
        } else if (defaultName) {
          found = pages.find(p => p.name === defaultName)
        }
        if (found) setPage(found)
        else setNotFound(true)
      })
  }, [id, defaultName])

  if (notFound) return <Loading>Página não encontrada.</Loading>
  if (!page) return <Loading>Carregando...</Loading>

  const maxY = page.elements.reduce((m, el) => Math.max(m, el.y + el.h + 40), 400)

  return (
    <Wrap style={{ minHeight: maxY }}>
      {page.elements.map(el => (
        <El key={el.id} x={el.x} y={el.y} w={el.w} h={el.h}>
          <RenderEl el={el} navigate={navigate} />
        </El>
      ))}
    </Wrap>
  )
}
