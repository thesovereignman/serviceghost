import type { LucideIcon } from 'lucide-react'
import {
  AppWindow,
  Axe,
  Blocks,
  BrickWall,
  Bug,
  Calendar,
  CircleHelp,
  Droplet,
  Fan,
  Fence,
  Gauge,
  Ghost,
  Grid3x3,
  Hammer,
  House,
  HousePlus,
  KeyRound,
  Layers,
  LayoutGrid,
  ListOrdered,
  PaintRoller,
  PhoneCall,
  PlugZap,
  ShieldCheck,
  Sprout,
  Sun,
  Tag,
  Warehouse,
  WashingMachine,
  Waves,
  WavesLadder,
  Zap,
} from 'lucide-react'

/** Jason lock: lucide name per menu href. SolarPanel is not in lucide-react 0.509, so solar uses Sun. */
export const MENU_ICON_NAMES: Record<string, string> = {
  '/for/roofing': 'House',
  '/for/hvac': 'Fan',
  '/for/plumbing': 'Droplet',
  '/for/electrical': 'Zap',
  '/for/restoration': 'Waves',
  '/for/garage-doors': 'Warehouse',
  '/for/pest-control': 'Bug',
  '/for/windows-doors': 'AppWindow',
  '/for/siding': 'BrickWall',
  '/for/insulation': 'Layers',
  '/for/solar': 'Sun',
  '/for/generators': 'PlugZap',
  '/for/tree-service': 'Axe',
  '/for/pool-spa': 'WavesLadder',
  '/for/foundation-waterproofing': 'HousePlus',
  '/for/remodeling': 'Hammer',
  '/for/painting': 'PaintRoller',
  '/for/flooring': 'Grid3x3',
  '/for/landscaping': 'Sprout',
  '/for/concrete-paving': 'Blocks',
  '/for/fencing': 'Fence',
  '/for/locksmith': 'KeyRound',
  '/for/appliance-repair': 'WashingMachine',
  '/for': 'LayoutGrid',
  '/ghost-system': 'Ghost',
  '/ghost-care': 'ShieldCheck',
  '/ai-answering-service-for-contractors': 'PhoneCall',
  '/how-it-works': 'ListOrdered',
  '/assessment': 'Gauge',
  '/pricing': 'Tag',
  '/book': 'Calendar',
}

const ICONS: Record<string, LucideIcon> = {
  '/for/roofing': House,
  '/for/hvac': Fan,
  '/for/plumbing': Droplet,
  '/for/electrical': Zap,
  '/for/restoration': Waves,
  '/for/garage-doors': Warehouse,
  '/for/pest-control': Bug,
  '/for/windows-doors': AppWindow,
  '/for/siding': BrickWall,
  '/for/insulation': Layers,
  '/for/solar': Sun,
  '/for/generators': PlugZap,
  '/for/tree-service': Axe,
  '/for/pool-spa': WavesLadder,
  '/for/foundation-waterproofing': HousePlus,
  '/for/remodeling': Hammer,
  '/for/painting': PaintRoller,
  '/for/flooring': Grid3x3,
  '/for/landscaping': Sprout,
  '/for/concrete-paving': Blocks,
  '/for/fencing': Fence,
  '/for/locksmith': KeyRound,
  '/for/appliance-repair': WashingMachine,
  '/for': LayoutGrid,
  '/ghost-system': Ghost,
  '/ghost-care': ShieldCheck,
  '/ai-answering-service-for-contractors': PhoneCall,
  '/how-it-works': ListOrdered,
  '/assessment': Gauge,
  '/pricing': Tag,
  '/book': Calendar,
}

export function menuIconName(href: string): string {
  return MENU_ICON_NAMES[href] ?? 'CircleHelp'
}

export function MenuEntryIcon({ href }: { href: string }) {
  const Icon = ICONS[href] ?? CircleHelp
  return (
    <span className="mega-ic" aria-hidden>
      <Icon size={20} strokeWidth={1.5} />
    </span>
  )
}
