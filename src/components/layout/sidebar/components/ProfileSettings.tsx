"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useAuth from "@/src/hooks/useAuth";
import { UserCircle } from "lucide-react";
import ConfirmModal from "../../modais/ConfirmModal";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteCookie } from "cookies-next/client";
import { Rotas } from "@/src/constants/route.constants";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/src/constants/query-keys.constants";
import { authConstants, clearEsusLastSearch } from "@/src/constants/auth.constants";

export default function ProfileSettings() {
  const { user } = useAuth();
  const router = useRouter();
  const [isConfirmingLogout, setIsConfirmingLogout] = useState(false);
  const queryClient = useQueryClient();

  const handleLogout = () => {
    deleteCookie(authConstants.NAME_TOKEN_IN_STORAGE);
    clearEsusLastSearch();
    setIsConfirmingLogout(false);
    queryClient.removeQueries({ queryKey: queryKeys.USER_LOGADO });

    router.replace(Rotas.Login);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            title="Exibir configurações da conta"
            className="w-full flex items-center gap-2.5 bg-white/10 hover:bg-white/15 border border-white/10 px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors text-left"
          >
            <UserCircle size={22} className="shrink-0 text-blue-300" />
            <span className="truncate text-sm font-medium text-white">{user?.nome}</span>
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent>
          <DropdownMenuGroup>
            <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => setIsConfirmingLogout(true)} className="text-destructive">
              Sair
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmModal
        open={isConfirmingLogout}
        onOpenChange={setIsConfirmingLogout}
        onClick={handleLogout}
        title="Sair"
        description="Você tem certeza que deseja sair?"
      />
    </>
  );
}
