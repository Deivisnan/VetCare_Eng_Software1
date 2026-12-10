import crypto from 'crypto';
import { z } from 'zod';
import { AppError } from '../errors/AppError.js';
import { financialRepository } from '../repositories/financial.repository.js';
import { NotificationLog, Payment } from '../types/index.js';

const paymentSchema = z.object({
  appointmentId: z.string().optional(),
  tutorId: z.string().min(1, 'Selecione o tutor responsável.'),
  animalId: z.string().optional(),
  description: z.string().trim().min(2, 'Informe a descrição do serviço/atendimento.'),
  totalAmount: z.coerce.number().positive('O valor total deve ser maior que zero.'),
  discountAmount: z.coerce.number().min(0).default(0),
  method: z.enum(['PIX', 'Cartão de Crédito', 'Cartão de Débito', 'Dinheiro', 'Boleto']),
  status: z.enum(['Pago', 'Pendente', 'Cancelado']).default('Pago'),
});

const notificationSchema = z.object({
  tutorId: z.string().min(1, 'Selecione o tutor destinatário.'),
  animalId: z.string().optional(),
  type: z.enum(['lembrete_consulta', 'alerta_vacinacao', 'confirmacao_agendamento', 'recibo_pagamento']),
  channel: z.enum(['whatsapp', 'email']),
  title: z.string().trim().min(2, 'Informe o título da notificação.'),
  message: z.string().trim().min(5, 'Informe o conteúdo da mensagem.'),
});

export class FinancialService {
  // Payments
  async getPayments(): Promise<Payment[]> {
    return financialRepository.findAllPayments();
  }

  async createPayment(payload: unknown): Promise<Payment> {
    const data = paymentSchema.parse(payload);
    if (data.discountAmount > data.totalAmount) {
      throw new AppError('O valor do desconto não pode superar o valor total.', 400, 'INVALID_DISCOUNT');
    }

    const finalAmount = Number(Math.max(0, data.totalAmount - data.discountAmount).toFixed(2));
    const receiptNumber = await financialRepository.generateNextReceiptNumber();
    const nowIso = new Date().toISOString();

    return financialRepository.createPayment({
      id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      receiptNumber,
      appointmentId: data.appointmentId,
      tutorId: data.tutorId,
      animalId: data.animalId,
      description: data.description,
      totalAmount: data.totalAmount,
      discountAmount: data.discountAmount,
      finalAmount,
      method: data.method,
      status: data.status,
      paidAt: data.status === 'Pago' ? nowIso : undefined,
      createdAt: nowIso,
    });
  }

  async updatePayment(id: string, payload: unknown): Promise<Payment> {
    const data = paymentSchema.partial().parse(payload);
    const existing = await financialRepository.findPaymentById(id);
    if (!existing) {
      throw new AppError('Lançamento financeiro não encontrado.', 404, 'NOT_FOUND');
    }

    const total = data.totalAmount ?? existing.totalAmount;
    const discount = data.discountAmount ?? existing.discountAmount;
    if (discount > total) {
      throw new AppError('O valor do desconto não pode superar o valor total.', 400, 'INVALID_DISCOUNT');
    }

    const finalAmount = Number(Math.max(0, total - discount).toFixed(2));
    const updated = await financialRepository.updatePayment(id, {
      ...data,
      finalAmount,
    });
    if (!updated) {
      throw new AppError('Lançamento financeiro não encontrado.', 404, 'NOT_FOUND');
    }
    return updated;
  }

  // Notifications
  async getNotifications(): Promise<NotificationLog[]> {
    return financialRepository.findAllNotifications();
  }

  async createNotification(payload: unknown): Promise<NotificationLog> {
    const data = notificationSchema.parse(payload);
    return financialRepository.createNotification({
      id: `not-${crypto.randomUUID().slice(0, 8)}`,
      ...data,
      sentAt: new Date().toISOString(),
      status: 'Enviado',
    });
  }

  // Reports
  async getReportsSummary() {
    return financialRepository.getReportsSummary();
  }
}

export const financialService = new FinancialService();

