import React from "react";
import {
  AlertTriangle,
  Beef,
  Bot,
  Building2,
  Car,
  Cog,
  Coins,
  Cpu,
  Droplets,
  Factory,
  FlaskConical,
  Gem,
  HardDrive,
  Home,
  Landmark,
  Laptop,
  Leaf,
  Mountain,
  Package,
  Plane,
  Plug,
  Sprout,
  Store,
  Sun,
  Waves,
  Wheat,
  Zap,
  type LucideIcon,
} from "lucide-react";

const STORAGE_CATEGORY_ICONS: Record<string, LucideIcon> = {
  "agrícolas secos": Wheat,
  "biomassa / orgânicos": Sprout,
  "produtos manufaturados": Package,
  animais: Beef,
  perecíveis: Beef,
  "componentes eletrônicos": Plug,
  "bens de alto valor": Gem,
  "componentes industriais": Cog,
  químicos: FlaskConical,
  minério: Mountain,
  fluidos: Droplets,
  veículos: Car,
  aeronaves: Plane,
  energia: Zap,
  "produtos digitais": HardDrive,
  "materiais sensíveis": AlertTriangle,
};

const BANK_ICON_MAP: Record<string, LucideIcon> = {
  sprout: Sprout,
  landmark: Landmark,
  laptop: Laptop,
  cog: Cog,
  zap: Zap,
  gem: Gem,
  home: Home,
  leaf: Leaf,
  bot: Bot,
  waves: Waves,
  sun: Sun,
  coins: Coins,
};

const SECTOR_ICON_MAP: Record<string, LucideIcon> = {
  agricultura: Sprout,
  tecnologia: Cpu,
  industria: Factory,
  comercio: Store,
  imobiliario: Building2,
  energia: Zap,
};

export interface DomainIconProps {
  size?: number;
  className?: string;
}

export function StorageCategoryIcon({
  category,
  size = 14,
  className = "",
}: DomainIconProps & { category?: string | null }) {
  const key = (category ?? "").toString().trim().toLowerCase();
  const Icon = STORAGE_CATEGORY_ICONS[key] ?? Package;
  return <Icon size={size} className={className} aria-hidden="true" />;
}

export function BankBadgeIcon({
  iconKey,
  size = 18,
  className = "",
}: DomainIconProps & { iconKey?: string | null }) {
  const key = (iconKey ?? "").toString().trim().toLowerCase();
  const Icon = BANK_ICON_MAP[key] ?? Landmark;
  return <Icon size={size} className={className} aria-hidden="true" />;
}

export function SectorIcon({
  sector,
  size = 14,
  className = "",
}: DomainIconProps & { sector?: string | null }) {
  const key = (sector ?? "").toString().trim().toLowerCase();
  const Icon = SECTOR_ICON_MAP[key] ?? Factory;
  return <Icon size={size} className={className} aria-hidden="true" />;
}
