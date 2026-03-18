import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { createSupabaseAdmin } from "@/lib/supabase/server";
import { z } from "zod";

const profileSchema = z.object({
  display_name: z.string().min(2).max(100),
  bio: z.string().max(500).optional(),
  whatsapp_number: z.string().optional(),
  city_id: z.string().uuid(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = profileSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const supabase = createSupabaseAdmin();

    // Check if profile already exists
    const { data: existing } = await supabase
      .from("seller_profiles")
      .select("id")
      .eq("user_id", session.user.id)
      .single();

    if (existing) {
      return NextResponse.json(
        { error: "Ya tienes un perfil de vendedor" },
        { status: 400 }
      );
    }

    const { error } = await supabase.from("seller_profiles").insert({
      user_id: session.user.id,
      display_name: parsed.data.display_name,
      bio: parsed.data.bio || null,
      whatsapp_number: parsed.data.whatsapp_number || null,
      city_id: parsed.data.city_id,
    });

    if (error) {
      console.error("Create seller profile error:", error);
      return NextResponse.json(
        { error: "Error al crear perfil" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}
