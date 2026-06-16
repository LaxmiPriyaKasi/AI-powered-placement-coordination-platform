import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { ArrowLeft, Upload, FileText, Loader2, AlertCircle, X } from 'lucide-react';
import { api } from '@/utils/api';

interface JDFile {
  file: File;
  name: string;
  text: string;
}

export function StudentJobMatchingJD() {
  const navigate = useNavigate();
  const [jdFiles, setJdFiles] = useState<JDFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setIsProcessing(true);
      setError(null);

      const files = Array.from(event.target.files);
      const processedFiles: JDFile[] = [];

      for (const file of files) {
        try {
          let text = '';

          if (file.type === 'application/pdf') {
            const result = await api.parseJD(file);
            text = result.text;
          } else if (file.type === 'text/plain') {
            text = await file.text();
          } else {
            throw new Error('Unsupported file type');
          }

          processedFiles.push({
            file,
            name: file.name,
            text
          });
        } catch (err: any) {
          console.error(`Failed to process ${file.name}:`, err);
          setError(`Failed to process ${file.name}: ${err.message}`);
        }
      }

      setJdFiles(prev => [...prev, ...processedFiles]);
      setIsProcessing(false);
    }
  };

  const removeFile = (index: number) => {
    setJdFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleMatchCandidates = async () => {
    if (jdFiles.length === 0) return;

    setIsProcessing(true);
    setError(null);

    try {
      const matchResults = [];

      for (const jdFile of jdFiles) {
        const result = await api.matchCandidates(jdFile.text);
        matchResults.push({
          jobTitle: jdFile.name.replace(/\.(pdf|docx?)$/i, ''),
          ...result
        });
      }

      sessionStorage.setItem('matchResults', JSON.stringify(matchResults));
      navigate('/student-job-matching/results');
    } catch (err: any) {
      setError(err.message || 'Failed to match candidates');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/student-job-matching')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="max-w-3xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Step 2: Upload Job Descriptions</CardTitle>
              <CardDescription>
                Upload JD files to match with your student profiles
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* JD Upload Section */}
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                    <Upload className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="mb-2">Upload Job Descriptions</h3>
                    <p className="text-sm text-gray-500 mb-4">
                      Upload multiple PDF or text files
                    </p>
                    <input
                      type="file"
                      accept=".pdf,.txt"
                      multiple
                      onChange={handleFileUpload}
                      className="hidden"
                      id="jd-upload"
                      disabled={isProcessing}
                    />
                    <label htmlFor="jd-upload">
                      <Button variant="outline" className="cursor-pointer" asChild disabled={isProcessing}>
                        <span>{isProcessing ? 'Processing...' : 'Choose Files'}</span>
                      </Button>
                    </label>
                  </div>
                  {jdFiles.length > 0 && (
                    <div className="w-full space-y-2">
                      {jdFiles.map((jdFile, index) => (
                        <div key={index} className="flex items-center justify-between text-sm text-gray-600 bg-gray-50 p-2 rounded">
                          <div className="flex items-center space-x-2">
                            <FileText className="w-4 h-4" />
                            <span>{jdFile.name}</span>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(index)}
                            disabled={isProcessing}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              )}

              {/* Information */}
              <div className="bg-blue-50 rounded-lg p-4">
                <h4 className="text-sm mb-2">Matching Process:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• ATS scoring algorithm analyzes skills match</li>
                  <li>• Experience level compatibility check</li>
                  <li>• Keyword and requirement matching</li>
                  <li>• Top candidates ranked per job</li>
                </ul>
              </div>

              {/* Match Button */}
              {jdFiles.length > 0 && (
                <Button
                  onClick={handleMatchCandidates}
                  className="w-full"
                  size="lg"
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Matching Candidates...
                    </>
                  ) : (
                    'Match Candidates'
                  )}
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}