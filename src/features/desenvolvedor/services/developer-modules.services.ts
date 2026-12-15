"use server";

import { requireRole } from "@/shared/lib/auth/require-role";
import { createAdminClient } from "@/shared/lib/supabase/admin";
import { throwSupabaseError } from "@/shared/lib/supabase/errors";
import type { ClinicalModule, Organization, OrganizationModule } from "@/shared/types";

export type DeveloperModulesData = {
  organizations: Pick<Organization, "id" | "name" | "slug" | "status">[];
  clinicalModules: Pick<
    ClinicalModule,
    "id" | "name" | "specialty" | "description" | "status"
  >[];
  organizationModules: Pick<
    OrganizationModule,
    "organization_id" | "module_id" | "status" | "enabled_at"
  >[];
};

type AtualizarModuloInput = {
  organization_id: string;
  module_id: string;
  enabled: boolean;
};

export type CriarOrganizacaoInput = {
  name: string;
  slug: string;
};

export type AtualizarOrganizacaoInput = {
  id: string;
  name: string;
  slug: string;
  status: "active" | "inactive";
};

export type CriarModuloClinicoInput = {
  id: string;
  name: string;
  specialty: string;
  description?: string;
};

const ORGANIZACAO_DUPLICADA = "Já existe uma organização com esse identificador";

async function requireDeveloper() {
  await requireRole(["developer"], "Apenas desenvolvedores podem gerenciar licenças");
  return createAdminClient();
}

function normalizarOrganizacao(input: CriarOrganizacaoInput) {
  const name = input.name.trim();
  const slug = input.slug.trim().toLowerCase();

  if (!name) throw new Error("Informe o nome da organização");
  if (!slug) throw new Error("Informe o identificador da organização");

  return { name, slug };
}

export async function listarModulosPorOrganizacao(): Promise<DeveloperModulesData> {
  const admin = await requireDeveloper();

  const [organizationsResult, modulesResult, organizationModulesResult] =
    await Promise.all([
      admin
        .from("organizations")
        .select("id, name, slug, status")
        .order("name", { ascending: true }),
      admin
        .from("clinical_modules")
        .select("id, name, specialty, description, status")
        .order("name", { ascending: true }),
      admin
        .from("organization_modules")
        .select("organization_id, module_id, status, enabled_at")
        .order("enabled_at", { ascending: true }),
    ]);

  for (const { error } of [
    organizationsResult,
    modulesResult,
    organizationModulesResult,
  ]) {
    if (error) throwSupabaseError(error);
  }

  return {
    organizations: organizationsResult.data ?? [],
    clinicalModules: modulesResult.data ?? [],
    organizationModules: organizationModulesResult.data ?? [],
  };
}

export async function atualizarModuloDaOrganizacao(input: AtualizarModuloInput) {
  const admin = await requireDeveloper();

  if (input.enabled) {
    const { error } = await admin.from("organization_modules").upsert(
      {
        organization_id: input.organization_id,
        module_id: input.module_id,
        status: "active",
        enabled_at: new Date().toISOString(),
      },
      { onConflict: "organization_id,module_id" },
    );

    if (error) throw new Error(error.message);
    return;
  }

  const { error } = await admin
    .from("organization_modules")
    .update({ status: "inactive" })
    .eq("organization_id", input.organization_id)
    .eq("module_id", input.module_id);

  if (error) throw new Error(error.message);
}

export async function criarOrganizacao(input: CriarOrganizacaoInput) {
  const admin = await requireDeveloper();

  const { data, error } = await admin
    .from("organizations")
    .insert({ ...normalizarOrganizacao(input), status: "active" })
    .select("id")
    .single();

  if (error) throwSupabaseError(error, { uniqueViolation: ORGANIZACAO_DUPLICADA });

  return data.id as string;
}

export async function atualizarOrganizacao(input: AtualizarOrganizacaoInput) {
  const admin = await requireDeveloper();

  if (!input.id) throw new Error("Organização inválida");

  const { error } = await admin
    .from("organizations")
    .update({ ...normalizarOrganizacao(input), status: input.status })
    .eq("id", input.id);

  if (error) throwSupabaseError(error, { uniqueViolation: ORGANIZACAO_DUPLICADA });
}

export async function criarModuloClinico(input: CriarModuloClinicoInput) {
  const admin = await requireDeveloper();

  const id = input.id.trim().toLowerCase();
  const name = input.name.trim();
  const specialty = input.specialty.trim();
  const description = input.description?.trim() || null;

  if (!id) throw new Error("Informe o identificador do módulo");
  if (!name) throw new Error("Informe o nome do módulo");
  if (!specialty) throw new Error("Informe a especialidade");

  const { error } = await admin.from("clinical_modules").insert({
    id,
    name,
    specialty,
    description,
    status: "active",
  });

  if (error) {
    throwSupabaseError(error, {
      uniqueViolation: "Já existe um módulo com esse identificador",
    });
  }
}
