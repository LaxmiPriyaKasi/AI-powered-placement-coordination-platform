import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Badge } from '@/app/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/app/components/ui/select';
import { ArrowLeft, Play, Loader2, Sparkles } from 'lucide-react';
import { api } from '@/utils/api';

export function TriggerEventsFilters() {
  const navigate = useNavigate();
  const [region, setRegion] = useState('India');
  const [domains, setDomains] = useState(['SaaS', 'FinTech', 'AI/ML']);
  const [timeframe, setTimeframe] = useState('30');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  const availableDomains = ['SaaS', 'FinTech', 'EdTech', 'E-commerce', 'AI/ML', 'HealthTech'];
  const cities = ['All India', 'Bangalore', 'Mumbai', 'Hyderabad', 'Pune', 'Delhi NCR'];

  const toggleDomain = (domain: string) => {
    setDomains(prev =>
      prev.includes(domain)
        ? prev.filter(d => d !== domain)
        : [...prev, domain]
    );
  };

  const handleRun = async () => {
    setIsAnalyzing(true);
    setProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 15, 90));
      }, 800);

      const result = await api.analyzeTriggerEvents({
        region,
        domain: domains.join(','),
        timeframe: `${timeframe} days`
      });

      clearInterval(progressInterval);
      setProgress(100);

      // Store results
      sessionStorage.setItem('triggerEventsReport', JSON.stringify(result.events));

      setTimeout(() => {
        navigate('/trigger-events/report');
      }, 500);
    } catch (error: any) {
      console.error('Analysis failed:', error);
      alert('Failed to analyze trigger events. Please try again.');
      setProgress(0);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate('/')} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <Card className="max-w-4xl mx-auto backdrop-blur-sm bg-white/90">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-purple-600" />
              <CardTitle className="text-2xl">Trigger Events & Market Intelligence</CardTitle>
            </div>
            <CardDescription className="text-base">
              Generate insights on market movements, company expansions, funding, and new projects
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Filter Configuration */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Configure Analysis Parameters</h3>

              {/* Region */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Region</label>
                <Select value={region} onValueChange={setRegion}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map(city => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Domain */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Domains (Select multiple)</label>
                <div className="flex flex-wrap gap-2">
                  {availableDomains.map(domain => (
                    <Badge
                      key={domain}
                      variant={domains.includes(domain) ? 'default' : 'outline'}
                      className="cursor-pointer px-4 py-2"
                      onClick={() => toggleDomain(domain)}
                    >
                      {domain}
                    </Badge>
                  ))}
                </div>
                <p className="text-xs text-gray-500">
                  Selected: {domains.length > 0 ? domains.join(', ') : 'None'}
                </p>
              </div>

              {/* Time Range */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Time Range</label>
                <Select value={timeframe} onValueChange={setTimeframe}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7">Last 7 days</SelectItem>
                    <SelectItem value="30">Last 30 days</SelectItem>
                    <SelectItem value="90">Last 90 days</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Description */}
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-5 border border-blue-200">
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                What you'll get:
              </h4>
              <ul className="text-sm text-gray-700 space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-blue-600">→</span>
                  <span><strong>Company Expansions:</strong> New offices, teams, and locations with hiring signals</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-green-600">→</span>
                  <span><strong>Funding Rounds:</strong> Recent investments with potential hiring needs</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600">→</span>
                  <span><strong>Product Launches:</strong> New projects indicating team expansion</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-orange-600">→</span>
                  <span><strong>Curriculum Insights:</strong> Skills trending in the market</span>
                </li>
              </ul>
            </div>

            {/* Prompt Text */}
            <div className="border-l-4 border-purple-500 bg-purple-50 p-4 rounded-r-lg">
              <p className="text-sm italic text-gray-700 leading-relaxed">
                "Generate a simple, actionable report on what's happening in the market (company expansions, funding, new projects) to guide curriculum and placement talks"
              </p>
            </div>

            {/* Progress Bar */}
            {isAnalyzing && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Analyzing market events...</span>
                  <span>{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 text-center">
                  {progress < 30 && 'Searching for company expansions...'}
                  {progress >= 30 && progress < 60 && 'Finding funding announcements...'}
                  {progress >= 60 && progress < 90 && 'Analyzing hiring signals...'}
                  {progress >= 90 && 'Generating insights...'}
                </p>
              </div>
            )}

            {/* Run Button */}
            <Button
              onClick={handleRun}
              disabled={domains.length === 0 || isAnalyzing}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              size="lg"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Running Analysis...
                </>
              ) : (
                <>
                  <Play className="w-5 h-5 mr-2" />
                  Run Analysis
                </>
              )}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}