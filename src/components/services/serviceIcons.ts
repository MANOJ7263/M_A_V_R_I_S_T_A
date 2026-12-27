import React from 'react'
import {
  Briefcase,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  Headphones,
  Layers,
  Server,
  Smartphone,
  Webhook,
} from 'lucide-react'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Globe,
  Code2,
  Smartphone,
  Layers,
  Webhook,
  Database,
  Cloud,
  Server,
  Headphones,
  Cpu,
  Briefcase,
  'Website Development': Globe,
  'Web Application Development': Code2,
  'Mobile Application Development': Smartphone,
  'Enterprise Software Development': Layers,
  'API Development': Webhook,
  'Database Design': Database,
  'Cloud Solutions': Cloud,
  'Deployment and Maintenance': Server,
  'Technical Support': Headphones,
}

export function getServiceIcon(iconName?: string | null, category?: string) {
  return (iconName && ICON_MAP[iconName]) || (category && ICON_MAP[category]) || Briefcase
}
