import { adminApi } from '../api/adminApi';

export interface ClientListResponse {
  data?: any[];
  items?: any[];
  total?: number;
  meta?: any;
}

export const clientService = {
  async getAllClients(params?: Record<string, any>) {
    const data = await adminApi.query<{ clients: ClientListResponse }>("Clients", { params });
    return data.clients ?? (data as any);
  },

  async getClientById(id: string) {
    const data = await adminApi.query<{ client: any }>("Client", { id });
    return data.client ?? (data as any);
  },
};
