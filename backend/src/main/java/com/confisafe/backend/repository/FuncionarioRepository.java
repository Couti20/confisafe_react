package com.confisafe.backend.repository;

import com.confisafe.backend.model.Funcionario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface FuncionarioRepository extends JpaRepository<Funcionario, Long> {
    List<Funcionario> findByArea(String area);
    List<Funcionario> findByStatus(Funcionario.StatusFuncionario status);
    long countByStatus(Funcionario.StatusFuncionario status);
}
