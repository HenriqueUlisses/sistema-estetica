/**
 * Regras do programa de fidelidade.
 *
 * Regra padrão (configurável por tenant em `fidelidade_programas`):
 *   A cada N serviços contáveis (`servicos.conta_fidelidade = true`),
 *   o (N+1)º serviço da mesma categoria recebe `desconto_pct` de desconto.
 *
 * Esta camada é PURA — sem acesso ao banco — para facilitar testes
 * e reaproveitamento entre actions/queries.
 */

export interface ProgramaFidelidade {
  servicos_para_recompensa: number; // N
  desconto_pct: number;             // % aplicado quando há recompensa disponível
}

export interface SaldoFidelidade {
  pontos: number;
  recompensas_disponiveis: number;
}

export interface ResultadoAcumulo {
  novosPontos: number;
  recompensasGanhas: number;
  saldoFinal: SaldoFidelidade;
}

/**
 * Acumula `quantidade` serviços ao saldo e converte automaticamente em
 * recompensas sempre que atinge o múltiplo de N.
 */
export function acumular(
  saldo: SaldoFidelidade,
  programa: ProgramaFidelidade,
  quantidade = 1,
): ResultadoAcumulo {
  if (quantidade <= 0) {
    return { novosPontos: 0, recompensasGanhas: 0, saldoFinal: saldo };
  }
  const pontosTotal = saldo.pontos + quantidade;
  const recompensasGanhas = Math.floor(pontosTotal / programa.servicos_para_recompensa);
  const pontosRestantes = pontosTotal % programa.servicos_para_recompensa;
  return {
    novosPontos: quantidade,
    recompensasGanhas,
    saldoFinal: {
      pontos: pontosRestantes,
      recompensas_disponiveis: saldo.recompensas_disponiveis + recompensasGanhas,
    },
  };
}

export interface ResultadoResgate {
  resgatado: boolean;
  descontoPct: number;
  saldoFinal: SaldoFidelidade;
}

/** Resgata 1 recompensa (se houver) e retorna o desconto a aplicar. */
export function resgatar(
  saldo: SaldoFidelidade,
  programa: ProgramaFidelidade,
): ResultadoResgate {
  if (saldo.recompensas_disponiveis <= 0) {
    return { resgatado: false, descontoPct: 0, saldoFinal: saldo };
  }
  return {
    resgatado: true,
    descontoPct: programa.desconto_pct,
    saldoFinal: {
      pontos: saldo.pontos,
      recompensas_disponiveis: saldo.recompensas_disponiveis - 1,
    },
  };
}

/** Aplica desconto percentual a um valor (clamp 0..100). */
export function aplicarDesconto(valor: number, pct: number): number {
  const p = Math.min(100, Math.max(0, pct));
  return Number((valor * (1 - p / 100)).toFixed(2));
}
