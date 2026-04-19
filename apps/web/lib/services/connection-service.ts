import { connectionInputSchema } from "@pipeline/types";

import { decryptJson, encryptJson } from "@/lib/encryption";
import { connectionRepository } from "@/lib/repositories/connection-repository";
import { testConnection } from "@/lib/worker-client";

export const connectionService = {
  async list(userId: string) {
    const connections = await connectionRepository.listByUser(userId);
    return connections.map((connection) => ({
      ...connection,
      encryptedConfig: undefined
    }));
  },

  async create(userId: string, input: unknown) {
    const parsed = connectionInputSchema.parse(input);
    return connectionRepository.create({
      userId,
      type: parsed.type,
      name: parsed.name,
      encryptedConfig: encryptJson(parsed.config)
    });
  },

  async update(userId: string, connectionId: string, input: unknown) {
    const parsed = connectionInputSchema.parse(input);
    return connectionRepository.update(connectionId, userId, {
      type: parsed.type,
      name: parsed.name,
      encryptedConfig: encryptJson(parsed.config)
    });
  },

  async test(input: unknown) {
    const parsed = connectionInputSchema.parse(input);
    return testConnection({
      type: parsed.type,
      config: parsed.config
    });
  },

  async getDecrypted(userId: string, connectionId: string) {
    const connection = await connectionRepository.findById(connectionId, userId);
    if (!connection) {
      throw new Error("Connection not found.");
    }

    return {
      ...connection,
      config: decryptJson(connection.encryptedConfig)
    };
  }
};
