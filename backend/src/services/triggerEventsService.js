import Anthropic from '@anthropic-ai/sdk';
import axios from 'axios';
import { config } from '../config/index.js';

const anthropic = new Anthropic({ apiKey: config.claudeApiKey });

export async function analyzeTriggerEvents({ region, domain, timeframe }) {
  try {
    console.log('Analyzing trigger events:', { region, domain, timeframe });

    // Construct search queries
    const queries = constructQueries(region, domain, timeframe);

    // Execute parallel searches
    const searchResults = await executeSearches(queries);

    // Extract and categorize events using Claude
    const analysisResult = await extractEvents(searchResults, region, domain);

    return analysisResult;
  } catch (error) {
    console.error('Error analyzing trigger events:', error);
    throw new Error('Failed to analyze trigger events');
  }
}

function constructQueries(region, domain, timeframe) {
  const domains = domain.split(',').map(d => d.trim());
  const queries = [];

  domains.forEach(dom => {
    queries.push(
      `${dom} companies funding India ${timeframe}`,
      `${dom} company expansion India ${timeframe}`,
      `${dom} new product launch India ${timeframe}`,
      `${dom} hiring India ${timeframe}`
    );
  });

  // Add region-specific queries if not "All India"
  if (region !== 'India' && region !== 'All India') {
    queries.push(`tech companies ${region} expansion ${timeframe}`);
  }

  return queries;
}

async function executeSearches(queries) {
  console.log(`Executing ${queries.length} search queries...`);

  const searchPromises = queries.map(async (query) => {
    try {
      const response = await axios.post('https://api.tavily.com/search', {
        api_key: config.tavilyApiKey,
        query,
        search_depth: 'basic',
        max_results: 5,
        days: 90
      }, {
        timeout: 10000
      });

      return {
        query,
        results: response.data.results || []
      };
    } catch (error) {
      console.error(`Search failed for query: ${query}`, error.message);
      return { query, results: [] };
    }
  });

  const results = await Promise.all(searchPromises);
  return results.filter(r => r.results.length > 0);
}

async function extractEvents(searchResults, region, domain) {
  const prompt = `Analyze these business news articles and identify trigger events that signal hiring opportunities for placement coordinators in India.

Region: ${region}
Domains: ${domain}
Search Results: ${JSON.stringify(searchResults)}

Extract trigger events and return a JSON object with this structure:
{
  "summary": {
    "totalEvents": <number>,
    "fundingEvents": <number>,
    "expansionEvents": <number>,
    "productLaunches": <number>,
    "estimatedJobs": <number>
  },
  "events": [
    {
      "id": "<unique_id>",
      "company": "<company_name>",
      "eventType": "funding|expansion|product|strategic",
      "description": "<detailed description with hiring signals>",
      "date": "<YYYY-MM-DD>",
      "hiringProbability": <0-100>,
      "relevantPrograms": ["program1", "program2"],
      "estimatedPositions": <number>,
      "fundingAmount": "<string if funding>",
      "location": "<city>",
      "source": "<news_source>"
    }
  ],
  "curriculumInsights": [
    {
      "program": "<program_name>",
      "suggestedSkills": ["skill1", "skill2"],
      "reasoning": "<why these skills>"
    }
  ],
  "trends": ["trend1", "trend2", "trend3"]
}

Focus on:
1. Company expansions (new offices, teams, R&D centers)
2. Funding rounds (Series A/B/C with hiring plans)
3. Product launches (indicating team building needs)
4. Strategic partnerships or acquisitions

For each event:
- Calculate hiring probability based on expansion scale, funding amount, growth signals
- Identify relevant programs (Computer Science, Data Science, MBA, etc.)
- Estimate positions based on expansion scope
- Extract actionable insights for placement coordinators

Return ONLY valid JSON, no additional text.`;

  const message = await anthropic.messages.create({
    model: config.claudeModel,
    max_tokens: 8000,
    messages: [{
      role: 'user',
      content: prompt
    }]
  });

  const responseText = message.content[0].text;

  // Extract JSON from response
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }

  throw new Error('Failed to parse trigger events from Claude');
}
