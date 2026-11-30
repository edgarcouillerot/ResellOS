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
  group: "pilotage" | "produits" | "equipe";
}

export const NAV_GROUPS: { id: NavItem["group"]; label: string }[] = [
  { id: "pilotage", label: "Pilotage" },
  { id: "produits", label: "Produits" },
  { id: "equipe", label: "Équipe" },
];

export const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Tableau de bord", icon: LayoutDashboard, keywords: "accueil dashboard", group: "pilotage" },
  { href: "/rentabilite", label: "Rentabilité", icon: Calculator, keywords: "prix marge simulateur smart pricing", group: "pilotage" },
  { href: "/depenses", label: "Dépenses", icon: Receipt, keywords: "finances achats associés", group: "pilotage" },
  { href: "/radar", label: "Product Radar", icon: Radar, keywords: "recherche produits opportunités agent studio photo annonce", group: "produits" },
  { href: "/catalogue", label: "Catalogue", icon: Package, keywords: "produits fiches", group: "produits" },
  { href: "/fournisseurs", label: "Fournisseurs", icon: Factory, keywords: "sourcing grossistes", group: "produits" },
  { href: "/journal", label: "Journal", icon: BookOpen, keywords: "historique audit actions", group: "equipe" },
  { href: "/parametres", label: "Paramètres", icon: Settings, keywords: "réglages compte thème frais", group: "equipe" },
];

export function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
