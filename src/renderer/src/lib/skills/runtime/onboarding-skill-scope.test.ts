import { describe, expect, it } from 'vitest'
import type {
  DiscoveredSkill,
  SkillDiscoverySource
} from '../../../../../shared/skills/discovery/skills'
import type { TuiAgent } from '../../../../../shared/agent-launch/catalog/tui-agent'
import { hasInstalledAgentSkill } from '@/hooks/skills/discovery/useInstalledAgentSkills'
import { resolveOnboardingSkillScope } from './onboarding-skill-scope'

const AGENTS_HOME = '/home/u/.agents/skills'
const sources: SkillDiscoverySource[] = [
  {
    id: 'agents',
    label: 'agents',
    path: AGENTS_HOME,
    sourceKind: 'home',
    providers: [],
    owner: null,
    exists: true
  },
  {
    id: 'claude',
    label: 'claude',
    path: '/home/u/.claude/skills',
    sourceKind: 'home',
    providers: [],
    owner: 'claude',
    exists: false
  }
]
const sharedOnly: DiscoveredSkill[] = [
  {
    id: 'orchestration',
    name: 'orchestration',
    description: null,
    providers: ['agent-skills'],
    sourceKind: 'home',
    sourceLabel: 'agents',
    rootPath: AGENTS_HOME,
    directoryPath: `${AGENTS_HOME}/orchestration`,
    skillFilePath: `${AGENTS_HOME}/orchestration/SKILL.md`,
    installed: true,
    updatedAt: null
  }
]

function terminalReadiness(selectedAgent: TuiAgent) {
  const scope = resolveOnboardingSkillScope({
    selectedAgent,
    chat: false,
    waitingForChatCatalog: false,
    projectTarget: { kind: 'local' }
  })
  const installed = hasInstalledAgentSkill(sharedOnly, 'orchestration', {
    agent: scope.agent,
    sources
  })
  return { installed, target: scope.target, installUnavailable: scope.installUnavailable }
}

const CHAT_TARGET = { kind: 'local' } as const

describe('resolveOnboardingSkillScope', () => {
  it('does not count shared-only skills for a default terminal Claude and adds Claude to the install', () => {
    expect(terminalReadiness('claude')).toEqual({
      installed: false,
      target: { kind: 'local', includeAgent: 'claude' },
      installUnavailable: false
    })
  })

  it('keeps shared-only skills Done for a default terminal agent that reads them', () => {
    expect(terminalReadiness('codex')).toEqual({
      installed: true,
      target: { kind: 'local', includeAgent: 'codex' },
      installUnavailable: false
    })
  })

  it('installs for OpenClaude into its own folders', () => {
    expect(terminalReadiness('openclaude').target).toEqual({
      kind: 'local',
      includeAgent: 'openclaude'
    })
  })

  it('reports a chat agent with no install provider as unavailable instead of a dead install', () => {
    expect(
      resolveOnboardingSkillScope({
        selectedAgent: 'hermes',
        chat: true,
        waitingForChatCatalog: false,
        projectTarget: CHAT_TARGET
      })
    ).toEqual({ agent: 'hermes', target: null, installUnavailable: true })
  })

  it('still installs for a chat agent that has a provider', () => {
    expect(
      resolveOnboardingSkillScope({
        selectedAgent: 'claude',
        chat: true,
        waitingForChatCatalog: false,
        projectTarget: CHAT_TARGET
      })
    ).toEqual({
      agent: 'claude',
      target: { kind: 'local', agent: 'claude' },
      installUnavailable: false
    })
  })

  it('keeps an unchosen chat agent available instead of unavailable', () => {
    expect(
      resolveOnboardingSkillScope({
        selectedAgent: undefined,
        chat: true,
        waitingForChatCatalog: false,
        projectTarget: CHAT_TARGET
      })
    ).toEqual({ agent: undefined, target: null, installUnavailable: false })
  })

  it('settles chat availability only after the catalog waiting state flips', () => {
    const input = {
      selectedAgent: 'hermes' as const,
      chat: true,
      projectTarget: CHAT_TARGET
    }
    const waiting = resolveOnboardingSkillScope({ ...input, waitingForChatCatalog: true })
    const settled = resolveOnboardingSkillScope({ ...input, waitingForChatCatalog: false })
    expect([waiting.installUnavailable, settled.installUnavailable]).toEqual([false, true])
  })

  it('waits for the chat catalog before calling the agent unavailable', () => {
    expect(
      resolveOnboardingSkillScope({
        selectedAgent: 'hermes',
        chat: true,
        waitingForChatCatalog: true,
        projectTarget: CHAT_TARGET
      })
    ).toEqual({ agent: 'hermes', target: null, installUnavailable: false })
  })

  it('does not report a terminal path with no provider as unavailable', () => {
    expect(
      resolveOnboardingSkillScope({
        selectedAgent: 'hermes',
        chat: false,
        waitingForChatCatalog: false,
        projectTarget: CHAT_TARGET
      })
    ).toEqual({ agent: undefined, target: CHAT_TARGET, installUnavailable: false })
  })
})
