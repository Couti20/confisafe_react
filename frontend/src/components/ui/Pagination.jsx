import React from 'react';
import Icon from './Icon';
import '../../styles/pagination.css';

const Pagination = ({ currentPage, totalPages, onPageChange, disabled = false }) => {
  if (totalPages <= 1) return null;

  const pages = [...new Set([1, currentPage - 1, currentPage, currentPage + 1, totalPages])]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  return (
    <nav className="gestao-paginacao" aria-label="Páginas de funcionários">
      <button type="button" onClick={() => onPageChange(currentPage - 1)} disabled={disabled || currentPage <= 1}>
        <Icon name="chevron-left" size={16} /> Anterior
      </button>
      <div className="gestao-paginacao-numeros">
        {pages.map((page, i) => (
          <React.Fragment key={page}>
            {i > 0 && page - pages[i - 1] > 1 && <span aria-hidden="true">…</span>}
            <button type="button" onClick={() => onPageChange(page)} disabled={disabled}
              aria-label={`Página ${page}`} aria-current={currentPage === page ? 'page' : undefined}>
              {page}
            </button>
          </React.Fragment>
        ))}
      </div>
      <button type="button" onClick={() => onPageChange(currentPage + 1)} disabled={disabled || currentPage >= totalPages}>
        Próxima <Icon name="chevron-right" size={16} />
      </button>
    </nav>
  );
};

export default Pagination;
