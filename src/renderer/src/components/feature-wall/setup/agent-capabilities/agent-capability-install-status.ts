import { translate } from '@/i18n/i18n'
import type { Translate } from '@/i18n/use-translate'
import type { AgentCapabilityInstallStatus } from './agent-capability-setup-status'

export function getSkillInstallStatus(
  skill: {
    installed: boolean
    loading: boolean
    error: string | null
  },
  t: Translate = translate,
  skillsUnavailable = false,
  skillsWaiting = false
): AgentCapabilityInstallStatus {
  if (skill.loading) {
    return {
      label: t(
        'auto.components.feature.wall.agent.capability.setup.status.9b33e7fb13',
        'Checking install'
      ),
      tone: 'checking'
    }
  }
  if (skill.error) {
    return {
      label: t(
        'auto.components.feature.wall.agent.capability.setup.status.aa8e143a2f',
        'Could not check install'
      ),
      tone: 'error'
    }
  }
  if (skill.installed) {
    return {
      label: t(
        'auto.components.feature.wall.agent.capability.setup.status.8eccfcb314',
        'Installed'
      ),
      tone: 'ready',
      installed: true
    }
  }
  if (skillsWaiting) {
    return {
      label: t(
        'auto.components.feature.wall.agent.capability.setup.status.9b33e7fb13',
        'Checking install'
      ),
      tone: 'checking'
    }
  }
  if (skillsUnavailable) {
    return {
      label: t(
        'auto.components.feature.wall.agent.capability.setup.status.unavailable',
        'Unavailable'
      ),
      tone: 'unavailable'
    }
  }
  return {
    label: t(
      'auto.components.feature.wall.agent.capability.setup.status.notInstalled',
      'Not installed'
    ),
    tone: 'pending'
  }
}

export function getFeatureWallExcludedLinearTicketsStatus(): AgentCapabilityInstallStatus {
  return {
    label: '',
    tone: 'pending'
  }
}

export function getComputerUseInstallStatus(
  skill: {
    installed: boolean
    loading: boolean
    error: string | null
  },
  permissions: {
    ready: boolean
    checking: boolean
    unavailableReason: string | null
  },
  t: Translate = translate,
  skillsUnavailable = false,
  skillsWaiting = false
): AgentCapabilityInstallStatus {
  const skillStatus = getSkillInstallStatus(skill, t, skillsUnavailable, skillsWaiting)
  if (skillStatus.tone !== 'ready') {
    return skillStatus
  }
  if (permissions.checking) {
    return {
      label: t(
        'auto.components.feature.wall.agent.capability.setup.status.5c9293e51a',
        'checking app access'
      ),
      tone: 'checking',
      installed: true
    }
  }
  if (permissions.unavailableReason) {
    return {
      label:
        permissions.unavailableReason === 'web_client'
          ? t(
              'auto.components.feature.wall.agent.capability.setup.status.requiresOrcaDesktop',
              'Requires Orca Desktop'
            )
          : t(
              'auto.components.feature.wall.agent.capability.setup.status.6d2b0a84e1',
              'Unavailable in this build'
            ),
      tone: 'unavailable',
      installed: true
    }
  }
  if (!permissions.ready) {
    return {
      label: t(
        'auto.components.feature.wall.agent.capability.setup.status.needsMacAccess',
        'Needs macOS access'
      ),
      tone: 'pending',
      installed: true
    }
  }
  return {
    label: t('auto.components.feature.wall.agent.capability.setup.status.8eccfcb314', 'Installed'),
    tone: 'ready',
    installed: true
  }
}
