import { describe, it, expect } from "vitest";
import { acumular, resgatar, aplicarDesconto } from "@/features/fidelidade/regras";

const programa = { servicos_para_recompensa: 5, desconto_pct: 100 };

describe("fidelidade.acumular", () => {
  it("acumula 1 ponto sem gerar recompensa", () => {
    const r = acumular({ pontos: 0, recompensas_disponiveis: 0 }, programa);
    expect(r.saldoFinal.pontos).toBe(1);
    expect(r.recompensasGanhas).toBe(0);
  });

  it("gera 1 recompensa no 5º serviço", () => {
    const r = acumular({ pontos: 4, recompensas_disponiveis: 0 }, programa);
    expect(r.recompensasGanhas).toBe(1);
    expect(r.saldoFinal.pontos).toBe(0);
    expect(r.saldoFinal.recompensas_disponiveis).toBe(1);
  });

  it("converte lotes maiores corretamente (12 -> 2 recompensas, 2 pontos)", () => {
    const r = acumular({ pontos: 0, recompensas_disponiveis: 0 }, programa, 12);
    expect(r.recompensasGanhas).toBe(2);
    expect(r.saldoFinal.pontos).toBe(2);
  });
});

describe("fidelidade.resgatar", () => {
  it("não resgata quando não há recompensa", () => {
    const r = resgatar({ pontos: 2, recompensas_disponiveis: 0 }, programa);
    expect(r.resgatado).toBe(false);
    expect(r.descontoPct).toBe(0);
  });

  it("resgata e diminui contador", () => {
    const r = resgatar({ pontos: 2, recompensas_disponiveis: 1 }, programa);
    expect(r.resgatado).toBe(true);
    expect(r.descontoPct).toBe(100);
    expect(r.saldoFinal.recompensas_disponiveis).toBe(0);
  });
});

describe("aplicarDesconto", () => {
  it("aplica 100% (lavagem grátis)", () => {
    expect(aplicarDesconto(50, 100)).toBe(0);
  });
  it("aplica 30%", () => {
    expect(aplicarDesconto(100, 30)).toBe(70);
  });
  it("faz clamp em valores fora de 0..100", () => {
    expect(aplicarDesconto(100, 150)).toBe(0);
    expect(aplicarDesconto(100, -10)).toBe(100);
  });
});
