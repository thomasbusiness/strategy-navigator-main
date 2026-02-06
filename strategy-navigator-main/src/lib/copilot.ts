// Microsoft Copilot API integration
// API key is stored in localStorage for configuration

const COPILOT_KEY_STORAGE = 'copilot-api-key';
const COPILOT_ENDPOINT_STORAGE = 'copilot-endpoint';

export interface CopilotConfig {
  apiKey: string;
  endpoint: string;
}

export interface CopilotMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const getCopilotConfig = (): CopilotConfig | null => {
  const apiKey = localStorage.getItem(COPILOT_KEY_STORAGE);
  const endpoint = localStorage.getItem(COPILOT_ENDPOINT_STORAGE);
  
  if (!apiKey || !endpoint) return null;
  return { apiKey, endpoint };
};

export const saveCopilotConfig = (config: CopilotConfig): void => {
  localStorage.setItem(COPILOT_KEY_STORAGE, config.apiKey);
  localStorage.setItem(COPILOT_ENDPOINT_STORAGE, config.endpoint);
};

export const clearCopilotConfig = (): void => {
  localStorage.removeItem(COPILOT_KEY_STORAGE);
  localStorage.removeItem(COPILOT_ENDPOINT_STORAGE);
};

export const isCopilotConfigured = (): boolean => {
  return getCopilotConfig() !== null;
};

export const sendCopilotMessage = async (
  messages: CopilotMessage[],
  systemPrompt?: string
): Promise<string> => {
  const config = getCopilotConfig();
  
  if (!config) {
    throw new Error('Copilot is not configured. Please add your API key in settings.');
  }

  const allMessages: CopilotMessage[] = systemPrompt 
    ? [{ role: 'system', content: systemPrompt }, ...messages]
    : messages;

  try {
    const response = await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': config.apiKey,
      },
      body: JSON.stringify({
        messages: allMessages,
        max_tokens: 1000,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Copilot API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content || 'No response from Copilot';
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error('Failed to communicate with Copilot');
  }
};
