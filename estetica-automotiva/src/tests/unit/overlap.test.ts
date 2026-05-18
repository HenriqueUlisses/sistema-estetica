import { describe, it, expect } from "vitest";
import { findConflict, intervalsOverlap } from "@/features/agendamentos/overlap";

const D = (s: string) => new Date(s);

describe("intervalsOverlap (intervalo meia-aberto)", () => {
  it("não considera conflito quando A termina exatamente onde B começa", () => {
    const a = { inicio: D("2026-05-18T08:00:00Z"), fim: D("2026-05-18T09:00:00Z") };
    const b = { inicio: D("2026-05-18T09:00:00Z"), fim: D("2026-05-18T10:00:00Z") };
    expect(intervalsOverlap(a, b)).toBe(false);
  });

  it("detecta sobreposição parcial", () => {
    const a = { inicio: D("2026-05-18T08:00:00Z"), fim: D("2026-05-18T10:00:00Z") };
    const b = { inicio: D("2026-05-18T09:00:00Z"), fim: D("2026-05-18T11:00:00Z") };
    expect(intervalsOverlap(a, b)).toBe(true);
  });

  it("detecta contenção total", () => {
    const a = { inicio: D("2026-05-18T08:00:00Z"), fim: D("2026-05-18T12:00:00Z") };
    const b = { inicio: D("2026-05-18T09:00:00Z"), fim: D("2026-05-18T10:00:00Z") };
    expect(intervalsOverlap(a, b)).toBe(true);
  });
});

describe("findConflict", () => {
  const polimento3h = {
    inicio: D("2026-05-18T08:00:00Z"),
    fim: D("2026-05-18T11:00:00Z"),
    box_id: "box-1",
    funcionario_id: "func-1",
  };

  it("bloqueia agendamento no mesmo box durante polimento de 3h", () => {
    const r = findConflict({
      candidato: {
        inicio: D("2026-05-18T09:30:00Z"),
        fim: D("2026-05-18T10:00:00Z"),
        box_id: "box-1",
        funcionario_id: "func-2",
      },
      existentes: [{ id: "a", status: "agendado", ...polimento3h }],
    });
    expect(r.conflict).toBe(true);
    if (r.conflict) expect(r.reason).toBe("box");
  });

  it("bloqueia mesmo funcionário em box diferente", () => {
    const r = findConflict({
      candidato: {
        inicio: D("2026-05-18T09:30:00Z"),
        fim: D("2026-05-18T10:00:00Z"),
        box_id: "box-2",
        funcionario_id: "func-1",
      },
      existentes: [{ id: "a", status: "agendado", ...polimento3h }],
    });
    expect(r.conflict).toBe(true);
    if (r.conflict) expect(r.reason).toBe("funcionario");
  });

  it("permite agendamento que começa exatamente ao fim do anterior", () => {
    const r = findConflict({
      candidato: {
        inicio: D("2026-05-18T11:00:00Z"),
        fim: D("2026-05-18T12:00:00Z"),
        box_id: "box-1",
        funcionario_id: "func-1",
      },
      existentes: [{ id: "a", status: "agendado", ...polimento3h }],
    });
    expect(r.conflict).toBe(false);
  });

  it("ignora agendamentos cancelados", () => {
    const r = findConflict({
      candidato: {
        inicio: D("2026-05-18T09:00:00Z"),
        fim: D("2026-05-18T10:00:00Z"),
        box_id: "box-1",
        funcionario_id: "func-1",
      },
      existentes: [{ id: "a", status: "cancelado", ...polimento3h }],
    });
    expect(r.conflict).toBe(false);
  });

  it("ignora próprio id (caso de edição)", () => {
    const r = findConflict({
      candidato: {
        inicio: D("2026-05-18T08:30:00Z"),
        fim: D("2026-05-18T10:00:00Z"),
        box_id: "box-1",
        funcionario_id: "func-1",
      },
      existentes: [{ id: "a", status: "agendado", ...polimento3h }],
      ignoreId: "a",
    });
    expect(r.conflict).toBe(false);
  });
});
