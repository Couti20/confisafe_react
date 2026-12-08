package com.confisafe.backend.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.Set;
import java.util.concurrent.Executor;
import java.util.concurrent.RejectedExecutionException;

@Service
public class RecuperacaoService {

    private static final Logger LOG = LoggerFactory.getLogger(RecuperacaoService.class);
    private final TokensRecuperacao tokens;
    private final ObjectProvider<JavaMailSender> remetente;
    private final Executor fila;
    private final String origem;
    private final URI paginaRedefinicao;
    private final String servidorSmtp;

    public RecuperacaoService(TokensRecuperacao tokens, ObjectProvider<JavaMailSender> remetente,
                              @Qualifier("filaRecuperacao") Executor fila,
                              @Value("${confisafe.recuperacao.remetente:}") String origem,
                              @Value("${spring.mail.host:}") String servidorSmtp,
                              @Value("${confisafe.recuperacao.url:}") String url) {
        this.tokens = tokens;
        this.remetente = remetente;
        this.fila = fila;
        this.origem = origem.strip();
        this.servidorSmtp = servidorSmtp.strip();
        this.paginaRedefinicao = url.isBlank() ? null : urlDeRedefinicao(url.strip());
    }

    public boolean disponivel() {
        return paginaRedefinicao != null && !origem.isBlank() && !servidorSmtp.isBlank()
                && remetente.getIfAvailable() != null;
    }

    public void solicitar(String email) {
        verificarDisponibilidade();
        boolean aceito = enfileirar(() -> tokens.emitir(email.strip()).forEach(convite -> enviar(
                convite.email(), "Recuperação de acesso ao ConfiSafe",
                "Foi solicitada a recuperação da sua conta " + convite.tipo() + ".\n\n"
                        + "Use o link abaixo em até 20 minutos. Ele pode ser usado uma vez.\n"
                        + paginaRedefinicao + "#token=" + convite.token() + "\n\n"
                        + "Se você não solicitou a recuperação, ignore esta mensagem.")));
        if (!aceito) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Tente novamente em instantes.");
        }
    }

    public void confirmar(String token, String novaSenha) {
        verificarDisponibilidade();
        if (novaSenha.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha deve ter até 72 bytes.");
        }
        String email = tokens.alterarSenha(token, novaSenha)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Link inválido ou expirado."));
        enfileirar(() -> enviar(email, "Senha do ConfiSafe alterada",
                "A senha da sua conta ConfiSafe foi alterada e as sessões anteriores foram encerradas. "
                        + "Se você não fez essa alteração, solicite a recuperação de acesso ou procure o responsável da sua empresa."));
    }

    private void verificarDisponibilidade() {
        if (!disponivel()) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "Recuperação por e-mail indisponível.");
        }
    }

    private boolean enfileirar(Runnable trabalho) {
        try {
            fila.execute(() -> {
                try {
                    trabalho.run();
                } catch (RuntimeException e) {
                    LOG.warn("Falha no processamento do e-mail de recuperação ({})", e.getClass().getSimpleName());
                }
            });
            return true;
        } catch (RejectedExecutionException e) {
            return false;
        }
    }

    private void enviar(String email, String assunto, String texto) {
        SimpleMailMessage mensagem = new SimpleMailMessage();
        mensagem.setFrom(origem);
        mensagem.setTo(email);
        mensagem.setSubject(assunto);
        mensagem.setText(texto);
        remetente.getObject().send(mensagem);
    }

    private static URI urlDeRedefinicao(String url) {
        URI uri = URI.create(url);
        String host = uri.getHost();
        boolean local = host != null && Set.of("localhost", "127.0.0.1", "[::1]").contains(host);
        if (host == null || (!"https".equals(uri.getScheme()) && !(local && "http".equals(uri.getScheme())))
                || uri.getRawUserInfo() != null || uri.getRawQuery() != null || uri.getRawFragment() != null) {
            throw new IllegalArgumentException("Configure uma URL de redefinição HTTPS sem parâmetros.");
        }
        return uri;
    }
}
