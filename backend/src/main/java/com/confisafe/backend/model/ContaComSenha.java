package com.confisafe.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.Column;
import jakarta.persistence.MappedSuperclass;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@MappedSuperclass
@Getter
@Setter
public abstract class ContaComSenha {

    @JsonIgnore
    @Column(name = "hash_recuperacao", length = 64)
    private String hashRecuperacao;

    @Column(name = "recuperacao_expira_em")
    private Instant recuperacaoExpiraEm;

    @Column(name = "ultima_recuperacao_em")
    private Instant ultimaRecuperacaoEm;

    @Column(name = "versao_sessao")
    private Long versaoSessao;

    public abstract void setSenha(String senha);

    public long versaoAtualDaSessao() {
        return versaoSessao == null ? 0 : versaoSessao;
    }

    public void trocarSenha(String senhaCodificada) {
        setSenha(senhaCodificada);
        setVersaoSessao(versaoAtualDaSessao() + 1);
        setHashRecuperacao(null);
        setRecuperacaoExpiraEm(null);
    }
}
