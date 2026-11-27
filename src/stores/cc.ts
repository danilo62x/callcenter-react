import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AGENTS, CALLS, CAMPAIGNS, CAMPAIGN_CONTACTS, QUEUES } from '@/data/mock'
import type {
  Agent,
  AgentStatus,
  Call,
  CallDirection,
  CallStatus,
  Campaign,
  CampaignContact,
  Disposition,
  Queue,
} from '@/data/types'
import type { CallFilters } from '@/data/query'

/** Live softphone call state (the agent's current/last interaction). */
export interface ActiveCall {
  id: number
  number: string
  contactName: string
  direction: CallDirection
  queueId: number
  /** unix ms the call was connected (drives the live timer) */
  connectedAt: number
  status: 'dialing' | 'active' | 'ended'
  muted: boolean
  onHold: boolean
}

interface CcState {
  agents: Agent[]
  queues: Queue[]
  calls: Call[]
  campaigns: Campaign[]
  contacts: CampaignContact[]

  // Persisted UI state for the calls table
  callFilters: CallFilters
  activeCall: ActiveCall | null

  // Agents
  setAgentStatus: (id: number, status: AgentStatus) => void

  // Calls
  addCall: (c: Omit<Call, 'id'>) => Call
  setCallDisposition: (id: number, disposition: Disposition, notes?: string) => void
  /** Advance a call through its lifecycle (ringing -> in-progress -> completed). */
  advanceCallStatus: (id: number) => void

  // Softphone
  startCall: (number: string, opts?: Partial<Pick<ActiveCall, 'contactName' | 'direction' | 'queueId'>>) => void
  toggleMute: () => void
  toggleHold: () => void
  endCall: (disposition?: Disposition, notes?: string) => void
  clearActiveCall: () => void

  // Campaigns
  startCampaign: (id: number) => void
  pauseCampaign: (id: number) => void
  addCampaign: (c: Omit<Campaign, 'id' | 'dialed' | 'conversions'>) => Campaign

  // Filters
  setCallFilters: (patch: Partial<CallFilters>) => void
  resetCallFilters: () => void

  reset: () => void
}

const DEFAULT_FILTERS: CallFilters = { query: '', direction: '', status: '', queueId: '', period: '' }

let seq = 6000
const nextId = () => ++seq

const STATUS_FLOW: Record<CallStatus, CallStatus> = {
  ringing: 'in-progress',
  'in-progress': 'completed',
  completed: 'completed',
  abandoned: 'abandoned',
  missed: 'missed',
}

export const useCcStore = create<CcState>()(
  persist(
    (set, get) => ({
      agents: AGENTS,
      queues: QUEUES,
      calls: CALLS,
      campaigns: CAMPAIGNS,
      contacts: CAMPAIGN_CONTACTS,
      callFilters: DEFAULT_FILTERS,
      activeCall: null,

      setAgentStatus(id, status) {
        set({ agents: get().agents.map((a) => (a.id === id ? { ...a, status } : a)) })
      },

      addCall(c) {
        const id = nextId()
        const call: Call = { ...c, id }
        set({ calls: [call, ...get().calls] })
        return call
      },
      setCallDisposition(id, disposition, notes) {
        set({
          calls: get().calls.map((c) =>
            c.id === id ? { ...c, disposition, notes: notes ?? c.notes } : c
          ),
        })
      },
      advanceCallStatus(id) {
        set({
          calls: get().calls.map((c) => (c.id === id ? { ...c, status: STATUS_FLOW[c.status] } : c)),
        })
      },

      startCall(number, opts) {
        set({
          activeCall: {
            id: nextId(),
            number,
            contactName: opts?.contactName ?? '',
            direction: opts?.direction ?? 'outbound',
            queueId: opts?.queueId ?? get().queues[0]?.id ?? 1,
            connectedAt: Date.now(),
            status: 'active',
            muted: false,
            onHold: false,
          },
        })
      },
      toggleMute() {
        const ac = get().activeCall
        if (!ac) return
        set({ activeCall: { ...ac, muted: !ac.muted } })
      },
      toggleHold() {
        const ac = get().activeCall
        if (!ac) return
        set({ activeCall: { ...ac, onHold: !ac.onHold } })
      },
      endCall(disposition, notes) {
        const ac = get().activeCall
        if (!ac) return
        const duration = Math.round((Date.now() - ac.connectedAt) / 1000)
        const call: Call = {
          id: ac.id,
          number: ac.number,
          contactName: ac.contactName,
          direction: ac.direction,
          agentId: 2,
          queueId: ac.queueId,
          status: 'completed',
          duration,
          startedAt: new Date(ac.connectedAt).toISOString(),
          waitTime: 0,
          hasRecording: true,
          disposition: disposition ?? '',
          notes: notes ?? '',
        }
        set({ calls: [call, ...get().calls], activeCall: { ...ac, status: 'ended' } })
      },
      clearActiveCall() {
        set({ activeCall: null })
      },

      startCampaign(id) {
        set({ campaigns: get().campaigns.map((c) => (c.id === id ? { ...c, status: 'running' } : c)) })
      },
      pauseCampaign(id) {
        set({ campaigns: get().campaigns.map((c) => (c.id === id ? { ...c, status: 'paused' } : c)) })
      },
      addCampaign(c) {
        const id = nextId()
        const campaign: Campaign = { ...c, id, dialed: 0, conversions: 0 }
        set({ campaigns: [campaign, ...get().campaigns] })
        return campaign
      },

      setCallFilters(patch) {
        set({ callFilters: { ...get().callFilters, ...patch } })
      },
      resetCallFilters() {
        set({ callFilters: DEFAULT_FILTERS })
      },

      reset() {
        set({
          agents: AGENTS,
          queues: QUEUES,
          calls: CALLS,
          campaigns: CAMPAIGNS,
          contacts: CAMPAIGN_CONTACTS,
          callFilters: DEFAULT_FILTERS,
          activeCall: null,
        })
      },
    }),
    {
      name: 'cc-cc',
      // Persist the active call + filters (per SPEC); domain lists rehydrate from mock.
      partialize: (s) => ({ activeCall: s.activeCall, callFilters: s.callFilters }),
    }
  )
)
