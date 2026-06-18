import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";

export async function POST(req: Request) {
  try {
    const { zoouId, nome } = await req.json();

    if (!zoouId || !nome) {
      return NextResponse.json(
        { error: "Dados incompletos" },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "brl",
            product_data: {
              name: `Zoação de ${nome}`,
              description: "Zoação completa + imagem para compartilhar",
            },
            unit_amount: 990, // R$ 9,90
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${process.env.NEXT_PUBLIC_URL}/zoou/${zoouId}?paid=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_URL}/zoou/${zoouId}`,
      metadata: { zoouId },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error("Erro ao criar checkout:", error);
    return NextResponse.json(
      { error: "Falha ao criar pagamento" },
      { status: 500 }
    );
  }
}
