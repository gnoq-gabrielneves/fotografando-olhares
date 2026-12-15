"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/shared/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/shared/components/ui/sidebar";
import { useProfile } from "@/shared/hooks/use-profile";
import { formatDisplayTextOrDash } from "@/shared/lib/format/text";
import { signOut } from "@/shared/services/auth";
import { BadgeCheck, ChevronsUpDown, LogOut, ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";

export function NavUser() {
  const { isMobile } = useSidebar();
  const { profile, isLoading } = useProfile();
  const router = useRouter();

  if (isLoading || !profile)
    return (
      <div className="flex items-center gap-2 px-2 py-3 animate-pulse">
        <div className="w-8 h-8 rounded-full bg-slate-200 shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 w-24 bg-slate-200 rounded" />
          <div className="h-2.5 w-16 bg-slate-200 rounded" />
        </div>
      </div>
    );

  const initials = profile.full_name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();

  const roleLabel = {
    developer: "Desenvolvedor",
    admin: "Administrador",
    extensionista: "Extensionista",
    laudador: "Laudador",
  }[profile.role];

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              className="text-slate-700 hover:bg-slate-100 hover:text-slate-900 data-[state=open]:bg-slate-100"
            >
              <Avatar className="w-8 h-8 border border-slate-200">
                <AvatarImage src={profile.avatar_url || undefined} />
                <AvatarFallback className="bg-cyan-50 text-cyan-700 text-xs font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col text-left leading-tight">
                <span className="text-sm font-medium text-slate-800 truncate">
                  {formatDisplayTextOrDash(profile.full_name)}
                </span>
                <span className="text-xs text-cyan-700 truncate">
                  {roleLabel}
                </span>
              </div>
              <ChevronsUpDown className="ml-auto w-4 h-4 text-slate-500" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={4}
            className="w-56 bg-white border-slate-200 text-slate-700"
          >
            <DropdownMenuLabel className="flex items-center gap-2 p-2">
              <Avatar className="w-8 h-8 border border-slate-200">
                <AvatarImage src={profile.avatar_url || undefined} />
                <AvatarFallback className="bg-cyan-50 text-cyan-700 text-xs font-medium">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-medium text-slate-800 truncate">
                  {formatDisplayTextOrDash(profile.full_name)}
                </span>
                <span className="text-xs text-cyan-700 truncate">
                  {roleLabel}
                </span>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator className="bg-slate-100" />

            <DropdownMenuItem
              onClick={() => router.push("/profile")}
              className="gap-2 cursor-pointer hover:bg-slate-100 focus:bg-slate-100 text-slate-700"
            >
              <BadgeCheck className="w-4 h-4 text-slate-500" />
              Meu perfil
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={() => router.push("/privacidade")}
              className="gap-2 cursor-pointer hover:bg-slate-100 focus:bg-slate-100 text-slate-700"
            >
              <ShieldCheck className="w-4 h-4 text-slate-500" />
              Política de privacidade
            </DropdownMenuItem>

            <DropdownMenuSeparator className="bg-slate-100" />

            <DropdownMenuItem
              onClick={() => signOut()}
              className="gap-2 cursor-pointer text-red-600 hover:bg-red-50 hover:text-red-500 focus:bg-red-50 focus:text-red-500"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
