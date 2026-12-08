import api from './api';

const cameraService = {
  listar: async () => (await api.get('/cameras')).data,
  criar: async (camera) => (await api.post('/cameras', camera)).data,
  editar: async (id, camera) => (await api.put(`/cameras/${id}`, camera)).data,
  excluir: async (id) => { await api.delete(`/cameras/${id}`); },
};

export default cameraService;
