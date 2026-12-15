package com.confisafe.backend.security;

import com.confisafe.backend.model.Empresa;
import com.confisafe.backend.model.PerfilAcesso;
import com.confisafe.backend.model.Unidade;
import com.confisafe.backend.model.Usuario;
import com.confisafe.backend.repository.UnidadeRepository;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import java.util.Objects;

@Component
public class AcessoOperacional {
    public static final String CABECALHO_UNIDADE = "X-Unidade-Id";
    public static final long MATRIZ = 0L;

    private final ContaAtual contaAtual;
    private final UnidadeRepository unidades;
    private final HttpServletRequest request;

    public AcessoOperacional(ContaAtual contaAtual, UnidadeRepository unidades, HttpServletRequest request) {
        this.contaAtual = contaAtual;
        this.unidades = unidades;
        this.request = request;
    }

    public EscopoOperacional consulta() {
        return resolver(false);
    }

    public EscopoOperacional edicao() {
        return resolver(true);
    }

    private EscopoOperacional resolver(boolean exigeGestao) {
        ContaAutenticada conta = contaAtual.identidade();
        Long selecionada = unidadeSolicitada();
        if (conta.tipo() == ContaAutenticada.Tipo.EMPRESA) {
            Empresa empresa = contaAtual.carregarEmpresa(conta);
            long id = selecionada == null ? MATRIZ : selecionada;
            return new EscopoOperacional(empresa, unidadeDaEmpresa(id, empresa.getId()));
        }

        Usuario usuario = contaAtual.carregarUsuario(conta);
        Empresa empresa = usuario.getEmpresa();
        if (empresa == null || (exigeGestao && !podeGerir(usuario))) {
            throw new AccessDeniedException("Acesso insuficiente para esta operação.");
        }
        Unidade unidade = usuario.getUnidade();
        if ((unidade != null && !Objects.equals(empresa.getId(), unidade.getEmpresa().getId()))
                || (selecionada != null && !selecionada.equals(idDaUnidade(unidade)))) {
            throw new AccessDeniedException("Unidade indisponível.");
        }
        return new EscopoOperacional(empresa, unidade);
    }

    public Empresa exigirAdministrador() {
        ContaAutenticada conta = contaAtual.identidade();
        if (conta.tipo() != ContaAutenticada.Tipo.EMPRESA) {
            throw new AccessDeniedException("Apenas a conta da empresa pode gerenciar unidades e usuários.");
        }
        return contaAtual.carregarEmpresa(conta);
    }

    public Unidade unidadeDaEmpresa(long id, Long empresaId) {
        if (id == MATRIZ) return null;
        return unidades.findByIdAndEmpresaId(id, empresaId)
                .orElseThrow(() -> new AccessDeniedException("Unidade indisponível."));
    }

    public static boolean podeGerir(Usuario usuario) {
        return usuario.getPerfilAcesso() != PerfilAcesso.CONSULTA;
    }

    public static long idDaUnidade(Unidade unidade) {
        return unidade == null ? MATRIZ : unidade.getId();
    }

    private Long unidadeSolicitada() {
        var valores = request.getHeaders(CABECALHO_UNIDADE);
        if (!valores.hasMoreElements()) return null;
        String valor = valores.nextElement();
        if (!valores.hasMoreElements() && valor.matches("0|[1-9][0-9]{0,18}")) {
            try {
                return Long.valueOf(valor);
            } catch (NumberFormatException ignored) {
                // Fora do intervalo de identificadores.
            }
        }
        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Identificador de unidade inválido.");
    }
}
