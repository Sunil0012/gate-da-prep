import { TrendingUp, Target, Clock, Award } from "lucide-react";

const stats = [
  {
    label: "Questions Solved",
    value: "2,450",
    change: "+120 this week",
    icon: Target,
    color: "text-blue-500",
    bgColor: "bg-blue-500/10",
  },
  {
    label: "Accuracy Rate",
    value: "78%",
    change: "+5% from last month",
    icon: TrendingUp,
    color: "text-green-500",
    bgColor: "bg-green-500/10",
  },
  {
    label: "Study Hours",
    value: "156",
    change: "18 hrs this week",
    icon: Clock,
    color: "text-purple-500",
    bgColor: "bg-purple-500/10",
  },
  {
    label: "Mock Test Rank",
    value: "#342",
    change: "Top 5% nationally",
    icon: Award,
    color: "text-orange-500",
    bgColor: "bg-orange-500/10",
  },
];

const subjectProgress = [
  { name: "Data Structures", progress: 85, color: "bg-blue-500" },
  { name: "Algorithms", progress: 72, color: "bg-purple-500" },
  { name: "Database Systems", progress: 65, color: "bg-green-500" },
  { name: "Operating Systems", progress: 58, color: "bg-orange-500" },
  { name: "Computer Networks", progress: 45, color: "bg-pink-500" },
];

export function ProgressPreview() {
  return (
    <section className="py-20">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Track Your Progress
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Get detailed insights into your preparation with comprehensive analytics and performance tracking.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="stat-card"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-lg ${stat.bgColor} flex items-center justify-center`}>
                  <stat.icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <span className="text-sm text-muted-foreground">{stat.label}</span>
              </div>
              <p className="text-3xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
            </div>
          ))}
        </div>

        {/* Subject Progress */}
        <div className="feature-card rounded-xl p-6 border border-border">
          <h3 className="text-lg font-semibold text-foreground mb-6">
            Subject-wise Progress
          </h3>
          <div className="space-y-5">
            {subjectProgress.map((subject) => (
              <div key={subject.name}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-foreground">{subject.name}</span>
                  <span className="text-sm text-muted-foreground">{subject.progress}%</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full ${subject.color} rounded-full transition-all duration-1000`}
                    style={{ width: `${subject.progress}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
