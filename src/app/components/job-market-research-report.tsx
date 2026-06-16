import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { ArrowLeft, Download, TrendingUp, Users, Building2, DollarSign, Target, AlertCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

interface ReportData {
  summary: {
    totalJobs: number;
    totalCompanies: number;
    avgSalary: string;
    topLocations: string[];
  };
  programs: Array<{
    name: string;
    topCompanies: string[];
    skills: { taught: string[]; demanded: string[]; gap: string[] };
    salaryRange: { min: number; max: number; avg: number };
    trends: string;
    recommendations: string[];
  }>;
  industries: Array<{ name: string; percentage: number; jobs: number }>;
  skillsData: Array<{ skill: string; demand: number }>;
}

const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444'];

export function JobMarketResearchReport() {
  const navigate = useNavigate();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [selectedProgram, setSelectedProgram] = useState(0);

  useEffect(() => {
    const storedData = sessionStorage.getItem('jobMarketReport');
    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);
        // Validate that parsed data has required structure
        if (parsed.summary && parsed.programs && parsed.programs.length > 0) {
          setReportData(parsed);
          return;
        }
      } catch (error) {
        console.error('Failed to parse stored report data:', error);
      }
    }

    // Mock data for demo (fallback)
    setReportData({
        summary: {
          totalJobs: 1247,
          totalCompanies: 342,
          avgSalary: '₹8.5L',
          topLocations: ['Bangalore', 'Mumbai', 'Hyderabad']
        },
        programs: [
          {
            name: 'Computer Science',
            topCompanies: ['Google', 'Microsoft', 'Amazon', 'Infosys', 'TCS'],
            skills: {
              taught: ['Java', 'Python', 'DSA', 'DBMS'],
              demanded: ['Python', 'Cloud', 'Docker', 'Kubernetes', 'React'],
              gap: ['Cloud', 'Docker', 'Kubernetes']
            },
            salaryRange: { min: 400000, max: 1500000, avg: 850000 },
            trends: 'Strong demand for cloud-native development. 45% growth in AI/ML roles.',
            recommendations: [
              'Add cloud computing certifications (AWS/Azure)',
              'Introduce containerization in curriculum',
              'Focus on microservices architecture'
            ]
          },
          {
            name: 'Data Science',
            topCompanies: ['Flipkart', 'Walmart', 'Adobe', 'Accenture', 'Deloitte'],
            skills: {
              taught: ['Python', 'Statistics', 'ML', 'Pandas'],
              demanded: ['Python', 'ML', 'Deep Learning', 'NLP', 'Big Data'],
              gap: ['Deep Learning', 'NLP', 'Big Data']
            },
            salaryRange: { min: 500000, max: 2000000, avg: 1200000 },
            trends: 'Explosive growth in LLM and NLP roles. GenAI skills highly sought.',
            recommendations: [
              'Add LLM and GenAI modules',
              'Include real-world big data projects',
              'Partner with companies for live datasets'
            ]
          }
        ],
        industries: [
          { name: 'Technology & Software', percentage: 42, jobs: 523 },
          { name: 'Financial Services', percentage: 28, jobs: 349 },
          { name: 'Healthcare Tech', percentage: 18, jobs: 224 },
          { name: 'E-commerce', percentage: 12, jobs: 151 }
        ],
        skillsData: [
          { skill: 'Python', demand: 85 },
          { skill: 'Cloud', demand: 72 },
          { skill: 'React', demand: 68 },
          { skill: 'Docker', demand: 65 },
          { skill: 'ML', demand: 78 }
        ]
    });
  }, []);

  const handleDownload = () => {
    window.print();
  };

  if (!reportData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No report data available. Please generate a report first.</p>
          <Button onClick={() => navigate('/job-market-research')} className="mt-4">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const currentProgram = reportData.programs[selectedProgram];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate('/job-market-research')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex gap-2">
            <Button onClick={handleDownload}>
              <Download className="w-4 h-4 mr-2" />
              Download PDF
            </Button>
            <Button variant="outline" onClick={() => navigate('/job-market-research')}>
              Generate New Report
            </Button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <Card className="backdrop-blur-sm bg-white/80">
            <CardHeader>
              <CardTitle className="text-3xl">Job Market Research Report</CardTitle>
              <CardDescription className="text-base">
                Generated on {new Date().toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric'
                })}
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Key Metrics */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="backdrop-blur-sm bg-white/80">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{reportData.summary.totalJobs}</p>
                    <p className="text-sm text-gray-500">Job Openings</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/80">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                    <Building2 className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{reportData.summary.totalCompanies}</p>
                    <p className="text-sm text-gray-500">Companies Hiring</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/80">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{reportData.summary.avgSalary}</p>
                    <p className="text-sm text-gray-500">Avg. Salary</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/80">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <Target className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-xl font-bold">{reportData.summary.topLocations[0]}</p>
                    <p className="text-sm text-gray-500">Top Location</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Industry Distribution */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="backdrop-blur-sm bg-white/80">
              <CardHeader>
                <CardTitle>Industry Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={reportData.industries}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percentage }) => `${name}: ${percentage}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="percentage"
                    >
                      {reportData.industries.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/80">
              <CardHeader>
                <CardTitle>Top Skills Demand</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={reportData.skillsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="skill" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="demand" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Program-wise Analysis */}
          <Card className="backdrop-blur-sm bg-white/80">
            <CardHeader>
              <CardTitle>Program-wise Analysis</CardTitle>
              <CardDescription>Detailed insights for each program</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="0" onValueChange={(val) => setSelectedProgram(parseInt(val))}>
                <TabsList className="grid w-full grid-cols-2">
                  {reportData.programs.map((prog, idx) => (
                    <TabsTrigger key={idx} value={idx.toString()}>
                      {prog.name}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {reportData.programs.map((prog, idx) => (
                  <TabsContent key={idx} value={idx.toString()} className="space-y-4 mt-6">
                    {/* Top Companies */}
                    <div>
                      <h4 className="font-semibold mb-3">Top Hiring Companies</h4>
                      <div className="flex flex-wrap gap-2">
                        {prog.topCompanies.map((company, i) => (
                          <span key={i} className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg text-sm font-medium">
                            {company}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Skills Gap Analysis */}
                    <div className="grid md:grid-cols-3 gap-4">
                      <div>
                        <h4 className="font-semibold mb-2 text-sm text-gray-600">Skills Taught</h4>
                        <div className="space-y-1">
                          {prog.skills.taught.map((skill, i) => (
                            <div key={i} className="text-sm px-3 py-1 bg-green-50 text-green-700 rounded">
                              {skill}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2 text-sm text-gray-600">Market Demand</h4>
                        <div className="space-y-1">
                          {prog.skills.demanded.map((skill, i) => (
                            <div key={i} className="text-sm px-3 py-1 bg-blue-50 text-blue-700 rounded">
                              {skill}
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h4 className="font-semibold mb-2 text-sm text-gray-600">Skills Gap</h4>
                        <div className="space-y-1">
                          {prog.skills.gap.map((skill, i) => (
                            <div key={i} className="text-sm px-3 py-1 bg-red-50 text-red-700 rounded">
                              {skill}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Salary Range */}
                    <div className="bg-purple-50 rounded-lg p-4">
                      <h4 className="font-semibold mb-2">Salary Range</h4>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-xs text-gray-600">Minimum</p>
                          <p className="text-lg font-bold">₹{(prog.salaryRange.min / 100000).toFixed(1)}L</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Average</p>
                          <p className="text-lg font-bold text-purple-600">₹{(prog.salaryRange.avg / 100000).toFixed(1)}L</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Maximum</p>
                          <p className="text-lg font-bold">₹{(prog.salaryRange.max / 100000).toFixed(1)}L</p>
                        </div>
                      </div>
                    </div>

                    {/* Market Trends */}
                    <div className="bg-blue-50 rounded-lg p-4">
                      <h4 className="font-semibold mb-2">Market Trends</h4>
                      <p className="text-sm text-gray-700">{prog.trends}</p>
                    </div>

                    {/* Recommendations */}
                    <div>
                      <h4 className="font-semibold mb-3">Actionable Recommendations</h4>
                      <ul className="space-y-2">
                        {prog.recommendations.map((rec, i) => (
                          <li key={i} className="flex items-start space-x-2">
                            <div className="w-2 h-2 bg-blue-600 rounded-full mt-2" />
                            <p className="text-sm">{rec}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </TabsContent>
                ))}
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}