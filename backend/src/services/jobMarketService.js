import Anthropic from '@anthropic-ai/sdk';
import OpenAI from 'openai';
import axios from 'axios';
import { config } from '../config/index.js';
import fs from 'fs';
import csv from 'csv-parser';
import xlsx from 'xlsx';

const anthropic = new Anthropic({ apiKey: config.claudeApiKey });
const openai = new OpenAI({ apiKey: config.openaiApiKey });

export async function generateJobMarketReport(filePath) {
  try {
    // Parse uploaded file
    const programs = await parseFile(filePath);

    // Generate search queries using OpenAI
    const queries = await generateSearchQueries(programs);

    // Execute searches using Tavily
    const searchResults = await executeSearches(queries);

    // Consolidate report using Claude
    const report = await consolidateReport(programs, searchResults);

    return report;
  } catch (error) {
    console.error('Error generating report:', error);
    throw new Error('Failed to generate job market report');
  }
}

async function parseFile(filePath) {
  const ext = filePath.substring(filePath.lastIndexOf('.')).toLowerCase();

  if (ext === '.csv') {
    return parseCSV(filePath);
  } else if (ext === '.xlsx' || ext === '.xls') {
    return parseExcel(filePath);
  }

  throw new Error('Unsupported file format');
}

async function parseCSV(filePath) {
  const programs = [];
  return new Promise((resolve, reject) => {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on('data', (row) => {
        programs.push({
          name: row['Program Name'] || row['program name'] || row['Program'],
          department: row['Department'] || row['department'],
          skills: row['Key Skills'] || row['key skills'] || row['Skills'],
          duration: row['Duration'] || row['duration']
        });
      })
      .on('end', () => resolve(programs))
      .on('error', reject);
  });
}

async function parseExcel(filePath) {
  const workbook = xlsx.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  const data = xlsx.utils.sheet_to_json(sheet);

  return data.map(row => ({
    name: row['Program Name'] || row['program name'] || row['Program'],
    department: row['Department'] || row['department'],
    skills: row['Key Skills'] || row['key skills'] || row['Skills'],
    duration: row['Duration'] || row['duration']
  }));
}

async function generateSearchQueries(programs) {
  const prompt = `Based on these institute programs, generate targeted job market search queries for India in 2026:

Programs: ${JSON.stringify(programs)}

For each program, create 3 search queries covering:
1. Current job openings
2. Hiring trends and market demand
3. Salary benchmarks

Return a JSON array of query objects with format: [{"program": "...", "queries": ["query1", "query2", "query3"]}]`;

  const response = await openai.chat.completions.create({
    model: config.openaiModel,
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' }
  });

  const result = JSON.parse(response.choices[0].message.content);
  return result.programs || [];
}

async function executeSearches(programQueries) {
  const allResults = [];

  for (const programData of programQueries) {
    const programResults = {
      program: programData.program,
      searchResults: []
    };

    for (const query of programData.queries) {
      try {
        const response = await axios.post('https://api.tavily.com/search', {
          api_key: config.tavilyApiKey,
          query: query,
          search_depth: 'basic',
          max_results: 5,
          days: 30
        });
        programResults.searchResults.push({
          query,
          results: response.data.results || []
        });
      } catch (error) {
        console.error(`Search failed for query: ${query}`, error.message);
      }
    }

    allResults.push(programResults);
  }

  return allResults;
}

async function consolidateReport(programs, searchResults) {
  const prompt = `Analyze this job market data for Indian placement coordinators and create a comprehensive structured report.

Programs: ${JSON.stringify(programs)}
Search Results: ${JSON.stringify(searchResults)}

Create a JSON report with this structure:
{
  "summary": {
    "totalJobs": <number>,
    "totalCompanies": <number>,
    "avgSalary": "<string with ₹>",
    "topLocations": ["city1", "city2", "city3"]
  },
  "programs": [
    {
      "name": "<program name>",
      "topCompanies": ["company1", "company2", ...],
      "skills": {
        "taught": ["skill1", ...],
        "demanded": ["skill1", ...],
        "gap": ["skill1", ...]
      },
      "salaryRange": { "min": <number>, "max": <number>, "avg": <number> },
      "trends": "<market trends paragraph>",
      "recommendations": ["recommendation1", ...]
    }
  ],
  "industries": [
    { "name": "Industry Name", "percentage": <number>, "jobs": <number> }
  ],
  "skillsData": [
    { "skill": "Skill Name", "demand": <number 0-100> }
  ]
}

Focus on:
- Top hiring companies per program
- Skills gap analysis (what's taught vs demanded)
- Salary benchmarks in INR
- Actionable recommendations for coordinators`;

  const message = await anthropic.messages.create({
    model: config.claudeModel,
    max_tokens: 8000,
    messages: [{
      role: 'user',
      content: prompt
    }]
  });

  const reportText = message.content[0].text;

  // Extract JSON from response
  const jsonMatch = reportText.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    return JSON.parse(jsonMatch[0]);
  }

  throw new Error('Failed to parse report from Claude');
}
