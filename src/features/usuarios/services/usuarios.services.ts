"use server";
import { logActivityServer } from "@/shared/lib/activity/log-activity-server";
import { requireRole, type RoleProfile } from "@/shared/lib/auth/require-role";
import {
  getOrganizationIdFromRecord,
  withOrganizationId,
} from "@/shared/lib/organization/scope";
import { createAdminClient, type AdminClient } from "@/shared/lib/supabase/admin";
import { isMissingTable } from "@/shared/lib/supabase/errors";
import type { UserRole } from "@/shared/types";

type CriarUsuarioInput = {
  full_name: string;
  email: string;
  password: string;
  role: UserRole;
  organization_id?: string;
  avatar_url?: string;
};

export type AtualizarUsuarioInput = Partial<CriarUsuarioInput>;

export type OrganizacaoOpcao = {
  id: string;
  name: string;
  slug: string;
};

const ADMIN_ROLES: readonly UserRole[] = ["admin", "developer"];

function requireAdmin() {
  return requireRole(ADMIN_ROLES);
}

function isDeveloper(profile: RoleProfile) {
  return profile.role === "developer";
}

export async function criarUsuario(input: CriarUsuarioInput) {
  const { user: currentUser, profile } = await requireAdmin();
  assertPodeAtribuirRole(profile, input.role);
  const organizationId = getTargetOrganizationId(profile, input.organization_id);
  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.full_name, role: input.role },
  });

  if (error) throw new Error(error.message);
  if (!data.user) throw new Error("Erro ao criar usuário");

  const { error: profileError } = await admin.from("profiles").upsert(
    withOrganizationId(
      {
        id: data.user.id,
        full_name: input.full_name,
        role: input.role,
        avatar_url: input.avatar_url ?? null,
      },
      organizationId,
    ),
  );

  if (profileError) throw new Error(profileError.message);

  await logActivityServer({
    user_id: currentUser.id,
    action: "usuario_criado",
    entity_type: "usuario",
    entity_id: data.user.id,
    description: `criou o usuário ${input.full_name} (${input.role})`,
    organization_id: organizationId,
  });

  return data.user;
}

export async function listarUsuarios(selectedOrganizationId?: string) {
  const { supabase, profile } = await requireAdmin();
  const organizationId = getTargetOrganizationId(profile, selectedOrganizationId);

  let query = supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: false });

  if (isDeveloper(profile) && organizationId) {
    query = query.or(`organization_id.eq.${organizationId},role.eq.developer`);
  } else if (organizationId) {
    query = query.eq("organization_id", organizationId);
  }

  const { data, error } = await query;

  if (error) throw new Error(error.message);
  return data;
}

export async function excluirUsuario(id: string) {
  const { user, profile } = await requireAdmin();
  if (user.id === id) throw new Error("Você não pode excluir sua própria conta");

  const admin = createAdminClient();
  await assertUsuarioNaMesmaOrganizacao(admin, id, profile);

  const { error } = await admin.auth.admin.deleteUser(id);
  if (error) throw new Error(error.message);
}

export async function atualizarUsuario(id: string, input: AtualizarUsuarioInput) {
  const { profile } = await requireAdmin();
  const admin = createAdminClient();
  await assertUsuarioNaMesmaOrganizacao(admin, id, profile);
  if (input.role) assertPodeAtribuirRole(profile, input.role);

  if (input.email || input.password) {
    const { error } = await admin.auth.admin.updateUserById(id, {
      email: input.email || undefined,
      password: input.password || undefined,
    });
    if (error) throw new Error(error.message);
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({
      full_name: input.full_name,
      role: input.role,
      organization_id: getTargetOrganizationId(profile, input.organization_id),
      avatar_url: input.avatar_url,
    })
    .eq("id", id);

  if (profileError) throw new Error(profileError.message);
}

export async function listarOrganizacoes(): Promise<OrganizacaoOpcao[]> {
  const { profile } = await requireAdmin();
  if (!isDeveloper(profile)) return [];

  const { data, error } = await createAdminClient()
    .from("organizations")
    .select("id, name, slug")
    .order("name");

  if (error) {
    if (isMissingTable(error)) return [];
    throw new Error(error.message);
  }

  return data ?? [];
}

async function assertUsuarioNaMesmaOrganizacao(
  admin: AdminClient,
  userId: string,
  adminProfile: RoleProfile,
) {
  const organizationId = getOrganizationIdFromRecord(adminProfile);
  if (isDeveloper(adminProfile) || !organizationId) return;

  const { data, error } = await admin
    .from("profiles")
    .select("organization_id")
    .eq("id", userId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  if (getOrganizationIdFromRecord(data) !== organizationId) {
    throw new Error("Usuário não pertence à sua organização");
  }
}

function assertPodeAtribuirRole(profile: RoleProfile, role: UserRole) {
  if (role === "developer" && !isDeveloper(profile)) {
    throw new Error("Apenas desenvolvedores podem atribuir esse nível de acesso");
  }
}

/** Desenvolvedores escolhem a organização; os demais ficam presos à própria. */
function getTargetOrganizationId(
  profile: RoleProfile,
  requestedOrganizationId?: string,
) {
  if (isDeveloper(profile)) {
    return requestedOrganizationId || getOrganizationIdFromRecord(profile);
  }

  return getOrganizationIdFromRecord(profile);
}
