package com.confisafe.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestControllerAdvice(assignableTypes = {
        AcessoController.class, FuncionarioController.class, EpiController.class,
        TreinamentoController.class, RelatorioController.class
})
public class ErroAcessoApi {
    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<Map<String, String>> acessoNegado() {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("erro", "Acesso insuficiente para esta operação."));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> solicitacaoInvalida(ResponseStatusException erro) {
        String mensagem = erro.getReason() == null ? "Não foi possível concluir a operação." : erro.getReason();
        return ResponseEntity.status(erro.getStatusCode()).body(Map.of("erro", mensagem));
    }
}
