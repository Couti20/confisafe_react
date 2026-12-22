import React from 'react';

export default function CelulaRegistro({ children, rotulo, tipo }) {
  if (tipo === 'identidade') {
    return <th scope="row" role="rowheader" className="registro-identidade">{children}</th>;
  }
  return (
    <td role="cell" className={tipo ? `registro-${tipo}` : undefined}>
      {rotulo && <span className="registro-rotulo" aria-hidden="true">{rotulo}</span>}
      {children}
    </td>
  );
}
