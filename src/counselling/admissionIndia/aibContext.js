// Context for the Admission in India screens — split out of AibLayout.jsx so
// Fast Refresh keeps working (a component file must export only components).
import { createContext, useContext } from "react";

export const AibContext = createContext(null);
export const useAib = () => useContext(AibContext);
