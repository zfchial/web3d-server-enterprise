import {
  CircuitBoard,
  Cpu,
  Fan,
  HardDrive,
  MemoryStick,
  Network,
  ShieldCheck,
  Sparkles,
  Zap,
  type LucideProps,
} from 'lucide-react'

const ICON_MAP: Record<string, React.ComponentType<LucideProps>> = {
  cpu: Cpu,
  'memory-stick': MemoryStick,
  'hard-drive': HardDrive,
  'shield-check': ShieldCheck,
  'circuit-board': CircuitBoard,
  zap: Zap,
  fan: Fan,
  network: Network,
  sparkles: Sparkles,
}

export function ComponentIcon({ name, className = 'w-4 h-4' }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name] ?? Cpu
  return <Icon className={className} aria-hidden="true" />
}
