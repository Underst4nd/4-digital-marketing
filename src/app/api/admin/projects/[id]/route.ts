import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import {
  handleAdminDelete,
  parseValidatedBody,
  requireAdminAndClient,
} from "@/lib/api/admin-crud";
import { syncProjectTechnologies } from "@/lib/api/project-tech";
import { projectSchema, recordIdSchema } from "@/lib/validations/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const { supabase, errorResponse } = await requireAdminAndClient();
  if (errorResponse || !supabase) return errorResponse!;

  const idCheck = recordIdSchema.safeParse(id);
  if (!idCheck.success) {
    return NextResponse.json({ error: "Invalid project ID." }, { status: 400 });
  }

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
    .update(projectFields)
    .eq("id", idCheck.data)
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update project." },
      { status: 500 }
    );
  }

  await syncProjectTechnologies(supabase, data.id, tech_names);
  revalidatePath("/");

  return NextResponse.json({ data: { ...data, tech_names } }, { status: 200 });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  return handleAdminDelete("projects", id);
}
