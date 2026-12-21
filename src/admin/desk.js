import { createContext, useContext } from 'react'
export const Desk = createContext(null)
export const useDesk = () => useContext(Desk)
