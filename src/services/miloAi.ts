export interface SimulatedSensors {
  batteryPercent: number;
  currentRoom: string;
  robotState: string;
  lidar: {
    frontClearMeters: number;
    leftClearMeters: number;
    rightClearMeters: number;
    obstaclesDetected: string[];
  };
  vision: {
    detectedObjects: string[];
    lighting: string;
  };
  audio: {
    ambientDb: number;
    voiceActive: boolean;
  };
}

export interface MiloAiReply {
  ok: boolean;
  reply: string;
  telemetryUsed: SimulatedSensors;
  error?: string;
}

export const buildSimulatedSensors = (
  batteryPercent: number,
  currentRoom: string | null,
  robotState: string
): SimulatedSensors => ({
  batteryPercent,
  currentRoom: currentRoom ?? 'Living Room',
  robotState,
  lidar: {
    frontClearMeters: 2.6,
    leftClearMeters: 1.4,
    rightClearMeters: 1.8,
    obstaclesDetected: ['coffee table at 1.9m front-left'],
  },
  vision: {
    detectedObjects: ['sofa', 'hallway doorway', 'charging dock LED'],
    lighting: 'indoor daylight',
  },
  audio: {
    ambientDb: 38,
    voiceActive: true,
  },
});

export async function queryMiloLlm(
  userCommand: string,
  sensors: SimulatedSensors
): Promise<MiloAiReply> {
  const apiKey = process.env.EXPO_PUBLIC_OPENAI_API_KEY?.trim();

  if (!apiKey) {
    return {
      ok: false,
      reply: '',
      telemetryUsed: sensors,
      error:
        'Missing EXPO_PUBLIC_OPENAI_API_KEY in .env. Add your key to .env and restart Expo to test live LLM replies.',
    };
  }

  const systemPrompt = [
    'You are MILO, an autonomous home assistant robot.',
    'Respond concisely in 1-3 sentences as if your onboard sensors are live.',
    `Simulated Robot Telemetry JSON: ${JSON.stringify(sensors)}`,
  ].join(' ');

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userCommand },
        ],
        max_tokens: 180,
        temperature: 0.4,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const apiErr = data?.error?.message || `OpenAI API error (${response.status})`;
      return {
        ok: false,
        reply: '',
        telemetryUsed: sensors,
        error: apiErr,
      };
    }

    const messageText =
      data?.choices?.[0]?.message?.content?.trim() || 'Command acknowledged by MILO.';

    return {
      ok: true,
      reply: messageText,
      telemetryUsed: sensors,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error contacting LLM service.';
    return {
      ok: false,
      reply: '',
      telemetryUsed: sensors,
      error: msg,
    };
  }
}
