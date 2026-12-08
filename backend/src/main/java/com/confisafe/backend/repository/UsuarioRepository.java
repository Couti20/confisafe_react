package com.confisafe.backend.repository;

import com.confisafe.backend.model.Usuario;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
    List<Usuario> findByDepartamento(String departamento);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Usuario> findForUpdateByEmailIgnoreCase(String email);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Usuario> findForUpdateByHashRecuperacao(String hash);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<Usuario> findForUpdateById(Long id);

    @Query("select coalesce(c.versaoSessao, 0) from Usuario c where c.id = :id")
    Optional<Long> versaoDaSessao(Long id);
}
