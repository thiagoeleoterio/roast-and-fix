import { NextResponse } from "next/server";
import { getCachedZoou } from "@/lib/cache";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const data = await getCachedZoou(id);

    if (!data) {
      return NextResponse.json(
        { error: "Zoação não encontrada" },
        { status: 404 }
      );
    }

    if (data.isPaid) {
      return NextResponse.json(data);
    }

    const firstParagraph = data.zoou.split("\n\n")[0] || data.zoou.slice(0, 200);

    return NextResponse.json({
      id: data.id,
      zoou: firstParagraph + "...",
      nome: data.nome,
      categoria: data.categoria,
      isPaid: false,
    });
  } catch (error) {
    console.error("Erro ao buscar zoação:", error);
    return NextResponse.json(
      { error: "Falha ao buscar zoação" },
      { status: 500 }
    );
  }
}
