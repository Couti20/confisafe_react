package com.confisafe.backend.controller;

import com.confisafe.backend.dto.GestaoAcessoDTO.*;
import com.confisafe.backend.service.GestaoAcessoService;
import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/acesso")
public class AcessoController {
    private final GestaoAcessoService servico;

    public AcessoController(GestaoAcessoService servico) {
        this.servico = servico;
    }

    @GetMapping("/contexto")
    public ResponseEntity<Contexto> contexto() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(servico.contexto());
    }

    @PostMapping("/unidades")
    @ResponseStatus(HttpStatus.CREATED)
    public UnidadeView criarUnidade(@Valid @RequestBody UnidadeRequest dados) {
        return servico.salvarUnidade(null, dados.nome());
    }

    @PutMapping("/unidades/{id}")
    public UnidadeView renomearUnidade(@PathVariable long id, @Valid @RequestBody UnidadeRequest dados) {
        return servico.salvarUnidade(id, dados.nome());
    }

    @GetMapping("/usuarios")
    public ResponseEntity<List<UsuarioView>> usuarios() {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(servico.usuarios());
    }

    @PostMapping("/usuarios")
    @ResponseStatus(HttpStatus.CREATED)
    public UsuarioView criarUsuario(@Valid @RequestBody NovoUsuario dados) {
        return servico.criarUsuario(dados.nome(), dados.email(), dados.senha(), dados.unidadeId(), dados.perfil());
    }

    @PutMapping("/usuarios/{id}")
    public UsuarioView editarAcesso(@PathVariable long id, @Valid @RequestBody Atribuicao dados) {
        return servico.editarAcesso(id, dados.unidadeId(), dados.perfil());
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> erro(ResponseStatusException erro) {
        return ResponseEntity.status(erro.getStatusCode()).body(Map.of("erro", erro.getReason()));
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> conflito() {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("erro", "O nome ou e-mail já está em uso."));
    }

}
