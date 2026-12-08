package com.confisafe.backend.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.JwtParser;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.Optional;

@Component
public class JwtUtil {

    private final SecretKey signingKey;
    private final JwtParser parser;
    private final long expiration;

    public JwtUtil(@Value("${jwt.secret}") String secret, @Value("${jwt.expiration}") long expiration) {
        if (secret.isBlank()) {
            throw new IllegalArgumentException("Configure JWT_SECRET com uma chave aleatória de pelo menos 32 bytes");
        }
        this.signingKey = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.parser = Jwts.parser().verifyWith(signingKey).build();
        this.expiration = expiration;
    }

    public String generateToken(ContaAutenticada conta) {
        return Jwts.builder()
                .subject(conta.id().toString())
                .claim("tipo", conta.tipo().name())
                .claim("email", conta.email())
                .claim("versao", conta.versaoSessao())
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expiration))
                .signWith(signingKey)
                .compact();
    }

    public Optional<ContaAutenticada> lerConta(String token) {
        try {
            Claims claims = parser.parseSignedClaims(token).getPayload();
            long id = Long.parseLong(claims.getSubject());
            String tipo = claims.get("tipo", String.class);
            String email = claims.get("email", String.class);
            Long versao = claims.get("versao", Long.class);
            if (id <= 0 || tipo == null || email == null || email.isBlank()
                    || claims.getExpiration() == null) {
                return Optional.empty();
            }

            return Optional.of(new ContaAutenticada(id, ContaAutenticada.Tipo.valueOf(tipo), email, versao == null ? 0 : versao));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }
}
