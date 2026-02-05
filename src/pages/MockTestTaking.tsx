import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  Clock, 
  ChevronLeft,
  ChevronRight,
  Flag,
  CheckCircle2,
  Circle,
  AlertTriangle,
  Loader2
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Question {
  id: string;
  content: string;
  options: string[];
  subject_id: string;
}

interface MockTest {
  id: string;
  name: string;
  duration_minutes: number;
  total_questions: number;
  total_marks: number;
}

export default function MockTestTaking() {
  const { testId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [mockTest, setMockTest] = useState<MockTest | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<Set<string>>(new Set());
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showTimeWarning, setShowTimeWarning] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    initializeTest();
  }, [user, testId]);

  // Timer effect
  useEffect(() => {
    if (timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleAutoSubmit();
          return 0;
        }
        if (prev === 300 && !showTimeWarning) {
          setShowTimeWarning(true);
          toast.warning("5 minutes remaining!");
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeLeft]);

  const initializeTest = async () => {
    if (!testId) return;

    // Fetch mock test details
    const { data: testData, error: testError } = await supabase
      .from("mock_tests")
      .select("*")
      .eq("id", testId)
      .single();

    if (testError || !testData) {
      toast.error("Failed to load test");
      navigate("/mock-tests");
      return;
    }

    setMockTest(testData);
    setTimeLeft(testData.duration_minutes * 60);

    // Fetch adaptive questions for the test
    const { data: questionsData, error: questionsError } = await supabase
      .rpc("get_adaptive_questions", {
        p_subject_id: null,
        p_limit: testData.total_questions,
      });

    if (questionsError || !questionsData || questionsData.length === 0) {
      toast.error("No questions available for this test");
      navigate("/mock-tests");
      return;
    }

    const formattedQuestions = questionsData.map((q: any) => ({
      id: q.id,
      content: q.content,
      options: Array.isArray(q.options) ? q.options : JSON.parse(q.options || "[]"),
      subject_id: q.subject_id,
    }));

    setQuestions(formattedQuestions);

    // Create test attempt
    const { data: attemptData, error: attemptError } = await supabase
      .from("mock_test_attempts")
      .insert({
        user_id: user!.id,
        mock_test_id: testId,
        questions: formattedQuestions.map((q: Question) => q.id),
      })
      .select("id")
      .single();

    if (attemptError) {
      console.error("Failed to create attempt:", attemptError);
      toast.error("Failed to start test");
      navigate("/mock-tests");
      return;
    }

    setAttemptId(attemptData.id);
    setLoading(false);
  };

  const handleAnswerChange = (questionId: string, optionIndex: number) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: optionIndex,
    }));
  };

  const toggleFlag = (questionId: string) => {
    setFlagged((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  const handleAutoSubmit = useCallback(async () => {
    await submitTest();
  }, [answers, attemptId]);

  const submitTest = async () => {
    if (!attemptId || !mockTest) return;

    setSubmitting(true);

    // Calculate score by checking answers
    let totalCorrect = 0;
    let totalWrong = 0;
    let totalUnanswered = 0;

    for (const question of questions) {
      if (answers[question.id] !== undefined) {
        // Get correct answer
        const { data: questionData } = await supabase
          .from("questions")
          .select("correct_option")
          .eq("id", question.id)
          .single();

        if (questionData) {
          if (answers[question.id] === questionData.correct_option) {
            totalCorrect++;
          } else {
            totalWrong++;
          }
        }
      } else {
        totalUnanswered++;
      }
    }

    // Calculate score with negative marking (GATE pattern: +2 for correct, -0.66 for wrong)
    const marksPerQuestion = mockTest.total_marks / mockTest.total_questions;
    const negativeMarks = marksPerQuestion / 3;
    const score = (totalCorrect * marksPerQuestion) - (totalWrong * negativeMarks);
    const finalScore = Math.max(0, score);

    // Update attempt
    const timeTaken = (mockTest.duration_minutes * 60) - timeLeft;

    const { error } = await supabase
      .from("mock_test_attempts")
      .update({
        answers,
        score: finalScore,
        total_correct: totalCorrect,
        total_wrong: totalWrong,
        total_unanswered: totalUnanswered,
        completed_at: new Date().toISOString(),
        time_taken_seconds: timeTaken,
      })
      .eq("id", attemptId);

    if (error) {
      console.error("Failed to submit test:", error);
      toast.error("Failed to submit test");
      setSubmitting(false);
      return;
    }

    toast.success("Test submitted successfully!");
    navigate(`/mock-test-result/${attemptId}`);
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutes}:${secs.toString().padStart(2, "0")}`;
  };

  const currentQuestion = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const flaggedCount = flagged.size;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Loading test...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-sm">
        <div className="container flex items-center justify-between h-14">
          <h1 className="font-semibold text-lg">{mockTest?.name}</h1>
          <div className="flex items-center gap-4">
            <Badge 
              variant="outline" 
              className={cn(
                "gap-1.5 text-base px-3 py-1.5",
                timeLeft < 300 && "bg-red-50 border-red-200 text-red-700"
              )}
            >
              <Clock className="h-4 w-4" />
              {formatTime(timeLeft)}
            </Badge>
            <Button 
              onClick={() => setShowSubmitDialog(true)}
              className="btn-primary-gradient"
            >
              Submit Test
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Question Panel */}
        <main className="flex-1 p-6">
          <Card className="max-w-3xl mx-auto">
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <Badge variant="outline">Question {currentIndex + 1}</Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={cn(
                    flagged.has(currentQuestion.id) && "text-orange-500"
                  )}
                >
                  <Flag className="h-4 w-4 mr-1" />
                  {flagged.has(currentQuestion.id) ? "Flagged" : "Flag"}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="prose prose-sm max-w-none mb-6">
                <p className="text-foreground text-base leading-relaxed whitespace-pre-wrap">
                  {currentQuestion.content}
                </p>
              </div>

              <RadioGroup
                value={answers[currentQuestion.id]?.toString()}
                onValueChange={(value) => handleAnswerChange(currentQuestion.id, parseInt(value))}
                className="space-y-3"
              >
                {currentQuestion.options.map((option, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex items-center space-x-3 rounded-lg border p-4 transition-all cursor-pointer",
                      answers[currentQuestion.id] === index 
                        ? "border-primary bg-primary/5" 
                        : "hover:border-primary/50"
                    )}
                    onClick={() => handleAnswerChange(currentQuestion.id, index)}
                  >
                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                <Button
                  variant="outline"
                  onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
                  disabled={currentIndex === 0}
                >
                  <ChevronLeft className="h-4 w-4 mr-1" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setCurrentIndex(Math.min(questions.length - 1, currentIndex + 1))}
                  disabled={currentIndex === questions.length - 1}
                >
                  Next
                  <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </main>

        {/* Question Navigator Sidebar */}
        <aside className="w-72 border-l bg-card p-4 hidden lg:block">
          <div className="mb-4">
            <h3 className="font-semibold mb-2">Questions</h3>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <CheckCircle2 className="h-3 w-3 text-green-500" />
                {answeredCount} Answered
              </span>
              <span className="flex items-center gap-1">
                <Flag className="h-3 w-3 text-orange-500" />
                {flaggedCount} Flagged
              </span>
            </div>
          </div>

          <ScrollArea className="h-[calc(100vh-200px)]">
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, index) => (
                <Button
                  key={q.id}
                  variant="outline"
                  size="sm"
                  className={cn(
                    "h-10 w-10 p-0 relative",
                    currentIndex === index && "ring-2 ring-primary",
                    answers[q.id] !== undefined && "bg-green-100 border-green-300 text-green-700",
                    flagged.has(q.id) && "border-orange-400"
                  )}
                  onClick={() => setCurrentIndex(index)}
                >
                  {index + 1}
                  {flagged.has(q.id) && (
                    <Flag className="h-2.5 w-2.5 absolute -top-1 -right-1 text-orange-500" />
                  )}
                </Button>
              ))}
            </div>
          </ScrollArea>
        </aside>
      </div>

      {/* Submit Confirmation Dialog */}
      <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Submit Test?</DialogTitle>
            <DialogDescription>
              Please review your progress before submitting.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-3 py-4">
            <div className="flex justify-between p-3 bg-muted rounded-lg">
              <span>Answered</span>
              <span className="font-semibold text-green-600">{answeredCount} / {questions.length}</span>
            </div>
            <div className="flex justify-between p-3 bg-muted rounded-lg">
              <span>Unanswered</span>
              <span className="font-semibold text-red-600">{questions.length - answeredCount}</span>
            </div>
            <div className="flex justify-between p-3 bg-muted rounded-lg">
              <span>Flagged for Review</span>
              <span className="font-semibold text-orange-600">{flaggedCount}</span>
            </div>
          </div>

          {questions.length - answeredCount > 0 && (
            <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-700">
                You have {questions.length - answeredCount} unanswered questions. Unanswered questions will be marked as incorrect.
              </p>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSubmitDialog(false)}>
              Continue Test
            </Button>
            <Button 
              className="btn-primary-gradient" 
              onClick={submitTest}
              disabled={submitting}
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Submit Test
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
