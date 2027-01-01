import {createContext, useContext} from 'react'

/** Menús y tipos de ingreso creados por el usuario, y `change(url, method, body)`, que los guarda y recarga los datos. */
export const MenusContext = createContext({menus: [], types: [], change: async () => {}})
export const useMenus = () => useContext(MenusContext)
