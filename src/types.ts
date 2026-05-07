export type GenerationMode = 'mock' | 'ai' | 'demo'
export type ThemeMode = 'dark' | 'light'

export interface HeroFormInput {
  gameType: string
  entityType: string
  controlType: string
  combatView: string
  designGoal: string
  complexity: string
  faction: string
  sizeLevel: string
  resourceType: string
  skillStyle: string
  theme: string
  role: string
  combatStyles: string[]
  worldview: string
  artStyle: string
  skillCount: number
  intensity: string
  outputType: string
}

export interface HeroInfo {
  name: string
  title: string
  role: string
  worldview: string
  coreMechanic: string
  appearance: string
}

export interface SkillInfo {
  name: string
  type: string
  description: string
  mechanic: string
  cooldown: string
  cost: string
  values: string
  visualDescription: string
}

export interface BossPhase {
  name: string
  trigger: string
  behavior: string
  weakPoint: string
}

export interface BehaviorStep {
  name: string
  trigger: string
  action: string
  counterplay: string
}

export interface UnitProfile {
  entityType: string
  designSummary: string
  combatRole: string
  behaviorLoop: BehaviorStep[]
  phases: BossPhase[]
  weakPoints: string[]
  counterplay: string[]
  aiRules: string[]
  dialogueHooks: string[]
  summonRules: string[]
  lootOrRewards: string[]
}

export interface GenerationResult {
  hero: HeroInfo
  skills: SkillInfo[]
  imagePrompt: string
  unitProfile?: UnitProfile
}

export interface SummaryPayload {
  hero: HeroInfo
  skills: SkillInfo[]
  imagePrompt: string
  formInput?: HeroFormInput | null
}

export interface HistoryItem {
  id: string
  generatedAt: number
  mode: GenerationMode
  formInput: HeroFormInput
  hero: HeroInfo
  skills: SkillInfo[]
  imagePrompt: string
  unitProfile?: UnitProfile
  imagePreviewUrl?: string
}

export interface QualityScore {
  skillComplete: number
  visualComplete: number
  valuesComplete: number
  promptComplete: number
  details: {
    detectedModules: string[]
    missingModules: string[]
    charCount: number
    suggestions: string[]
  }
}

export interface ExportPayload {
  formInput: HeroFormInput
  hero: HeroInfo
  skills: SkillInfo[]
  imagePrompt: string
  unitProfile?: UnitProfile
  generatedAt: number
  mode: GenerationMode
  qualityScore?: QualityScore
  appVersion?: string
}

export interface DemoCase {
  name: string
  icon: string
  description: string
  formInput: HeroFormInput
  hero: HeroInfo
  skills: SkillInfo[]
  imagePrompt: string
  unitProfile?: UnitProfile
}

export interface ErrorRecoveryAction {
  label: string
  icon: string
  action: 'retry' | 'mock' | 'demo' | 'checkApi'
}
