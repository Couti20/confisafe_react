package com.confisafe.backend.repository;

import com.confisafe.backend.model.TreinamentoRegistro;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TreinamentoRegistroRepository extends JpaRepository<TreinamentoRegistro, Long> {
    List<TreinamentoRegistro> findByStatus(TreinamentoRegistro.StatusTreinamento status);
    long countByStatus(TreinamentoRegistro.StatusTreinamento status);
}
