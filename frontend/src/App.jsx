import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom'
import styled, { createGlobalStyle } from 'styled-components'
import Builder from './pages/Builder'
import BuilderPageView from './pages/BuilderPageView'
import { PagesContext } from './context/PagesContext'

const GlobalStyle = createGlobalStyle`
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Segoe UI', sans-serif; background: #f0f2f5; color: #1a1a2e; }
  ::-webkit-scrollbar { width: 6px; }
  ::-webkit-scrollbar-track { background: #f0f2f5; }
  ::-webkit-scrollbar-thumb { background: #c0c4cc; border-radius: 3px; }
`

const Layout = styled.div`
  display: flex;
  min-height: 100vh;
`

const Sidebar = styled.nav`
  width: 220px;
  background: #1a1a2e;
  padding: 0;
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
`

const Logo = styled.div`
  padding: 24px 20px;
  font-size: 18px;
  font-weight: 700;
  color: #fff;
  border-bottom: 1px solid #2a2a4a;
  span { color: #6c63ff; }
`

const NavItem = styled(NavLink)`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px 20px;
  color: #a0a8c0;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.2s;
  border-left: 3px solid transparent;

  &:hover { background: #2a2a4a; color: #fff; }
  &.active { background: #2a2a4a; color: #6c63ff; border-left-color: #6c63ff; }

  .icon { font-size: 18px; }
`

const Main = styled.main`
  flex: 1;
  overflow: auto;
`

const SidebarSection = styled.div`
  font-size: 10px;
  color: #505070;
  padding: 16px 20px 6px;
  text-transform: uppercase;
  letter-spacing: 1px;
`

export default function App() {
  const [customPages, setCustomPages] = useState([])

  const loadPages = () => {
    fetch('/api/pages').then(r => r.json()).then(setCustomPages).catch(() => {})
  }

  useEffect(() => { loadPages() }, [])

  return (
    <PagesContext.Provider value={{ pages: customPages, reload: loadPages }}>
      <BrowserRouter>
        <GlobalStyle />
        <Layout>
          <Sidebar>
            <Logo>Low<span>Code</span></Logo>
            {customPages.length > 0 && (
              <>
                <SidebarSection>Páginas</SidebarSection>
                {customPages.map(p => (
                  <NavItem key={p.id} to={`/page/${p.id}`} className={({ isActive }) => isActive ? 'active' : ''}>
                    <span className="icon">📄</span> {p.name}
                  </NavItem>
                ))}
              </>
            )}
            <SidebarSection>Ferramentas</SidebarSection>
            <NavItem to="/builder" className={({ isActive }) => isActive ? 'active' : ''}>
              <span className="icon">🧩</span> Page Builder
            </NavItem>
          </Sidebar>
          <Main>
            <Routes>
              <Route path="/" element={<BuilderPageView defaultName="Dashboard" />} />
              <Route path="/builder" element={<Builder />} />
              <Route path="/page/:id" element={<BuilderPageView />} />
            </Routes>
          </Main>
        </Layout>
      </BrowserRouter>
    </PagesContext.Provider>
  )
}
