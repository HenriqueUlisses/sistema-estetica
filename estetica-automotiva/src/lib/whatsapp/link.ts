import { toE164BR } from "@/lib/format/phone";

/**
 * Monta um link wa.me (cliente abre WhatsApp Web/App com mensagem pronta).
 * Retorna null se o telefone for inválido.
 */
export function buildWhatsAppLink(phone: string, message: string): string | null {
  const e164 = toE164BR(phone);
  if (!e164) return null;
  return `https://wa.me/${e164}?text=${encodeURIComponent(message)}`;
}

interface ConfirmacaoInput {
  clienteNome: string;
  servicoNome: string;
  inicio: string; // já formatado para exibição
  empresa: string;
  veiculoPlaca?: string;
}

export function templateConfirmacaoAgendamento(i: ConfirmacaoInput): string {
  const placa = i.veiculoPlaca ? ` (${i.veiculoPlaca})` : "";
  return [
    `Olá, ${i.clienteNome}!`,
    ``,
    `Seu agendamento na *${i.empresa}* está confirmado:`,
    `• Serviço: ${i.servicoNome}${placa}`,
    `• Início: ${i.inicio}`,
    ``,
    `Em caso de imprevisto, responda esta mensagem.`,
    `Obrigado!`,
  ].join("\n");
}
