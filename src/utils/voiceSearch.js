const VOICE_PREFIX_PATTERNS = [
  /^(?:hey|hi|hello|ok|okay|yo)\b[,\s]*/i,
  /^(?:um|uh|er)\b[,\s]*/i,
  /^please\s+/i,
  /^(?:what(?:'s|’s| is|s)?\s+(?:the\s+)?weather(?:\s+like)?|how(?:'s|’s| is)\s+(?:the\s+)?weather)\s+(?:in|for|at)\s+/i,
  /^(?:show|tell|give|get|find|search|look\s+up|locate)(?:\s+me)?\s+(?:the\s+)?(?:current\s+)?(?:weather|forecast)(?:\s+like)?\s+(?:in|for|at)?\s*/i,
  /^(?:the\s+)?(?:current\s+)?(?:weather|forecast)(?:\s+like)?\s+(?:in|for|at)\s+/i,
  /^(?:weather|forecast)(?:\s+|$)/i,
  /^(?:show|take)\s+me\s+/i,
  /^(?:find|search|look\s+(?:for|up)|locate)\s+(?:for\s+)?/i,
  /^(?:in|for|at)\s+/i,
];

const VOICE_SUFFIX_PATTERNS = [
  /\s+(?:weather|forecast)$/i,
  /\s+(?:right\s+now|today|currently)$/i,
  /\s+please$/i,
];

const WRAPPING_QUOTES = /^["'“”‘’]+|["'“”‘’]+$/g;
const TRAILING_PUNCTUATION = /[.,!?;:]+$/;

/**
 * Return the browser's SpeechRecognition constructor when available.
 * Chrome/Edge/Safari currently expose it behind the webkit prefix.
 */
export const getSpeechRecognitionConstructor = () => {
  if (typeof window === 'undefined') {
    return null;
  }
  return window.SpeechRecognition || window.webkitSpeechRecognition || null;
};

/**
 * Turn a spoken phrase into a clean city query.
 * Examples: "show weather for New York." → "New York"
 *           "What's the weather in Paris?" → "Paris"
 */
export const cleanVoiceTranscript = (transcript) => {
  if (typeof transcript !== 'string') {
    return '';
  }

  let cleaned = transcript
    .replace(/\s+/g, ' ')
    .trim()
    .replace(WRAPPING_QUOTES, '')
    .replace(TRAILING_PUNCTUATION, '')
    .trim();

  let previous;
  do {
    previous = cleaned;

    for (const pattern of VOICE_PREFIX_PATTERNS) {
      cleaned = cleaned.replace(pattern, '');
    }
    for (const pattern of VOICE_SUFFIX_PATTERNS) {
      cleaned = cleaned.replace(pattern, '');
    }

    cleaned = cleaned
      .replace(WRAPPING_QUOTES, '')
      .replace(TRAILING_PUNCTUATION, '')
      .replace(/\s+/g, ' ')
      .replace(/^[\s,;:.!?]+|[\s,;:.!?]+$/g, '');
  } while (cleaned !== previous);

  return cleaned;
};
