import { beforeEach, describe, expect, it } from 'vitest'
import { validateQuoteForm } from '../components/ui/QuoteModal'
import { resetServerStore, useServerStore } from './useServerStore'

describe('useServerStore', () => {
  beforeEach(() => {
    resetServerStore()
  })

  it('transisi dari landing ke exploring membuka casing otomatis', () => {
    expect(useServerStore.getState().stage).toBe('landing')
    expect(useServerStore.getState().isCoverOpen).toBe(false)

    useServerStore.getState().explore()
    expect(useServerStore.getState().stage).toBe('exploring')
    expect(useServerStore.getState().isCoverOpen).toBe(true)
  })

  it('exploded view membuka casing, dan menutup casing menonaktifkan exploded view', () => {
    useServerStore.getState().toggleExploded()
    expect(useServerStore.getState().isExploded).toBe(true)
    expect(useServerStore.getState().isCoverOpen).toBe(true)

    useServerStore.getState().toggleCover()
    expect(useServerStore.getState().isCoverOpen).toBe(false)
    expect(useServerStore.getState().isExploded).toBe(false)
  })

  it('select komponen mencatat visitedIds unik dan bisa reset tampilan', () => {
    useServerStore.getState().select('cpu', '3d')
    useServerStore.getState().select('ram', 'list')
    useServerStore.getState().select('cpu', 'nav')

    expect(useServerStore.getState().visitedIds).toEqual(['cpu', 'ram'])
    expect(useServerStore.getState().selectedId).toBe('cpu')

    const beforeReset = useServerStore.getState().resetToken
    useServerStore.getState().resetView()
    expect(useServerStore.getState().selectedId).toBeNull()
    expect(useServerStore.getState().resetToken).toBe(beforeReset + 1)
  })
})

describe('validateQuoteForm', () => {
  it('menolak input kosong atau email/telepon tidak valid', () => {
    const errors = validateQuoteForm({
      name: '',
      company: '',
      email: 'bukan-email',
      phone: '123',
      units: 0,
      components: [],
      notes: '',
    })
    expect(Object.keys(errors)).toEqual(['name', 'company', 'email', 'phone', 'units'])
  })

  it('menerima input valid', () => {
    const errors = validateQuoteForm({
      name: 'Budi Santoso',
      company: 'PT Nusantara Data',
      email: 'budi@nusantara.co.id',
      phone: '0812-3456-7890',
      units: 4,
      components: ['cpu', 'ram'],
      notes: 'Untuk cluster VM',
    })
    expect(errors).toEqual({})
  })
})
