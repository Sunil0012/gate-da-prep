import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  Clock, 
  FileText, 
  Trophy,
  ArrowRight,
  Loader2,
  Lock,
  CheckCircle2
} from "lucide-react";
import { toast } from "sonner";

interface MockTest {
  id: string;
  name: string;
  description: string;
  duration_minutes: number;
  total_questions: number;
  total_marks: number;
  is_active: boolean;
}

interface TestAttempt {
  mock_test_id: string;
  score: number;
  completed_at: string;
}

export default function MockTests() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [mockTests, setMockTests] = useState<MockTest[]>([]);
  const [attempts, setAttempts] = useState<Record<string, TestAttempt>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMockTests();
    if (user) {
      fetchAttempts();
    }
  }, [user]);

  const fetchMockTests = async () => {
    const { data, error } = await supabase
      .from("mock_tests")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Failed to load mock tests");
      console.error(error);
    } else {
      setMockTests(data || []);
    }
    setLoading(false);
  };

  const fetchAttempts = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("mock_test_attempts")
      .select("mock_test_id, score, completed_at")
      .eq("user_id", user.id)
      .not("completed_at", "is", null)
      .order("completed_at", { ascending: false });

    if (!error && data) {
      const attemptsMap: Record<string, TestAttempt> = {};
      data.forEach((attempt) => {
        if (!attemptsMap[attempt.mock_test_id]) {
          attemptsMap[attempt.mock_test_id] = attempt;
        }
      });
      setAttempts(attemptsMap);
    }
  };

  const handleStartTest = (testId: string) => {
    if (!user) {
      toast.error("Please login to take mock tests");
      navigate("/auth");
      return;
    }
    navigate(`/mock-test/${testId}`);
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Mock Tests</h1>
          <p className="text-muted-foreground">
            Full-length practice tests simulating the actual GATE DA exam experience.
          </p>
        </div>

        {!user && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-primary" />
                <span className="text-sm">Login to take mock tests and track your scores</span>
              </div>
              <Button size="sm" onClick={() => navigate("/auth")}>
                Login
              </Button>
            </CardContent>
          </Card>
        )}

        {mockTests.length === 0 ? (
          <Card className="text-center p-8">
            <FileText className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No Mock Tests Available</h2>
            <p className="text-muted-foreground">
              Mock tests will be added soon. Stay tuned!
            </p>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockTests.map((test) => {
              const attempt = attempts[test.id];
              const hasAttempted = !!attempt;

              return (
                <Card 
                  key={test.id} 
                  className="group hover:shadow-lg transition-all duration-300"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{test.name}</CardTitle>
                        <CardDescription className="mt-1">
                          {test.description}
                        </CardDescription>
                      </div>
                      {hasAttempted && (
                        <Badge variant="secondary" className="bg-green-100 text-green-700">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Attempted
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-3 gap-4 mb-4">
                      <div className="text-center p-3 rounded-lg bg-muted">
                        <Clock className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground">Duration</p>
                        <p className="font-semibold text-sm">{test.duration_minutes} min</p>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-muted">
                        <FileText className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground">Questions</p>
                        <p className="font-semibold text-sm">{test.total_questions}</p>
                      </div>
                      <div className="text-center p-3 rounded-lg bg-muted">
                        <Trophy className="h-4 w-4 mx-auto mb-1 text-muted-foreground" />
                        <p className="text-xs text-muted-foreground">Marks</p>
                        <p className="font-semibold text-sm">{test.total_marks}</p>
                      </div>
                    </div>

                    {hasAttempted && (
                      <div className="mb-4 p-3 rounded-lg bg-green-50 border border-green-200">
                        <p className="text-sm text-green-700">
                          Best Score: <span className="font-semibold">{attempt.score?.toFixed(1)}/{test.total_marks}</span>
                        </p>
                      </div>
                    )}

                    <Button 
                      className="w-full btn-primary-gradient"
                      onClick={() => handleStartTest(test.id)}
                    >
                      {hasAttempted ? "Retake Test" : "Start Test"}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
