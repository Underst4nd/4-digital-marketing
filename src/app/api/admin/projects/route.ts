import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { parseValidatedBody, requireAdminAndClient } from "@/lib/api/admin-crud";
import { syncProjectTechnologies } from "@/lib/api/project-tech";
import { projectSchema } from "@/lib/validations/admin";

export async function GET() {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      *,
      project_technologies(
        display_order,
        technologies(name)
      )
    `
    )
    .order("display_order", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const normalized = (data ?? []).map((row) => {
    const joined = (row.project_technologies ?? []) as Array<{
      display_order: number;
      technologies: { name: string } | Array<{ name: string }> | null;
    }>;
    const tech_names = joined
      .sort((a, b) => a.display_order - b.display_order)
      .map((j) =>
        Array.isArray(j.technologies)
          ? j.technologies[0]?.name
          : j.technologies?.name
      )
      .filter((n): n is string => Boolean(n));

    return {
      ...row,
      tech_names,
    };
  });

  return NextResponse.json({ data: normalized }, { status: 200 });
}

export async function POST(request: Request) {
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const parsed = await parseValidatedBody(request, projectSchema);
  if (parsed.errorResponse || !parsed.data) return parsed.errorResponse!;

  const { tech_names, ...projectFields } = parsed.data;

  const { data: category, error: categoryError } = await supabase
    .from("project_categories")
    .select("id")
    .eq("id", projectFields.category_id)
    .maybeSingle();
  if (categoryError) {
    return NextResponse.json(
      { error: "Failed to validate the project category." },
      { status: 500 }
    );
  }
  if (!category) {
    return NextResponse.json(
      { error: "Valid project category is required." },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("projects")
    .insert(projectFields)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create project." },
      { status: 500 }
    );
  }

  await syncProjectTechnologies(supabase, data.id, tech_names);
  revalidatePath("/");

  return NextResponse.json({ data: { ...data, tech_names } }, { status: 201 });
}
