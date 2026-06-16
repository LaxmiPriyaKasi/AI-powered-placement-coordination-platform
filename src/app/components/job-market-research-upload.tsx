import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { ArrowLeft, Upload, FileText, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '@/utils/api';

interface FilePreview {
  name: string;
  size: string;
  columns: string[];
  rowCount: number;
}

export function JobMarketResearchUpload() {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<FilePreview | null>(null);
  const [isValidating, setIsValidating] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['.csv', '.xlsx', '.xls'];
    const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    if (!validTypes.includes(fileExtension)) {
      setValidationError('Please upload a CSV or Excel file (.csv, .xlsx, .xls)');
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setValidationError(null);
    setIsValidating(true);

    try {
      // Preview file structure
      const preview = await parseFilePreview(file);
      setFilePreview(preview);

      // Validate required columns
      const requiredColumns = ['program name', 'key skills'];
      const hasRequiredColumns = requiredColumns.every(col =>
        preview.columns.some(c => c.toLowerCase().includes(col.toLowerCase()))
      );

      if (!hasRequiredColumns) {
        setValidationError('File must contain columns: Program Name, Key Skills');
        setFilePreview(null);
      }
    } catch (error) {
      setValidationError('Failed to read file. Please check the format.');
      setFilePreview(null);
    } finally {
      setIsValidating(false);
    }
  };

  const parseFilePreview = async (file: File): Promise<FilePreview> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const lines = text.split('\n').filter(line => line.trim());
        const columns = lines[0]?.split(',').map(col => col.trim()) || [];

        resolve({
          name: file.name,
          size: (file.size / 1024).toFixed(2) + ' KB',
          columns,
          rowCount: lines.length - 1
        });
      };
      reader.readAsText(file);
    });
  };

  const handleGenerateReport = async () => {
    if (!selectedFile) return;

    setIsGenerating(true);
    setUploadProgress(0);

    try {
      // Simulate progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 500);

      const result = await api.uploadInstituteData(selectedFile);

      clearInterval(progressInterval);
      setUploadProgress(100);

      // Store report data in sessionStorage for the report page
      sessionStorage.setItem('jobMarketReport', JSON.stringify(result.report));

      setTimeout(() => {
        navigate('/job-market-research/report');
      }, 500);
    } catch (error: any) {
      setValidationError(error.message || 'Failed to generate report. Please try again.');
      setUploadProgress(0);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Customized Job Market Research</CardTitle>
            <CardDescription>
              Upload your institute offering data to generate a comprehensive market research report
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* File Upload Area */}
            <div className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              filePreview && !validationError ? 'border-green-300 bg-green-50' :
              validationError ? 'border-red-300 bg-red-50' :
              'border-gray-300'
            }`}>
              <div className="flex flex-col items-center space-y-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
                  filePreview && !validationError ? 'bg-green-100' :
                  validationError ? 'bg-red-100' :
                  'bg-blue-100'
                }`}>
                  {isValidating ? (
                    <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
                  ) : filePreview && !validationError ? (
                    <CheckCircle2 className="w-8 h-8 text-green-600" />
                  ) : validationError ? (
                    <AlertCircle className="w-8 h-8 text-red-600" />
                  ) : (
                    <Upload className="w-8 h-8 text-blue-600" />
                  )}
                </div>
                <div>
                  <h3 className="mb-2 font-semibold">Upload Institute Offering Data</h3>
                  <p className="text-sm text-gray-500 mb-4">
                    CSV or Excel files with Program Name, Department, Duration, Key Skills
                  </p>
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-upload"
                    disabled={isGenerating}
                  />
                  <label htmlFor="file-upload">
                    <Button variant="outline" className="cursor-pointer" asChild disabled={isGenerating}>
                      <span>Choose File</span>
                    </Button>
                  </label>
                </div>

                {selectedFile && (
                  <div className="w-full space-y-2">
                    <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
                      <FileText className="w-4 h-4" />
                      <span>{selectedFile.name}</span>
                    </div>

                    {filePreview && !validationError && (
                      <div className="text-xs text-gray-500 space-y-1">
                        <p>Size: {filePreview.size}</p>
                        <p>Rows: {filePreview.rowCount} programs</p>
                        <p>Columns: {filePreview.columns.join(', ')}</p>
                      </div>
                    )}
                  </div>
                )}

                {validationError && (
                  <div className="flex items-center space-x-2 text-sm text-red-600 bg-red-100 px-4 py-2 rounded">
                    <AlertCircle className="w-4 h-4" />
                    <span>{validationError}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            {isGenerating && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Generating report...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-xs text-gray-500 text-center">
                  {uploadProgress < 30 && 'Analyzing programs...'}
                  {uploadProgress >= 30 && uploadProgress < 60 && 'Searching job market...'}
                  {uploadProgress >= 60 && uploadProgress < 90 && 'Consolidating insights...'}
                  {uploadProgress >= 90 && 'Finalizing report...'}
                </p>
              </div>
            )}

            {/* Generate Report Button */}
            <Button
              onClick={handleGenerateReport}
              disabled={!filePreview || !!validationError || isGenerating}
              className="w-full"
              size="lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating Report...
                </>
              ) : (
                'Generate Report'
              )}
            </Button>

            {/* Information Section */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="text-sm font-semibold mb-2">Required Data Format:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• <strong>Program Name:</strong> e.g., "Computer Science", "Data Science"</li>
                <li>• <strong>Department:</strong> e.g., "Engineering", "Management"</li>
                <li>• <strong>Key Skills:</strong> e.g., "Python, Java, Machine Learning"</li>
                <li>• <strong>Duration:</strong> e.g., "4 years", "2 years"</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}