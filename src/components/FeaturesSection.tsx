import { 
  BookMarked, 
  Target, 
  TrendingUp, 
  Brain,
  Clock,
  Award
} from "lucide-react";

const features = [
  {
    icon: BookMarked,
    title: "Practice Questions",
    description: "Access 10,000+ curated questions across all GATE subjects with detailed solutions and explanations.",
    color: "bg-blue-500",
  },
  {
    icon: Target,
    title: "Mock Tests",
    description: "Take full-length mock tests simulating real GATE exam environment with instant results.",
    color: "bg-purple-500",
  },
  {
    icon: TrendingUp,
    title: "Progress Tracking",
    description: "Monitor your preparation with detailed analytics, accuracy trends, and performance insights.",
    color: "bg-green-500",
  },
  {
    icon: Brain,
    title: "AI Recommendations",
    description: "Get personalized study plans and question recommendations based on your strengths and weaknesses.",
    color: "bg-orange-500",
  },
  {
    icon: Clock,
    title: "Previous Year Papers",
    description: "Practice with previous year GATE papers from 2000-2024 with topic-wise filtering.",
    color: "bg-pink-500",
  },
  {
    icon: Award,
    title: "Leaderboard",
    description: "Compete with peers, track your rank, and stay motivated with our gamified learning approach.",
    color: "bg-cyan-500",
  },
];

export function FeaturesSection() {
  return (
    <section className="py-20">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Everything You Need to Crack GATE
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Our platform provides all the tools and resources for comprehensive GATE preparation.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="feature-card rounded-xl p-6 border border-border"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className={`subject-icon ${feature.color} mb-4`}>
                <feature.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
