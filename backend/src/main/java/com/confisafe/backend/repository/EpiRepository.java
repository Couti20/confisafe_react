package com.confisafe.backend.repository;

import com.confisafe.backend.model.Epi;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EpiRepository extends JpaRepository<Epi, Long> {
}
