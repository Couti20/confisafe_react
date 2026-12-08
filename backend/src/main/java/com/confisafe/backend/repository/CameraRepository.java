package com.confisafe.backend.repository;

import com.confisafe.backend.model.Camera;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CameraRepository extends JpaRepository<Camera, Long> {

    List<Camera> findAllByEmpresaIdOrderById(Long empresaId);
    Optional<Camera> findByIdAndEmpresaId(Long id, Long empresaId);
}
