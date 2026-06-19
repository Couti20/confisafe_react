import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import HeaderPublico from '../components/Layout/HeaderPublico';
import '../styles/servicos.css';

const SERVICES = [
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>
      </svg>
    ),
    tag: 'IA',
    title: 'Monitoramento por Câmeras',
    desc: 'Visão computacional detecta automaticamente o uso de EPIs em câmeras IP em tempo real.',
    items: ['Detecção de capacete, colete, luvas e óculos', 'Alertas instantâneos por violação', 'Gravação e histórico de eventos'],
    color: 'blue',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>
      </svg>
    ),
    tag: 'NR-33',
    title: 'Gestão de EPIs',
    desc: 'Controle completo do ciclo de vida dos equipamentos de proteção individual.',
    items: ['Controle de validade e manutenção', 'Gestão de estoque em tempo real', 'Rastreabilidade por funcionário'],
    color: 'green',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5"/>
      </svg>
    ),
    tag: 'Certificação',
    title: 'Treinamentos NR-33',
    desc: 'Programas de capacitação para espaços confinados com controle de validade automático.',
    items: ['Cursos online e presenciais', 'Certificação digital com QR Code', 'Alertas de vencimento automáticos'],
    color: 'purple',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
        <circle cx="9" cy="7" r="4"/>
        <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
      </svg>
    ),
    tag: 'Segurança',
    title: 'Controle de Acesso',
    desc: 'Gerencie permissões e registre o histórico de acesso de cada colaborador.',
    items: ['Níveis de acesso configuráveis', 'Auditoria completa de acessos', 'Bloqueio automático por inadimplência'],
    color: 'orange',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 21H3V3"/><path d="M21 9l-6 6-4-4-5 5"/>
      </svg>
    ),
    tag: 'Analytics',
    title: 'Relatórios e Dashboards',
    desc: 'Painéis analíticos com KPIs de segurança e conformidade em tempo real.',
    items: ['Indicadores de conformidade NR', 'Exportação em PDF e Excel', 'Integração com sistemas de BI'],
    color: 'teal',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/>
        <rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>
      </svg>
    ),
    tag: 'Consultoria',
    title: 'Adequação às NRs',
    desc: 'Consultoria especializada para adequar sua empresa às normas regulamentadoras vigentes.',
    items: ['Diagnóstico de conformidade', 'Plano de adequação personalizado', 'Auditorias periódicas'],
    color: 'red',
  },
];

const STEPS = [
  { n: '01', title: 'Cadastro e Configuração', desc: 'Sua empresa é cadastrada e as câmeras IP são configuradas em até 48h pela nossa equipe.' },
  { n: '02', title: 'Ativação da IA', desc: 'O modelo de visão computacional é calibrado para seu ambiente e começa a monitorar automaticamente.' },
  { n: '03', title: 'Gestão em tempo real', desc: 'Acesse o dashboard, receba alertas e gerencie conformidade de qualquer lugar, a qualquer hora.' },
];

const STATS = [
  { value: '500+', label: 'Empresas protegidas' },
  { value: '99.8%', label: 'Precisão da IA' },
  { value: '70%', label: 'Redução de acidentes' },
  { value: '24/7', label: 'Monitoramento contínuo' },
];

const FAQS = [
  { q: 'Como funciona a implementação?', a: 'Nossa equipe realiza o diagnóstico inicial, instalação, configuração e treinamento completo em 2 a 4 semanas, com suporte dedicado durante toda a transição.' },
  { q: 'O sistema é compatível com câmeras existentes?', a: 'Sim. Compatível com câmeras IP que suportam RTSP ou HTTP, das principais marcas do mercado. Não é necessário trocar seu equipamento atual na maioria dos casos.' },
  { q: 'Como funciona o modelo de IA?', a: 'Utilizamos visão computacional treinada especificamente para ambientes industriais, capaz de identificar capacetes, coletes, luvas, óculos e outros EPIs com alta precisão mesmo em condições de baixa iluminação.' },
  { q: 'O sistema atende às normas regulamentadoras?', a: 'Sim. Desenvolvido em total conformidade com NR-6 (EPIs), NR-33 (Espaços Confinados) e NR-35 (Trabalho em Altura), com atualizações automáticas quando as normas são revisadas.' },
  { q: 'Oferecem suporte técnico?', a: 'Suporte 24/7 via chat, telefone e e-mail. Também oferecemos atendimento presencial para clientes dos planos Enterprise.' },
];

