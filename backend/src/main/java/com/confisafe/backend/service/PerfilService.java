package com.confisafe.backend.service;

import com.confisafe.backend.dto.AlterarSenhaRequest;
import com.confisafe.backend.dto.PerfilRequest;
import com.confisafe.backend.dto.UsuarioDTO;
import com.confisafe.backend.model.Empresa;
import com.confisafe.backend.model.Usuario;
import com.confisafe.backend.security.ContaAtual;
import com.confisafe.backend.security.ContaAutenticada;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class PerfilService {

    private final ContaAtual contaAtual;
    private final PasswordEncoder passwordEncoder;

    public PerfilService(ContaAtual contaAtual, PasswordEncoder passwordEncoder) {
        this.contaAtual = contaAtual;
        this.passwordEncoder = passwordEncoder;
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
            if (req.getTelefone() != null) {
                if (req.getTelefone().isBlank() || req.getTelefone().length() > 32) {
                    throw new IllegalArgumentException("Informe o telefone da empresa com até 32 caracteres.");
                }
                empresa.setTelefone(req.getTelefone());
            }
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
            Empresa empresa = contaAtual.carregarEmpresa(conta);
            empresa.setSenha(novaSenhaCodificada(req, empresa.getSenha()));
        } else {
            Usuario usuario = contaAtual.carregarUsuario(conta);
            usuario.setSenha(novaSenhaCodificada(req, usuario.getSenha()));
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
        dto.setRamal(empresa.getRamal());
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
        dto.setRamal(usuario.getRamal());
        return dto;
    }
}
