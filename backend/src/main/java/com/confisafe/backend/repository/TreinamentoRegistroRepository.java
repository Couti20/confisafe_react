package com.confisafe.backend.repository;

import com.confisafe.backend.model.TreinamentoRegistro;
import com.confisafe.backend.model.Unidade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TreinamentoRegistroRepository extends JpaRepository<TreinamentoRegistro, Long>, JpaSpecificationExecutor<TreinamentoRegistro> {
    List<TreinamentoRegistro> findAllByEmpresaIdAndUnidade(Long empresaId, Unidade unidade);
    Optional<TreinamentoRegistro> findByIdAndEmpresaIdAndUnidade(Long id, Long empresaId, Unidade unidade);
}