export default function Servicos() {
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <div className="lp-root">
      <HeaderPublico />

      {/* ── HERO ── */}
      <section className="lp-hero">
        <div className="lp-hero-bg" aria-hidden="true">
          <div className="lp-orb lp-orb--1" />
          <div className="lp-orb lp-orb--2" />
          <div className="lp-grid-dots" />
        </div>
        <div className="lp-container lp-hero-inner">
          <div className="lp-badge">
            <span className="lp-badge-dot" />
            Plataforma NR-33 com Inteligência Artificial
          </div>
          <h1 className="lp-hero-title">
            Segurança do Trabalho<br />
            <span className="lp-accent">automatizada com IA</span>
          </h1>
          <p className="lp-hero-sub">
            Detecte o uso de EPIs por câmeras em tempo real, gerencie treinamentos e
            mantenha sua empresa em conformidade com as normas — tudo em uma plataforma.
          </p>
          <div className="lp-hero-actions">
            <Link to="/cadastro" className="lp-btn lp-btn--primary">
              Começar gratuitamente
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
            <Link to="/contato" className="lp-btn lp-btn--ghost">
              Falar com consultor
            </Link>
          </div>
          <div className="lp-hero-trust">
            <span>✓ Sem cartão de crédito</span>
            <span>✓ Setup em 48h</span>
            <span>✓ Suporte 24/7</span>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="lp-stats">
        <div className="lp-container lp-stats-grid">
          {STATS.map((s) => (
            <div key={s.label} className="lp-stat">
              <span className="lp-stat-value">{s.value}</span>
              <span className="lp-stat-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* ── SERVIÇOS ── */}
      <section className="lp-services">
        <div className="lp-container">
          <div className="lp-section-header">
            <span className="lp-section-tag">Módulos da plataforma</span>
            <h2 className="lp-section-title">Tudo que sua empresa precisa em um só lugar</h2>
            <p className="lp-section-sub">Cada módulo é integrado e funciona em conjunto para garantir conformidade total.</p>
          </div>
          <div className="lp-services-grid">
            {SERVICES.map((s) => (
              <div key={s.title} className={`lp-service-card lp-service-card--${s.color}`}>
                <div className="lp-service-top">
                  <div className="lp-service-icon">{s.icon}</div>
                  <span className="lp-service-tag">{s.tag}</span>
                </div>
                <h3 className="lp-service-title">{s.title}</h3>
                <p className="lp-service-desc">{s.desc}</p>
                <ul className="lp-service-items">
                  {s.items.map((item) => (
                    <li key={item}>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── COMO FUNCIONA ── */}
      <section className="lp-how">
        <div className="lp-container">
          <div className="lp-section-header">
            <span className="lp-section-tag">Processo simples</span>
            <h2 className="lp-section-title">Começar é mais fácil do que você imagina</h2>
          </div>
          <div className="lp-steps">
            {STEPS.map((step, i) => (
              <div key={step.n} className="lp-step">
                <div className="lp-step-number">{step.n}</div>
                {i < STEPS.length - 1 && <div className="lp-step-line" aria-hidden="true" />}
                <h3 className="lp-step-title">{step.title}</h3>
                <p className="lp-step-desc">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="lp-faq">
        <div className="lp-container lp-faq-inner">
          <div className="lp-section-header">
            <span className="lp-section-tag">Dúvidas frequentes</span>
            <h2 className="lp-section-title">Perguntas frequentes</h2>
          </div>
          <div className="lp-faq-list">
            {FAQS.map((faq, i) => (
              <div key={i} className={`lp-faq-item ${openFaq === i ? 'open' : ''}`}>
                <button className="lp-faq-q" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  <span>{faq.q}</span>
                  <svg className="lp-faq-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </button>
                {openFaq === i && <p className="lp-faq-a">{faq.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="lp-cta">
        <div className="lp-cta-bg" aria-hidden="true">
          <div className="lp-orb lp-orb--3" />
        </div>
        <div className="lp-container lp-cta-inner">
          <h2 className="lp-cta-title">Pronto para proteger sua equipe?</h2>
          <p className="lp-cta-sub">Solicite uma demonstração gratuita e veja a IA em ação no seu ambiente.</p>
          <div className="lp-hero-actions">
            <Link to="/cadastro" className="lp-btn lp-btn--primary">Criar conta gratuita</Link>
            <Link to="/contato" className="lp-btn lp-btn--ghost">Solicitar demonstração</Link>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="lp-footer">
        <div className="lp-container lp-footer-grid">
          <div className="lp-footer-brand">
            <span className="lp-footer-logo"><span>Confi</span><span>Safe</span></span>
            <p>Segurança do trabalho inteligente para empresas que valorizam suas equipes.</p>
            <div className="lp-footer-social">
              <a href="#" aria-label="LinkedIn" className="lp-social">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
              </a>
              <a href="#" aria-label="Instagram" className="lp-social">
                <svg width="18" height="18" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
            </div>
          </div>
          <div>
            <h4>Plataforma</h4>
            <ul>
              {['Monitoramento IA', 'Gestão de EPIs', 'Treinamentos NR-33', 'Controle de Acesso', 'Relatórios'].map((l) => (
                <li key={l}><Link to="/servicos">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Empresa</h4>
            <ul>
              <li><Link to="/servicos">Sobre nós</Link></li>
              <li><Link to="/contato">Contato</Link></li>
              <li><Link to="/cadastro">Criar conta</Link></li>
              <li><Link to="/login">Entrar</Link></li>
            </ul>
          </div>
          <div>
            <h4>Contato</h4>
            <ul className="lp-footer-contact">
              <li>contato@confisafe.com.br</li>
              <li>(11) 4000-0000</li>
              <li>São Paulo, SP</li>
            </ul>
          </div>
        </div>
        <div className="lp-footer-bottom">
          <div className="lp-container lp-footer-bottom-inner">
            <p>© 2025 ConfiSafe. Todos os direitos reservados.</p>
            <div>
              <a href="#">Privacidade</a>
              <a href="#">Termos de Uso</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
