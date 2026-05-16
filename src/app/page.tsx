"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signOut } from "firebase/auth";
import { 
  Moon, Sun, Upload, Cpu, Award, MessageSquare, ChevronRight, 
  BarChart3, RefreshCw, CheckCircle2, LogOut, Loader2, Sparkles, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { analyzeResume } from "@/ai/flows/resume-analysis-and-summary";
import { generateInterviewQuestions } from "@/ai/flows/generate-interview-questions";
import { evaluateInterviewResponse } from "@/ai/flows/evaluate-interview-response-flow";
import { generateImprovementSuggestions } from "@/ai/flows/generate-improvement-suggestions";
import { cn } from "@/lib/utils";
import { useUser, useAuth } from "@/firebase";

type Step = "upload" | "profile" | "interview" | "results";
type Proficiency = "Beginner" | "Intermediate" | "Expert";

export default function VantageApp() {
  const [isNightMode, setIsNightMode] = useState(false);
  const [currentStep, setCurrentStep] = useState<Step>("upload");
  const [isLoading, setIsLoading] = useState(false);
  const { user, loading: authLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  
  // Data State
  const [resumeData, setResumeData] = useState<{ summary: string; skills: string[] } | null>(null);
  const [proficiency, setProficiency] = useState<Proficiency>("Intermediate");
  const [questions, setQuestions] = useState<string[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [evaluations, setEvaluations] = useState<{ ranking: string; performanceMetrics: string }[]>([]);
  const [finalFeedback, setFinalFeedback] = useState<{ summary: string; actionableSuggestions: string[] } | null>(null);

  useEffect(() => {
    if (isNightMode) {
      document.body.classList.add("night-view");
    } else {
      document.body.classList.remove("night-view");
    }
  }, [isNightMode]);

  const handleLogout = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push("/login");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Content = event.target?.result as string;
        const result = await analyzeResume({ resumeDataUri: base64Content });
        setResumeData(result);
        setCurrentStep("profile");
        setIsLoading(false);
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Analysis failed", error);
      setIsLoading(false);
    }
  };

  const startInterview = async () => {
    if (!resumeData) return;
    setIsLoading(true);
    try {
      const result = await generateInterviewQuestions({
        resumeSummary: resumeData.summary,
        proficiencyLevel: proficiency,
      });
      setQuestions(result.questions);
      setAnswers(new Array(result.questions.length).fill(""));
      setCurrentStep("interview");
      setIsLoading(false);
    } catch (error) {
      console.error("Question generation failed", error);
      setIsLoading(false);
    }
  };

  const nextQuestion = () => {
    const updatedAnswers = [...answers];
    updatedAnswers[currentQuestionIndex] = currentAnswer;
    setAnswers(updatedAnswers);
    
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setCurrentAnswer(answers[currentQuestionIndex + 1] || "");
    } else {
      finishInterview(updatedAnswers);
    }
  };

  const finishInterview = async (finalAnswers: string[]) => {
    setIsLoading(true);
    try {
      const evals = [];
      for (let i = 0; i < questions.length; i++) {
        const evaluation = await evaluateInterviewResponse({
          resumeSummary: resumeData!.summary,
          proficiencyLevel: proficiency,
          interviewQuestion: questions[i],
          userAnswer: finalAnswers[i],
        });
        evals.push(evaluation);
      }
      setEvaluations(evals);

      const overallRank = evals.some(e => e.ranking === "Needs Improvement") ? "Good" : "Excellent";

      const suggestions = await generateImprovementSuggestions({
        interviewQuestions: questions,
        userAnswers: finalAnswers,
        ranking: overallRank,
        performanceMetrics: JSON.stringify(evals),
      });
      
      setFinalFeedback(suggestions);
      setCurrentStep("results");
      setIsLoading(false);
    } catch (error) {
      console.error("Evaluation failed", error);
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  // Landing Page for Unauthenticated Users
  if (!user) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <header className="flex justify-between items-center p-6 md:px-12 max-w-7xl mx-auto w-full">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
              <Award className="text-primary-foreground h-6 w-6" />
            </div>
            <h1 className="text-2xl font-headline font-bold tracking-tight">Vantage</h1>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="font-semibold">
              <Link href="/login">Sign In</Link>
            </Button>
            <Button asChild className="bg-accent hover:bg-accent/90 text-white rounded-xl font-bold">
              <Link href="/signup">Get Started</Link>
            </Button>
          </div>
        </header>

        <main className="flex-1 flex flex-col items-center justify-center text-center px-4 max-w-5xl mx-auto py-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full border border-primary/20 mb-8 slide-up">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-widest">The Future of Interview Prep</span>
          </div>
          
          <h1 className="text-5xl md:text-7xl font-headline font-bold tracking-tight mb-6 slide-up">
            Master your narrative with <span className="text-primary">Intelligent Precision.</span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mb-12 slide-up leading-relaxed">
            Vantage uses proprietary AI architecture to audit your skills, generate bespoke technical simulations, and provide data-driven feedback on your career trajectory.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 slide-up">
            <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-white rounded-xl h-14 px-10 text-lg font-bold">
              <Link href="/signup">
                Start Free Analysis
                <ChevronRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="glass-card border-white/10 rounded-xl h-14 px-10 text-lg font-bold">
              View Methodology
            </Button>
          </div>

          <div className="mt-24 grid grid-cols-1 md:grid-cols-3 gap-12 text-left w-full slide-up">
            <Card className="glass-card border-none p-8">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                <Cpu className="text-primary h-6 w-6" />
              </div>
              <h3 className="text-xl font-headline font-bold mb-3">Contextual Intelligence</h3>
              <p className="text-muted-foreground leading-relaxed">Our models don't just read keywords; they understand the nuances of your industry and specific role experience.</p>
            </Card>
            <Card className="glass-card border-none p-8">
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center mb-6">
                <Star className="text-accent h-6 w-6" />
              </div>
              <h3 className="text-xl font-headline font-bold mb-3">Expert-Level Paths</h3>
              <p className="text-muted-foreground leading-relaxed">Simulations tailored from Junior entry to Strategic Architect levels, ensuring you are challenged at the right depth.</p>
            </Card>
            <Card className="glass-card border-none p-8">
              <div className="w-12 h-12 bg-success/10 rounded-xl flex items-center justify-center mb-6">
                <BarChart3 className="text-success h-6 w-6" />
              </div>
              <h3 className="text-xl font-headline font-bold mb-3">Metrics That Matter</h3>
              <p className="text-muted-foreground leading-relaxed">Receive objective rankings on technical accuracy, clarity, and problem-solving patterns after every session.</p>
            </Card>
          </div>
        </main>

        <footer className="py-12 border-t border-border/50 text-center">
          <p className="text-muted-foreground text-xs uppercase tracking-[0.2em] font-medium">
            &copy; {new Date().getFullYear()} Vantage Intelligence Systems
          </p>
        </footer>
      </div>
    );
  }

  // Main Application for Authenticated Users
  return (
    <div className="min-h-screen flex flex-col p-4 md:p-8 max-w-6xl mx-auto">
      <header className="flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
            <Award className="text-primary-foreground h-6 w-6" />
          </div>
          <h1 className="text-2xl font-headline font-bold tracking-tight">Vantage</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex flex-col items-end mr-2">
            <span className="text-sm font-bold">{user.displayName || user.email}</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold">Standard Node</span>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsNightMode(!isNightMode)}
            className="rounded-full hover:bg-white/10"
          >
            {isNightMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleLogout}
            className="rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-5 w-5" />
          </Button>
          <div className="h-8 w-px bg-border mx-2" />
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-widest hidden sm:block">
            Step {currentStep === "upload" ? 1 : currentStep === "profile" ? 2 : currentStep === "interview" ? 3 : 4} of 4
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col justify-center">
        {isLoading && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
            <div className="flex flex-col items-center gap-6 slide-up">
              <div className="pulse-ai p-8 bg-primary/10 rounded-full border border-primary/20">
                <Cpu className="h-12 w-12 text-primary animate-pulse" />
              </div>
              <div className="text-center">
                <h3 className="text-xl font-headline font-semibold text-primary">Vantage Intelligence Processing</h3>
                <p className="text-muted-foreground mt-2">Synthesizing professional context...</p>
              </div>
            </div>
          </div>
        )}

        {currentStep === "upload" && (
          <div className="max-w-2xl mx-auto w-full slide-up">
            <div className="text-center mb-10">
              <h2 className="text-4xl font-headline font-bold mb-4">Master your career narrative.</h2>
              <p className="text-muted-foreground text-lg">Upload your resume to receive an AI-powered skill audit and bespoke interview training.</p>
            </div>
            
            <label className="group relative block w-full">
              <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.txt,.doc,.docx" />
              <div className="glass-card h-64 rounded-2xl flex flex-col items-center justify-center border-dashed border-2 border-white/10 group-hover:border-primary/50 transition-all cursor-pointer">
                <div className="p-4 bg-white/5 rounded-full mb-4 group-hover:scale-110 transition-transform">
                  <Upload className="h-8 w-8 text-primary" />
                </div>
                <p className="text-lg font-medium">Drop your resume here</p>
                <p className="text-sm text-muted-foreground mt-2">Supports PDF, TXT or DOC</p>
              </div>
            </label>
            
            <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { icon: Cpu, title: "Context Aware", desc: "Analyzes industry nuances" },
                { icon: Award, title: "Level Targeted", desc: "Junior to Expert paths" },
                { icon: BarChart3, title: "Data Driven", desc: "Detailed performance metrics" }
              ].map((feature, i) => (
                <div key={i} className="flex flex-col items-center text-center p-4">
                  <feature.icon className="h-6 w-6 text-primary/60 mb-3" />
                  <h4 className="font-semibold text-sm">{feature.title}</h4>
                  <p className="text-xs text-muted-foreground mt-1">{feature.desc}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {currentStep === "profile" && resumeData && (
          <div className="max-w-4xl mx-auto w-full slide-up">
            <div className="flex flex-col md:flex-row gap-8 items-start">
              <div className="flex-1 w-full">
                <div className="flex items-center gap-3 mb-6">
                  <Badge variant="outline" className="border-primary text-primary">Resume Analyzed</Badge>
                  <div className="h-px flex-1 bg-border" />
                </div>
                <h2 className="text-3xl font-headline font-bold mb-6">Professional Profile</h2>
                <Card className="glass-card border-none mb-8">
                  <CardContent className="p-6">
                    <p className="text-lg leading-relaxed text-muted-foreground italic">
                      "{resumeData.summary}"
                    </p>
                  </CardContent>
                </Card>
                
                <h3 className="text-xl font-headline font-semibold mb-4 flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success" />
                  Skill Audit
                </h3>
                <div className="flex flex-wrap gap-2">
                  {resumeData.skills.map((skill, i) => (
                    <Badge key={i} variant="secondary" className="px-3 py-1 bg-white/5 hover:bg-white/10 transition-colors">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>

              <div className="w-full md:w-80 space-y-6">
                <Card className="glass-card border-none overflow-hidden">
                  <div className="h-2 bg-primary w-full" />
                  <CardContent className="p-6">
                    <h4 className="font-headline font-bold mb-4 uppercase text-xs tracking-widest text-muted-foreground">Select Proficiency</h4>
                    <div className="space-y-3">
                      {(["Beginner", "Intermediate", "Expert"] as Proficiency[]).map((level) => (
                        <button
                          key={level}
                          onClick={() => setProficiency(level)}
                          className={cn(
                            "w-full p-4 rounded-xl text-left transition-all border",
                            proficiency === level 
                              ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20" 
                              : "bg-white/5 border-white/5 hover:bg-white/10"
                          )}
                        >
                          <div className="font-bold">{level}</div>
                          <div className={cn("text-xs mt-1", proficiency === level ? "text-primary-foreground/80" : "text-muted-foreground")}>
                            {level === "Beginner" && "Foundational concepts & logic"}
                            {level === "Intermediate" && "Applied experience & tools"}
                            {level === "Expert" && "Strategic design & scaling"}
                          </div>
                        </button>
                      ))}
                    </div>
                    <Button 
                      className="w-full mt-8 bg-accent hover:bg-accent/90 text-white rounded-xl h-12 text-lg font-semibold"
                      onClick={startInterview}
                    >
                      Start Interview
                      <ChevronRight className="ml-2 h-5 w-5" />
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {currentStep === "interview" && questions.length > 0 && (
          <div className="max-w-3xl mx-auto w-full slide-up">
            <div className="mb-12">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <span className="text-primary font-bold text-sm uppercase tracking-widest">In Session</span>
                  <h2 className="text-3xl font-headline font-bold mt-1">Question {currentQuestionIndex + 1}</h2>
                </div>
                <div className="text-right text-muted-foreground text-sm">
                  {currentQuestionIndex + 1} / {questions.length}
                </div>
              </div>
              <Progress value={((currentQuestionIndex + 1) / questions.length) * 100} className="h-2 bg-white/5" />
            </div>

            <Card className="glass-card border-none p-8 mb-8 min-h-[160px] flex items-center justify-center">
              <p className="text-2xl font-headline text-center leading-snug">
                {questions[currentQuestionIndex]}
              </p>
            </Card>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-muted-foreground mb-2">
                <MessageSquare className="h-4 w-4" />
                <span className="text-xs uppercase font-semibold tracking-wider">Your Response</span>
              </div>
              <Textarea 
                placeholder="Type your detailed answer here... Vantage will analyze your technical depth and clarity."
                className="min-h-[200px] glass-card border-white/10 text-lg p-6 focus:ring-primary rounded-2xl"
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
              />
              <div className="flex justify-end gap-4 pt-4">
                <Button 
                  variant="ghost" 
                  onClick={() => setCurrentStep("profile")}
                  className="rounded-xl"
                >
                  Exit Session
                </Button>
                <Button 
                  onClick={nextQuestion}
                  disabled={!currentAnswer.trim()}
                  className="bg-accent hover:bg-accent/90 text-white px-8 rounded-xl h-12 font-bold"
                >
                  {currentQuestionIndex === questions.length - 1 ? "Complete Interview" : "Next Question"}
                </Button>
              </div>
            </div>
          </div>
        )}

        {currentStep === "results" && finalFeedback && (
          <div className="max-w-5xl mx-auto w-full slide-up">
            <div className="text-center mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-success/10 text-success rounded-full border border-success/20 mb-4">
                <Award className="h-4 w-4" />
                <span className="text-xs font-bold uppercase tracking-widest">Interview Evaluation Complete</span>
              </div>
              <h2 className="text-4xl font-headline font-bold">Vantage Intelligence Report</h2>
              <p className="text-muted-foreground mt-2">Objective performance breakdown and growth trajectory.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
              <Card className="glass-card border-none lg:col-span-2 overflow-hidden">
                <div className="p-8">
                  <h3 className="text-xl font-headline font-bold mb-6 flex items-center gap-3">
                    <CheckCircle2 className="h-6 w-6 text-success" />
                    Key Improvement Areas
                  </h3>
                  <div className="bg-white/5 rounded-2xl p-6 border border-white/5 mb-8">
                    <p className="text-lg font-medium leading-relaxed text-muted-foreground italic">
                      "{finalFeedback.summary}"
                    </p>
                  </div>

                  <h4 className="font-bold mb-4 uppercase text-xs tracking-widest text-muted-foreground">Actionable Suggestions</h4>
                  <div className="space-y-4">
                    {finalFeedback.actionableSuggestions.map((suggestion, i) => (
                      <div key={i} className="flex gap-4 p-4 bg-white/5 border border-white/5 rounded-xl hover:bg-white/10 transition-colors">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold text-sm">
                          {i + 1}
                        </div>
                        <p className="text-muted-foreground">{suggestion}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <div className="space-y-6">
                <Card className="glass-card border-none p-6 text-center">
                   <h4 className="font-headline font-bold mb-4 uppercase text-xs tracking-widest text-muted-foreground">Overall Rank</h4>
                   <div className="text-5xl font-headline font-black text-primary mb-2">GOLD</div>
                   <p className="text-sm text-muted-foreground">Based on {questions.length} situational questions</p>
                </Card>

                <Card className="glass-card border-none p-6">
                  <h4 className="font-headline font-bold mb-6 uppercase text-xs tracking-widest text-muted-foreground">Response Quality</h4>
                  <div className="space-y-4">
                    {evaluations.map((ev, i) => (
                      <div key={i} className="space-y-2">
                        <div className="flex justify-between text-xs font-bold">
                          <span className="truncate max-w-[140px]">Q{i+1}: {questions[i]}</span>
                          <span className={cn(
                            ev.ranking === "Excellent" ? "text-success" : 
                            ev.ranking === "Good" ? "text-accent" : "text-warning"
                          )}>{ev.ranking}</span>
                        </div>
                        <Progress 
                          value={ev.ranking === "Excellent" ? 100 : ev.ranking === "Good" ? 75 : 40} 
                          className={cn(
                            "h-1.5",
                            ev.ranking === "Excellent" ? "[&>div]:bg-success" : 
                            ev.ranking === "Good" ? "[&>div]:bg-accent" : "[&>div]:bg-warning"
                          )} 
                        />
                      </div>
                    ))}
                  </div>
                </Card>

                <Button 
                  onClick={() => {
                    setCurrentStep("upload");
                    setResumeData(null);
                    setQuestions([]);
                    setAnswers([]);
                    setEvaluations([]);
                  }}
                  className="w-full bg-white/5 hover:bg-white/10 border border-white/10 h-12 rounded-xl"
                  variant="outline"
                >
                  <RefreshCw className="mr-2 h-4 w-4" />
                  New Analysis
                </Button>
              </div>
            </div>

            <Tabs defaultValue="q1" className="w-full mb-12">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-headline font-bold">Detailed Breakdown</h3>
                <TabsList className="bg-white/5 border border-white/10 p-1 rounded-xl">
                  {questions.map((_, i) => (
                    <TabsTrigger key={i} value={`q${i+1}`} className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                      Q{i+1}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </div>
              
              {evaluations.map((ev, i) => (
                <TabsContent key={i} value={`q${i+1}`} className="slide-up">
                  <Card className="glass-card border-none p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div>
                        <h4 className="font-bold text-xs uppercase text-muted-foreground tracking-widest mb-2">Question</h4>
                        <p className="text-lg font-semibold mb-6">{questions[i]}</p>
                        
                        <h4 className="font-bold text-xs uppercase text-muted-foreground tracking-widest mb-2">Performance Metrics</h4>
                        <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed whitespace-pre-wrap">
                          {ev.performanceMetrics}
                        </div>
                      </div>
                      <div className="bg-black/20 rounded-2xl p-6 border border-white/5">
                        <h4 className="font-bold text-xs uppercase text-muted-foreground tracking-widest mb-4">Submitted Answer</h4>
                        <p className="text-sm italic leading-relaxed text-muted-foreground">
                          "{answers[i] || "No answer provided."}"
                        </p>
                      </div>
                    </div>
                  </Card>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        )}
      </main>

      <footer className="mt-auto pt-12 pb-6 border-t border-border/50 text-center">
        <p className="text-muted-foreground text-xs uppercase tracking-[0.2em] font-medium">
          Powered by Vantage AI Architecture &bull; {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
