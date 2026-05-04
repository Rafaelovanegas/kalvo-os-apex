import { useEffect, useState } from 'react'

/* ══ HOOK useLocalStorage ══
   Persiste cualquier estado serializable. Usado por todos los módulos del MVP. */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw === null) {
        return typeof initialValue === 'function' ? initialValue() : initialValue
      }
      return JSON.parse(raw)
    } catch {
      return typeof initialValue === 'function' ? initialValue() : initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* Quota exceeded o modo privado: ignorar silenciosamente */
    }
  }, [key, value])

  return [value, setValue]
}
