import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as api from './api'
import type {
  AddDaysInput,
  AddMemberInput,
  AddStaffInput,
  GymSettings,
  ListMembersParams,
  ListPaymentsParams,
  Member,
  RecordPaymentInput,
  RenewMembershipInput,
  SavePlanInput,
  SetStaffPasswordInput,
} from './types'

export const queryKeys = {
  today: ['today'] as const,
  members: (params: ListMembersParams) => ['members', params] as const,
  membersAll: ['members'] as const,
  member: (id: string) => ['member', id] as const,
  memberSearch: (q: string) => ['memberSearch', q] as const,
  payments: (params: ListPaymentsParams) => ['payments', params] as const,
  paymentsAll: ['payments'] as const,
  plans: (activeOnly: boolean) => ['plans', activeOnly] as const,
  plansAll: ['plans'] as const,
  staff: ['staff'] as const,
  settings: ['settings'] as const,
}

export function useTodaySummary() {
  return useQuery({
    queryKey: queryKeys.today,
    queryFn: api.getTodaySummary,
  })
}

export function useMembers(params: ListMembersParams) {
  return useQuery({
    queryKey: queryKeys.members(params),
    queryFn: () => api.listMembers(params),
  })
}

export function useSearchMembers(query: string) {
  return useQuery({
    queryKey: queryKeys.memberSearch(query),
    queryFn: () => api.searchMembers(query),
    enabled: query.trim().length > 0,
  })
}

export function useMember(memberId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.member(memberId ?? ''),
    queryFn: () => api.getMember(memberId ?? ''),
    enabled: Boolean(memberId),
  })
}

export function usePayments(params: ListPaymentsParams) {
  return useQuery({
    queryKey: queryKeys.payments(params),
    queryFn: () => api.listPayments(params),
  })
}

export function usePlans(activeOnly: boolean = false) {
  return useQuery({
    queryKey: queryKeys.plans(activeOnly),
    queryFn: () => api.listPlans(activeOnly),
  })
}

export function useStaff() {
  return useQuery({
    queryKey: queryKeys.staff,
    queryFn: api.listStaff,
  })
}

export function useSettings() {
  return useQuery({
    queryKey: queryKeys.settings,
    queryFn: api.getSettings,
  })
}

export function useAddMember() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ input, staffName }: { input: AddMemberInput; staffName: string }) =>
      api.addMember(input, staffName),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.membersAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
    },
  })
}

export function useUpdateMember() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      memberId,
      updates,
    }: {
      memberId: string
      updates: Partial<
        Pick<Member, 'name' | 'phone' | 'email' | 'emergencyContactName' | 'emergencyContactPhone'>
      >
    }) => api.updateMember(memberId, updates),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: queryKeys.member(variables.memberId) })
      void qc.invalidateQueries({ queryKey: queryKeys.membersAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
    },
  })
}

export function useRenewMembership() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: RenewMembershipInput) => api.renewMembership(input),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: queryKeys.member(variables.memberId) })
      void qc.invalidateQueries({ queryKey: queryKeys.membersAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
      void qc.invalidateQueries({ queryKey: queryKeys.paymentsAll })
    },
  })
}

export function useAddDays() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: AddDaysInput) => api.addDays(input),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: queryKeys.member(variables.memberId) })
      void qc.invalidateQueries({ queryKey: queryKeys.membersAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
    },
  })
}

export function useUndoAdjustment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (adjustmentId: string) => api.undoAdjustment(adjustmentId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.membersAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
      void qc.invalidateQueries({ queryKey: ['member'] })
    },
  })
}

export function useBulkAddDays() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      memberIds,
      days,
      reason,
    }: {
      memberIds: string[]
      days: number
      reason: string
      staffName?: string
    }) => api.bulkAddDays(memberIds, days, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.membersAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
      void qc.invalidateQueries({ queryKey: ['member'] })
    },
  })
}

export function useRecordPayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: RecordPaymentInput) => api.recordPayment(input),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: queryKeys.member(variables.memberId) })
      void qc.invalidateQueries({ queryKey: queryKeys.paymentsAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
    },
  })
}

export function useSetMemberPaused() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ memberId, paused }: { memberId: string; paused: boolean }) =>
      api.setMemberPaused(memberId, paused),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: queryKeys.member(variables.memberId) })
      void qc.invalidateQueries({ queryKey: queryKeys.membersAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
    },
  })
}

export function useRemoveMember() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ memberId, staffName }: { memberId: string; staffName: string }) =>
      api.removeMember(memberId, staffName),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: queryKeys.member(variables.memberId) })
      void qc.invalidateQueries({ queryKey: queryKeys.membersAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
    },
  })
}

export function useRestoreMember() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (memberId: string) => api.restoreMember(memberId),
    onSuccess: (_data, memberId) => {
      void qc.invalidateQueries({ queryKey: queryKeys.member(memberId) })
      void qc.invalidateQueries({ queryKey: queryKeys.membersAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
    },
  })
}

export function useAddMemberNote() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      memberId,
      text,
      author,
    }: {
      memberId: string
      text: string
      author: string
    }) => api.addMemberNote(memberId, text, author),
    onSuccess: (_data, variables) => {
      void qc.invalidateQueries({ queryKey: queryKeys.member(variables.memberId) })
    },
  })
}

export function useCancelPayment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      paymentId,
      reason,
    }: {
      paymentId: string
      reason: string
      ownerName?: string
    }) => api.cancelPayment(paymentId, reason),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.paymentsAll })
      void qc.invalidateQueries({ queryKey: queryKeys.today })
      void qc.invalidateQueries({ queryKey: ['member'] })
    },
  })
}

export function useSavePlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: SavePlanInput) => api.savePlan(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.plansAll })
    },
  })
}

export function useDeletePlan() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (planId: string) => api.deletePlan(planId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.plansAll })
    },
  })
}

export function useAddStaff() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: AddStaffInput) => api.addStaff(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.staff })
    },
  })
}

export function useSetStaffPassword() {
  return useMutation({
    mutationFn: (input: SetStaffPasswordInput) => api.setStaffPassword(input),
  })
}

export function useToggleStaffAccess() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (staffId: string) => api.toggleStaffAccess(staffId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.staff })
    },
  })
}

export function useRemoveStaff() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (staffId: string) => api.removeStaff(staffId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.staff })
    },
  })
}

export function useSaveSettings() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (input: Pick<GymSettings, 'gymName' | 'phone' | 'address'>) =>
      api.saveSettings(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.settings })
    },
  })
}
