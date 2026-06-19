package com.confisafe.backend.service;

import com.confisafe.backend.dto.AlterarSenhaRequest;
import com.confisafe.backend.dto.PerfilRequest;
import com.confisafe.backend.dto.UsuarioDTO;
import com.confisafe.backend.model.Empresa;
import com.confisafe.backend.model.Usuario;
import com.confisafe.backend.repository.EmpresaRepository;
import com.confisafe.backend.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class PerfilService {

    @Autowired private EmpresaRepository empresaRepository;
    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    /** Retorna o e-mail do usuário logado via JWT (principal do SecurityContext). */
    private String emailAtual() {
        return (String) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }

    // -----------------------------------------------------------------------
    // Buscar perfil
    // -----------------------------------------------------------------------
    public UsuarioDTO buscarPerfil() {
        String email = emailAtual();

        Optional<Empresa> empresaOpt = empresaRepository.findByEmailCorporativo(email);
        if (empresaOpt.isPresent()) {
            Empresa e = empresaOpt.get();
            UsuarioDTO dto = new UsuarioDTO();
            dto.setId(e.getId());
            dto.setEmail(e.getEmailCorporativo());
            dto.setNomeCompleto(e.getNomeResponsavel());
            dto.setCargo(e.getCargo());
            dto.setDepartamento(e.getDepartamento());
            dto.setTelefone(e.getTelefone());
            return dto;
        }

        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(email);
        if (usuarioOpt.isPresent()) {
            Usuario u = usuarioOpt.get();
            UsuarioDTO dto = new UsuarioDTO();
            dto.setId(u.getId());
            dto.setEmail(u.getEmail());
            dto.setNomeCompleto(u.getNomeCompleto());
            dto.setCargo(u.getCargo());
            dto.setDepartamento(u.getDepartamento());
            dto.setTelefone(u.getTelefone());
            return dto;
        }

        throw new IllegalStateException("Usuário autenticado não encontrado no banco de dados.");
    }

    // -----------------------------------------------------------------------
    // Atualizar perfil
    // -----------------------------------------------------------------------
    public UsuarioDTO atualizarPerfil(PerfilRequest req) {
        String email = emailAtual();

        Optional<Empresa> empresaOpt = empresaRepository.findByEmailCorporativo(email);
        if (empresaOpt.isPresent()) {
            Empresa e = empresaOpt.get();
            e.setNomeResponsavel(req.getNomeCompleto());
            if (req.getTelefone() != null) e.setTelefone(req.getTelefone());
            if (req.getRamal() != null) e.setRamal(req.getRamal());
            if (req.getDepartamento() != null) e.setDepartamento(req.getDepartamento());
            empresaRepository.save(e);
            return buscarPerfil();
        }

        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(email);
        if (usuarioOpt.isPresent()) {
            Usuario u = usuarioOpt.get();
            u.setNomeCompleto(req.getNomeCompleto());
            if (req.getTelefone() != null) u.setTelefone(req.getTelefone());
            if (req.getRamal() != null) u.setRamal(req.getRamal());
            if (req.getDepartamento() != null) u.setDepartamento(req.getDepartamento());
            usuarioRepository.save(u);
            return buscarPerfil();
        }

        throw new IllegalStateException("Usuário autenticado não encontrado no banco de dados.");
    }

    // -----------------------------------------------------------------------
    // Alterar senha
    // -----------------------------------------------------------------------
    public void alterarSenha(AlterarSenhaRequest req) {
        String email = emailAtual();

        Optional<Empresa> empresaOpt = empresaRepository.findByEmailCorporativo(email);
        if (empresaOpt.isPresent()) {
            Empresa e = empresaOpt.get();
            if (!passwordEncoder.matches(req.getSenhaAtual(), e.getSenha())) {
                throw new IllegalArgumentException("Senha atual incorreta.");
            }
            e.setSenha(passwordEncoder.encode(req.getNovaSenha()));
            empresaRepository.save(e);
            return;
        }

        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(email);
        if (usuarioOpt.isPresent()) {
            Usuario u = usuarioOpt.get();
            if (!passwordEncoder.matches(req.getSenhaAtual(), u.getSenha())) {
                throw new IllegalArgumentException("Senha atual incorreta.");
            }
            u.setSenha(passwordEncoder.encode(req.getNovaSenha()));
            usuarioRepository.save(u);
            return;
        }

        throw new IllegalStateException("Usuário autenticado não encontrado no banco de dados.");
    }
}
