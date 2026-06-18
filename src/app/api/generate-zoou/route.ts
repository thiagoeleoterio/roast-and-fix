import { NextResponse } from "next/server";
import { generateZoou } from "@/lib/ai";
import { generateZoouPrompt } from "@/lib/prompts";
import { setCachedZoou } from "@/lib/cache";
import { track } from "@/lib/analytics";

export async function POST(req: Request) {
  try {
    const { nome, categoria, descricao } = await req.json();

    if (!nome || !categoria || !descricao) {
      return NextResponse.json(
        { error: "Preencha todos os campos" },
        { status: 400 }
      );
    }

    if (descricao.length > 300) {
      return NextResponse.json(
        { error: "Descrição muito longa (máximo 300 caracteres)" },
        { status: 400 }
      );
    }

    const userPrompt = generateZoouPrompt(nome, categoria, descricao);
    const zoou = await generateZoou(userPrompt);
    const id = crypto.randomUUID();

    await setCachedZoou(id, {
      id,
      zoou,
      nome,
      categoria,
      isPaid: false,
      createdAt: Date.now(),
    });

    await track("zoou_generated", { id, nome, categoria });

    return NextResponse.json({ zoou, id, nome, categoria });
  } catch (error) {
    console.error("Erro ao gerar zoação:", error);
    return NextResponse.json(
      { error: "Falha ao gerar zoação" },
      { status: 500 }
    );
  }
}
