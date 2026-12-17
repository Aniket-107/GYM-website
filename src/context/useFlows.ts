import { useContext } from 'react'
import { FlowsContext, type FlowsContextValue } from './flowsContextDef'

export function useFlows(): FlowsContextValue {
  const ctx = useContext(FlowsContext)
  if (!ctx) {
    throw new Error('useFlows must be used inside FlowsProvider')
  }
  return ctx
}
