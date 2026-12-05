import { z } from "zod";

export const transcriptItemSchema = z.object({
  role: z
    .enum(["user", "assistant", "USER", "ASSISTANT"])
    .transform((value) => value.toUpperCase() as "USER" | "ASSISTANT"),
  content: z.string().trim().min(1, "Transcript content cannot be empty"),
  createdAt: z.coerce.date().optional(),
});

export const usageSchema = z.object({
  llmInputTokens: z.number().int().nonnegative().default(0),
  llmOutputTokens: z.number().int().nonnegative().default(0),
  ttsCharacters: z.number().int().nonnegative().default(0),
  sttAudioSeconds: z.number().nonnegative().default(0),
});

export const saveAgentSessionSchema = z
  .object({
    roomName: z.string().trim().min(1, "roomName is required"),
    clientId: z.uuid(),
    appointmentId: z.uuid().nullable().optional(),
    startedAt: z.coerce.date(),
    endedAt: z.coerce.date().nullable().optional(),
    durationSeconds: z
      .number()
      .nonnegative()
      .transform((value) => Math.round(value))
      .nullable()
      .optional(),
    transcript: z.array(transcriptItemSchema).default([]),
    usage: usageSchema.default({
      llmInputTokens: 0,
      llmOutputTokens: 0,
      ttsCharacters: 0,
      sttAudioSeconds: 0,
    }),
    estimatedCostUsd: z.number().nonnegative().default(0),
  })
  .refine((data) => !data.endedAt || data.endedAt >= data.startedAt, {
    message: "endedAt must be greater than or equal to startedAt",
    path: ["endedAt"],
  });

export type TranscriptItemInput = z.infer<typeof transcriptItemSchema>;
export type UsageInput = z.infer<typeof usageSchema>;
export type SaveAgentSessionInput = z.infer<typeof saveAgentSessionSchema>;
