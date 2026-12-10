import { describe, expect, it } from 'vitest'
import {
  getDefaultAgentCapabilitySetupSelection,
  isAgentCapabilityReadinessChecking,
  isAgentCapabilityReadinessComplete,
  type AgentCapabilityReadiness
} from './agent-capability-setup-status'
import { getSkillInstallStatus } from './agent-capability-install-status'

const uninstalled: AgentCapabilityReadiness = {
  browserUseSkillInstalled: false,
  browserUseSkillLoading: false,
  computerUseSkillInstalled: false,
  computerUseSkillLoading: false,
  computerUseReady: false,
  computerUseChecking: false,
  computerUseUnavailable: false,
  orchestrationSkillInstalled: false,
  orchestrationSkillLoading: false,
  skillsWaiting: false,
  skillsUnavailable: false
}

describe('agent capability setup selection', () => {
  it('offers nothing to install when Orca has no provider for the agent', () => {
    expect(
      getDefaultAgentCapabilitySetupSelection({ ...uninstalled, skillsUnavailable: true })
    ).toEqual({
      browserUse: false,
      computerUse: false,
      orchestration: false,
      linearTickets: false
    })
  })

  it('still selects every missing capability when an installer exists', () => {
    expect(getDefaultAgentCapabilitySetupSelection(uninstalled)).toMatchObject({
      browserUse: true,
      orchestration: true
    })
  })

  it('treats an agent with no installer as done rather than permanently incomplete', () => {
    expect(isAgentCapabilityReadinessComplete({ ...uninstalled, skillsUnavailable: true })).toBe(
      true
    )
    expect(isAgentCapabilityReadinessComplete(uninstalled)).toBe(false)
  })

  it('treats a still-loading chat catalog as checking, not done or not installed', () => {
    const waiting = { ...uninstalled, skillsWaiting: true }
    expect(isAgentCapabilityReadinessChecking(waiting)).toBe(true)
    expect(isAgentCapabilityReadinessComplete(waiting)).toBe(false)
  })

  it('labels a missing install unavailable only once the catalog has settled', () => {
    const missing = { installed: false, loading: false, error: null }
    const t = (_key: string, fallback: string): string => fallback
    expect(getSkillInstallStatus(missing, t, true).tone).toBe('unavailable')
    expect(getSkillInstallStatus(missing, t, false, true).tone).toBe('checking')
  })
})
