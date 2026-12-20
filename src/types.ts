export interface Env {
  AI: {
    run: (
      model: string,
      inputs: Record<string, unknown>
    ) => Promise<unknown>;
  };

  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

export type ChatRole = "system" | "user" | "assistant";

export type ChatContentPart =
  | {
      type: "text";
      text: string;
    }
  | {
      type: "image_url";
      image_url: {
        url: string;
      };
    };

export interface ChatMessage {
  role: ChatRole;
  content: string | ChatContentPart[];
}

export interface UserProfile {
  name?: string;
  language?: string;
}

export interface IncomingAttachment {
  name: string;
  type: string;
  size: number;
  kind: "text" | "image" | "binary";
  text?: string;
  dataUrl?: string;
}

export interface ChatRequest {
  messages: Array<{
    role: "user" | "assistant";
    content: string;
  }>;

  profile?: UserProfile;
  attachments?: IncomingAttachment[];
}
