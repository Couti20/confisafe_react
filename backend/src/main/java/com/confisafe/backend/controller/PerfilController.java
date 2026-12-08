package com.confisafe.backend.controller;

import com.confisafe.backend.dto.AlterarSenhaRequest;
import com.confisafe.backend.dto.PerfilRequest;
import com.confisafe.backend.dto.UsuarioDTO;
import com.confisafe.backend.service.PerfilService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/perfil")
public class PerfilController {

    @Autowired
    private PerfilService service;

    /** Retorna o perfil do usuário autenticado. */
    @GetMapping
    public ResponseEntity<UsuarioDTO> buscar() {
        return ResponseEntity.ok(service.buscarPerfil());
    }

    /** Atualiza nome, telefone, ramal e departamento. */
    @PutMapping
    public ResponseEntity<?> atualizar(@Valid @RequestBody PerfilRequest req) {
        try {
            return ResponseEntity.ok(service.atualizarPerfil(req));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.internalServerError().body(Map.of("erro", e.getMessage()));
        }
    }

    /** Altera a senha após validar a senha atual. */
    @PostMapping("/senha")
    public ResponseEntity<?> alterarSenha(@Valid @RequestBody AlterarSenhaRequest req) {
        try {
            service.alterarSenha(req);
            return ResponseEntity.ok(Map.of("mensagem", "Senha alterada com sucesso!"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("erro", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.internalServerError().body(Map.of("erro", e.getMessage()));
        }
    }
}
