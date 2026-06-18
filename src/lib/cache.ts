import { Redis } from "@upstash/redis";

const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.UPSTASH_REDIS_REST_TOKEN!,
});

export interface ZoouData {
  id: string;
  zoou: string;
  nome: string;
  categoria: string;
  isPaid: boolean;
  createdAt: number;
}

const CACHE_TTL = 3600; // 1 hora em segundos

export async function getCachedZoou(
  id: string
): Promise<ZoouData | null> {
  try {
    const data = await redis.get<ZoouData>(`zoou:${id}`);
    return data;
  } catch (error) {
    console.error("Erro ao buscar zoou no cache:", error);
    return null;
  }
}

export async function setCachedZoou(
  id: string,
  data: ZoouData
): Promise<void> {
  try {
    await redis.set(`zoou:${id}`, data, { ex: CACHE_TTL });
  } catch (error) {
    console.error("Erro ao salvar zoou no cache:", error);
  }
}

export async function markAsPaid(id: string): Promise<void> {
  try {
    const data = await redis.get<ZoouData>(`zoou:${id}`);
    if (data) {
      data.isPaid = true;
      await redis.set(`zoou:${id}`, data, { ex: CACHE_TTL });
    }
  } catch (error) {
    console.error("Erro ao marcar como pago:", error);
  }
}
