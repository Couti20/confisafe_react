package com.confisafe.backend.controller;

import com.confisafe.backend.dto.FuncionarioRequest;
import com.confisafe.backend.dto.FuncionarioResponse;
import com.confisafe.backend.service.FuncionarioService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/funcionarios")
public class FuncionarioController {

    private static final Set<String> FILTROS_EPI = Set.of("", "CONFORME", "NAO_CONFORME", "CRITICO");

    @Autowired
    private FuncionarioService service;

    @GetMapping
    public ResponseEntity<List<FuncionarioResponse>> listarTodos() {
        return ResponseEntity.ok(service.listarTodos());
    }

    @GetMapping("/pagina")
    public ResponseEntity<?> listarPagina(
            @RequestParam(defaultValue = "") String busca,
            @RequestParam(defaultValue = "") String status,
            @RequestParam(defaultValue = "") String setor,
            @RequestParam(defaultValue = "") String conformidade,
            @RequestParam(defaultValue = "1") int pagina,
            @RequestParam(defaultValue = "20") int tamanho) {
        if (pagina < 1 || tamanho < 1 || tamanho > 100 || (long) (pagina - 1) * tamanho > Integer.MAX_VALUE
                || busca.length() > 255 || setor.length() > 255) {
            return ResponseEntity.badRequest().body(Map.of("erro", "Confira os filtros e os parâmetros da página."));
        }
        if (!FILTROS_EPI.contains(conformidade)) {
            return ResponseEntity.badRequest().body(Map.of("erro", "Filtro de conformidade inválido."));
        }
        return switch (status) {
            case "", "ativo", "bloqueado" -> ResponseEntity.ok().cacheControl(CacheControl.noStore())
                    .body(service.listarPagina(busca, status, setor, conformidade, pagina, tamanho));
            default -> ResponseEntity.badRequest().body(Map.of("erro", "Status inválido."));
        };
    }

    @GetMapping("/{id}")
    public ResponseEntity<FuncionarioResponse> buscarPorId(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(service.buscarPorId(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<FuncionarioResponse> criar(@Valid @RequestBody FuncionarioRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.criar(req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> atualizar(@PathVariable Long id, @Valid @RequestBody FuncionarioRequest req) {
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

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> alternarStatus(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(service.alternarStatus(id));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("erro", e.getMessage()));
        }
    }

    @GetMapping("/estatisticas")
    public ResponseEntity<Map<String, Long>> estatisticas() {
        return ResponseEntity.ok(service.estatisticas());
    }
}
