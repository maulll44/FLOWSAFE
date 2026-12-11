import { createContext, useContext, useSyncExternalStore } from 'react';
import engine from '../services/simulationEngine';
const Ctx = createContext(null);
export function SimProvider({ children }) {
  const state = useSyncExternalStore(engine.subscribe, engine.getSnapshot);
  return <Ctx.Provider value={{ state, engine }}>{children}</Ctx.Provider>;
}
export const useSim = () => useContext(Ctx);
