import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  BookOpen
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

interface Subject {
  id: string;
  name: string;
  icon: string;
  description: string;
  question_count: number;
  color: string;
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

export function SubjectsSection() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    const { data } = await supabase
      .from("subjects")
      .select("*")
      .order("name");

    if (data) {
      setSubjects(data);
    }
  };

  return (
    <section className="py-20 bg-card">
      <div className="container">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            GATE DA Subject Practice
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Master Data Science & AI subjects with adaptive questions tailored to your level. 
            Our ELO-based system ensures you always get the right challenge.
          </p>
        </div>

        {/* Subjects Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {subjects.map((subject, index) => {
            const IconComponent = iconMap[subject.icon] || BookOpen;
            return (
              <div
                key={subject.id}
                className="feature-card group cursor-pointer rounded-xl p-5 border border-border hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${index * 50}ms` }}
                onClick={() => navigate(`/practice/${subject.id}`)}
              >
                <div className="flex items-start gap-4">
                  <div 
                    className="subject-icon p-2.5 rounded-lg"
                    style={{ backgroundColor: subject.color }}
                  >
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {subject.name}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {subject.description}
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm text-primary font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Start Practice
                  <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </div>
            );
          })}
        </div>

        {/* View All Button */}
        <div className="text-center mt-10">
          <Button variant="outline" size="lg" onClick={() => navigate("/subjects")}>
            View All Subjects
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </div>
    </section>
  );
}
