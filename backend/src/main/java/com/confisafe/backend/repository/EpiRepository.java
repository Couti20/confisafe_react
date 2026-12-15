package com.confisafe.backend.repository;

import com.confisafe.backend.model.Epi;
import com.confisafe.backend.model.Unidade;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EpiRepository extends JpaRepository<Epi, Long> {
    List<Epi> findAllByEmpresaIdAndUnidade(Long empresaId, Unidade unidade);
    Optional<Epi> findByIdAndEmpresaIdAndUnidade(Long id, Long empresaId, Unidade unidade);
}
