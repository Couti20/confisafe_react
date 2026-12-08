import React from 'react';
import { Link } from 'react-router-dom';
import '../../styles/footer.css';

export default function Footer() {
  return (
    <footer className="confisafe-rodape">
      <span>© {new Date().getFullYear()} ConfiSafe</span>
      <Link to="/contato">Contato</Link>
    </footer>
  );
}
