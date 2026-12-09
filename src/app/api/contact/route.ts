import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const contactSchema = z.object({
  name: z.string().min(2, "Please enter your name.").max(120),
  email: z.string().email("Please provide a valid email address."),
  organisation: z.string().max(150).optional(),
  category: z.string().min(2).max(80),
  message: z.string().min(10, "Please provide a brief message.").max(2500),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid inquiry data." },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    // Record into audit_logs if user is authenticated; otherwise validate cleanly
    if (user) {
      await supabase.from("audit_logs").insert({
        actor_user_id: user.id,
        action: "contact_inquiry_submitted",
        entity_type: "contact",
        metadata: parsed.data,
      });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to process request." },
      { status: 500 }
    );
  }
}
