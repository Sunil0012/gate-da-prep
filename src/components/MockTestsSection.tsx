import { Button } from "@/components/ui/button";
import { Clock, FileText, Users, ArrowRight, Star } from "lucide-react";

const mockTests = [
  {
    id: 1,
    title: "GATE 2024 Full Mock Test",
    duration: "180 mins",
    questions: 65,
    attempts: 12500,
    difficulty: "Moderate",
    isPopular: true,
  },
  {
    id: 2,
    title: "Data Structures & Algorithms",
    duration: "60 mins",
    questions: 25,
    attempts: 8200,
    difficulty: "Hard",
    isPopular: false,
  },
  {
    id: 3,
    title: "Computer Networks Complete",
    duration: "45 mins",
    questions: 20,
    attempts: 5600,
    difficulty: "Easy",
    isPopular: false,
  },
  {
    id: 4,
    title: "Previous Year 2023 Paper",
    duration: "180 mins",
    questions: 65,
    attempts: 15300,
    difficulty: "Moderate",
    isPopular: true,
  },
];

const difficultyColors: Record<string, string> = {
  Easy: "bg-green-100 text-green-700",
  Moderate: "bg-yellow-100 text-yellow-700",
  Hard: "bg-red-100 text-red-700",
};

export function MockTestsSection() {
  return (
    <section className="py-20 bg-card">
      <div className="container">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-4">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Mock Tests
            </h2>
            <p className="text-muted-foreground">
              Simulate the real GATE exam experience with our comprehensive mock tests.
            </p>
          </div>
          <Button variant="outline">
            View All Tests
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>

        {/* Mock Tests Grid */}
        <div className="grid md:grid-cols-2 gap-5">
          {mockTests.map((test) => (
            <div
              key={test.id}
              className="feature-card rounded-xl p-6 border border-border group"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {test.isPopular && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-warning">
                        <Star className="h-3 w-3 fill-current" />
                        Popular
                      </span>
                    )}
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${difficultyColors[test.difficulty]}`}>
                      {test.difficulty}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {test.title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-6 text-sm text-muted-foreground mb-5">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" />
                  {test.duration}
                </div>
                <div className="flex items-center gap-1.5">
                  <FileText className="h-4 w-4" />
                  {test.questions} Questions
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="h-4 w-4" />
                  {(test.attempts / 1000).toFixed(1)}K Attempts
                </div>
              </div>

              <Button className="w-full btn-primary-gradient group-hover:shadow-lg transition-shadow">
                Start Test
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
