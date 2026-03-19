import { z } from "zod";

export const createOrganizationSchema = z.object({
  name: z.string().min(2),
  website: z.string().url().optional(),
  industry: z.string().optional(),
  size: z.string().optional(),
});

export const createContactSchema = z.object({
  organizationId: z.string().optional(),
  firstName: z.string().min(1),
  lastName: z.string().optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  title: z.string().optional(),
  tags: z.array(z.string()).default([]),
});

export const createDealSchema = z.object({
  pipelineId: z.string(),
  stageId: z.string(),
  organizationId: z.string().optional(),
  title: z.string().min(3),
  valueCents: z.number().int().nonnegative().optional(),
  expectedCloseAt: z.string().datetime().optional(),
  tags: z.array(z.string()).default([]),
});

export const createProjectSchema = z.object({
  clientId: z.string(),
  name: z.string().min(3),
  description: z.string().optional(),
  startDate: z.string().datetime().optional(),
  dueDate: z.string().datetime().optional(),
  tags: z.array(z.string()).default([]),
});

export const createTaskSchema = z.object({
  projectId: z.string().optional(),
  title: z.string().min(3),
  description: z.string().optional(),
  dueDate: z.string().datetime().optional(),
  assigneeId: z.string().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).default("MEDIUM"),
});

export const updateTaskSchema = z.object({
  status: z.enum(["TODO", "IN_PROGRESS", "BLOCKED", "REVIEW", "DONE", "CANCELLED"]).optional(),
  assigneeId: z.string().nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"]).optional(),
});

export const createTicketSchema = z.object({
  clientId: z.string().optional(),
  projectId: z.string().optional(),
  taskId: z.string().optional(),
  title: z.string().min(3),
  description: z.string().optional(),
  urgency: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]).default("MEDIUM"),
});

export const createTicketCommentSchema = z.object({
  body: z.string().min(1),
});

export const createChannelSchema = z.object({
  name: z.string().min(2),
  projectId: z.string().optional(),
  ticketId: z.string().optional(),
  isPrivate: z.boolean().optional(),
});

export const createMessageSchema = z.object({
  channelId: z.string(),
  body: z.string().min(1),
  type: z.enum(["TEXT", "SYSTEM", "AI"]).default("TEXT"),
});
