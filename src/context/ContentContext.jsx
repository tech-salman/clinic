import { createContext, useContext } from 'react'

export const ContentContext = createContext({ content: null, onContentChange: () => {} })

export function useClinicContent() {
  return useContext(ContentContext)
}
