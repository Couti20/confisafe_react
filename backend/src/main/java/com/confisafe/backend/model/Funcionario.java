package com.confisafe.backend.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "funcionarios")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Funcionario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "Nome é obrigatório")
    @Column(nullable = false)
    private String nome;

    @NotBlank(message = "Cargo é obrigatório")
    @Column(nullable = false)
    private String cargo;

    @NotBlank(message = "Área é obrigatória")
    @Column(nullable = false)
    private String area;

    @Column(name = "nivel_acesso", nullable = false)
    private String nivelAcesso = "Nível 2";

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusFuncionario status = StatusFuncionario.ATIVO;

    // Conformidade EPI (NR-33)
    @Column(name = "epi_capacete")
    private Boolean epiCapacete = false;

    @Column(name = "epi_oculos")
    private Boolean epiOculos = false;

    @Column(name = "epi_luvas")
    private Boolean epiLuvas = false;

    @Column(name = "epi_mascara")
    private Boolean epiMascara = false;

    @CreationTimestamp
    @Column(name = "data_cadastro", nullable = false, updatable = false)
    private LocalDateTime dataCadastro;

    public enum StatusFuncionario {
        ATIVO, BLOQUEADO
    }

    /** Iniciais para avatar (ex: "João Silva" → "JS") */
    @Transient
    public String getIniciais() {
        if (nome == null || nome.isBlank()) return "?";
        String[] partes = nome.trim().split("\\s+");
        if (partes.length == 1) return partes[0].substring(0, Math.min(2, partes[0].length())).toUpperCase();
        return (partes[0].charAt(0) + "" + partes[partes.length - 1].charAt(0)).toUpperCase();
    }

    /** Status EPI calculado a partir dos campos booleanos */
    @Transient
    public String getStatusEpi() {
        long totalEpis = 4;
        long conformes = 0;
        if (Boolean.TRUE.equals(epiCapacete)) conformes++;
        if (Boolean.TRUE.equals(epiOculos)) conformes++;
        if (Boolean.TRUE.equals(epiLuvas)) conformes++;
        if (Boolean.TRUE.equals(epiMascara)) conformes++;

        if (conformes == totalEpis) return "conforme";
        if (conformes >= totalEpis / 2) return "nao-conforme";
        return "critico";
    }
}
