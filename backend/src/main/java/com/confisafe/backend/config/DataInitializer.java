package com.confisafe.backend.config;

import com.confisafe.backend.model.Epi;
import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.model.TreinamentoRegistro;
import com.confisafe.backend.repository.EpiRepository;
import com.confisafe.backend.repository.FuncionarioRepository;
import com.confisafe.backend.repository.TreinamentoRegistroRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

/**
 * Popula o banco com dados de demonstração na primeira execução.
 * Cada bloco verifica se a tabela está vazia antes de inserir.
 */
@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private FuncionarioRepository funcionarioRepo;
    @Autowired private EpiRepository epiRepo;
    @Autowired private TreinamentoRegistroRepository treinamentoRepo;

    @Override
    public void run(String... args) {
        seedFuncionarios();
        seedEpis();
        seedTreinamentos();
    }

    // -----------------------------------------------------------------------
    private void seedFuncionarios() {
        if (funcionarioRepo.count() > 0) return;

        funcionarioRepo.save(funcionario("João Silva", "Operador de Máquinas", "Setor de Produção", "Nível 2",
                Funcionario.StatusFuncionario.ATIVO, true, true, true, true));
        funcionarioRepo.save(funcionario("Maria Santos", "Técnica de Laboratório", "Laboratório Químico", "Nível 3",
                Funcionario.StatusFuncionario.ATIVO, true, false, true, true));
        funcionarioRepo.save(funcionario("Carlos Oliveira", "Auxiliar de Manutenção", "Manutenção", "Nível 1",
                Funcionario.StatusFuncionario.BLOQUEADO, false, false, true, false));
        funcionarioRepo.save(funcionario("Ana Costa", "Supervisora", "Administrativo", "Nível 4",
                Funcionario.StatusFuncionario.ATIVO, true, true, true, true));
        funcionarioRepo.save(funcionario("Roberto Lima", "Soldador", "Setor de Produção", "Nível 2",
                Funcionario.StatusFuncionario.ATIVO, true, true, true, false));
        funcionarioRepo.save(funcionario("Fernanda Dias", "Engenheira de Segurança", "Segurança do Trabalho", "Nível 5",
                Funcionario.StatusFuncionario.ATIVO, true, true, true, true));
    }

    private Funcionario funcionario(String nome, String cargo, String area, String nivel,
                                    Funcionario.StatusFuncionario status,
                                    boolean cap, boolean oc, boolean luv, boolean masc) {
        Funcionario f = new Funcionario();
        f.setNome(nome);
        f.setCargo(cargo);
        f.setArea(area);
        f.setNivelAcesso(nivel);
        f.setStatus(status);
        f.setEpiCapacete(cap);
        f.setEpiOculos(oc);
        f.setEpiLuvas(luv);
        f.setEpiMascara(masc);
        return f;
    }

    // -----------------------------------------------------------------------
    private void seedEpis() {
        if (epiRepo.count() > 0) return;

        epiRepo.save(epi("Capacete de Segurança", "🪖", 150, 156));
        epiRepo.save(epi("Luvas de Proteção", "🧤", 220, 250));
        epiRepo.save(epi("Máscara Respiratória", "😷", 166, 180));
        epiRepo.save(epi("Óculos de Proteção", "👓", 84, 100));
        epiRepo.save(epi("Protetor Auditivo", "🎧", 109, 120));
        epiRepo.save(epi("Colete Refletivo", "🦺", 188, 200));
    }

    private Epi epi(String nome, String imagem, int qtd, int total) {
        Epi e = new Epi();
        e.setNome(nome);
        e.setImagem(imagem);
        e.setQuantidade(qtd);
        e.setTotal(total);
        return e;
    }

    // -----------------------------------------------------------------------
    private void seedTreinamentos() {
        if (treinamentoRepo.count() > 0) return;

        treinamentoRepo.save(treinamento("João Silva", "Operador de Máquinas",
                "NR-33 Trabalhador Autorizado",
                LocalDate.of(2024, 8, 15), LocalDate.of(2025, 8, 14)));
        treinamentoRepo.save(treinamento("Maria Santos", "Técnica de Laboratório",
                "NR-33 Vigias",
                LocalDate.of(2023, 11, 10), LocalDate.of(2024, 11, 9)));
        treinamentoRepo.save(treinamento("Carlos Oliveira", "Supervisor",
                "NR-33 Supervisor de Entrada",
                LocalDate.of(2023, 5, 20), LocalDate.of(2024, 5, 19)));
        treinamentoRepo.save(treinamento("Ana Costa", "Supervisora",
                "NR-33 Trabalhador Autorizado",
                LocalDate.of(2024, 12, 1), LocalDate.of(2025, 11, 30)));
        treinamentoRepo.save(treinamento("Roberto Lima", "Soldador",
                "NR-33 Trabalhador Autorizado",
                LocalDate.of(2024, 6, 10), LocalDate.of(2025, 6, 9)));
        treinamentoRepo.save(treinamento("Fernanda Dias", "Engenheira de Segurança",
                "NR-33 Supervisor de Entrada",
                LocalDate.of(2024, 3, 5), LocalDate.of(2025, 3, 4)));
    }

    private TreinamentoRegistro treinamento(String nome, String cargo, String curso,
                                            LocalDate conclusao, LocalDate validade) {
        TreinamentoRegistro t = new TreinamentoRegistro();
        t.setFuncionarioNome(nome);
        t.setFuncionarioCargo(cargo);
        t.setCurso(curso);
        t.setDataConclusao(conclusao);
        t.setValidade(validade);
        // Status calculado automaticamente pelo TreinamentoService no GET;
        // aqui definimos o valor inicial
        LocalDate hoje = LocalDate.now();
        if (validade.isBefore(hoje)) {
            t.setStatus(TreinamentoRegistro.StatusTreinamento.VENCIDO);
        } else if (validade.isBefore(hoje.plusDays(30))) {
            t.setStatus(TreinamentoRegistro.StatusTreinamento.VENCENDO);
        } else {
            t.setStatus(TreinamentoRegistro.StatusTreinamento.VALIDO);
        }
        return t;
    }
}
