import {
  createContext,
  useContext,
  useEffect,
  useReducer,
  type Dispatch,
  type ReactNode,
} from "react";
import { initialState } from "./logic";
import { reducer } from "./reducer";
import type { Action, State } from "./types";

const StoreContext = createContext<{ state: State; dispatch: Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    if (state.phase !== "reading") return;
    const timers = [
      window.setTimeout(() => dispatch({ type: "read-step", step: 1 }), 800),
      window.setTimeout(() => dispatch({ type: "read-step", step: 2 }), 1600),
      window.setTimeout(() => dispatch({ type: "read-step", step: 3 }), 2300),
      window.setTimeout(() => dispatch({ type: "draft-ready" }), 2700),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [state.phase]);

  useEffect(() => {
    if (!state.toast) return;
    const id = window.setTimeout(() => dispatch({ type: "toast", message: "" }), 2000);
    return () => window.clearTimeout(id);
  }, [state.toast]);

  return <StoreContext.Provider value={{ state, dispatch }}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const value = useContext(StoreContext);
  if (!value) throw new Error("Store missing");
  return value;
}
