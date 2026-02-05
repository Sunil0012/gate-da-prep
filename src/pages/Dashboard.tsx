import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { 
  Trophy,
  Target,
  Clock,
  TrendingUp,
  BookOpen,
  BarChart3,
  Calendar,
  Award,
  ChevronRight,
  Loader2,
  User,
  GraduationCap,
  Save
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

interface SubjectProgress {
  subject_name: string;
  attempted: number;
  correct: number;
  color: string;
}

interface EloHistory {
  date: string;
  elo: number;
}

interface RecentAttempt {
  id: string;
  is_correct: boolean;
  attempted_at: string;
  elo_change: number;
  subject_name: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, profile, loading: authLoading, updateProfile, refreshProfile } = useAuth();
  const [subjectProgress, setSubjectProgress] = useState<SubjectProgress[]>([]);
  const [eloHistory, setEloHistory] = useState<EloHistory[]>([]);
  const [recentAttempts, setRecentAttempts] = useState<RecentAttempt[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Profile edit state
  const [fullName, setFullName] = useState("");
  const [college, setCollege] = useState("");
  const [targetYear, setTargetYear] = useState("");

  useEffect(() => {
    if (!user && !authLoading) {
      navigate("/auth");
      return;
    }
    if (user) {
      fetchDashboardData();
    }
  }, [user, authLoading]);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setCollege(profile.college || "");
      setTargetYear(profile.target_gate_year?.toString() || "");
    }
  }, [profile]);

  const fetchDashboardData = async () => {
    await Promise.all([
      fetchSubjectProgress(),
      fetchEloHistory(),
      fetchRecentAttempts(),
    ]);
    setLoading(false);
  };

  const fetchSubjectProgress = async () => {
    if (!user) return;

    const { data: attempts } = await supabase
      .from("question_attempts")
      .select(`
        is_correct,
        questions!inner(
          subjects!inner(name, color)
        )
      `)
      .eq("user_id", user.id);

    if (attempts) {
      const progressMap: Record<string, { attempted: number; correct: number; color: string }> = {};
      
      attempts.forEach((attempt: any) => {
        const subjectName = attempt.questions.subjects.name;
        const subjectColor = attempt.questions.subjects.color;
        
        if (!progressMap[subjectName]) {
          progressMap[subjectName] = { attempted: 0, correct: 0, color: subjectColor };
        }
        progressMap[subjectName].attempted++;
        if (attempt.is_correct) {
          progressMap[subjectName].correct++;
        }
      });

      setSubjectProgress(
        Object.entries(progressMap).map(([name, data]) => ({
          subject_name: name,
          ...data,
        }))
      );
    }
  };

  const fetchEloHistory = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("question_attempts")
      .select("user_elo_after, attempted_at")
      .eq("user_id", user.id)
      .order("attempted_at", { ascending: true })
      .limit(30);

    if (data && data.length > 0) {
      const history = data.map((item) => ({
        date: new Date(item.attempted_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
        elo: item.user_elo_after,
      }));
      setEloHistory(history);
    }
  };

  const fetchRecentAttempts = async () => {
    if (!user) return;

    const { data } = await supabase
      .from("question_attempts")
      .select(`
        id,
        is_correct,
        attempted_at,
        user_elo_after,
        user_elo_before,
        questions!inner(
          subjects!inner(name)
        )
      `)
      .eq("user_id", user.id)
      .order("attempted_at", { ascending: false })
      .limit(10);

    if (data) {
      setRecentAttempts(
        data.map((item: any) => ({
          id: item.id,
          is_correct: item.is_correct,
          attempted_at: item.attempted_at,
          elo_change: item.user_elo_after - item.user_elo_before,
          subject_name: item.questions.subjects.name,
        }))
      );
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    const { error } = await updateProfile({
      full_name: fullName,
      college,
      target_gate_year: targetYear ? parseInt(targetYear) : null,
    });

    if (error) {
      toast.error("Failed to update profile");
    } else {
      toast.success("Profile updated successfully");
    }
    setSaving(false);
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const accuracy = profile && profile.total_questions_attempted > 0
    ? Math.round((profile.correct_answers / profile.total_questions_attempted) * 100)
    : 0;

  const pieData = subjectProgress.map((s) => ({
    name: s.subject_name,
    value: s.attempted,
    fill: s.color,
  }));

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              Welcome back, {profile?.full_name || "Student"}!
            </h1>
            <p className="text-muted-foreground mt-1">
              Track your GATE DA preparation progress
            </p>
          </div>
          <Badge variant="outline" className="gap-2 px-4 py-2 text-lg">
            <Trophy className="h-5 w-5 text-primary" />
            ELO: {profile?.elo_rating || 1500}
          </Badge>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Target className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{profile?.total_questions_attempted || 0}</p>
                  <p className="text-xs text-muted-foreground">Questions Attempted</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-green-100">
                  <Award className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{profile?.correct_answers || 0}</p>
                  <p className="text-xs text-muted-foreground">Correct Answers</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-blue-100">
                  <BarChart3 className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{accuracy}%</p>
                  <p className="text-xs text-muted-foreground">Accuracy</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-purple-100">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{profile?.study_hours?.toFixed(1) || 0}h</p>
                  <p className="text-xs text-muted-foreground">Study Hours</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="subjects">Subject Progress</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* ELO Progress Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    ELO Rating Progress
                  </CardTitle>
                  <CardDescription>Your skill level over time</CardDescription>
                </CardHeader>
                <CardContent>
                  {eloHistory.length > 0 ? (
                    <ResponsiveContainer width="100%" height={250}>
                      <LineChart data={eloHistory}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                        <XAxis dataKey="date" className="text-xs" />
                        <YAxis domain={["dataMin - 50", "dataMax + 50"]} className="text-xs" />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="elo"
                          stroke="hsl(var(--primary))"
                          strokeWidth={2}
                          dot={false}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>Start practicing to see your progress!</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-primary" />
                    Recent Activity
                  </CardTitle>
                  <CardDescription>Your latest question attempts</CardDescription>
                </CardHeader>
                <CardContent>
                  {recentAttempts.length > 0 ? (
                    <div className="space-y-3">
                      {recentAttempts.slice(0, 5).map((attempt) => (
                        <div
                          key={attempt.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={cn(
                                "w-2 h-2 rounded-full",
                                attempt.is_correct ? "bg-green-500" : "bg-red-500"
                              )}
                            />
                            <div>
                              <p className="text-sm font-medium">{attempt.subject_name}</p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(attempt.attempted_at).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <Badge
                            variant="outline"
                            className={cn(
                              attempt.elo_change >= 0
                                ? "text-green-600 border-green-200"
                                : "text-red-600 border-red-200"
                            )}
                          >
                            {attempt.elo_change >= 0 ? "+" : ""}{attempt.elo_change}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <Target className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No recent activity</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <div className="grid md:grid-cols-3 gap-4">
              <Card 
                className="cursor-pointer hover:shadow-lg transition-all group"
                onClick={() => navigate("/subjects")}
              >
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <BookOpen className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Practice Questions</h3>
                      <p className="text-sm text-muted-foreground">Subject-wise practice</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover:shadow-lg transition-all group"
                onClick={() => navigate("/mock-tests")}
              >
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-orange-100">
                      <Clock className="h-6 w-6 text-orange-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Mock Tests</h3>
                      <p className="text-sm text-muted-foreground">Full-length practice</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardContent>
              </Card>

              <Card 
                className="cursor-pointer hover:shadow-lg transition-all group"
                onClick={() => navigate("/subjects")}
              >
                <CardContent className="p-6 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-green-100">
                      <TrendingUp className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold">Improve Weak Areas</h3>
                      <p className="text-sm text-muted-foreground">Focus on low-score subjects</p>
                    </div>
                  </div>
                  <ChevronRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="subjects" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Subject Distribution */}
              <Card>
                <CardHeader>
                  <CardTitle>Questions by Subject</CardTitle>
                  <CardDescription>Distribution of your practice</CardDescription>
                </CardHeader>
                <CardContent>
                  {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={100}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.fill} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <BarChart3 className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>Start practicing to see subject distribution!</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Subject Progress List */}
              <Card>
                <CardHeader>
                  <CardTitle>Subject-wise Accuracy</CardTitle>
                  <CardDescription>Performance by subject</CardDescription>
                </CardHeader>
                <CardContent>
                  {subjectProgress.length > 0 ? (
                    <div className="space-y-4">
                      {subjectProgress.map((subject) => {
                        const subjectAccuracy = subject.attempted > 0
                          ? Math.round((subject.correct / subject.attempted) * 100)
                          : 0;
                        return (
                          <div key={subject.subject_name} className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="font-medium">{subject.subject_name}</span>
                              <span className="text-muted-foreground">
                                {subject.correct}/{subject.attempted} ({subjectAccuracy}%)
                              </span>
                            </div>
                            <Progress 
                              value={subjectAccuracy} 
                              className="h-2"
                              style={{ 
                                ["--progress-background" as any]: subject.color 
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                      <div className="text-center">
                        <Target className="h-12 w-12 mx-auto mb-2 opacity-50" />
                        <p>No subject progress yet</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="profile" className="space-y-6">
            <Card className="max-w-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Edit Profile
                </CardTitle>
                <CardDescription>Update your profile information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    value={profile?.email || ""}
                    disabled
                    className="bg-muted"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="college">College/University</Label>
                  <Input
                    id="college"
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="Enter your college name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="targetYear">Target GATE Year</Label>
                  <Input
                    id="targetYear"
                    type="number"
                    value={targetYear}
                    onChange={(e) => setTargetYear(e.target.value)}
                    placeholder="e.g., 2025"
                    min="2024"
                    max="2030"
                  />
                </div>
                <Button 
                  onClick={handleSaveProfile} 
                  disabled={saving}
                  className="btn-primary-gradient"
                >
                  {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
}
