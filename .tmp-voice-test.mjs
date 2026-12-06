import { cleanVoiceTranscript } from './src/utils/voiceSearch.js';

const samples = [
  'weather in London',
  'show weather for New York.',
  "What's the weather in San Francisco?",
  'what is the weather like in Paris',
  "How's the weather in Tokyo",
  'Tell me the weather in Berlin',
  'please show me the weather for Madrid',
  'find weather in Rome',
  'look up the forecast for Lisbon',
  'London weather',
  'Tokyo forecast today',
  'weather',
  'forecast',
  'Weatherford',
  'show me London',
  'search for London',
  'look for London',
  'in London',
  'Athens',
  'Forli',
  'please in London',
  'hello London',
  'um London',
  'London, please',
  'weather in "London"',
  "O'Fallon",
  'Washington, D.C.',
  'St. Louis',
  '  New   York  ',
  '',
  '   ',
  'show weather for',
];

for (const sample of samples) {
  console.log(
    JSON.stringify(sample).padEnd(44),
    '=>',
    JSON.stringify(cleanVoiceTranscript(sample))
  );
}
