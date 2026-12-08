package com.confisafe.backend.repository;

import com.confisafe.backend.model.TreinamentoRegistro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TreinamentoRegistroRepository extends JpaRepository<TreinamentoRegistro, Long>, JpaSpecificationExecutor<TreinamentoRegistro> {
    List<TreinamentoRegistro> findAllByEmpresaId(Long empresaId);
    Optional<TreinamentoRegistro> findByIdAndEmpresaId(Long id, Long empresaId);
    long countByEmpresaId(Long empresaId);
    long countByEmpresaIdAndStatus(Long empresaId, TreinamentoRegistro.StatusTreinamento status);
}
