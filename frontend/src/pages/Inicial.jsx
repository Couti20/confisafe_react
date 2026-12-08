import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import AppLayout from '../components/Layout/AppLayout';
import { Icon, ConfirmDialog } from '../components/ui';
import cameraService from '../services/cameraService';
import '../styles/inicial.css';

const FORMULARIO_VAZIO = {
  nome: '', setor: '', protocolo: 'rtsp', endereco: '', porta: '', monitorarEpi: true, alertas: true,
};

const SETORES = [
  'Entrada Principal', 'Área de Produção', 'Espaço Confinado A', 'Espaço Confinado B',
  'Almoxarifado', 'Área de Carga/Descarga', 'Refeitório', 'Laboratório', 'Manutenção', 'Outro',
];

const Inicial = () => {
  const [cameras, setCameras] = useState(null);
  const [erroLista, setErroLista] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [formulario, setFormulario] = useState(null);
  const [erroFormulario, setErroFormulario] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [cameraExcluir, setCameraExcluir] = useState(null);
  const [excluindo, setExcluindo] = useState(false);

  useEffect(() => {
    let ativo = true;
    cameraService.listar()
      .then((lista) => { if (ativo) setCameras(lista); })
      .catch((erro) => {
        if (!ativo) return;
        setErroLista(erro.response?.status === 403
          ? 'Sua conta precisa estar vinculada a uma empresa para acessar as câmeras.'
          : 'Não foi possível carregar as câmeras.');
      });
    return () => { ativo = false; };
  }, [tentativa]);

  const abrirFormulario = (camera = FORMULARIO_VAZIO) => {
    setErroFormulario('');
    setFormulario({ porta: '', ...camera, endereco: camera.endereco.replace(/^[a-z]+:\/\//i, '') });
  };

  const alterarCampo = (event) => {
    const { name, value, type, checked } = event.target;
    setFormulario((anterior) => ({ ...anterior, [name]: type === 'checkbox' ? checked : value }));
  };

  const salvar = async (event) => {
    event.preventDefault();
    if (salvando) return;
    setSalvando(true);
    setErroFormulario('');
    const { id, ...campos } = formulario;
    const camera = { ...campos, porta: campos.porta === '' ? null : Number(campos.porta) };
    try {
      const registro = id ? await cameraService.editar(id, camera) : await cameraService.criar(camera);
      setCameras((lista) => id ? lista.map((item) => item.id === id ? registro : item) : [...lista, registro]);
      setFormulario(null);
      toast.success(id ? 'Câmera atualizada.' : 'Câmera adicionada.');
    } catch (erro) {
      setErroFormulario(erro.response?.status === 400
        ? 'Confira os campos. Use um endereço RTSP, HTTP ou HTTPS sem credenciais ou parâmetros na URL.'
        : 'Não foi possível salvar a câmera.');
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async () => {
    if (excluindo) return;
    setExcluindo(true);
    try {
      await cameraService.excluir(cameraExcluir.id);
      setCameras((lista) => lista.filter((item) => item.id !== cameraExcluir.id));
      setCameraExcluir(null);
      toast.success('Câmera removida.');
    } catch {
      toast.error('Não foi possível remover a câmera.');
    } finally {
      setExcluindo(false);
    }
  };

  return (
    <AppLayout className="page-inicial">
      <div className="page-header">
        <h2>Central de Monitoramento</h2>
        <p>Cadastre os endereços das câmeras da sua empresa.</p>
      </div>

      <section className="section">
        <div className="section-header-row">
          <div>
            <h3 className="section-title">Câmeras cadastradas</h3>
            <p className="section-subtitle">A conexão e a detecção em tempo real dependem da integração de vídeo.</p>
          </div>
          {cameras && (
            <button type="button" className="btn-primary" onClick={() => abrirFormulario()}>
              <Icon name="plus" size={18} /> Adicionar câmera
            </button>
          )}
        </div>

        {erroLista ? (
          <div className="empty-cameras">
            <p role="alert">{erroLista}</p>
            <button type="button" className="btn-secondary" onClick={() => {
              setErroLista('');
              setTentativa((n) => n + 1);
            }}>Tentar novamente</button>
          </div>
        ) : cameras === null ? (
          <p role="status">Carregando câmeras…</p>
        ) : cameras.length === 0 ? (
          <div className="empty-cameras">
            <div className="empty-icon"><Icon name="camera" size={48} /></div>
            <h4>Nenhuma câmera cadastrada</h4>
            <p>Adicione o endereço e o setor da primeira câmera.</p>
          </div>
        ) : (
          <div className="cameras-grid">
            {cameras.map((camera) => (
              <article key={camera.id} className="camera-card">
                <div className="camera-info">
                  <h4 className="camera-name">{camera.nome}</h4>
                  <div className="camera-details">
                    <span className="camera-setor"><Icon name="map-pin" size={14} /> {camera.setor}</span>
                    <span className="camera-protocol">{camera.protocolo.toUpperCase()}</span>
                  </div>
                  <div className="camera-url">{camera.endereco}</div>
                </div>
                <div className="camera-actions">
                  <button type="button" className="btn-camera btn-camera--edit"
                    aria-label={`Editar ${camera.nome}`} onClick={() => abrirFormulario(camera)}>
                    <Icon name="edit" size={16} />
                  </button>
                  <button type="button" className="btn-camera btn-camera--delete"
                    aria-label={`Remover ${camera.nome}`} onClick={() => setCameraExcluir(camera)}>
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {formulario && (
        <div className="modal-overlay" onClick={() => { if (!salvando) setFormulario(null); }}>
          <form className="modal-camera" onSubmit={salvar} onClick={(event) => event.stopPropagation()}
            role="dialog" aria-modal="true" aria-labelledby="camera-titulo">
            <div className="modal-header">
              <h3 id="camera-titulo">{formulario.id ? 'Editar câmera' : 'Adicionar câmera'}</h3>
              <button type="button" className="modal-close" aria-label="Fechar"
                disabled={salvando} onClick={() => setFormulario(null)}>
                <Icon name="x" size={24} />
              </button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="camera-nome">Nome</label>
                  <input id="camera-nome" name="nome" maxLength={120} value={formulario.nome} onChange={alterarCampo} required />
                </div>
                <div className="form-group">
                  <label htmlFor="camera-setor">Setor</label>
                  <input id="camera-setor" name="setor" list="camera-setores" maxLength={120}
                    value={formulario.setor} onChange={alterarCampo} required />
                  <datalist id="camera-setores">
                    {SETORES.map((setor) => <option key={setor} value={setor} />)}
                  </datalist>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group form-group--small">
                  <label htmlFor="camera-protocolo">Protocolo</label>
                  <select id="camera-protocolo" name="protocolo" value={formulario.protocolo} onChange={alterarCampo}>
                    <option value="rtsp">RTSP</option>
                    <option value="http">HTTP</option>
                    <option value="https">HTTPS</option>
                  </select>
                </div>
                <div className="form-group form-group--large">
                  <label htmlFor="camera-endereco">Endereço IP ou URL</label>
                  <input id="camera-endereco" name="endereco" maxLength={495} value={formulario.endereco}
                    onChange={alterarCampo} placeholder="192.168.1.100/stream1" required />
                </div>
                <div className="form-group form-group--small">
                  <label htmlFor="camera-porta">Porta</label>
                  <input id="camera-porta" type="number" min="1" max="65535" name="porta"
                    value={formulario.porta} onChange={alterarCampo} />
                </div>
              </div>
              <div className="form-help">Use o endereço sem nome de usuário, senha ou parâmetros.</div>
              <div className="form-row form-row--checkboxes">
                <label>
                  <input type="checkbox" name="monitorarEpi" checked={formulario.monitorarEpi} onChange={alterarCampo} />
                  {' '}Incluir na detecção de EPIs quando integrada
                </label>
                <label>
                  <input type="checkbox" name="alertas" checked={formulario.alertas} onChange={alterarCampo} />
                  {' '}Habilitar alertas quando integrados
                </label>
              </div>
              {erroFormulario && <p role="alert">{erroFormulario}</p>}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn-secondary" disabled={salvando} onClick={() => setFormulario(null)}>Cancelar</button>
              <button type="submit" className="btn-primary" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar câmera'}</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={cameraExcluir !== null}
        title="Remover câmera"
        message={cameraExcluir && `Remover a câmera ${cameraExcluir.nome}?`}
        confirmLabel={excluindo ? 'Removendo…' : 'Remover'}
        onConfirm={excluir}
        onCancel={() => { if (!excluindo) setCameraExcluir(null); }}
      />
    </AppLayout>
  );
};

export default Inicial;
