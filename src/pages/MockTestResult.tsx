import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  Trophy,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowLeft,
  Target,
  BarChart3,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TestResult {
  id: string;
  score: number;
  total_correct: number;
  total_wrong: number;
  total_unanswered: number;
  time_taken_seconds: number;
  mock_test: {
    name: string;
    total_questions: number;
    total_marks: number;
    duration_minutes: number;
  };
}

export default function MockTestResult() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [result, setResult] = useState<TestResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchResult();
  }, [user, attemptId]);

  const fetchResult = async () => {
    if (!attemptId) return;

    const { data, error } = await supabase
      .from("mock_test_attempts")
      .select(`
        id,
        score,
        total_correct,
        total_wrong,
        total_unanswered,
        time_taken_seconds,
        mock_tests (
          name,
          total_questions,
          total_marks,
          duration_minutes
        )
      `)
      .eq("id", attemptId)
      .single();

    if (error || !data) {
      console.error("Failed to fetch result:", error);
      navigate("/mock-tests");
      return;
    }

    const mockTestData = data.mock_tests as unknown as TestResult["mock_test"];
    
    setResult({
      id: data.id,
      score: data.score || 0,
      total_correct: data.total_correct || 0,
      total_wrong: data.total_wrong || 0,
      total_unanswered: data.total_unanswered || 0,
      time_taken_seconds: data.time_taken_seconds || 0,
      mock_test: mockTestData,
    });
    setLoading(false);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    }
    return `${minutes}m ${secs}s`;
  };

  if (loading || !result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const accuracy = result.mock_test.total_questions > 0
    ? Math.round((result.total_correct / result.mock_test.total_questions) * 100)
    : 0;
  
  const scorePercentage = result.mock_test.total_marks > 0
    ? Math.round((result.score / result.mock_test.total_marks) * 100)
    : 0;

  const getPerformanceLevel = (percentage: number) => {
    if (percentage >= 80) return { label: "Excellent", color: "text-green-600" };
    if (percentage >= 60) return { label: "Good", color: "text-blue-600" };
    if (percentage >= 40) return { label: "Average", color: "text-yellow-600" };
    return { label: "Needs Improvement", color: "text-red-600" };
  };

  const performance = getPerformanceLevel(scorePercentage);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8 max-w-4xl">
        <Button
          variant="ghost"
          onClick={() => navigate("/mock-tests")}
          className="mb-6"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Mock Tests
        </Button>

        {/* Result Header */}
        <Card className="mb-6 overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground p-6">
            <h1 className="text-2xl font-bold mb-2">{result.mock_test.name}</h1>
            <p className="opacity-90">Test Completed</p>
          </div>
          <CardContent className="p-6">
            <div className="flex items-center justify-center mb-6">
              <div className="text-center">
                <div className="text-5xl font-bold text-primary mb-2">
                  {result.score.toFixed(1)}
                </div>
                <div className="text-muted-foreground">
                  out of {result.mock_test.total_marks} marks
                </div>
                <Badge className={cn("mt-2", performance.color)} variant="secondary">
                  {performance.label}
                </Badge>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 rounded-lg bg-green-50 border border-green-200">
                <CheckCircle2 className="h-6 w-6 mx-auto mb-2 text-green-600" />
                <div className="text-2xl font-bold text-green-600">{result.total_correct}</div>
                <div className="text-sm text-green-700">Correct</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-red-50 border border-red-200">
                <XCircle className="h-6 w-6 mx-auto mb-2 text-red-600" />
                <div className="text-2xl font-bold text-red-600">{result.total_wrong}</div>
                <div className="text-sm text-red-700">Wrong</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted">
                <Target className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <div className="text-2xl font-bold">{result.total_unanswered}</div>
                <div className="text-sm text-muted-foreground">Unanswered</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-muted">
                <Clock className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                <div className="text-2xl font-bold">{formatTime(result.time_taken_seconds)}</div>
                <div className="text-sm text-muted-foreground">Time Taken</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BarChart3 className="h-5 w-5 text-primary" />
                Accuracy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Overall Accuracy</span>
                  <span className="font-semibold">{accuracy}%</span>
                </div>
                <Progress value={accuracy} className="h-2" />
                <p className="text-sm text-muted-foreground">
                  {result.total_correct} correct out of {result.mock_test.total_questions} questions
                </p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Trophy className="h-5 w-5 text-primary" />
                Score Analysis
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Score Percentage</span>
                  <span className="font-semibold">{scorePercentage}%</span>
                </div>
                <Progress value={scorePercentage} className="h-2" />
                <p className="text-sm text-muted-foreground">
                  {result.score.toFixed(1)} marks out of {result.mock_test.total_marks}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex gap-4 justify-center">
          <Button variant="outline" onClick={() => navigate("/mock-tests")}>
            View All Tests
          </Button>
          <Button className="btn-primary-gradient" onClick={() => navigate("/dashboard")}>
            Go to Dashboard
          </Button>
        </div>
      </main>
      <Footer />
    </div>
  );
}
