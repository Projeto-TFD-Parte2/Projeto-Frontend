"use client";

import { Rotas } from "@/src/constants/route.constants";
import useAuth from "@/src/hooks/useAuth";
import { LayoutDashboard, Users, User, Bus, UserCog, Route, Search, FileSpreadsheet } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

export default function useSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { loading } = useAuth();

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, path: Rotas.Dashboard },
    { id: "vehicles", label: "Veículos", icon: Bus, path: Rotas.Veiculos },
    { id: "drivers", label: "Motoristas", icon: User, path: Rotas.Motoristas },
    { id: "passengers", label: "Passageiros", icon: Users, path: Rotas.Passageiros },
    { id: "trips", label: "Viagens", icon: Route, path: Rotas.Viagens },
    { id: "users", label: "Gestão de Usuários", icon: UserCog, path: Rotas.Usuarios },
    { id: "esus", label: "Buscar no e-SUS", icon: Search, path: Rotas.Esus },
    { id: "bpa", label: "Relatório BPA", icon: FileSpreadsheet, path: Rotas.Bpa },
  ] as const;

  return { menuItems, router, loading, pathname };
}
