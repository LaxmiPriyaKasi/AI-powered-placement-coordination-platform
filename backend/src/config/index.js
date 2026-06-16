import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '../../../.env') });

export const config = {
  openaiApiKey: process.env.OPENAI_API_KEY,
  claudeApiKey: process.env.CLAUDE_API_KEY,
  tavilyApiKey: process.env.TAVILY_API_KEY,
  port: process.env.PORT || 3000,
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
  pythonServiceUrl: process.env.PYTHON_SERVICE_URL || 'http://localhost:5000',
  claudeModel: 'claude-sonnet-4-5-20250929',
  openaiModel: 'gpt-4.1-mini',
};
