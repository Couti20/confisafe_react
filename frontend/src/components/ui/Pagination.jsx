import React from 'react';
import Icon from './Icon';

/**
 * Paginação numérica reutilizável. Não renderiza nada se houver 1 página ou menos.
 *
 * @param {number} currentPage - página atual (1-indexed)
 * @param {number} totalPages - total de páginas
 * @param {function} onPageChange - recebe o número da página clicada
 */
const Pagination = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="pagination">
      <button
        className="pagination-btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        <Icon name="chevron-left" size={16} />
        Anterior
      </button>

      <div className="pagination-numbers">
        {pages.map((page) => (
          <button
            key={page}
            className={`pagination-number ${currentPage === page ? 'active' : ''}`}
            onClick={() => onPageChange(page)}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        className="pagination-btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Próxima
        <Icon name="chevron-right" size={16} />
      </button>
    </div>
  );
};

export default Pagination;
