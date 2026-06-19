import { useState, useEffect } from 'react';

/**
 * Retorna uma versão "atrasada" do valor.
 * Útil para evitar chamadas excessivas durante digitação.
 *
 * @param {*}      value  — valor a ser debounced
 * @param {number} delay  — atraso em ms (default: 300)
 */
export function useDebounce(value, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
