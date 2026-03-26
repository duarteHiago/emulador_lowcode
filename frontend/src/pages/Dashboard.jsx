import React, { useEffect, useState } from 'react'
import styled from 'styled-components'

const Page = styled.div`
  padding: 32px;
`

const Header = styled.div`
  margin-bottom: 32px;
  h1 { font-size: 26px; font-weight: 700; color: #1a1a2e; }
  p { color: #666; margin-top: 4px; }
`

const Cards = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 20px;
  margin-bottom: 40px;
`

const Card = styled.div`
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  border-top: 4px solid ${p => p.color || '#6c63ff'};

  .label { font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; }
  .value { font-size: 36px; font-weight: 700; color: #1a1a2e; margin-top: 8px; }
`

const Section = styled.div`
  background: #fff;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  h2 { font-size: 16px; font-weight: 600; margin-bottom: 16px; color: #1a1a2e; }
`

const StatusBar = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;

  .name { width: 100px; font-size: 13px; color: #444; }
  .bar-wrap { flex: 1; background: #f0f2f5; border-radius: 4px; height: 10px; }
  .bar { height: 10px; border-radius: 4px; background: ${p => p.color}; width: ${p => p.pct}%; transition: width 0.5s; }
  .count { font-size: 13px; color: #888; width: 30px; text-align: right; }
`

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    fetch('/api/stats').then(r => r.json()).then(setStats)
  }, [])

  if (!stats) return <Page><p>Carregando...</p></Page>

  const total = stats.totalRequests || 1

  return (
    <Page>
      <Header>
        <h1>Dashboard</h1>
        <p>Visão geral da plataforma</p>
      </Header>

      <Cards>
        <Card color="#6c63ff">
          <div className="label">Usuários</div>
          <div className="value">{stats.totalUsers}</div>
        </Card>
        <Card color="#3ecf8e">
          <div className="label">Solicitações</div>
          <div className="value">{stats.totalRequests}</div>
        </Card>
        <Card color="#f6a623">
          <div className="label">Pendentes</div>
          <div className="value">{stats.pendente}</div>
        </Card>
        <Card color="#e74c3c">
          <div className="label">Em Análise</div>
          <div className="value">{stats.emAnalise}</div>
        </Card>
        <Card color="#2ecc71">
          <div className="label">Concluídas</div>
          <div className="value">{stats.concluida}</div>
        </Card>
      </Cards>

      <Section>
        <h2>Distribuição por Status</h2>
        <StatusBar color="#f6a623" pct={Math.round((stats.pendente / total) * 100)}>
          <span className="name">Pendente</span>
          <div className="bar-wrap"><div className="bar" /></div>
          <span className="count">{stats.pendente}</span>
        </StatusBar>
        <StatusBar color="#e74c3c" pct={Math.round((stats.emAnalise / total) * 100)}>
          <span className="name">Em Análise</span>
          <div className="bar-wrap"><div className="bar" /></div>
          <span className="count">{stats.emAnalise}</span>
        </StatusBar>
        <StatusBar color="#2ecc71" pct={Math.round((stats.concluida / total) * 100)}>
          <span className="name">Concluída</span>
          <div className="bar-wrap"><div className="bar" /></div>
          <span className="count">{stats.concluida}</span>
        </StatusBar>
      </Section>
    </Page>
  )
}
