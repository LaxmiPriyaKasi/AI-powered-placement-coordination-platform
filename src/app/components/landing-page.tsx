import { Link } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { FileSearch, TrendingUp, Users } from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <div className="container mx-auto px-4 py-16 sm:py-20 lg:py-24">
        {/* Hero Section */}
        <div className="text-center max-w-4xl mx-auto mb-16 sm:mb-20">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            The future of Placements is proactive.
          </h1>
          <p className="text-lg sm:text-xl text-gray-700 leading-relaxed">
            Use Automated market research & enhanced outreach to secure the right opportunities for your talent in an evolving job landscape.
          </p>
        </div>

        {/* Navigation Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl mx-auto">
          <Link to="/job-market-research" className="group block">
            <Card className="h-full cursor-pointer backdrop-blur-lg bg-white/70 border-white/20 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:bg-white/90">
              <CardHeader>
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <FileSearch className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl mb-2">Customized Job Market Research</CardTitle>
                <CardDescription className="text-base">
                  Generate comprehensive market research reports based on your institute's program offerings
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 font-medium">
                  Upload your data and get actionable insights →
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/trigger-events" className="group block">
            <Card className="h-full cursor-pointer backdrop-blur-lg bg-white/70 border-white/20 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:bg-white/90">
              <CardHeader>
                <div className="w-14 h-14 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <TrendingUp className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl mb-2">Trigger Events & Market Intel</CardTitle>
                <CardDescription className="text-base">
                  Stay updated on market movements, funding rounds, and expansion opportunities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 font-medium">
                  Real-time market intelligence reports →
                </p>
              </CardContent>
            </Card>
          </Link>

          <Link to="/student-job-matching" className="group block sm:col-span-2 lg:col-span-1">
            <Card className="h-full cursor-pointer backdrop-blur-lg bg-white/70 border-white/20 shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl hover:bg-white/90">
              <CardHeader>
                <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl mb-2">Student-Job Matching</CardTitle>
                <CardDescription className="text-base">
                  Advanced ATS scoring to match students with the most relevant job opportunities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-gray-600 font-medium">
                  AI-powered candidate matching →
                </p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}