import React from 'react';
import '../../styles/page-header.css';

export default function PageHeader({ title, description, children }) {
  return (
    <header className="gestao-cabecalho">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children && <div className="gestao-cabecalho-acoes">{children}</div>}
    </header>
  );
}
