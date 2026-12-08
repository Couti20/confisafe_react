package com.confisafe.backend.security;

import com.confisafe.backend.model.Empresa;
import com.confisafe.backend.model.Usuario;
import com.confisafe.backend.repository.EmpresaRepository;
import com.confisafe.backend.repository.UsuarioRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class ContaAtual {

    private final EmpresaRepository empresaRepository;
    private final UsuarioRepository usuarioRepository;

    public ContaAtual(EmpresaRepository empresaRepository, UsuarioRepository usuarioRepository) {
        this.empresaRepository = empresaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public boolean sessaoAtiva(ContaAutenticada conta) {
        var versao = conta.tipo() == ContaAutenticada.Tipo.EMPRESA
                ? empresaRepository.versaoDaSessao(conta.id())
                : usuarioRepository.versaoDaSessao(conta.id());
        return versao.filter(atual -> atual == conta.versaoSessao()).isPresent();
    }

    public ContaAutenticada identidade() {
        Authentication autenticacao = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacao != null && autenticacao.getPrincipal() instanceof ContaAutenticada conta) {
            return conta;
        }
        throw new AccessDeniedException("Conta não autenticada.");
    }

    public Empresa empresaDaConta() {
        ContaAutenticada conta = identidade();
        if (conta.tipo() == ContaAutenticada.Tipo.EMPRESA) {
            return carregarEmpresa(conta);
        }

        Empresa empresa = carregarUsuario(conta).getEmpresa();
        if (empresa == null) {
            throw new AccessDeniedException("Conta sem vínculo com uma empresa.");
        }
        return empresa;
    }

    public Empresa carregarEmpresa(ContaAutenticada conta) {
        if (conta.tipo() != ContaAutenticada.Tipo.EMPRESA) {
            throw new AccessDeniedException("Tipo de conta inválido.");
        }
        return empresaRepository.findById(conta.id())
                .orElseThrow(() -> new AccessDeniedException("Conta indisponível."));
    }

    public Usuario carregarUsuario(ContaAutenticada conta) {
        if (conta.tipo() != ContaAutenticada.Tipo.USUARIO) {
            throw new AccessDeniedException("Tipo de conta inválido.");
        }
        return usuarioRepository.findById(conta.id())
                .orElseThrow(() -> new AccessDeniedException("Conta indisponível."));
    }
}
