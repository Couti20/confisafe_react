package com.confisafe.backend.controller;

import com.confisafe.backend.dto.EpiRequest;
import com.confisafe.backend.model.Epi;
import com.confisafe.backend.service.EpiService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/epis")
public class EpiController {

    @Autowired
    private EpiService service;

    @GetMapping
    public ResponseEntity<List<Epi>> listarTodos() {
        return ResponseEntity.ok(service.listarTodos());
    }

    @GetMapping("/areas")
    public ResponseEntity<List<Map<String, Object>>> listarAreas() {
        return ResponseEntity.ok(service.listarAreas());
    }

    @PostMapping
    public ResponseEntity<Epi> criar(@Valid @RequestBody EpiRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @Valid @RequestBody EpiRequest req) {
        try {
            return ResponseEntity.ok(service.atualizar(id, req));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> excluir(@PathVariable Long id) {
        try {
            service.excluir(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }
}
