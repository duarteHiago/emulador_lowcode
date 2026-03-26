import React, { useEffect, useRef, useState, useCallback, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import styled from 'styled-components'
import { PagesContext } from '../context/PagesContext'
import { LiveStatsCard, LiveUsersTable, LiveRequestsTable } from '../components/LiveWidgets'

// ─── Styled Components ───────────────────────────────────────────────────────

const Wrap = styled.div`
  display: flex;
  height: 100vh;
  overflow: hidden;
  background: #f0f2f5;
`

const LeftPanel = styled.div`
  width: 220px;
  background: #fff;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  overflow: hidden;
`

const PanelTitle = styled.div`
  padding: 14px 16px;
  font-size: 11px;
  font-weight: 700;
  color: #888;
  text-transform: uppercase;
  letter-spacing: 1px;
  border-bottom: 1px solid #f0f0f0;
`

const PageList = styled.div`
  overflow-y: auto;
  max-height: 200px;
  border-bottom: 1px solid #f0f0f0;
`

const PageItem = styled.div`
  padding: 10px 16px;
  font-size: 13px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: ${p => p.active ? '#6c63ff10' : 'transparent'};
  color: ${p => p.active ? '#6c63ff' : '#444'};
  font-weight: ${p => p.active ? '600' : '400'};
  &:hover { background: #f5f5ff; }
`

const PageDel = styled.span`
  color: #ccc; font-size: 16px; cursor: pointer;
  &:hover { color: #e74c3c; }
`

const AddPageBtn = styled.button`
  margin: 8px 12px;
  padding: 8px;
  width: calc(100% - 24px);
  border: 1.5px dashed #c0c0c0;
  border-radius: 8px;
  background: transparent;
  color: #888;
  font-size: 12px;
  cursor: pointer;
  &:hover { border-color: #6c63ff; color: #6c63ff; }
`

const Palette = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 8px;
`

const ElementCard = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 8px;
  margin-bottom: 4px;
  background: #f8f9fb;
  cursor: grab;
  font-size: 13px;
  color: #333;
  border: 1.5px solid transparent;
  user-select: none;
  &:hover { border-color: #6c63ff; background: #f0f0ff; }
  &:active { cursor: grabbing; }
`

const CanvasArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
`

const Toolbar = styled.div`
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  padding: 10px 20px;
  display: flex;
  align-items: center;
  gap: 12px;
`

const ToolbarTitle = styled.div`
  font-weight: 600;
  font-size: 14px;
  color: #1a1a2e;
  flex: 1;
`

const TBtn = styled.button`
  padding: 7px 14px;
  border-radius: 8px;
  border: 1.5px solid ${p => p.active ? '#6c63ff' : '#e0e0e0'};
  background: ${p => p.active ? '#6c63ff' : p.primary ? '#6c63ff' : '#fff'};
  color: ${p => (p.active || p.primary) ? '#fff' : '#555'};
  font-size: 12px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.15s;
  &:hover { opacity: 0.85; }
`

const Canvas = styled.div`
  flex: 1;
  overflow: auto;
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding: 32px;
  background: repeating-linear-gradient(
    0deg, transparent, transparent 24px, #e8eaf0 24px, #e8eaf0 25px
  ),
  repeating-linear-gradient(
    90deg, transparent, transparent 24px, #e8eaf0 24px, #e8eaf0 25px
  );
`

const PageCanvas = styled.div`
  width: ${p => p.preview ? '100%' : '900px'};
  min-height: 600px;
  background: #fff;
  border-radius: ${p => p.preview ? '0' : '12px'};
  box-shadow: ${p => p.preview ? 'none' : '0 4px 24px rgba(0,0,0,0.12)'};
  position: relative;
  overflow: ${p => p.preview ? 'visible' : 'hidden'};
  cursor: ${p => p.preview ? 'default' : 'default'};
`

const EmptyCanvas = styled.div`
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #ccc;
  pointer-events: none;
  .icon { font-size: 48px; margin-bottom: 12px; }
  p { font-size: 14px; }
`

const CanvasElement = styled.div`
  position: absolute;
  left: ${p => p.x}px;
  top: ${p => p.y}px;
  width: ${p => p.w}px;
  min-height: ${p => p.h}px;
  cursor: ${p => p.preview ? 'default' : 'move'};
  user-select: none;
  outline: ${p => p.selected && !p.preview ? '2px solid #6c63ff' : 'none'};
  outline-offset: 2px;
  border-radius: 4px;

  &:hover { outline: ${p => !p.preview ? '2px solid #6c63ff80' : 'none'}; }
`

const ResizeHandle = styled.div`
  position: absolute;
  right: -5px;
  bottom: -5px;
  width: 12px;
  height: 12px;
  background: #6c63ff;
  border-radius: 2px;
  cursor: se-resize;
  z-index: 10;
`

const RightPanel = styled.div`
  width: 240px;
  background: #fff;
  border-left: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
  overflow-y: auto;
`

const PropGroup = styled.div`
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  h4 { font-size: 11px; color: #888; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
`

const PropField = styled.div`
  margin-bottom: 10px;
  label { display: block; font-size: 11px; color: #666; margin-bottom: 4px; }
  input, select, textarea {
    width: 100%; padding: 6px 8px; border: 1px solid #e0e0e0; border-radius: 6px;
    font-size: 12px; outline: none; font-family: inherit;
    &:focus { border-color: #6c63ff; }
  }
  textarea { resize: vertical; min-height: 60px; }
`

const DeleteBtn = styled.button`
  margin: 12px 16px;
  width: calc(100% - 32px);
  padding: 8px;
  border: 1.5px solid #e74c3c;
  border-radius: 8px;
  background: transparent;
  color: #e74c3c;
  font-size: 12px;
  cursor: pointer;
  font-weight: 600;
  &:hover { background: #e74c3c; color: #fff; }
`

// ─── Element type definitions ─────────────────────────────────────────────────

const ELEMENT_TYPES = [
  { type: 'text',      label: 'Texto',     icon: '📝', defaultW: 200, defaultH: 40 },
  { type: 'heading',   label: 'Título',    icon: '🔤', defaultW: 300, defaultH: 50 },
  { type: 'button',    label: 'Botão',     icon: '🔘', defaultW: 120, defaultH: 40 },
  { type: 'input',     label: 'Input',     icon: '✏️',  defaultW: 200, defaultH: 40 },
  { type: 'image',     label: 'Imagem',    icon: '🖼️',  defaultW: 200, defaultH: 150 },
  { type: 'container', label: 'Container', icon: '📦', defaultW: 300, defaultH: 150 },
  { type: 'menu',      label: 'Menu',      icon: '📋', defaultW: 400, defaultH: 48 },
  { type: 'divider',   label: 'Divisor',   icon: '➖', defaultW: 400, defaultH: 20 },
  { type: 'badge',     label: 'Badge',     icon: '🏷️',  defaultW: 100, defaultH: 32 },
  { type: 'stats-card',       label: 'Card de Stat',        icon: '📊', defaultW: 200, defaultH: 110 },
  { type: 'users-table',      label: 'Tabela Usuários',     icon: '👥', defaultW: 860, defaultH: 440 },
  { type: 'requests-table',   label: 'Tabela Solicitações', icon: '📝', defaultW: 860, defaultH: 480 },
]

function defaultProps(type) {
  switch (type) {
    case 'text':      return { content: 'Texto de exemplo', fontSize: 14, color: '#333333', bold: false }
    case 'heading':   return { content: 'Título da Página', fontSize: 28, color: '#1a1a2e', bold: true }
    case 'button':    return { label: 'Clique aqui', bgColor: '#6c63ff', textColor: '#ffffff', borderRadius: 8, linkTo: '' }
    case 'input':     return { placeholder: 'Digite algo...', label: 'Campo', borderColor: '#e0e0e0' }
    case 'image':     return { src: 'https://placehold.co/200x150', alt: 'Imagem', borderRadius: 0 }
    case 'container': return { bgColor: '#f8f9fb', borderColor: '#e0e0e0', borderRadius: 8, padding: 16 }
    case 'menu':      return { items: 'Home|/, Usuários|/users, Contato|#', bgColor: '#1a1a2e', textColor: '#ffffff' }
    case 'divider':   return { color: '#e0e0e0', thickness: 1 }
    case 'badge':     return { label: 'Novo', bgColor: '#6c63ff', textColor: '#ffffff', borderRadius: 20 }
    case 'stats-card':       return { stat: 'totalUsers', label: 'Usuários', color: '#6c63ff', bgColor: '#f5f4ff' }
    case 'users-table':      return {}
    case 'requests-table':   return {}
    default:          return {}
  }
}

// ─── Render element in canvas ─────────────────────────────────────────────────

// Parseia "Label|/rota, Outro|/rota2" → [{label, route}]
function parseMenuItems(str = '') {
  return str.split(',').map(item => {
    const [label, route] = item.trim().split('|')
    return { label: label?.trim() || '', route: route?.trim() || '' }
  })
}

function RenderElement({ el, preview, navigate }) {
  const p = el.props
  const go = (route) => { if (preview && navigate && route && route !== '#') navigate(route) }

  switch (el.type) {
    case 'text':
      return <p style={{ fontSize: p.fontSize, color: p.color, fontWeight: p.bold ? '700' : '400', margin: 0, padding: '4px' }}>{p.content}</p>
    case 'heading':
      return <h1 style={{ fontSize: p.fontSize, color: p.color, fontWeight: p.bold ? '700' : '400', margin: 0, padding: '4px' }}>{p.content}</h1>
    case 'button':
      return (
        <button
          onClick={e => { e.stopPropagation(); go(p.linkTo) }}
          style={{ background: p.bgColor, color: p.textColor, border: 'none', borderRadius: p.borderRadius, padding: '8px 20px', cursor: preview && p.linkTo ? 'pointer' : 'default', fontWeight: '600', fontSize: 14, width: '100%', height: '100%' }}
        >
          {p.label}{preview && p.linkTo ? ' ↗' : ''}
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
      const menuItems = parseMenuItems(p.items)
      return (
        <nav style={{ background: p.bgColor, display: 'flex', alignItems: 'center', gap: 24, padding: '0 24px', height: '100%', borderRadius: 4 }}>
          {menuItems.map((item, i) => (
            <span
              key={i}
              onClick={e => { e.stopPropagation(); go(item.route) }}
              style={{ color: p.textColor, fontSize: 14, cursor: preview && item.route && item.route !== '#' ? 'pointer' : 'default', fontWeight: i === 0 ? '600' : '400' }}
            >
              {item.label}
            </span>
          ))}
        </nav>
      )
    }
    case 'divider':
      return <div style={{ width: '100%', height: p.thickness, background: p.color, margin: 'auto 0' }} />
    case 'badge':
      return <span style={{ background: p.bgColor, color: p.textColor, borderRadius: p.borderRadius, padding: '4px 12px', fontSize: 12, fontWeight: '600', display: 'inline-block' }}>{p.label}</span>
    case 'stats-card':
      if (preview) return <LiveStatsCard props={p} />
      return (
        <div style={{ background: p.bgColor || '#f5f4ff', border: `3px solid ${p.color || '#6c63ff'}`, borderRadius: 12, padding: '12px 16px', height: '100%', boxSizing: 'border-box' }}>
          <div style={{ fontSize: 10, color: '#888', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>{p.label || 'Stat'}</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: p.color || '#6c63ff' }}>—</div>
          <div style={{ fontSize: 10, color: '#bbb', marginTop: 4 }}>ao vivo no preview</div>
        </div>
      )
    case 'users-table':
      if (preview) return <LiveUsersTable />
      return (
        <div style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 12, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
          <div style={{ background: '#f8f9fb', padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', flexShrink: 0 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#444' }}>👥 Tabela de Usuários</span>
            <span style={{ fontSize: 11, background: '#6c63ff', color: '#fff', padding: '3px 10px', borderRadius: 6, fontWeight: 600 }}>+ Novo</span>
          </div>
          <div style={{ display: 'flex', gap: 32, padding: '8px 16px', borderBottom: '1px solid #f0f0f0', flexShrink: 0 }}>
            {['#','Nome','Email','Tipo','Ações'].map(h => <span key={h} style={{ fontSize: 10, color: '#ccc', fontWeight: 700, textTransform: 'uppercase' }}>{h}</span>)}
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ddd', fontSize: 12, fontStyle: 'italic' }}>dados em tempo real no preview</div>
        </div>
      )
    case 'requests-table':
      if (preview) return <LiveRequestsTable />
      return (
        <div style={{ background: '#fff', border: '1px solid #e0e0e0', borderRadius: 12, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
          <div style={{ background: '#f8f9fb', padding: '10px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eee', flexShrink: 0 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#444' }}>📝 Tabela de Solicitações</span>
            <span style={{ fontSize: 11, background: '#6c63ff', color: '#fff', padding: '3px 10px', borderRadius: 6, fontWeight: 600 }}>+ Nova</span>
          </div>
          <div style={{ display: 'flex', gap: 24, padding: '8px 16px', borderBottom: '1px solid #f0f0f0', flexShrink: 0 }}>
            {['#','Título','Solicitante','Status','Ações'].map(h => <span key={h} style={{ fontSize: 10, color: '#ccc', fontWeight: 700, textTransform: 'uppercase' }}>{h}</span>)}
          </div>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ddd', fontSize: 12, fontStyle: 'italic' }}>dados em tempo real no preview</div>
        </div>
      )
    default:
      return <div style={{ background: '#eee', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: '#999' }}>{el.type}</div>
  }
}

// ─── Properties panel ─────────────────────────────────────────────────────────

function PropertiesPanel({ element, onChange, onDelete, allPages }) {
  if (!element) return (
    <RightPanel>
      <PanelTitle>Propriedades</PanelTitle>
      <div style={{ padding: 20, color: '#aaa', fontSize: 13, textAlign: 'center', marginTop: 40 }}>
        <div style={{ fontSize: 32, marginBottom: 8 }}>👆</div>
        Selecione um elemento para editar suas propriedades
      </div>
    </RightPanel>
  )

  const p = element.props
  const set = (key, val) => onChange({ ...element, props: { ...element.props, [key]: val } })
  const setNum = (key, val) => set(key, Number(val))

  const field = (label, key, type = 'text', opts = {}) => (
    <PropField key={key}>
      <label>{label}</label>
      {type === 'textarea' ? (
        <textarea value={p[key] ?? ''} onChange={e => set(key, e.target.value)} />
      ) : type === 'number' ? (
        <input type="number" value={p[key] ?? 0} onChange={e => setNum(key, e.target.value)} min={opts.min} max={opts.max} />
      ) : type === 'color' ? (
        <div style={{ display: 'flex', gap: 6 }}>
          <input type="color" value={p[key] ?? '#000000'} onChange={e => set(key, e.target.value)} style={{ width: 36, height: 32, padding: 2 }} />
          <input type="text" value={p[key] ?? ''} onChange={e => set(key, e.target.value)} style={{ flex: 1 }} />
        </div>
      ) : type === 'checkbox' ? (
        <input type="checkbox" checked={!!p[key]} onChange={e => set(key, e.target.checked)} />
      ) : (
        <input type="text" value={p[key] ?? ''} onChange={e => set(key, e.target.value)} />
      )}
    </PropField>
  )

  return (
    <RightPanel>
      <PanelTitle>Propriedades — {element.type}</PanelTitle>

      <PropGroup>
        <h4>Posição & Tamanho</h4>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {['x','y','w','h'].map(k => (
            <PropField key={k}>
              <label>{k.toUpperCase()}</label>
              <input type="number" value={element[k]} onChange={e => onChange({ ...element, [k]: Number(e.target.value) })} />
            </PropField>
          ))}
        </div>
      </PropGroup>

      <PropGroup>
        <h4>Conteúdo</h4>
        {(element.type === 'text' || element.type === 'heading') && <>
          {field('Texto', 'content')}
          {field('Tamanho da fonte', 'fontSize', 'number', { min: 8, max: 120 })}
          {field('Cor do texto', 'color', 'color')}
        </>}
        {element.type === 'button' && <>
          {field('Rótulo', 'label')}
          {field('Cor de fundo', 'bgColor', 'color')}
          {field('Cor do texto', 'textColor', 'color')}
          {field('Border radius', 'borderRadius', 'number', { min: 0, max: 50 })}
          <PropField>
            <label>Navegar para (link)</label>
            <select value={p.linkTo ?? ''} onChange={e => set('linkTo', e.target.value)}>
              <option value="">— sem link —</option>
              {allPages.map(pg => (
                <option key={pg.value} value={pg.value}>{pg.label}</option>
              ))}
            </select>
          </PropField>
        </>}
        {element.type === 'input' && <>
          {field('Label', 'label')}
          {field('Placeholder', 'placeholder')}
          {field('Cor da borda', 'borderColor', 'color')}
        </>}
        {element.type === 'image' && <>
          {field('URL da imagem', 'src')}
          {field('Texto alternativo', 'alt')}
          {field('Border radius', 'borderRadius', 'number', { min: 0 })}
        </>}
        {element.type === 'container' && <>
          {field('Cor de fundo', 'bgColor', 'color')}
          {field('Cor da borda', 'borderColor', 'color')}
          {field('Border radius', 'borderRadius', 'number', { min: 0 })}
          {field('Padding', 'padding', 'number', { min: 0 })}
        </>}
        {element.type === 'menu' && <>
          <PropField>
            <label>Itens (formato: Label|/rota, Label2|/rota2)</label>
            <textarea value={p.items ?? ''} onChange={e => set('items', e.target.value)} />
            <div style={{ fontSize: 10, color: '#aaa', marginTop: 4 }}>
              Ex: Home|/, Usuários|/users, Contato|#
            </div>
          </PropField>
          {field('Cor de fundo', 'bgColor', 'color')}
          {field('Cor do texto', 'textColor', 'color')}
        </>}
        {element.type === 'divider' && <>
          {field('Cor', 'color', 'color')}
          {field('Espessura', 'thickness', 'number', { min: 1, max: 10 })}
        </>}
        {element.type === 'stats-card' && <>
          <PropField>
            <label>Estatística</label>
            <select value={p.stat ?? 'totalUsers'} onChange={e => set('stat', e.target.value)}>
              <option value="totalUsers">Total de Usuários</option>
              <option value="totalRequests">Total de Solicitações</option>
              <option value="pendente">Pendentes</option>
              <option value="emAnalise">Em Análise</option>
              <option value="concluida">Concluídas</option>
            </select>
          </PropField>
          {field('Rótulo', 'label')}
          {field('Cor principal', 'color', 'color')}
          {field('Cor de fundo', 'bgColor', 'color')}
        </>}
        {(element.type === 'users-table' || element.type === 'requests-table') && (
          <div style={{ padding: '12px 0', color: '#aaa', fontSize: 12, textAlign: 'center' }}>
            Este widget não possui propriedades configuráveis.<br/>
            Os dados são carregados automaticamente.
          </div>
        )}
        {element.type === 'badge' && <>
          {field('Rótulo', 'label')}
          {field('Cor de fundo', 'bgColor', 'color')}
          {field('Cor do texto', 'textColor', 'color')}
          {field('Border radius', 'borderRadius', 'number', { min: 0, max: 50 })}
        </>}
      </PropGroup>

      <DeleteBtn onClick={onDelete}>🗑 Remover elemento</DeleteBtn>
    </RightPanel>
  )
}

// ─── Main Builder ─────────────────────────────────────────────────────────────

let idCounter = Date.now()
const uid = () => String(++idCounter)

export default function Builder() {
  const navigate = useNavigate()
  const { pages: contextPages, reload: reloadContext } = useContext(PagesContext)

  const [pages, setPages] = useState([])
  const [currentPageId, setCurrentPageId] = useState(null)
  const [elements, setElements] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [preview, setPreview] = useState(false)
  const [saving, setSaving] = useState(false)
  const [newPageName, setNewPageName] = useState('')
  const [addingPage, setAddingPage] = useState(false)

  const dragState = useRef(null)
  const canvasRef = useRef(null)

  // Lista de todas as páginas para o dropdown de links
  const allPages = pages.map(p => ({ label: p.name, value: `/page/${p.id}` }))

  // Load pages
  useEffect(() => {
    fetch('/api/pages').then(r => r.json()).then(data => {
      setPages(data)
      if (data.length > 0) {
        setCurrentPageId(data[0].id)
        setElements(data[0].elements)
      }
    })
  }, [])

  const currentPage = pages.find(p => p.id === currentPageId)

  const switchPage = (page) => {
    setCurrentPageId(page.id)
    setElements(page.elements ?? [])
    setSelectedId(null)
    setPreview(false)
  }

  const addPage = async () => {
    const name = newPageName.trim() || `Página ${pages.length + 1}`
    const res = await fetch('/api/pages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name }) })
    const page = await res.json()
    setPages(prev => [...prev, page])
    setCurrentPageId(page.id)
    setElements([])
    setSelectedId(null)
    setNewPageName('')
    setAddingPage(false)
    reloadContext()
  }

  const deletePage = async (id) => {
    if (!confirm('Excluir esta página?')) return
    await fetch(`/api/pages/${id}`, { method: 'DELETE' })
    const remaining = pages.filter(p => p.id !== id)
    setPages(remaining)
    reloadContext()
    if (currentPageId === id) {
      if (remaining.length > 0) {
        setCurrentPageId(remaining[0].id)
        setElements(remaining[0].elements)
      } else {
        setCurrentPageId(null)
        setElements([])
      }
      setSelectedId(null)
    }
  }

  const save = async () => {
    if (!currentPage) return
    setSaving(true)
    await fetch(`/api/pages/${currentPage.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: currentPage.name, elements })
    })
    setPages(prev => prev.map(p => p.id === currentPage.id ? { ...p, elements } : p))
    setSaving(false)
  }

  // Drop element from palette onto canvas
  const onCanvasDrop = useCallback((e) => {
    e.preventDefault()
    const type = e.dataTransfer.getData('element-type')
    if (!type) return
    const rect = canvasRef.current.getBoundingClientRect()
    const x = Math.max(0, e.clientX - rect.left - 60)
    const y = Math.max(0, e.clientY - rect.top - 20)
    const def = ELEMENT_TYPES.find(t => t.type === type)
    const el = { id: uid(), type, x, y, w: def.defaultW, h: def.defaultH, props: defaultProps(type) }
    setElements(prev => [...prev, el])
    setSelectedId(el.id)
  }, [])

  const onCanvasDragOver = (e) => { e.preventDefault() }

  // Mouse drag to move elements
  const onElementMouseDown = useCallback((e, id) => {
    if (preview) return
    e.stopPropagation()
    setSelectedId(id)
    const el = elements.find(el => el.id === id)
    dragState.current = { id, startX: e.clientX, startY: e.clientY, origX: el.x, origY: el.y, type: 'move' }
  }, [elements, preview])

  const onResizeMouseDown = useCallback((e, id) => {
    if (preview) return
    e.stopPropagation()
    e.preventDefault()
    const el = elements.find(el => el.id === id)
    dragState.current = { id, startX: e.clientX, startY: e.clientY, origW: el.w, origH: el.h, type: 'resize' }
  }, [elements, preview])

  useEffect(() => {
    const THRESHOLD = 5
    const onMouseMove = (e) => {
      if (!dragState.current) return
      const { id, startX, startY, origX, origY, origW, origH, type } = dragState.current
      const dx = e.clientX - startX
      const dy = e.clientY - startY
      if (!dragState.current.dragging) {
        if (Math.abs(dx) < THRESHOLD && Math.abs(dy) < THRESHOLD) return
        dragState.current.dragging = true
      }
      setElements(prev => prev.map(el => {
        if (el.id !== id) return el
        if (type === 'move') return { ...el, x: Math.max(0, origX + dx), y: Math.max(0, origY + dy) }
        if (type === 'resize') return { ...el, w: Math.max(40, origW + dx), h: Math.max(20, origH + dy) }
        return el
      }))
    }
    const onMouseUp = () => { dragState.current = null }
    window.addEventListener('mousemove', onMouseMove)
    window.addEventListener('mouseup', onMouseUp)
    return () => { window.removeEventListener('mousemove', onMouseMove); window.removeEventListener('mouseup', onMouseUp) }
  }, [])

  const updateElement = (updated) => setElements(prev => prev.map(el => el.id === updated.id ? updated : el))
  const deleteSelected = () => { setElements(prev => prev.filter(el => el.id !== selectedId)); setSelectedId(null) }

  const selected = elements.find(el => el.id === selectedId)

  return (
    <Wrap>
      {/* Left panel */}
      <LeftPanel>
        <PanelTitle>Páginas</PanelTitle>
        <PageList>
          {pages.map(p => (
            <PageItem key={p.id} active={p.id === currentPageId} onClick={() => switchPage(p)}>
              <span>📄 {p.name}</span>
              <PageDel onClick={e => { e.stopPropagation(); deletePage(p.id) }}>×</PageDel>
            </PageItem>
          ))}
          {pages.length === 0 && (
            <div style={{ padding: '10px 16px', fontSize: 12, color: '#aaa' }}>Nenhuma página</div>
          )}
        </PageList>
        {addingPage ? (
          <div style={{ padding: '8px 12px' }}>
            <input
              autoFocus
              value={newPageName}
              onChange={e => setNewPageName(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') addPage(); if (e.key === 'Escape') setAddingPage(false) }}
              placeholder="Nome da página"
              style={{ width: '100%', padding: '6px 8px', border: '1px solid #6c63ff', borderRadius: 6, fontSize: 12, outline: 'none' }}
            />
            <div style={{ display: 'flex', gap: 6, marginTop: 6 }}>
              <button onClick={addPage} style={{ flex: 1, padding: '5px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>Criar</button>
              <button onClick={() => setAddingPage(false)} style={{ flex: 1, padding: '5px', background: '#f0f0f0', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12 }}>Cancelar</button>
            </div>
          </div>
        ) : (
          <AddPageBtn onClick={() => setAddingPage(true)}>+ Nova Página</AddPageBtn>
        )}

        <PanelTitle>Elementos</PanelTitle>
        <Palette>
          {ELEMENT_TYPES.map(et => (
            <ElementCard
              key={et.type}
              draggable
              onDragStart={e => e.dataTransfer.setData('element-type', et.type)}
            >
              <span>{et.icon}</span>
              <span>{et.label}</span>
            </ElementCard>
          ))}
        </Palette>
      </LeftPanel>

      {/* Canvas area */}
      <CanvasArea>
        <Toolbar>
          <ToolbarTitle>
            {preview ? '👁 Preview: ' : '✏️ Editando: '}
            <span style={{ color: '#6c63ff' }}>{currentPage?.name || '—'}</span>
          </ToolbarTitle>
          <TBtn onClick={() => setPreview(false)} active={!preview}>Editar</TBtn>
          <TBtn onClick={() => { setPreview(true); setSelectedId(null) }} active={preview}>Preview</TBtn>
          <TBtn primary onClick={save} disabled={saving || !currentPage}>{saving ? 'Salvando...' : '💾 Salvar'}</TBtn>
        </Toolbar>

        <Canvas
          onDrop={onCanvasDrop}
          onDragOver={onCanvasDragOver}
          onClick={() => setSelectedId(null)}
        >
          <PageCanvas ref={canvasRef} preview={preview}>
            {elements.length === 0 && !preview && (
              <EmptyCanvas>
                <div className="icon">🖱️</div>
                <p>Arraste elementos da esquerda para cá</p>
              </EmptyCanvas>
            )}
            {elements.map(el => (
              <CanvasElement
                key={el.id}
                x={el.x} y={el.y} w={el.w} h={el.h}
                selected={el.id === selectedId}
                preview={preview}
                onMouseDown={e => onElementMouseDown(e, el.id)}
              >
                <RenderElement el={el} preview={preview} navigate={navigate} />
                {el.id === selectedId && !preview && (
                  <ResizeHandle onMouseDown={e => onResizeMouseDown(e, el.id)} />
                )}
              </CanvasElement>
            ))}
          </PageCanvas>
        </Canvas>
      </CanvasArea>

      {/* Right panel */}
      {!preview && (
        <PropertiesPanel
          element={selected}
          onChange={updateElement}
          onDelete={deleteSelected}
          allPages={allPages}
        />
      )}
    </Wrap>
  )
}
