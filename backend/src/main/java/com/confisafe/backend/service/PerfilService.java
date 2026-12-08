package com.confisafe.backend.service;

import com.confisafe.backend.dto.AlterarSenhaRequest;
import com.confisafe.backend.dto.PerfilRequest;
import com.confisafe.backend.dto.UsuarioDTO;
import com.confisafe.backend.model.Empresa;
import com.confisafe.backend.model.Usuario;
import com.confisafe.backend.repository.EmpresaRepository;
import com.confisafe.backend.repository.UsuarioRepository;
import com.confisafe.backend.security.ContaAtual;
import com.confisafe.backend.security.ContaAutenticada;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PerfilService {

    private final ContaAtual contaAtual;
    private final PasswordEncoder passwordEncoder;
    private final EmpresaRepository empresas;
    private final UsuarioRepository usuarios;

    public PerfilService(ContaAtual contaAtual, PasswordEncoder passwordEncoder,
                         EmpresaRepository empresas, UsuarioRepository usuarios) {
        this.contaAtual = contaAtual;
        this.passwordEncoder = passwordEncoder;
        this.empresas = empresas;
        this.usuarios = usuarios;
    }

    @Transactional(readOnly = true)
    public UsuarioDTO buscarPerfil() {
        ContaAutenticada conta = contaAtual.identidade();
        if (conta.tipo() == ContaAutenticada.Tipo.EMPRESA) {
            return paraDto(contaAtual.carregarEmpresa(conta));
        }
        return paraDto(contaAtual.carregarUsuario(conta));
    }

    public UsuarioDTO atualizarPerfil(PerfilRequest req) {
        ContaAutenticada conta = contaAtual.identidade();
        if (conta.tipo() == ContaAutenticada.Tipo.EMPRESA) {
            Empresa empresa = contaAtual.carregarEmpresa(conta);
            empresa.setNomeResponsavel(req.getNomeCompleto());
            if (req.getTelefone() != null) empresa.setTelefone(req.getTelefone());
            if (req.getRamal() != null) empresa.setRamal(req.getRamal());
            if (req.getDepartamento() != null) empresa.setDepartamento(req.getDepartamento());
            return paraDto(empresa);
        }

        Usuario usuario = contaAtual.carregarUsuario(conta);
        usuario.setNomeCompleto(req.getNomeCompleto());
        if (req.getTelefone() != null) usuario.setTelefone(req.getTelefone());
        if (req.getRamal() != null) usuario.setRamal(req.getRamal());
        if (req.getDepartamento() != null) usuario.setDepartamento(req.getDepartamento());
        return paraDto(usuario);
    }

    public void alterarSenha(AlterarSenhaRequest req) {
        ContaAutenticada conta = contaAtual.identidade();
        if (conta.tipo() == ContaAutenticada.Tipo.EMPRESA) {
            Empresa empresa = empresas.findForUpdateById(conta.id())
                    .orElseThrow(() -> new AccessDeniedException("Conta indisponível."));
            empresa.trocarSenha(novaSenhaCodificada(req, empresa.getSenha()));
        } else {
            Usuario usuario = usuarios.findForUpdateById(conta.id())
                    .orElseThrow(() -> new AccessDeniedException("Conta indisponível."));
            usuario.trocarSenha(novaSenhaCodificada(req, usuario.getSenha()));
        }
    }

    private String novaSenhaCodificada(AlterarSenhaRequest req, String senhaSalva) {
        if (!passwordEncoder.matches(req.getSenhaAtual(), senhaSalva)) {
            throw new IllegalArgumentException("Senha atual incorreta.");
        }
        return passwordEncoder.encode(req.getNovaSenha());
    }

    private UsuarioDTO paraDto(Empresa empresa) {
        UsuarioDTO dto = new UsuarioDTO();
        dto.setId(empresa.getId());
        dto.setEmail(empresa.getEmailCorporativo());
        dto.setNomeCompleto(empresa.getNomeResponsavel());
        dto.setCargo(empresa.getCargo());
        dto.setDepartamento(empresa.getDepartamento());
        dto.setTelefone(empresa.getTelefone());
        return dto;
    }

    private UsuarioDTO paraDto(Usuario usuario) {
        UsuarioDTO dto = new UsuarioDTO();
        dto.setId(usuario.getId());
        dto.setEmail(usuario.getEmail());
        dto.setNomeCompleto(usuario.getNomeCompleto());
        dto.setCargo(usuario.getCargo());
        dto.setDepartamento(usuario.getDepartamento());
        dto.setTelefone(usuario.getTelefone());
        return dto;
    }
}
