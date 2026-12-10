import type { TuiAgent } from '../../../../../shared/agent-launch/catalog/tui-agent'
import { skillInstallProviderForAgent } from '../agent-skill-coverage'
import type { BundledSkillTarget } from './bundled-skill-target'

/** Whose view of installed skills onboarding checks, and where its install goes. */
type OnboardingSkillScope = {
  agent: TuiAgent | undefined
  target: BundledSkillTarget | null
  /** The chat agent has no Orca install provider; the checklist must not offer an install. */
  installUnavailable: boolean
}

/** Scope readiness to the default agent so a skill only another agent reads is not Done. Chat
 *  installs for that agent; Terminal adds it to the detected agents. Other hosts plan for the
 *  agents they detect. */
export function resolveOnboardingSkillScope(input: {
  selectedAgent: TuiAgent | undefined
  chat: boolean
  waitingForChatCatalog: boolean
  projectTarget: BundledSkillTarget | null
}): OnboardingSkillScope {
  const { selectedAgent, chat, waitingForChatCatalog, projectTarget } = input
  const provider = selectedAgent ? skillInstallProviderForAgent(selectedAgent) : undefined
  if (chat) {
    return {
      agent: selectedAgent,
      target: waitingForChatCatalog || !provider ? null : { kind: 'local', agent: provider },
      // Why: only a chosen agent that settles without a provider is really unavailable.
      installUnavailable: Boolean(selectedAgent) && !waitingForChatCatalog && !provider
    }
  }
  if (provider && projectTarget?.kind === 'local') {
    return {
      agent: selectedAgent,
      target: { kind: 'local', includeAgent: provider },
      installUnavailable: false
    }
  }
  return { agent: undefined, target: projectTarget, installUnavailable: false }
}
