package com.confisafe.backend.service;

import com.confisafe.backend.dto.GestaoAcessoDTO.Contexto;
import com.confisafe.backend.dto.GestaoAcessoDTO.UnidadeView;
import com.confisafe.backend.dto.GestaoAcessoDTO.UsuarioView;
import com.confisafe.backend.model.Empresa;
import com.confisafe.backend.model.PerfilAcesso;
import com.confisafe.backend.model.Unidade;
import com.confisafe.backend.model.Usuario;
import com.confisafe.backend.repository.EmpresaRepository;
import com.confisafe.backend.repository.UnidadeRepository;
import com.confisafe.backend.repository.UsuarioRepository;
import com.confisafe.backend.security.AcessoOperacional;
import com.confisafe.backend.security.ContaAtual;
import com.confisafe.backend.security.ContaAutenticada;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Objects;
import java.util.stream.Stream;

@Service
@Transactional
public class GestaoAcessoService {
    private static final UnidadeView MATRIZ = new UnidadeView(AcessoOperacional.MATRIZ, "Matriz");

    private final ContaAtual contaAtual;
    private final AcessoOperacional acesso;
    private final UnidadeRepository unidades;
    private final UsuarioRepository usuarios;
    private final EmpresaRepository empresas;
    private final PasswordEncoder senhas;

    public GestaoAcessoService(ContaAtual contaAtual, AcessoOperacional acesso, UnidadeRepository unidades,
                               UsuarioRepository usuarios, EmpresaRepository empresas, PasswordEncoder senhas) {
        this.contaAtual = contaAtual;
        this.acesso = acesso;
        this.unidades = unidades;
        this.usuarios = usuarios;
        this.empresas = empresas;
        this.senhas = senhas;
    }

    @Transactional(readOnly = true)
    public Contexto contexto() {
        var conta = contaAtual.identidade();
        if (conta.tipo() == ContaAutenticada.Tipo.EMPRESA) {
            Empresa empresa = contaAtual.carregarEmpresa(conta);
            var disponiveis = Stream.concat(Stream.of(MATRIZ),
                    unidades.findAllByEmpresaIdOrderByNome(empresa.getId()).stream().map(this::unidadeView)).toList();
            return new Contexto(empresa.getRazaoSocial(), "ADMINISTRADOR", disponiveis);
        }
        Usuario usuario = contaAtual.carregarUsuario(conta);
        Empresa empresa = usuario.getEmpresa();
        Unidade unidade = usuario.getUnidade();
        if (empresa == null || (unidade != null && !Objects.equals(empresa.getId(), unidade.getEmpresa().getId()))) {
            return new Contexto(null, "SEM_VINCULO", List.of());
        }
        return new Contexto(empresa.getRazaoSocial(), perfil(usuario).name(), List.of(unidadeView(unidade)));
    }

    public UnidadeView salvarUnidade(Long id, String nome) {
        Empresa empresa = acesso.exigirAdministrador();
        String normalizado = nome.strip();
        if (normalizado.isBlank() || normalizado.equalsIgnoreCase(MATRIZ.nome())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Informe um nome diferente de Matriz.");
        }

        Unidade unidade = id == null ? new Unidade() : unidades.findByIdAndEmpresaId(id, empresa.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Unidade não encontrada."));
        if (unidades.existsByEmpresaIdAndNomeIgnoreCaseAndIdNot(empresa.getId(), normalizado, id == null ? 0L : id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Já existe uma unidade com este nome.");
        }
        if (id == null) unidade.setEmpresa(empresa);
        unidade.setNome(normalizado);
        return unidadeView(unidades.saveAndFlush(unidade));
    }

    @Transactional(readOnly = true)
    public List<UsuarioView> usuarios() {
        Long empresaId = acesso.exigirAdministrador().getId();
        return usuarios.findAllByEmpresaIdOrderByNomeCompletoAscIdAsc(empresaId).stream().map(this::usuarioView).toList();
    }

    public UsuarioView criarUsuario(String nome, String email, String senha, long unidadeId, PerfilAcesso perfil) {
        Empresa empresa = acesso.exigirAdministrador();
        Unidade unidade = acesso.unidadeDaEmpresa(unidadeId, empresa.getId());
        if (senhaExcedeLimite(senha)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "A senha deve ter no máximo 72 bytes.");
        }
        if (usuarios.existsByEmailIgnoreCase(email) || empresas.existsByEmailCorporativoIgnoreCase(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "O e-mail já está em uso.");
        }
        Usuario usuario = new Usuario();
        usuario.setEmpresa(empresa);
        usuario.setUnidade(unidade);
        usuario.setPerfilAcesso(perfil);
        usuario.setNomeCompleto(nome.strip());
        usuario.setEmail(email);
        usuario.setSenha(senhas.encode(senha));
        return usuarioView(usuarios.saveAndFlush(usuario));
    }

    public UsuarioView editarAcesso(long id, long unidadeId, PerfilAcesso perfil) {
        Long empresaId = acesso.exigirAdministrador().getId();
        Usuario usuario = usuarios.findByIdAndEmpresaId(id, empresaId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado."));
        usuario.setUnidade(acesso.unidadeDaEmpresa(unidadeId, empresaId));
        usuario.setPerfilAcesso(perfil);
        return usuarioView(usuario);
    }

    private boolean senhaExcedeLimite(String senha) {
        return senha.getBytes(StandardCharsets.UTF_8).length > 72;
    }

    private PerfilAcesso perfil(Usuario usuario) {
        return AcessoOperacional.podeGerir(usuario) ? PerfilAcesso.GESTOR : PerfilAcesso.CONSULTA;
    }

    private UnidadeView unidadeView(Unidade unidade) {
        return unidade == null ? MATRIZ : new UnidadeView(unidade.getId(), unidade.getNome());
    }

    private UsuarioView usuarioView(Usuario usuario) {
        return new UsuarioView(usuario.getId(), usuario.getNomeCompleto(), usuario.getEmail(),
                AcessoOperacional.idDaUnidade(usuario.getUnidade()), perfil(usuario));
    }
}
