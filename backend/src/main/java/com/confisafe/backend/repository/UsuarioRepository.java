package com.confisafe.backend.repository;

import com.confisafe.backend.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<Usuario> findAllByEmpresaIdOrderByNomeCompletoAscIdAsc(Long empresaId);
    Optional<Usuario> findByIdAndEmpresaId(Long id, Long empresaId);
    List<Usuario> findByDepartamento(String departamento);
}
