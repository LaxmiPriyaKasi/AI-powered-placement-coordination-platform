import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Badge } from '@/app/components/ui/badge';
import { ArrowLeft, Download, User, Star, AlertCircle } from 'lucide-react';

interface MatchedStudent {
  id: string;
  name: string;
  skills: string[];
  yoe: string;
  match_score: number;
  matching_strengths: string[];
  potential_gaps: string[];
  recommendation: string;
  ats_score: number;
}

interface JobMatches {
  jobTitle: string;
  matches: MatchedStudent[];
  jd_requirements?: any;
}

export function StudentJobMatchingResults() {
  const navigate = useNavigate();
  const [jobMatches, setJobMatches] = useState<JobMatches[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const storedResults = sessionStorage.getItem('matchResults');
    if (!storedResults) {
      setError('No matching results found. Please upload resumes and job descriptions first.');
      return;
    }

    try {
      const results = JSON.parse(storedResults);
      setJobMatches(results);
    } catch (err) {
      setError('Failed to load matching results.');
    }
  }, []);

  const handleDownload = () => {
    const dataStr = JSON.stringify(jobMatches, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'matching-results.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <Button variant="ghost" onClick={() => navigate('/student-job-matching')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="max-w-2xl mx-auto mt-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3 text-red-600">
                  <AlertCircle className="w-6 h-6" />
                  <div>
                    <h3 className="font-semibold">Error</h3>
                    <p className="text-sm">{error}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  if (jobMatches.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-8">
          <Button variant="ghost" onClick={() => navigate('/student-job-matching')}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="max-w-2xl mx-auto mt-8">
            <Card>
              <CardContent className="pt-6 text-center">
                <p className="text-gray-600">No matching results available.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => navigate('/student-job-matching/upload-jd')}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <Button onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            Download Results
          </Button>
        </div>

        <div className="max-w-6xl mx-auto">
          <Card className="mb-6 backdrop-blur-sm bg-white/90">
            <CardHeader>
              <CardTitle>Student-Job Matching Results</CardTitle>
              <CardDescription>
                Top candidates matched for each job description using AI-powered analysis
              </CardDescription>
            </CardHeader>
          </Card>

          <Tabs defaultValue="job-0" className="w-full">
            <TabsList className={`grid w-full mb-6`} style={{ gridTemplateColumns: `repeat(${Math.min(jobMatches.length, 5)}, minmax(0, 1fr))` }}>
              {jobMatches.map((job, index) => (
                <TabsTrigger key={index} value={`job-${index}`} className="text-xs sm:text-sm">
                  {job.jobTitle}
                </TabsTrigger>
              ))}
            </TabsList>

            {jobMatches.map((job, jobIndex) => (
              <TabsContent key={jobIndex} value={`job-${jobIndex}`}>
                <Card className="mb-4 backdrop-blur-sm bg-white/90">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{job.jobTitle}</CardTitle>
                        {job.jd_requirements?.role && (
                          <CardDescription>{job.jd_requirements.role}</CardDescription>
                        )}
                      </div>
                      <Badge variant="secondary">
                        {job.matches.length} top matches
                      </Badge>
                    </div>
                  </CardHeader>
                </Card>

                <div className="space-y-4">
                  {job.matches.map((student, studentIndex) => (
                    <Card key={studentIndex} className="overflow-hidden backdrop-blur-sm bg-white/90">
                      <div className="flex">
                        {/* Match Score Sidebar */}
                        <div className="w-24 bg-gradient-to-b from-purple-500 to-pink-500 flex flex-col items-center justify-center text-white p-4">
                          <Star className="w-6 h-6 mb-2" />
                          <div className="text-2xl font-bold">{student.match_score}</div>
                          <div className="text-xs">Match</div>
                        </div>

                        {/* Student Details */}
                        <div className="flex-1 p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center space-x-3">
                              <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-pink-100 rounded-full flex items-center justify-center">
                                <User className="w-6 h-6 text-purple-600" />
                              </div>
                              <div>
                                <h3 className="font-semibold text-lg mb-1">{student.name}</h3>
                                <p className="text-sm text-gray-500">{student.yoe} • ATS: {student.ats_score}</p>
                              </div>
                            </div>
                            <Badge
                              variant={student.match_score >= 90 ? 'default' : 'secondary'}
                              className={student.match_score >= 90 ? 'bg-green-600' : ''}
                            >
                              {student.match_score >= 90 ? 'Excellent Match' : 'Good Match'}
                            </Badge>
                          </div>

                          <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Skills</p>
                            <div className="flex flex-wrap gap-2">
                              {student.skills.map((skill, index) => (
                                <Badge key={index} variant="outline" className="bg-purple-50">
                                  {skill}
                                </Badge>
                              ))}
                            </div>
                          </div>

                          <div className="mb-4">
                            <p className="text-sm font-medium text-gray-700 mb-2">Key Strengths</p>
                            <ul className="space-y-1">
                              {student.matching_strengths.map((strength, index) => (
                                <li key={index} className="text-sm flex items-start space-x-2">
                                  <span className="text-green-600 mt-1">✓</span>
                                  <span>{strength}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {student.potential_gaps.length > 0 && (
                            <div className="mb-4">
                              <p className="text-sm font-medium text-gray-700 mb-2">Areas for Development</p>
                              <ul className="space-y-1">
                                {student.potential_gaps.map((gap, index) => (
                                  <li key={index} className="text-sm flex items-start space-x-2">
                                    <span className="text-orange-500 mt-1">•</span>
                                    <span className="text-gray-600">{gap}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {student.recommendation && (
                            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                              <p className="text-sm font-medium text-blue-900 mb-1">Recommendation</p>
                              <p className="text-sm text-blue-800">{student.recommendation}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
}