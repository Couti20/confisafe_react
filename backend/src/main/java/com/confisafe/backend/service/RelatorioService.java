package com.confisafe.backend.service;

import com.confisafe.backend.dto.FiltroRelatorio;
import com.confisafe.backend.dto.PaginaRelatorio;
import com.confisafe.backend.dto.TipoRelatorio;
import com.confisafe.backend.model.Funcionario;
import com.confisafe.backend.model.TreinamentoRegistro;
import com.confisafe.backend.repository.FiltrosRelatorio;
import com.confisafe.backend.repository.FuncionarioRepository;
import com.confisafe.backend.repository.TreinamentoRegistroRepository;
import com.confisafe.backend.security.AcessoOperacional;
import com.confisafe.backend.security.EscopoOperacional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true, isolation = Isolation.REPEATABLE_READ)
public class RelatorioService {

    private static final DateTimeFormatter DATA = DateTimeFormatter.ofPattern("dd/MM/uuuu");
    private static final Sort ORDEM = Sort.by(Sort.Direction.DESC, "id");
    private static final int TAMANHO_LOTE_CSV = 500;
    private final FuncionarioRepository funcionarios;
    private final TreinamentoRegistroRepository treinamentos;
    private final AcessoOperacional acesso;

    public RelatorioService(FuncionarioRepository funcionarios, TreinamentoRegistroRepository treinamentos,
                            AcessoOperacional acesso) {
        this.funcionarios = funcionarios;
        this.treinamentos = treinamentos;
        this.acesso = acesso;
    }

    public List<String> setores() {
        var escopo = acesso.consulta();
        return funcionarios.listarSetoresDaEmpresa(escopo.empresaId(), escopo.unidade());
    }

    public PaginaRelatorio consultar(TipoRelatorio tipo, FiltroRelatorio filtro, int pagina, int tamanho) {
        var registros = consultarRegistros(tipo, filtro, acesso.consulta(), LocalDate.now(),
                PageRequest.of(pagina - 1, tamanho, ORDEM));
        return new PaginaRelatorio(tipo.colunas(), registros.getContent(), registros.getTotalElements(),
                pagina, registros.getTotalPages());
    }

    public byte[] exportarCsv(TipoRelatorio tipo, FiltroRelatorio filtro) {
        var escopo = acesso.edicao();
        LocalDate hoje = LocalDate.now();
        StringBuilder csv = new StringBuilder("\uFEFF");
        csv.append(linhaCsv(tipo.colunas()));

        PageRequest lote = PageRequest.of(0, TAMANHO_LOTE_CSV, ORDEM);
        Page<List<String>> registros;
        do {
            registros = consultarRegistros(tipo, filtro, escopo, hoje, lote);
            registros.forEach(registro -> csv.append(linhaCsv(registro)));
            lote = lote.next();
        } while (registros.hasNext());

        return csv.toString().getBytes(StandardCharsets.UTF_8);
    }

    private Page<List<String>> consultarRegistros(TipoRelatorio tipo, FiltroRelatorio filtro, EscopoOperacional escopo,
                                                  LocalDate hoje, PageRequest pagina) {
        if (tipo == TipoRelatorio.TREINAMENTOS) {
            return treinamentos.findAll(FiltrosRelatorio.treinamentos(escopo, filtro, hoje), pagina)
                    .map(registro -> linhaTreinamento(registro, hoje));
        }
        return funcionarios.findAll(FiltrosRelatorio.funcionarios(escopo, tipo, filtro), pagina)
                .map(tipo == TipoRelatorio.EPIS ? this::linhaEpis : this::linhaFuncionario);
    }

    private List<String> linhaFuncionario(Funcionario funcionario) {
        return List.of(funcionario.getNome(), funcionario.getCargo(), funcionario.getArea(), funcionario.getNivelAcesso(),
                funcionario.getStatus() == Funcionario.StatusFuncionario.ATIVO ? "Ativo" : "Bloqueado",
                formatarData(funcionario.getDataCadastro().toLocalDate()));
    }

    private List<String> linhaEpis(Funcionario funcionario) {
        String status = switch (funcionario.getStatusEpi()) {
            case "conforme" -> "Conforme";
            case "nao-conforme" -> "Não conforme";
            default -> "Crítico";
        };
        return List.of(funcionario.getNome(), funcionario.getCargo(), funcionario.getArea(),
                epi(funcionario.getEpiCapacete()), epi(funcionario.getEpiOculos()),
                epi(funcionario.getEpiLuvas()), epi(funcionario.getEpiMascara()), status);
    }

    private List<String> linhaTreinamento(TreinamentoRegistro registro, LocalDate hoje) {
        String status = switch (registro.statusNaData(hoje)) {
            case VALIDO -> "Válido";
            case VENCENDO -> "A vencer";
            case VENCIDO -> "Vencido";
        };
        return List.of(registro.getFuncionarioNome(), registro.getFuncionarioCargo(), registro.getCurso(),
                formatarData(registro.getDataConclusao()), formatarData(registro.getValidade()), status);
    }

    private String formatarData(LocalDate data) {
        return data == null ? "" : data.format(DATA);
    }

    private String epi(Boolean conferido) {
        return Boolean.TRUE.equals(conferido) ? "Registrado" : "Pendente";
    }

    private String linhaCsv(List<String> campos) {
        return campos.stream().map(this::celulaCsv).collect(Collectors.joining(";", "", "\r\n"));
    }

    private String celulaCsv(String valor) {
        int primeiro = valor.codePoints()
                .dropWhile(c -> Character.isWhitespace(c) || Character.isSpaceChar(c) || Character.getType(c) == Character.FORMAT)
                .findFirst().orElse(-1);
        boolean formula = "=+-@＝＋－＠".indexOf(primeiro) >= 0 || valor.startsWith("\t")
                || valor.startsWith("\r") || valor.startsWith("\n");
        String texto = formula ? "'" + valor : valor;
        return "\"" + texto.replace("\"", "\"\"") + "\"";
    }
}
