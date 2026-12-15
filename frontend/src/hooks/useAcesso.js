import { createContext, useContext } from 'react';

export const AcessoContext = createContext(null);

export function useAcesso() {
  return useContext(AcessoContext);
}
