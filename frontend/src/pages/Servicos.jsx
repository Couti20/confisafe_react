import React from 'react';
import { Link } from 'react-router-dom';
import HeaderPublico from '../components/Layout/HeaderPublico';
import Footer from '../components/Layout/Footer';
import Icon from '../components/ui/Icon';
import '../styles/servicos.css';

const MODULOS = [
  { icone: 'users', titulo: 'Equipe e acesso', texto: 'Cadastre funcionários por setor e acompanhe a situação dos acessos.' },
  { icone: 'shield', titulo: 'Conferência de EPIs', texto: 'Registre os equipamentos conferidos e consulte a conformidade da equipe por setor.' },
  { icone: 'book-open', titulo: 'Treinamentos', texto: 'Mantenha o registro das capacitações concluídas e veja quais estão próximas do vencimento.' },
  { icone: 'file-text', titulo: 'Relatórios', texto: 'Filtre os registros da sua empresa e exporte os resultados em CSV.' },
];

const PERGUNTAS = [
  ['Como faço o primeiro cadastro?', 'Crie uma conta empresarial e cadastre os funcionários com os setores correspondentes. As pendências aparecem no painel conforme os registros são preenchidos.'],
  ['Como é registrada a conferência de EPIs?', 'A conferência é registrada pela equipe no cadastro do funcionário. A tela de EPIs mostra a situação desses registros por funcionário e setor.'],
  ['O monitoramento por câmera está disponível?', 'A integração de câmeras com os modelos de visão computacional está prevista para uma etapa futura.'],
];

export default function Servicos() {
  return (
    <div className="publico-pagina">
      <HeaderPublico />
      <main className="publico-conteudo">
        <section className="servicos-hero" aria-labelledby="servicos-titulo">
          <div>
            <h1 id="servicos-titulo">Gestão de segurança do trabalho</h1>
            <p>Organize a equipe, acompanhe a conferência de EPIs e controle os vencimentos de treinamentos em um painel por empresa.</p>
            <div className="publico-acoes">
              <Link className="publico-botao publico-botao--claro" to="/cadastro">
                Criar conta empresarial <Icon name="arrow-right" size={17} />
              </Link>
              <a className="publico-link-claro" href="#modulos">Ver módulos</a>
            </div>
          </div>
          <div className="servicos-painel">
            <h2>Painel de gestão</h2>
            <ul>
              <li><Icon name="users" size={19} /> Funcionários por situação de acesso</li>
              <li><Icon name="shield" size={19} /> Conformidade de EPIs por setor</li>
              <li><Icon name="clock" size={19} /> Treinamentos vencidos e a vencer</li>
            </ul>
            <Link to="/login">Entrar para consultar <Icon name="chevron-right" size={16} /></Link>
          </div>
        </section>

        <section className="servicos-modulos" id="modulos" aria-labelledby="servicos-modulos">
          <h2 id="servicos-modulos">Módulos da plataforma</h2>
          <div className="servicos-modulos-grade">
            {MODULOS.map(({ icone, titulo, texto }) => (
              <article key={titulo} className="publico-cartao">
                <span className="publico-icone"><Icon name={icone} size={22} /></span>
                <h3>{titulo}</h3>
                <p>{texto}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="servicos-perguntas" aria-labelledby="servicos-perguntas">
          <h2 id="servicos-perguntas">Perguntas frequentes</h2>
          <div>
            {PERGUNTAS.map(([pergunta, resposta]) => (
              <details key={pergunta} className="publico-cartao">
                <summary>{pergunta}</summary>
                <p>{resposta}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
