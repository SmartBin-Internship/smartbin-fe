import {
  Activity,
  BarChart3,
  BatteryCharging,
  Bell,
  Boxes,
  CheckCircle2,
  Clock,
  Cloud,
  Cpu,
  Gauge,
  Globe,
  HelpCircle,
  Leaf,
  Lock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Radio,
  RefreshCcw,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Thermometer,
  TrendingUp,
  Trash2,
  Truck,
  Users,
  Wifi,
  Zap,
  type LucideIcon,
} from "lucide-react";

/**
 * The icons a CMS `cards` field can name, mirroring `ICON_LIBRARY` in
 * smartbin-admin-bo (`src/features/cms/content/schema/iconLibrary.ts`). The
 * admin stores only the name, so both sides must know the same set — an icon
 * added there and not here renders as the default instead.
 */
export const CARD_ICONS: Record<string, LucideIcon> = {
  ShieldCheck,
  Gauge,
  Smartphone,
  Leaf,
  Radio,
  BarChart3,
  MapPin,
  Bell,
  Clock,
  BatteryCharging,
  Trash2,
  Sparkles,
  Star,
  Zap,
  Globe,
  Users,
  Settings,
  Lock,
  Wifi,
  CheckCircle2,
  TrendingUp,
  Cpu,
  Cloud,
  Sun,
  Thermometer,
  Truck,
  Boxes,
  Activity,
  RefreshCcw,
  MessageSquare,
  HelpCircle,
  Phone,
  Mail,
};

export const DEFAULT_CARD_ICON = "Sparkles";

/** Resolve a stored icon name to its component, falling back for unknown names. */
export function getCardIcon(name?: string | null): LucideIcon {
  if (name && CARD_ICONS[name]) return CARD_ICONS[name];
  return CARD_ICONS[DEFAULT_CARD_ICON];
}

export default getCardIcon;
