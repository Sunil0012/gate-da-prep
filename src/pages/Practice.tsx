import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Trophy,
  Loader2,
  BookOpen,
  TrendingUp,
  TrendingDown,
  RotateCcw
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface Question {
  id: string;
  subject_id: string;
  content: string;
  options: string[];
  elo_rating: number;
  difficulty: string;
}

interface AnswerResult {
  is_correct: boolean;
  correct_option: number;
  new_user_elo: number;
  elo_change: number;
}

export default function Practice() {
  const { subjectId } = useParams();
  const navigate = useNavigate();
  const { user, profile, refreshProfile } = useAuth();
  
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answerResult, setAnswerResult] = useState<AnswerResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [subjectName, setSubjectName] = useState("");
  const [sessionStats, setSessionStats] = useState({
    attempted: 0,
    correct: 0,
    eloChange: 0,
  });
  const [startTime, setStartTime] = useState<number>(Date.now());

  useEffect(() => {
    if (!user) {
      navigate("/auth");
      return;
    }
    fetchSubject();
    fetchQuestions();
  }, [user, subjectId]);

  const fetchSubject = async () => {
    if (!subjectId) return;
    
    const { data } = await supabase
      .from("subjects")
      .select("name")
      .eq("id", subjectId)
      .single();

    if (data) {
      setSubjectName(data.name);
    }
  };

  const fetchQuestions = async () => {
    if (!subjectId) return;
    
    setLoading(true);
    
    const { data, error } = await supabase
      .rpc("get_adaptive_questions", {
        p_subject_id: subjectId,
        p_limit: 10,
      });

    if (error) {
      console.error("Error fetching questions:", error);
      toast.error("Failed to load questions");
    } else if (data && data.length > 0) {
      const formattedQuestions = data.map((q: any) => ({
        ...q,
        options: Array.isArray(q.options) ? q.options : JSON.parse(q.options || "[]"),
      }));
      setQuestions(formattedQuestions);
    } else {
      toast.info("No more questions available for this subject");
    }
    
    setLoading(false);
    setStartTime(Date.now());
  };

  const handleSubmitAnswer = async () => {
    if (selectedOption === null || !questions[currentIndex]) return;
    
    setSubmitting(true);
    const timeTaken = Math.round((Date.now() - startTime) / 1000);

    const { data, error } = await supabase
      .rpc("record_question_attempt", {
        p_question_id: questions[currentIndex].id,
        p_selected_option: selectedOption,
        p_time_taken_seconds: timeTaken,
      });

    if (error) {
      console.error("Error submitting answer:", error);
      toast.error("Failed to submit answer");
    } else if (data) {
      const result = data as unknown as AnswerResult;
      setAnswerResult(result);
      setSessionStats((prev) => ({
        attempted: prev.attempted + 1,
        correct: prev.correct + (result.is_correct ? 1 : 0),
        eloChange: prev.eloChange + result.elo_change,
      }));
      await refreshProfile();
    }

    setSubmitting(false);
  };

  const handleNextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setAnswerResult(null);
      setStartTime(Date.now());
    }
  };

  const handleLoadMore = async () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setAnswerResult(null);
    await fetchQuestions();
  };

  const currentQuestion = questions[currentIndex];
  const progressPercent = ((currentIndex + 1) / questions.length) * 100;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-8">
          <Card className="max-w-lg mx-auto text-center p-8">
            <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Questions Available</h2>
            <p className="text-muted-foreground mb-4">
              You've attempted all available questions in this subject, or no questions have been added yet.
            </p>
            <Button onClick={() => navigate("/subjects")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Subjects
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-6 max-w-4xl">
        {/* Header Stats */}
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => navigate("/subjects")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            {subjectName}
          </Button>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="gap-1.5">
              <Trophy className="h-3.5 w-3.5" />
              ELO: {profile?.elo_rating || 1500}
            </Badge>
            <Badge 
              variant="outline" 
              className={cn(
                "gap-1.5",
                sessionStats.eloChange > 0 && "text-green-600 border-green-200 bg-green-50",
                sessionStats.eloChange < 0 && "text-red-600 border-red-200 bg-red-50"
              )}
            >
              {sessionStats.eloChange >= 0 ? (
                <TrendingUp className="h-3.5 w-3.5" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              {sessionStats.eloChange >= 0 ? "+" : ""}{sessionStats.eloChange}
            </Badge>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-muted-foreground">
              Question {currentIndex + 1} of {questions.length}
            </span>
            <span className="text-muted-foreground">
              {sessionStats.correct}/{sessionStats.attempted} correct
            </span>
          </div>
          <Progress value={progressPercent} className="h-2" />
        </div>

        {/* Question Card */}
        <Card className="mb-6">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <Badge 
                variant="secondary"
                className={cn(
                  currentQuestion.difficulty === "easy" && "bg-green-100 text-green-700",
                  currentQuestion.difficulty === "medium" && "bg-yellow-100 text-yellow-700",
                  currentQuestion.difficulty === "hard" && "bg-red-100 text-red-700"
                )}
              >
                {currentQuestion.difficulty.charAt(0).toUpperCase() + currentQuestion.difficulty.slice(1)}
              </Badge>
              <span className="text-xs text-muted-foreground">
                Question ELO: {currentQuestion.elo_rating}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm max-w-none mb-6">
              <p className="text-foreground text-base leading-relaxed whitespace-pre-wrap">
                {currentQuestion.content}
              </p>
            </div>

            <RadioGroup
              value={selectedOption?.toString()}
              onValueChange={(value) => !answerResult && setSelectedOption(parseInt(value))}
              className="space-y-3"
            >
              {currentQuestion.options.map((option, index) => {
                const isSelected = selectedOption === index;
                const isCorrect = answerResult?.correct_option === index;
                const isWrong = answerResult && isSelected && !answerResult.is_correct;

                return (
                  <div
                    key={index}
                    className={cn(
                      "flex items-center space-x-3 rounded-lg border p-4 transition-all",
                      !answerResult && isSelected && "border-primary bg-primary/5",
                      !answerResult && !isSelected && "hover:border-primary/50 hover:bg-muted/50",
                      answerResult && isCorrect && "border-green-500 bg-green-50",
                      isWrong && "border-red-500 bg-red-50",
                      answerResult && "cursor-default"
                    )}
                  >
                    <RadioGroupItem
                      value={index.toString()}
                      id={`option-${index}`}
                      disabled={!!answerResult}
                      className={cn(
                        answerResult && isCorrect && "border-green-500 text-green-500",
                        isWrong && "border-red-500 text-red-500"
                      )}
                    />
                    <Label
                      htmlFor={`option-${index}`}
                      className={cn(
                        "flex-1 cursor-pointer text-sm",
                        answerResult && "cursor-default"
                      )}
                    >
                      {option}
                    </Label>
                    {answerResult && isCorrect && (
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    )}
                    {isWrong && (
                      <XCircle className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                );
              })}
            </RadioGroup>

            {/* Result Feedback */}
            {answerResult && (
              <div
                className={cn(
                  "mt-6 p-4 rounded-lg flex items-center gap-3",
                  answerResult.is_correct ? "bg-green-50 border border-green-200" : "bg-red-50 border border-red-200"
                )}
              >
                {answerResult.is_correct ? (
                  <>
                    <CheckCircle2 className="h-6 w-6 text-green-500 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-green-700">Correct!</p>
                      <p className="text-sm text-green-600">
                        ELO +{answerResult.elo_change} → {answerResult.new_user_elo}
                      </p>
                    </div>
                  </>
                ) : (
                  <>
                    <XCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-red-700">Incorrect</p>
                      <p className="text-sm text-red-600">
                        ELO {answerResult.elo_change} → {answerResult.new_user_elo}
                      </p>
                    </div>
                  </>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex justify-between">
          <Button
            variant="outline"
            onClick={() => navigate("/subjects")}
          >
            End Session
          </Button>

          <div className="flex gap-3">
            {!answerResult ? (
              <Button
                className="btn-primary-gradient"
                onClick={handleSubmitAnswer}
                disabled={selectedOption === null || submitting}
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                ) : null}
                Submit Answer
              </Button>
            ) : currentIndex < questions.length - 1 ? (
              <Button
                className="btn-primary-gradient"
                onClick={handleNextQuestion}
              >
                Next Question
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                className="btn-primary-gradient"
                onClick={handleLoadMore}
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                Load More Questions
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
