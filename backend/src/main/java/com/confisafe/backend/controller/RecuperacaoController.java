package com.confisafe.backend.controller;

import com.confisafe.backend.service.RecuperacaoService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth/recuperacao")
public class RecuperacaoController {

    private final RecuperacaoService service;

    public RecuperacaoController(RecuperacaoService service) {
        this.service = service;
    }

    @GetMapping("/status")
    public Map<String, Boolean> status() {
        return Map.of("disponivel", service.disponivel());
    }

    @PostMapping("/solicitar")
    @ResponseStatus(HttpStatus.ACCEPTED)
    public void solicitar(@Valid @RequestBody Solicitacao solicitacao) {
        service.solicitar(solicitacao.email());
    }

    @PostMapping("/confirmar")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void confirmar(@Valid @RequestBody Confirmacao confirmacao) {
        service.confirmar(confirmacao.token(), confirmacao.novaSenha());
    }

    public record Solicitacao(@NotBlank @Email @Size(max = 254) String email) {}
    public record Confirmacao(
            @NotBlank @Pattern(regexp = "[A-Za-z0-9_-]{43}") String token,
            @NotBlank @Size(min = 8, max = 72) String novaSenha
    ) {}
}
