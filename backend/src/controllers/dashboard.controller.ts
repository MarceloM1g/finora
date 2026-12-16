import type { Request, Response } from "express";
import { prisma } from "../lib/prisma.js";

export async function getDashboardSummary(req: Request, res: Response) {
  try {
    const { month, year } = req.query;

    if (typeof month !== "string" || typeof year !== "string") {
      return res.status(400).json({
        error: "Formato inválido",
      });
    }

    const monthNum = Number(month);
    const yearNum = Number(year);

    if (Number.isNaN(monthNum) || Number.isNaN(yearNum)) {
      return res.status(400).json({
        error: "Formato precisa ser um Número",
      });
    }

    if (!Number.isInteger(monthNum) || !Number.isInteger(yearNum)) {
      return res.status(400).json({
        error: "Os Números precisam ser inteiros",
      });
    }

    if (!(monthNum >= 1 && monthNum <= 12)) {
      return res.status(400).json({
        error: "Mês Inválido",
      });
    }

    if (!(yearNum > 0)) {
      return res.status(400).json({
        error: "Ano Inválido",
      });
    }

    /*     const startDate = new Date(yearNum, monthNum - 1, 1);
    const endDate = new Date(yearNum, monthNum, 1); */

    const startDate = new Date(Date.UTC(yearNum, monthNum - 1, 1, 3));
    const endDate = new Date(Date.UTC(yearNum, monthNum, 1, 3));

    const result = await prisma.payment.aggregate({
      where: {
        userId: req.user.id,
        status: "FINALIZED",
        finalizedAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      _count: {
        _all: true,
      },

      _sum: {
        amount: true,
      },
    });

    return res.status(200).json({
      finalizedPaymentsCount: result._count._all,
      finalizedPaymentsTotal: result._sum.amount?.toString() ?? "0",
    });
  } catch (error) {
    console.error("Erro ao buscar total de OS Finalizada ", error);

    return res.status(500).json({
      error: "Erro ao buscar total de OS Finalizada",
    });
  }
}
