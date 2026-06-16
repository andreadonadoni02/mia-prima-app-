import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useClienti() {
  const [clienti, setClienti] = useState([])
  const [caricamento, setCaricamento] = useState(true)
  const [errore, setErrore] = useState(null)

  const fetchClienti = useCallback(async (termineRicerca = '') => {
    setCaricamento(true)
    setErrore(null)

    try {
      let query = supabase
        .from('clienti')
        .select('*')
        .order('created_at', { ascending: false })

      if (termineRicerca.trim()) {
        query = query.or(
          `nome.ilike.%${termineRicerca}%,cognome.ilike.%${termineRicerca}%,azienda.ilike.%${termineRicerca}%`
        )
      }

      const { data, error } = await query

      if (error) throw error
      setClienti(data ?? [])
    } catch (err) {
      setErrore(err.message)
    } finally {
      setCaricamento(false)
    }
  }, [])

  const aggiungiCliente = async (datiCliente) => {
    const { data, error } = await supabase
      .from('clienti')
      .insert([datiCliente])
      .select()
      .single()

    if (error) throw error

    setClienti((prev) => [data, ...prev])
    return data
  }

  const eliminaCliente = async (id) => {
    const { error } = await supabase.from('clienti').delete().eq('id', id)
    if (error) throw error
    setClienti((prev) => prev.filter((c) => c.id !== id))
  }

  useEffect(() => {
    fetchClienti()
  }, [fetchClienti])

  return {
    clienti,
    caricamento,
    errore,
    fetchClienti,
    aggiungiCliente,
    eliminaCliente,
  }
}
