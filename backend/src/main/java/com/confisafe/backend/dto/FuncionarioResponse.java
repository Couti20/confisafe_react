package com.confisafe.backend.dto;

import com.confisafe.backend.model.Funcionario;
import lombok.Data;

import java.time.format.DateTimeFormatter;

@Data
public class FuncionarioResponse {

    private Long id;
    private String nome;
    private String cargo;
    private String area;
    private String nivelAcesso;
    private String status;
    private String dataCadastro;
    private String iniciais;
    private String avatarColor;
    private String statusEpi;

    // EPIs
    private Boolean epiCapacete;
    private Boolean epiOculos;
    private Boolean epiLuvas;
    private Boolean epiMascara;

    // Histórico simplificado (entry de cadastro)
    private java.util.List<HistoricoEntry> historico;

    @Data
    public static class HistoricoEntry {
        private String data;
        private String acao;
        private String usuario;
    }

    private static final DateTimeFormatter FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    public static FuncionarioResponse from(Funcionario f) {
        FuncionarioResponse r = new FuncionarioResponse();
        r.setId(f.getId());
        r.setNome(f.getNome());
        r.setCargo(f.getCargo());
        r.setArea(f.getArea());
        r.setNivelAcesso(f.getNivelAcesso());
        r.setStatus(f.getStatus().name().toLowerCase());
        r.setDataCadastro(f.getDataCadastro() != null ? f.getDataCadastro().format(FMT) : "");
        r.setIniciais(f.getIniciais());
        r.setAvatarColor(resolveAvatarColor(f.getStatus()));
        r.setStatusEpi(f.getStatusEpi());
        r.setEpiCapacete(f.getEpiCapacete());
        r.setEpiOculos(f.getEpiOculos());
        r.setEpiLuvas(f.getEpiLuvas());
        r.setEpiMascara(f.getEpiMascara());

        HistoricoEntry entry = new HistoricoEntry();
        entry.setData(f.getDataCadastro() != null ? f.getDataCadastro().format(DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm")) : "");
        entry.setAcao("Cadastro inicial");
        entry.setUsuario("Sistema");
        r.setHistorico(java.util.List.of(entry));

        return r;
    }

    private static String resolveAvatarColor(Funcionario.StatusFuncionario status) {
        return status == Funcionario.StatusFuncionario.BLOQUEADO ? "avatar-red" : "avatar-blue";
    }
}
