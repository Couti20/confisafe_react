import React from 'react';
import { Link } from 'react-router-dom';
import HeaderPublico from '../components/Layout/HeaderPublico';
import Footer from '../components/Layout/Footer';
import Icon from '../components/ui/Icon';
import { CONTACT_EMAIL } from '../config/constants';
import '../styles/servicos.css';

export default function Contato() {
  return (
    <div className="publico-pagina">
      <HeaderPublico />
      <main className="publico-conteudo publico-contato">
        <section className="publico-cartao" aria-labelledby="contato-titulo">
          <span className="publico-icone"><Icon name="info" size={23} /></span>
          <h1 id="contato-titulo">Contato</h1>
          {CONTACT_EMAIL ? (
            <>
              <p>Para dúvidas sobre o ConfiSafe, escreva para o endereço abaixo.</p>
              <a className="publico-botao" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </>
          ) : (
            <p>O canal de contato desta instalação ainda precisa ser configurado. Se você já usa o ConfiSafe, procure a equipe responsável na sua empresa.</p>
          )}
          <Link className="publico-contato-voltar" to="/servicos">Voltar para o início</Link>
        </section>
      </main>
      <Footer />
    </div>
  );
}
