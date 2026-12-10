import { describe, expect, it } from 'vitest'
import { isAgentCapabilitiesDone, type AgentCapabilitiesState } from './feature-wall-setup-progress'

const missingSkills = {
  browserUseSkillInstalled: false,
  computerUseSkillInstalled: false,
  computerUseReady: false,
  computerUseUnavailable: false,
  orchestrationSkillInstalled: false
} satisfies AgentCapabilitiesState

describe('isAgentCapabilitiesDone', () => {
  it('skips capabilities when Orca cannot install for the default chat agent', () => {
    expect(isAgentCapabilitiesDone({ ...missingSkills, skillsUnavailable: true })).toBe(true)
  })

  it('still requires the capabilities when an installer exists', () => {
    expect(isAgentCapabilitiesDone(missingSkills)).toBe(false)
  })
})
