import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/app/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { ArrowLeft, Download, TrendingUp, DollarSign, Rocket, Building, Mail, Filter, BookOpen, AlertCircle, Copy, Check } from 'lucide-react';

interface TriggerEvent {
  id: string;
  company: string;
  eventType: 'funding' | 'expansion' | 'product' | 'strategic';
  description: string;
  date: string;
  hiringProbability: number;
  relevantPrograms: string[];
  estimatedPositions?: number;
  fundingAmount?: string;
  location?: string;
  source: string;
}

interface CurriculumInsight {
  program: string;
  suggestedSkills: string[];
  reasoning: string;
}

interface ReportData {
  summary: {
    totalEvents: number;
    fundingEvents: number;
    expansionEvents: number;
    productLaunches: number;
    estimatedJobs: number;
  };
  events: TriggerEvent[];
  curriculumInsights: CurriculumInsight[];
  trends: string[];
}

export function TriggerEventsReport() {
  const navigate = useNavigate();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [emailTemplate, setEmailTemplate] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const storedData = sessionStorage.getItem('triggerEventsReport');
    if (storedData) {
      setReportData(JSON.parse(storedData));
    } else {
      // Mock data for demo
      setReportData({
        summary: {
          totalEvents: 47,
          fundingEvents: 12,
          expansionEvents: 18,
          productLaunches: 10,
          estimatedJobs: 2340
        },
        events: [
          {
            id: '1',
            company: 'TechVista India',
            eventType: 'expansion',
            description: 'Opening new R&D center in Bangalore with focus on AI/ML. Planning to hire 500+ engineers over next 6 months.',
            date: '2026-01-15',
            hiringProbability: 95,
            relevantPrograms: ['Computer Science', 'Data Science', 'AI/ML'],
            estimatedPositions: 500,
            location: 'Bangalore',
            source: 'Economic Times'
          },
          {
            id: '2',
            company: 'FinFlow Technologies',
            eventType: 'funding',
            description: 'Raised $25M Series B to expand fintech platform. Immediate hiring focus on backend engineers and product managers.',
            date: '2026-01-10',
            hiringProbability: 90,
            relevantPrograms: ['Computer Science', 'MBA'],
            estimatedPositions: 150,
            fundingAmount: '$25M Series B',
            location: 'Mumbai',
            source: 'TechCrunch India'
          },
          {
            id: '3',
            company: 'EduNext Platform',
            eventType: 'product',
            description: 'Launched AI-powered learning platform. Building engineering team for product development and scaling.',
            date: '2026-01-08',
            hiringProbability: 75,
            relevantPrograms: ['Computer Science', 'Data Science'],
            estimatedPositions: 100,
            location: 'Hyderabad',
            source: 'YourStory'
          },
          {
            id: '4',
            company: 'CloudScale Systems',
            eventType: 'expansion',
            description: 'Expanding cloud infrastructure division across 3 Indian cities. Seeking DevOps and cloud architects.',
            date: '2026-01-12',
            hiringProbability: 85,
            relevantPrograms: ['Computer Science'],
            estimatedPositions: 200,
            location: 'Pune, Bangalore, Hyderabad',
            source: 'Business Standard'
          },
          {
            id: '5',
            company: 'HealthTech Innovations',
            eventType: 'funding',
            description: 'Secured $15M Series A for healthcare platform expansion. Building product and engineering teams.',
            date: '2026-01-18',
            hiringProbability: 88,
            relevantPrograms: ['Computer Science', 'Data Science'],
            estimatedPositions: 120,
            fundingAmount: '$15M Series A',
            location: 'Delhi NCR',
            source: 'Inc42'
          }
        ],
        curriculumInsights: [
          {
            program: 'Computer Science',
            suggestedSkills: ['Cloud Architecture (AWS/Azure)', 'Kubernetes', 'Microservices', 'GenAI/LLM'],
            reasoning: '67% of expansion events mention cloud and AI capabilities as key hiring needs'
          },
          {
            program: 'Data Science',
            suggestedSkills: ['NLP', 'Deep Learning', 'MLOps', 'Real-time Analytics'],
            reasoning: 'FinTech and HealthTech companies show strong demand for advanced ML and real-time data processing'
          }
        ],
        trends: [
          'AI/ML Skills Surge: 78% of hiring companies specifically mention AI/ML requirements',
          'Cloud-First Architecture: 65% of expansions focus on cloud-native development',
          'FinTech Boom: 40% increase in fintech hiring over last quarter',
          'Product Management: 55% growth in PM roles, especially in funded startups'
        ]
      });
    }
  }, []);

  const generateOutreachEmail = async (event: TriggerEvent) => {
    // In production, this would call the backend
    const template = `Subject: Partnership Opportunity - Campus Placement at [Your Institute]

Dear Hiring Team at ${event.company},

I noticed your recent ${event.eventType === 'funding' ? 'funding announcement' : event.eventType === 'expansion' ? 'expansion plans' : 'product launch'} ${event.fundingAmount ? `(${event.fundingAmount})` : ''} and wanted to reach out regarding potential collaboration for campus recruitment.

Our institute has strong programs in ${event.relevantPrograms.join(', ')} with students skilled in the exact areas your team is focusing on. We have ${event.relevantPrograms.length * 50}+ graduating students this year who would be excellent fits for your ${event.estimatedPositions || 'upcoming'} positions.

Key highlights:
• Programs: ${event.relevantPrograms.join(', ')}
• Placement-ready candidates with industry-relevant projects
• Internship opportunities available for long-term partnerships
• Flexible campus recruitment schedules

I'd love to schedule a brief call to discuss how we can support your hiring needs. Would you be available for a 15-minute conversation next week?

Looking forward to connecting!

Best regards,
[Your Name]
Placement Coordinator
[Your Institute]
[Contact Information]`;

    setEmailTemplate(template);
  };

  const handleCopyEmail = () => {
    navigator.clipboard.writeText(emailTemplate);
    setCopiedId(emailTemplate);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredEvents = reportData?.events.filter(event =>
    selectedCategory === 'all' || event.eventType === selectedCategory
  ) || [];

  const getEventColor = (type: string) => {
    switch (type) {
      case 'funding': return 'bg-green-100 text-green-700';
      case 'expansion': return 'bg-blue-100 text-blue-700';
      case 'product': return 'bg-purple-100 text-purple-700';
      case 'strategic': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getHiringProbabilityColor = (probability: number) => {
    if (probability >= 85) return 'text-green-600';
    if (probability >= 70) return 'text-yellow-600';
    return 'text-gray-600';
  };

  if (!reportData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No report data available. Please run analysis first.</p>
          <Button onClick={() => navigate('/trigger-events')} className="mt-4">
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate('/trigger-events')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="flex gap-2">
            <Button onClick={() => window.print()}>
              <Download className="w-4 h-4 mr-2" />
              Download Report
            </Button>
            <Button variant="outline" onClick={() => navigate('/trigger-events')}>
              Run New Analysis
            </Button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <Card className="backdrop-blur-sm bg-white/90">
            <CardHeader>
              <CardTitle className="text-3xl">Market Intelligence Report</CardTitle>
              <CardDescription className="text-base">
                Generated on {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Summary Stats */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <Card className="backdrop-blur-sm bg-white/90">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{reportData.summary.totalEvents}</p>
                    <p className="text-sm text-gray-500">Total Events</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/90">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{reportData.summary.fundingEvents}</p>
                    <p className="text-sm text-gray-500">Funding Rounds</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/90">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center">
                    <Building className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{reportData.summary.expansionEvents}</p>
                    <p className="text-sm text-gray-500">Expansions</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/90">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <Rocket className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{reportData.summary.productLaunches}</p>
                    <p className="text-sm text-gray-500">Product Launches</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="backdrop-blur-sm bg-white/90">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <p className="text-3xl font-bold">{reportData.summary.estimatedJobs}</p>
                    <p className="text-sm text-gray-500">Est. Jobs</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Category Filter */}
          <Card className="backdrop-blur-sm bg-white/90">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 flex-wrap">
                <Filter className="w-4 h-4 text-gray-600" />
                <Badge
                  variant={selectedCategory === 'all' ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedCategory('all')}
                >
                  All Events ({reportData.summary.totalEvents})
                </Badge>
                <Badge
                  variant={selectedCategory === 'funding' ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedCategory('funding')}
                >
                  Funding ({reportData.summary.fundingEvents})
                </Badge>
                <Badge
                  variant={selectedCategory === 'expansion' ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedCategory('expansion')}
                >
                  Expansions ({reportData.summary.expansionEvents})
                </Badge>
                <Badge
                  variant={selectedCategory === 'product' ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedCategory('product')}
                >
                  Products ({reportData.summary.productLaunches})
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Trigger Events */}
          <Card className="backdrop-blur-sm bg-white/90">
            <CardHeader>
              <CardTitle>Trigger Events</CardTitle>
              <CardDescription>Companies with strong hiring signals</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {filteredEvents.map((event) => (
                <div key={event.id} className="border rounded-lg p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="text-lg font-semibold">{event.company}</h4>
                        <Badge className={getEventColor(event.eventType)}>
                          {event.eventType.charAt(0).toUpperCase() + event.eventType.slice(1)}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-700 mb-3">{event.description}</p>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                        <div>
                          <span className="text-gray-500">Location:</span>
                          <p className="font-medium">{event.location || 'N/A'}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Est. Positions:</span>
                          <p className="font-medium">{event.estimatedPositions || 'TBD'}</p>
                        </div>
                        <div>
                          <span className="text-gray-500">Hiring Probability:</span>
                          <p className={`font-bold ${getHiringProbabilityColor(event.hiringProbability)}`}>
                            {event.hiringProbability}%
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-500">Date:</span>
                          <p className="font-medium">{new Date(event.date).toLocaleDateString('en-IN')}</p>
                        </div>
                      </div>

                      <div className="mt-3">
                        <span className="text-xs text-gray-500">Relevant Programs:</span>
                        <div className="flex gap-2 mt-1 flex-wrap">
                          {event.relevantPrograms.map((prog, idx) => (
                            <span key={idx} className="text-xs px-2 py-1 bg-blue-50 text-blue-700 rounded">
                              {prog}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full mt-2"
                        onClick={() => generateOutreachEmail(event)}
                      >
                        <Mail className="w-4 h-4 mr-2" />
                        Create Outreach Email
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                      <DialogHeader>
                        <DialogTitle>Personalized Outreach Email</DialogTitle>
                        <DialogDescription>
                          AI-generated template for {event.company}
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <pre className="text-sm whitespace-pre-wrap font-sans">{emailTemplate}</pre>
                        </div>
                        <Button onClick={handleCopyEmail} className="w-full">
                          {copiedId ? (
                            <>
                              <Check className="w-4 h-4 mr-2" />
                              Copied!
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 mr-2" />
                              Copy to Clipboard
                            </>
                          )}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Curriculum Insights */}
          <Card className="backdrop-blur-sm bg-white/90 border-purple-200">
            <CardHeader>
              <div className="flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-purple-600" />
                <CardTitle>Curriculum Insights</CardTitle>
              </div>
              <CardDescription>Skills trending in the market based on trigger events</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {reportData.curriculumInsights.map((insight, idx) => (
                <div key={idx} className="bg-purple-50 rounded-lg p-4">
                  <h4 className="font-semibold mb-2">{insight.program}</h4>
                  <p className="text-sm text-gray-700 mb-3">{insight.reasoning}</p>
                  <div className="flex flex-wrap gap-2">
                    {insight.suggestedSkills.map((skill, i) => (
                      <Badge key={i} variant="outline" className="bg-purple-100 text-purple-700">
                        + {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Market Trends */}
          <Card className="backdrop-blur-sm bg-white/90">
            <CardHeader>
              <CardTitle>Key Market Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {reportData.trends.map((trend, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2" />
                    <p className="text-sm">{trend}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
