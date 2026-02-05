import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  BarChart3, 
  Grid3X3, 
  TrendingUp, 
  Code2, 
  Database, 
  Brain, 
  Sparkles, 
  Layers,
  ArrowRight,
  BookOpen,
  Loader2,
  Lock
} from "lucide-react";
import { toast } from "sonner";

interface Subject {
  id: string;
  name: string;
  icon: string;
  description: string;
  question_count: number;
  color: string;
}

interface SubjectProgress {
  subject_id: string;
  attempted: number;
  correct: number;
}

const iconMap: Record<string, React.ElementType> = {
  BarChart3,
  Grid3X3,
  TrendingUp,
  Code2,
  Database,
  Brain,
  Sparkles,
  Layers,
};

export default function Subjects() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [progress, setProgress] = useState<Record<string, SubjectProgress>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSubjects();
    if (user) {
      fetchProgress();
    }
  }, [user]);

  const fetchSubjects = async () => {
    const { data, error } = await supabase
      .from("subjects")
      .select("*")
      .order("name");

    if (error) {
      toast.error("Failed to load subjects");
      console.error(error);
    } else {
      setSubjects(data || []);
    }
    setLoading(false);
  };

  const fetchProgress = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("question_attempts")
      .select(`
        question_id,
        is_correct,
        questions!inner(subject_id)
      `)
      .eq("user_id", user.id);

    if (!error && data) {
      const progressMap: Record<string, SubjectProgress> = {};
      
      data.forEach((attempt: any) => {
        const subjectId = attempt.questions.subject_id;
        if (!progressMap[subjectId]) {
          progressMap[subjectId] = { subject_id: subjectId, attempted: 0, correct: 0 };
        }
        progressMap[subjectId].attempted++;
        if (attempt.is_correct) {
          progressMap[subjectId].correct++;
        }
      });

      setProgress(progressMap);
    }
  };

  const handleStartPractice = (subjectId: string) => {
    if (!user) {
      toast.error("Please login to start practicing");
      navigate("/auth");
      return;
    }
    navigate(`/practice/${subjectId}`);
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
          <h1 className="text-3xl font-bold text-foreground mb-2">GATE DA Subjects</h1>
          <p className="text-muted-foreground">
            Practice questions tailored to your level. Questions adapt based on your ELO rating.
          </p>
        </div>

        {!user && (
          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-primary" />
                <span className="text-sm">Login to track your progress and get personalized questions</span>
              </div>
              <Button size="sm" onClick={() => navigate("/auth")}>
                Login
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {subjects.map((subject) => {
            const IconComponent = iconMap[subject.icon] || BookOpen;
            const subjectProgress = progress[subject.id];
            const accuracy = subjectProgress 
              ? Math.round((subjectProgress.correct / subjectProgress.attempted) * 100) 
              : 0;

            return (
              <Card 
                key={subject.id} 
                className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start gap-3">
                    <div 
                      className="p-2.5 rounded-lg" 
                      style={{ backgroundColor: `${subject.color}20` }}
                    >
                      <IconComponent 
                        className="h-6 w-6" 
                        style={{ color: subject.color }} 
                      />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg group-hover:text-primary transition-colors">
                        {subject.name}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1">
                        {subject.question_count} Questions
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                    {subject.description}
                  </p>

                  {user && subjectProgress && (
                    <div className="mb-4 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">
                          {subjectProgress.attempted} attempted
                        </span>
                        <span className="font-medium text-foreground">{accuracy}% accuracy</span>
                      </div>
                      <Progress value={accuracy} className="h-1.5" />
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button 
                      className="flex-1 btn-primary-gradient"
                      onClick={() => handleStartPractice(subject.id)}
                    >
                      Practice
                      <ArrowRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </main>
      <Footer />
    </div>
  );
}
