import { useMemo } from 'react'
import type {
  OnboardingFeatureSetupId,
  OnboardingFeatureSetupSelection
} from '../../../onboarding/onboarding-feature-setup'
import {
  COMPUTER_USE_SKILL_NAME,
  ORCA_CLI_SKILL_NAME,
  ORCHESTRATION_SKILL_NAME
} from '@/lib/skills/installation/agent-feature-skill-names'
import {
  GLOBAL_AGENT_SKILL_SOURCE_KINDS,
  useInstalledAgentSkill
} from '@/hooks/skills/discovery/useInstalledAgentSkills'
import { useOnboardingSkillRuntime } from '@/hooks/skills/runtime/use-onboarding-skill-runtime'
import { translate } from '@/i18n/i18n'
import { isAgentCapabilitiesDone } from '../feature-wall-setup-progress'
import {
  getComputerUseInstallStatus,
  getFeatureWallExcludedLinearTicketsStatus,
  getSkillInstallStatus
} from './agent-capability-install-status'
import { useComputerUsePermissionStatus } from './use-computer-use-permission-status'

export type AgentCapabilityInstallStatusTone =
  | 'ready'
  | 'pending'
  | 'checking'
  | 'error'
  | 'unavailable'

export type AgentCapabilityInstallStatus = {
  label: string
  tone: AgentCapabilityInstallStatusTone
  installed?: boolean
}

export type AgentCapabilityReadiness = {
  browserUseBlocked?: boolean
  browserUseSkillInstalled: boolean
  browserUseSkillLoading: boolean
  computerUseBlocked?: boolean
  computerUseSkillInstalled: boolean
  computerUseSkillLoading: boolean
  computerUseReady: boolean
  computerUseChecking: boolean
  computerUseUnavailable: boolean
  orchestrationSkillInstalled: boolean
  orchestrationSkillLoading: boolean
  /** The host chat catalog has not settled yet, so availability is still unknown. */
  skillsWaiting: boolean
  /** Orca has no install provider for the default chat agent. */
  skillsUnavailable: boolean
}

export type AgentCapabilitySetupStatus = {
  readiness: AgentCapabilityReadiness
  installStatus: Record<OnboardingFeatureSetupId, AgentCapabilityInstallStatus>
}

export function useAgentCapabilitySetupStatus(
  computerUseBlocked: boolean,
  browserUseBlocked = false
): AgentCapabilitySetupStatus {
  const activeSkillRuntime = useOnboardingSkillRuntime()
  const skillsUnavailable = activeSkillRuntime.installUnavailable
  const skillsWaiting = activeSkillRuntime.waitingForChatCatalog
  const skillOptions = {
    enabled: activeSkillRuntime.enabled,
    discoveryTarget: activeSkillRuntime.discoveryTarget,
    runtimeTarget: activeSkillRuntime.discoveryRuntimeTarget,
    agent: activeSkillRuntime.agent,
    sourceKinds: GLOBAL_AGENT_SKILL_SOURCE_KINDS
  }
  const browserUseSkill = useInstalledAgentSkill(ORCA_CLI_SKILL_NAME, {
    ...skillOptions,
    enabled: skillOptions.enabled && !browserUseBlocked
  })
  const computerUseSkill = useInstalledAgentSkill(COMPUTER_USE_SKILL_NAME, {
    ...skillOptions,
    enabled: skillOptions.enabled && !computerUseBlocked
  })
  const orchestrationSkill = useInstalledAgentSkill(ORCHESTRATION_SKILL_NAME, skillOptions)
  const computerUsePermissionStatus = useComputerUsePermissionStatus(
    !computerUseBlocked && computerUseSkill.installed
  )
  const readiness: AgentCapabilityReadiness = useMemo(
    () => ({
      browserUseBlocked,
      browserUseSkillInstalled: browserUseSkill.installed,
      browserUseSkillLoading: browserUseSkill.loading,
      computerUseBlocked,
      computerUseSkillInstalled: computerUseSkill.installed,
      computerUseSkillLoading: computerUseSkill.loading,
      computerUseReady: computerUsePermissionStatus.ready,
      computerUseChecking: computerUsePermissionStatus.checking,
      computerUseUnavailable: computerUsePermissionStatus.unavailableReason !== null,
      orchestrationSkillInstalled: orchestrationSkill.installed,
      orchestrationSkillLoading: orchestrationSkill.loading,
      skillsWaiting,
      skillsUnavailable
    }),
    [
      browserUseBlocked,
      browserUseSkill.installed,
      browserUseSkill.loading,
      computerUseBlocked,
      computerUsePermissionStatus.checking,
      computerUsePermissionStatus.ready,
      computerUsePermissionStatus.unavailableReason,
      computerUseSkill.installed,
      computerUseSkill.loading,
      orchestrationSkill.installed,
      orchestrationSkill.loading,
      skillsUnavailable,
      skillsWaiting
    ]
  )

  const installStatus = useMemo(
    () => ({
      browserUse: getSkillInstallStatus(
        browserUseSkill,
        translate,
        skillsUnavailable,
        skillsWaiting
      ),
      computerUse: getComputerUseInstallStatus(
        computerUseSkill,
        computerUsePermissionStatus,
        translate,
        skillsUnavailable,
        skillsWaiting
      ),
      orchestration: getSkillInstallStatus(
        orchestrationSkill,
        translate,
        skillsUnavailable,
        skillsWaiting
      ),
      // Retain the selection field without offering Linear installation in the generic feature wall.
      linearTickets: getFeatureWallExcludedLinearTicketsStatus()
    }),
    [
      browserUseSkill,
      computerUsePermissionStatus,
      computerUseSkill,
      orchestrationSkill,
      skillsUnavailable,
      skillsWaiting
    ]
  )

  return { readiness, installStatus }
}

export function getDefaultAgentCapabilitySetupSelection(
  readiness: AgentCapabilityReadiness
): OnboardingFeatureSetupSelection {
  // Why: nothing can be installed for this agent, so don't preselect a no-op run.
  if (readiness.skillsUnavailable) {
    return {
      browserUse: false,
      computerUse: false,
      orchestration: false,
      linearTickets: false
    }
  }
  return {
    browserUse: !readiness.browserUseBlocked && !readiness.browserUseSkillInstalled,
    // Keep Computer Use selected when OS permission still needs action, even if its skill is installed.
    computerUse:
      !readiness.computerUseBlocked &&
      (!readiness.computerUseSkillInstalled ||
        (!readiness.computerUseReady && !readiness.computerUseUnavailable)),
    orchestration: !readiness.orchestrationSkillInstalled,
    linearTickets: false
  }
}

export function isAgentCapabilityReadinessChecking(readiness: AgentCapabilityReadiness): boolean {
  return (
    readiness.skillsWaiting ||
    (!readiness.browserUseBlocked && readiness.browserUseSkillLoading) ||
    (!readiness.computerUseBlocked &&
      (readiness.computerUseSkillLoading ||
        (readiness.computerUseSkillInstalled && readiness.computerUseChecking))) ||
    readiness.orchestrationSkillLoading
  )
}

export function isAgentCapabilityReadinessComplete(readiness: AgentCapabilityReadiness): boolean {
  return !isAgentCapabilityReadinessChecking(readiness) && isAgentCapabilitiesDone(readiness)
}

export function getAgentCapabilityStatusClassName(tone: AgentCapabilityInstallStatusTone): string {
  switch (tone) {
    case 'error':
      return 'text-destructive'
    case 'ready':
    case 'checking':
    case 'pending':
    case 'unavailable':
      return 'text-muted-foreground'
  }
}
