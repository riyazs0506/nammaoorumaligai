/**
 * DEMO authentication only. No passwords are stored anywhere: sign-in checks
 * that an account with the email exists in this browser and that a password of
 * 6+ characters was typed. This provides NO real security.
 */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { persistOptions } from './persist.js'
import { uid } from '../utils/format.js'

export const DEMO_ACCOUNT_EMAIL = 'demo@nammaooru.test'

const seedUsers = () => [
  {
    id: 'usr-demo',
    name: 'Demo Customer',
    email: DEMO_ACCOUNT_EMAIL,
    phone: '90000 00000',
    createdAt: '2026-11-01T10:00:00.000Z',
    addresses: [
      { id: 'adr-demo-1', label: 'Home', name: 'Demo Customer', phone: '90000 00000', line1: '24, Demo Street', line2: 'Perundurai Road', city: 'Erode', state: 'Tamil Nadu', pincode: '638011', isDefault: true },
    ],
  },
]

export const useAuthStore = create(
  persist(
    (set, get) => ({
      users: seedUsers(),
      currentUserId: null,

      currentUser: () => get().users.find((u) => u.id === get().currentUserId) || null,

      register: ({ name, email, phone }) => {
        const e = email.toLowerCase().trim()
        if (get().users.some((u) => u.email === e)) return { ok: false, message: 'An account with this email already exists in this demo.' }
        const user = { id: uid('usr'), name, email: e, phone: phone || '', createdAt: new Date().toISOString(), addresses: [] }
        set({ users: [...get().users, user], currentUserId: user.id })
        return { ok: true, user }
      },

      login: (email) => {
        const user = get().users.find((u) => u.email === email.toLowerCase().trim())
        if (!user) return { ok: false, message: 'No demo account found for this email. Register first, or use the demo account.' }
        set({ currentUserId: user.id })
        return { ok: true, user }
      },

      logout: () => set({ currentUserId: null }),

      updateProfile: (patch) => set({ users: get().users.map((u) => (u.id === get().currentUserId ? { ...u, ...patch } : u)) }),

      saveAddress: (addr) => {
        const uidNow = get().currentUserId
        set({
          users: get().users.map((u) => {
            if (u.id !== uidNow) return u
            let addresses = addr.id && u.addresses.some((a) => a.id === addr.id)
              ? u.addresses.map((a) => (a.id === addr.id ? { ...a, ...addr } : a))
              : [...u.addresses, { ...addr, id: uid('adr') }]
            if (addr.isDefault || addresses.length === 1) {
              const defId = addr.id || addresses[addresses.length - 1].id
              addresses = addresses.map((a) => ({ ...a, isDefault: a.id === defId }))
            }
            return { ...u, addresses }
          }),
        })
      },

      removeAddress: (id) =>
        set({
          users: get().users.map((u) => {
            if (u.id !== get().currentUserId) return u
            const addresses = u.addresses.filter((a) => a.id !== id)
            if (addresses.length && !addresses.some((a) => a.isDefault)) addresses[0] = { ...addresses[0], isDefault: true }
            return { ...u, addresses }
          }),
        }),

      setDefaultAddress: (id) =>
        set({ users: get().users.map((u) => (u.id === get().currentUserId ? { ...u, addresses: u.addresses.map((a) => ({ ...a, isDefault: a.id === id })) } : u)) }),

      reset: () => set({ users: seedUsers(), currentUserId: null }),
    }),
    persistOptions('auth')
  )
)

export const useCurrentUser = () => useAuthStore((s) => s.users.find((u) => u.id === s.currentUserId) || null)
