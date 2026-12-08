package com.confisafe.backend.service;

import com.confisafe.backend.model.ContaComSenha;
import com.confisafe.backend.repository.EmpresaRepository;
import com.confisafe.backend.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Base64;
import java.util.HexFormat;
import java.util.List;
import java.util.Optional;

@Service
@Transactional(isolation = Isolation.READ_COMMITTED)
public class TokensRecuperacao {

    private static final Duration VALIDADE = Duration.ofMinutes(20);
    private static final Duration INTERVALO_DE_ENVIO = Duration.ofMinutes(3);
    private final SecureRandom aleatorio = new SecureRandom();
    private final EmpresaRepository empresas;
    private final UsuarioRepository usuarios;
    private final PasswordEncoder passwordEncoder;

    public TokensRecuperacao(EmpresaRepository empresas, UsuarioRepository usuarios, PasswordEncoder passwordEncoder) {
        this.empresas = empresas;
        this.usuarios = usuarios;
        this.passwordEncoder = passwordEncoder;
    }

    public List<Convite> emitir(String email) {
        Instant agora = Instant.now();
        List<Convite> convites = new ArrayList<>(2);
        empresas.findForUpdateByEmailCorporativoIgnoreCase(email).ifPresent(empresa ->
                emitirPara(empresa, empresa.getEmailCorporativo(), "empresarial", agora).ifPresent(convites::add));
        usuarios.findForUpdateByEmailIgnoreCase(email).ifPresent(usuario ->
                emitirPara(usuario, usuario.getEmail(), "individual", agora).ifPresent(convites::add));
        return convites;
    }

    public Optional<String> alterarSenha(String token, String novaSenha) {
        String hash = gerarHash(token);
        var empresa = empresas.findForUpdateByHashRecuperacao(hash);
        if (empresa.isPresent()) {
            var conta = empresa.get();
            return alterarConta(conta, novaSenha) ? Optional.of(conta.getEmailCorporativo()) : Optional.empty();
        }

        return usuarios.findForUpdateByHashRecuperacao(hash)
                .filter(conta -> alterarConta(conta, novaSenha))
                .map(conta -> conta.getEmail());
    }

    private Optional<Convite> emitirPara(ContaComSenha conta, String email, String tipo, Instant agora) {
        if (conta.getUltimaRecuperacaoEm() != null
                && agora.isBefore(conta.getUltimaRecuperacaoEm().plus(INTERVALO_DE_ENVIO))) {
            return Optional.empty();
        }
        byte[] bytes = new byte[32];
        aleatorio.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        conta.setHashRecuperacao(gerarHash(token));
        conta.setRecuperacaoExpiraEm(agora.plus(VALIDADE));
        conta.setUltimaRecuperacaoEm(agora);
        return Optional.of(new Convite(email, tipo, token));
    }

    private boolean alterarConta(ContaComSenha conta, String novaSenha) {
        if (conta.getRecuperacaoExpiraEm() == null || !Instant.now().isBefore(conta.getRecuperacaoExpiraEm())) {
            return false;
        }
        conta.trocarSenha(passwordEncoder.encode(novaSenha));
        return true;
    }

    private String gerarHash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.US_ASCII));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponível.", e);
        }
    }

    record Convite(String email, String tipo, String token) {}
}
