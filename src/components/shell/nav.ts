import {
  BookOpen,
  Calculator,
  Factory,
  LayoutDashboard,
  Package,
  Radar,
  Receipt,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  keywords?: string;
}

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard, keywords: "accueil dashboard" },
  { href: "/radar", label: "Product Radar", icon: Radar, keywords: "recherche produits opportunités agent studio photo annonce" },
  { href: "/catalogue", label: "Catalogue", icon: Package, keywords: "produits fiches" },
  { href: "/fournisseurs", label: "Fournisseurs", icon: Factory, keywords: "sourcing grossistes" },
  { href: "/rentabilite", label: "Rentabilité", icon: Calculator, keywords: "prix marge simulateur smart pricing" },
  { href: "/depenses", label: "Dépenses", icon: Receipt, keywords: "finances achats associés" },
  { href: "/journal", label: "Journal", icon: BookOpen, keywords: "historique audit actions" },
  { href: "/parametres", label: "Paramètres", icon: Settings, keywords: "réglages compte thème frais" },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
