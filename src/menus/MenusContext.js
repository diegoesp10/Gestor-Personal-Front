import {createContext, useContext} from 'react'

/** Menús creados por el usuario y `change(url, method, body)`, que los guarda y recarga los datos. */
export const MenusContext = createContext({menus: [], change: async () => {}})
export const useMenus = () => useContext(MenusContext)
