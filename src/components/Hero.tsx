import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Play, CheckCircle } from "lucide-react";
import heroImage from "@/assets/hero-students.png";

const highlights = [
  "ELO-Based Adaptive Questions",
  "Personalized Practice",
  "Full Mock Tests",
  "Progress Tracking",
];

export function Hero() {
  const navigate = useNavigate();

  return (
    <section className="hero-section py-16 lg:py-24">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8 animate-fade-in">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full text-primary text-sm font-medium">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              GATE DA 2025 Preparation
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight text-balance">
              Crack GATE DA with{" "}
              <span className="text-primary">AI-Powered</span> Learning
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg">
              Personalized preparation for GATE Data Science & Artificial Intelligence. 
              Questions adapt to your level using ELO rating - no two students get the same experience.
            </p>

            {/* Highlights */}
            <div className="grid grid-cols-2 gap-3">
              {highlights.map((item) => (
                <div key={item} className="flex items-center gap-2 text-sm text-foreground">
                  <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Button 
                size="lg" 
                className="btn-accent-gradient group"
                onClick={() => navigate("/auth?tab=signup")}
              >
                Start Learning Free
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="group"
                onClick={() => navigate("/subjects")}
              >
                <Play className="mr-2 h-4 w-4" />
                Explore Subjects
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="pt-4 flex items-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-8 h-8 rounded-full bg-gradient-to-br from-primary/20 to-primary/40 border-2 border-card flex items-center justify-center text-xs font-medium text-primary"
                    >
                      {i}K
                    </div>
                  ))}
                </div>
                <span>GATE DA Aspirants</span>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center gap-1">
                <span className="text-yellow-500">★★★★★</span>
                <span>4.9/5 Rating</span>
              </div>
            </div>
          </div>

          {/* Right Image */}
          <div className="relative lg:pl-8 animate-slide-up">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-primary/10 rounded-3xl blur-3xl" />
              <img
                src={heroImage}
                alt="Students preparing for GATE DA exam"
                className="relative rounded-2xl shadow-2xl w-full object-cover"
              />
              
              {/* Floating Stats Card */}
              <div className="absolute -bottom-6 -left-6 bg-card p-4 rounded-xl shadow-lg border border-border animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Adaptive Learning</p>
                    <p className="text-xs text-muted-foreground">Questions match your level</p>
                  </div>
                </div>
              </div>

              {/* Floating Question Card */}
              <div className="absolute -top-4 -right-4 bg-card p-3 rounded-xl shadow-lg border border-border hidden sm:block">
                <div className="text-xs text-muted-foreground mb-1">Your ELO Rating</div>
                <div className="text-2xl font-bold text-primary">1500</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
