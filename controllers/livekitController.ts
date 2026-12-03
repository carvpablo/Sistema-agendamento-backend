import { AccessToken } from "livekit-server-sdk";
import { Request, Response } from "express";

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
  } catch (error) {
    return res.status(500).json({
      message: "Erro ao gerar token LiveKit",
    });
  }
};
