import React, { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import PrivateRoute from './components/PrivateRoute';
import { ROUTES } from './config/constants';

// =============================================================================
// CSS GLOBAL (apenas o "shell" compartilhado por todas as telas).
// O CSS específico de cada página é importado dentro da própria página,
// assim ele é dividido em chunks junto com o lazy loading abaixo.
// =============================================================================
import './styles/tokens.css';
import './styles/base.css';
import './styles/components.css';
import './styles/layout.css';
import './styles/header.css';
import './styles/contexto-unidade.css';
import './styles/gestao-controles.css';
import './styles/header-publico.css';
import './styles/sidebar.css';
import './styles/footer.css';

// =============================================================================
// LAZY LOADING - Carrega cada página apenas quando o usuário acessa
// Isso melhora MUITO a performance do carregamento inicial do site
// =============================================================================
const Login = lazy(() => import('./pages/Login'));
const Cadastro = lazy(() => import('./pages/Cadastro'));
const Contato = lazy(() => import('./pages/Contato'));
const Inicial = lazy(() => import('./pages/Inicial'));
const EPIs = lazy(() => import('./pages/EPIs'));
const ControleAcesso = lazy(() => import('./pages/ControleAcesso'));
const Treinamento = lazy(() => import('./pages/Treinamento'));
const Relatorio = lazy(() => import('./pages/Relatorio'));
const GestaoAcesso = lazy(() => import('./pages/GestaoAcesso'));
const Configuracoes = lazy(() => import('./pages/Configuracoes'));
const EsqueciSenha = lazy(() => import('./pages/EsqueciSenha'));
const Servicos = lazy(() => import('./pages/Servicos'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Componente de loading simples enquanto a página carrega
const PageLoader = () => (
  <div className="page-loader">
    <div className="page-loader-spinner"></div>
    <span>Carregando...</span>
  </div>
);

function App() {
  return (
    <Router>
      {/* Toast Notifications - Aparece em todas as páginas */}
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1a202c',
            color: '#fff',
            borderRadius: '12px',
            padding: '16px',
            fontSize: '14px',
          },
          success: {
            iconTheme: { primary: '#00a454', secondary: '#fff' },
            style: { background: '#0d3320', border: '1px solid #00a454' },
          },
          error: {
            iconTheme: { primary: '#ef4444', secondary: '#fff' },
            style: { background: '#3b1219', border: '1px solid #ef4444' },
          },
        }}
      />
      
      {/* Suspense envolve as rotas e mostra o PageLoader enquanto carrega */}
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Rotas Públicas */}
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/contato" element={<Contato />} />
          <Route path="/esqueci-senha" element={<EsqueciSenha />} />
          <Route path="/servicos" element={<Servicos />} />
          
          {/* Rotas Protegidas - Requerem autenticação */}
          <Route path="/inicial" element={<PrivateRoute><Inicial /></PrivateRoute>} />
          <Route path="/epis" element={<PrivateRoute><EPIs /></PrivateRoute>} />
          <Route path="/controle-acesso" element={<PrivateRoute><ControleAcesso /></PrivateRoute>} />
          <Route path="/treinamento" element={<PrivateRoute><Treinamento /></PrivateRoute>} />
          <Route path="/relatorio" element={<PrivateRoute><Relatorio /></PrivateRoute>} />
          <Route path="/configuracoes" element={<PrivateRoute><Configuracoes /></PrivateRoute>} />
          
          <Route path={ROUTES.GESTAO_ACESSO} element={<PrivateRoute somenteAdministrador><GestaoAcesso /></PrivateRoute>} />

          {/* Rota padrão */}
          <Route path="/" element={<Navigate to="/servicos" replace />} />

          {/* 404 - qualquer rota não reconhecida */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
}

export default App;
