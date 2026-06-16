import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Button } from '@/app/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/app/components/ui/table';
import { Badge } from '@/app/components/ui/badge';
import { Progress } from '@/app/components/ui/progress';
import { ArrowLeft, Upload, FileText, CheckCircle2, Loader2, X, AlertCircle } from 'lucide-react';
import { api } from '@/utils/api';

interface UploadedFile {
  file: File;
  id: string;
  status: 'pending' | 'processing' | 'complete' | 'error';
  progress: number;
  error?: string;
}

interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  primary_skills: string[];
  years_of_experience: number;
  secondary_skills: string[];
  ats_score: number;
  education: string;
  projects: string[];
  certifications: string[];
}

export function StudentJobMatchingUpload() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    handleFiles(files);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      handleFiles(files);
    }
  };

  const handleFiles = (files: File[]) => {
    // Validate file types
    const validFiles = files.filter(file => {
      const ext = file.name.toLowerCase().split('.').pop();
      return ext === 'pdf' || ext === 'docx' || ext === 'doc';
    });

    if (validFiles.length !== files.length) {
      setError('Some files were skipped. Only PDF and DOCX files are supported.');
    }

    // Check file limit
    if (uploadedFiles.length + validFiles.length > 50) {
      setError('Maximum 50 files allowed');
      return;
    }

    // Add files to upload list
    const newFiles: UploadedFile[] = validFiles.map(file => ({
      file,
      id: Math.random().toString(36).substr(2, 9),
      status: 'pending',
      progress: 0
    }));

    setUploadedFiles(prev => [...prev, ...newFiles]);
    setError(null);
  };

  const removeFile = (id: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleExtractInformation = async () => {
    setIsProcessing(true);
    setError(null);

    try {
      // Update all files to processing
      setUploadedFiles(prev =>
        prev.map(f => ({ ...f, status: 'processing' as const, progress: 0 }))
      );

      // Process files in batches
      const batchSize = 5;
      const batches = [];

      for (let i = 0; i < uploadedFiles.length; i += batchSize) {
        batches.push(uploadedFiles.slice(i, i + batchSize));
      }

      const allStudents: Student[] = [];

      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];

        // Process batch
        const results = await Promise.all(
          batch.map(async (uploadedFile, index) => {
            try {
              // Simulate progress
              const progressInterval = setInterval(() => {
                setUploadedFiles(prev =>
                  prev.map(f =>
                    f.id === uploadedFile.id
                      ? { ...f, progress: Math.min(f.progress + 20, 90) }
                      : f
                  )
                );
              }, 500);

              const result = await api.uploadResume(uploadedFile.file);

              clearInterval(progressInterval);

              // Mark as complete
              setUploadedFiles(prev =>
                prev.map(f =>
                  f.id === uploadedFile.id
                    ? { ...f, status: 'complete', progress: 100 }
                    : f
                )
              );

              return result.student;
            } catch (error: any) {
              setUploadedFiles(prev =>
                prev.map(f =>
                  f.id === uploadedFile.id
                    ? { ...f, status: 'error', error: error.message }
                    : f
                )
              );
              return null;
            }
          })
        );

        allStudents.push(...results.filter(Boolean));
      }

      setStudents(allStudents);
    } catch (error: any) {
      setError(error.message || 'Failed to process resumes');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleConfirmStudents = () => {
    // Store students data in sessionStorage
    sessionStorage.setItem('processedStudents', JSON.stringify(students));
    navigate('/student-job-matching/upload-jd');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'processing':
        return <Loader2 className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'error':
        return <AlertCircle className="w-4 h-4 text-red-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-400" />;
    }
  };

  const getATSScoreColor = (score: number) => {
    if (score >= 80) return 'bg-green-600';
    if (score >= 60) return 'bg-yellow-600';
    return 'bg-red-600';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => navigate('/')} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Home
        </Button>

        <div className="max-w-6xl mx-auto space-y-6">
          <Card className="backdrop-blur-sm bg-white/90">
            <CardHeader>
              <CardTitle className="text-2xl">Student-Job Matching</CardTitle>
              <CardDescription className="text-base">
                Upload student resumes and match them with job descriptions using AI-powered ATS scoring
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Resume Upload Section */}
          <Card className="backdrop-blur-sm bg-white/90">
            <CardHeader>
              <CardTitle>Step 1: Upload Student Resumes</CardTitle>
              <CardDescription>Upload up to 50 PDF or DOCX files</CardDescription>
            </CardHeader>
            <CardContent>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                  isDragging
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-300 hover:border-purple-400'
                }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
              >
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                    <Upload className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <h3 className="mb-2 font-semibold">
                      {isDragging ? 'Drop files here' : 'Drag & drop resumes here'}
                    </h3>
                    <p className="text-sm text-gray-500 mb-4">
                      or click to browse (PDF, DOCX • Max 50 files)
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.doc,.docx"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                      id="resume-upload"
                    />
                    <label htmlFor="resume-upload">
                      <Button variant="outline" className="cursor-pointer" asChild>
                        <span>Choose Files</span>
                      </Button>
                    </label>
                  </div>
                  {uploadedFiles.length > 0 && (
                    <div className="flex items-center space-x-2 text-sm font-medium text-purple-600">
                      <FileText className="w-4 h-4" />
                      <span>{uploadedFiles.length} file(s) ready</span>
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="mt-4 flex items-center gap-2 text-sm text-red-600 bg-red-50 p-3 rounded">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              )}

              {/* File List */}
              {uploadedFiles.length > 0 && (
                <div className="mt-6 space-y-2">
                  <h4 className="font-semibold text-sm">Uploaded Files</h4>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {uploadedFiles.map(uploadedFile => (
                      <div
                        key={uploadedFile.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3 flex-1">
                          {getStatusIcon(uploadedFile.status)}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">
                              {uploadedFile.file.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {(uploadedFile.file.size / 1024).toFixed(2)} KB
                            </p>
                            {uploadedFile.status === 'processing' && (
                              <Progress value={uploadedFile.progress} className="h-1 mt-1" />
                            )}
                            {uploadedFile.error && (
                              <p className="text-xs text-red-600 mt-1">{uploadedFile.error}</p>
                            )}
                          </div>
                        </div>
                        {uploadedFile.status === 'pending' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(uploadedFile.id)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {uploadedFiles.length > 0 && !isProcessing && students.length === 0 && (
                <Button
                  onClick={handleExtractInformation}
                  className="w-full mt-6 bg-gradient-to-r from-purple-600 to-pink-600"
                  size="lg"
                >
                  Extract Information/Skills
                </Button>
              )}

              {isProcessing && (
                <div className="mt-6 text-center">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto text-purple-600 mb-2" />
                  <p className="text-sm text-gray-600">
                    Processing resumes... This may take a few minutes
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Student Data Table */}
          {students.length > 0 && (
            <Card className="backdrop-blur-sm bg-white/90">
              <CardHeader>
                <CardTitle>Extracted Student Information</CardTitle>
                <CardDescription>{students.length} students processed</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Primary Skills</TableHead>
                        <TableHead>YOE</TableHead>
                        <TableHead>ATS Score</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {students.map((student) => (
                        <TableRow key={student.id}>
                          <TableCell className="font-medium">{student.name}</TableCell>
                          <TableCell className="text-xs">
                            <div>{student.email}</div>
                            <div className="text-gray-500">{student.phone}</div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {student.primary_skills.slice(0, 3).map((skill, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {skill}
                                </Badge>
                              ))}
                              {student.primary_skills.length > 3 && (
                                <Badge variant="outline" className="text-xs">
                                  +{student.primary_skills.length - 3}
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>{student.years_of_experience} yrs</TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <div className="w-20 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${getATSScoreColor(
                                    student.ats_score
                                  )}`}
                                  style={{ width: `${student.ats_score}%` }}
                                />
                              </div>
                              <span className="text-sm font-semibold">{student.ats_score}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <CheckCircle2 className="w-5 h-5 text-green-600" />
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-4 p-4 bg-purple-50 rounded-lg">
                  <div>
                    <p className="text-sm text-gray-600">Total Students</p>
                    <p className="text-2xl font-bold text-purple-600">{students.length}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Avg ATS Score</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {Math.round(
                        students.reduce((sum, s) => sum + s.ats_score, 0) / students.length
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">High Scores (80+)</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {students.filter(s => s.ats_score >= 80).length}
                    </p>
                  </div>
                </div>

                <Button
                  onClick={handleConfirmStudents}
                  className="w-full mt-6 bg-gradient-to-r from-purple-600 to-pink-600"
                  size="lg"
                >
                  Confirm Students & Upload Job Descriptions
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
