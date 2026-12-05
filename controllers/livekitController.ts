import { AccessToken } from "livekit-server-sdk";
import { Request, Response } from "express";
import { z } from "zod";
import prisma from "../lib/prisma";
import { saveAgentSessionSchema } from "../schemas/liveKitSchema";

export const createLiveKitToken = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Invalid user id" });
    }

    const roomName = `booking-${crypto.randomUUID()}`;

    const token = new AccessToken(
      process.env.LIVEKIT_API_KEY!,
      process.env.LIVEKIT_API_SECRET!,
      {
        identity: `user-${userId}`,
        ttl: "15m",
      },
    );

    token.addGrant({
      roomJoin: true,
      room: roomName,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
    });

    const jwt = await token.toJwt();

    return res.status(200).json({
      token: jwt,
      serverUrl: process.env.LIVEKIT_URL,
      roomName,
    });
  } catch {
    return res.status(500).json({
      message: "Erro ao gerar token LiveKit",
    });
  }
};

export const saveAgentSession = async (req: Request, res: Response) => {
  try {
    const parsed = saveAgentSessionSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        error: "Invalid payload",
        details: z.treeifyError(parsed.error),
      });
    }

    const {
      roomName,
      clientId,
      appointmentId,
      startedAt,
      endedAt,
      durationSeconds,
      transcript,
      usage,
      estimatedCostUsd,
    } = parsed.data;

    const session = await prisma.agentSession.create({
      data: {
        roomName,
        clientId,
        appointmentId: appointmentId ?? undefined,
        startedAt,
        endedAt,
        durationSeconds,
        llmInputTokens: usage.llmInputTokens,
        llmOutputTokens: usage.llmOutputTokens,
        ttsCharacters: usage.ttsCharacters,
        sttAudioSeconds: usage.sttAudioSeconds,
        estimatedCostUsd,
        transcripts: {
          create: transcript.map((item) => ({
            role: item.role,
            content: item.content,
            ...(item.createdAt ? { createdAt: item.createdAt } : {}),
          })),
        },
      },
      include: {
        transcripts: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    return res.status(201).json(session);
  } catch (err: unknown) {
    const prismaError = err as { code?: string };
    if (prismaError?.code === "P2002") {
      return res.status(409).json({
        error:
          "Agent session with this roomName or appointmentId already exists",
      });
    }
    if (prismaError?.code === "P2003") {
      return res.status(404).json({
        error: "Referenced client or appointment not found",
      });
    }
    return res.status(500).json({
      error: "Failed to save agent session",
    });
  }
};
