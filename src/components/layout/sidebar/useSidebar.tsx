"use client";

import { Rotas } from "@/src/constants/route.constants";
import useAuth from "@/src/hooks/useAuth";
import { RoleUsuario } from "@/src/types/usuario.types";
import { LayoutDashboard, Users, User, Bus, UserCog, Route, Search, FileSpreadsheet } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

export default function useSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, loading } = useAuth();

  const allMenuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: Rotas.Dashboard, adminOnly: false },
    { id: "vehicles", label: "Veículos", icon: Bus, path: Rotas.Veiculos, adminOnly: false },
    { id: "drivers", label: "Motoristas", icon: User, path: Rotas.Motoristas, adminOnly: false },
    { id: "passengers", label: "Passageiros", icon: Users, path: Rotas.Passageiros, adminOnly: false },
    { id: "trips", label: "Viagens", icon: Route, path: Rotas.Viagens, adminOnly: false },
    { id: "users", label: "Gestão de Usuários", icon: UserCog, path: Rotas.Usuarios, adminOnly: false },
    { id: "esus", label: "Buscar no e-SUS", icon: Search, path: Rotas.Esus, adminOnly: true },
    { id: "bpa", label: "Relatório BPA", icon: FileSpreadsheet, path: Rotas.Bpa, adminOnly: false },
  ] as const;

  const isAdmin = !user || user.role === RoleUsuario.Admin;
  const menuItems = allMenuItems.filter((item) => !item.adminOnly || isAdmin);

  return { menuItems, router, loading, pathname };
}
