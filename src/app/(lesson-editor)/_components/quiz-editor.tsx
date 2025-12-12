import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AIQuestionSuggestion, AIService } from "@/services/ai-service";
import {
    CheckCircle,
    CheckSquare,
    Circle,
    FileText,
    GripVertical,
    Loader2,
    MessageSquare,
    Plus,
    Sparkles,
    Trash2,
    Type
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface QuizEditorProps {
  file?: any;
  onSave?: (title: string, content: any) => void;
  onCancel?: () => void;
  isPlaceholder?: boolean;
  courseId: string;
  isUploading?: boolean;
  initialContent?: any;
  hasQuizInLesson?: boolean;
  onPublish?: () => void;
}

// Using the same question structure as the exam system
interface Question {
  id: string;
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "essay" | "short_answer" | "fill_in_the_blank" | "numerical";
  difficultyLevel: "easy" | "medium" | "hard";
  category: string;
  points: number;
  options?: { [key: string]: string };
  correctAnswer: { answer: string | string[]; explanation?: string };
  explanation?: string;
  isRequired: boolean;
}

export function QuizEditor({ 
  file, 
  onSave, 
  onCancel, 
  isPlaceholder = false,
  courseId,
  isUploading = false,
  initialContent,
  hasQuizInLesson = false,
  onPublish
}: QuizEditorProps) {
  console.log('QuizEditor props:', { file, initialContent, isPlaceholder });
  
  // Check if this is SCORM content
  const isScormContent = file?.type === "scorm" ||          // Primary: Check type field from backend
                        initialContent?.isScorm ||           // From page.tsx detection
                        file?.scorm?.sco_id;                 // Has SCORM metadata
  
  const [title, setTitle] = useState(file?.title || "");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizSettings, setQuizSettings] = useState({
    timeLimit: 0,
    passingScore: 70,
    allowRetakes: true,
    shuffleQuestions: false
  });
  const [isAILoading, setIsAILoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<AIQuestionSuggestion[]>([]);
  const [showAIDialog, setShowAIDialog] = useState(false);
  const [aiFilters, setAiFilters] = useState({
    questionType: "multiple_choice",
    difficulty: "medium",
    category: "general",
    numberOfQuestions: 3
  });

  useEffect(() => {
    if (file) {
      setTitle(file.title || "");
    }
    
    // Load quiz data from initialContent if available
    if (initialContent && initialContent.questions) {
      console.log('Loading quiz data from initialContent:', initialContent);
      setQuestions(initialContent.questions);
      
      // Also load quiz settings if available
      if (initialContent.settings) {
        setQuizSettings(initialContent.settings);
      }
    } else if (file && file.questions) {
      // Fallback to file.questions if initialContent is not available
      console.log('Loading quiz data from file.questions:', file.questions);
      setQuestions(file.questions);
    }
  }, [file, initialContent]);

  const addQuestion = (type: Question['questionType']) => {
    const newQuestion: Question = {
      id: `q${Date.now()}`,
      questionText: '',
      questionType: type,
      difficultyLevel: 'medium',
      category: 'general',
      points: 1,
      options: type === 'multiple_choice' ? { A: '', B: '', C: '', D: '' } : undefined,
      correctAnswer: { 
        answer: type === 'multiple_choice' ? [] : '', 
        explanation: '' 
      },
      explanation: '',
      isRequired: true
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (questionId: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => 
      q.id === questionId ? { ...q, ...updates } : q
    ));
  };

  const deleteQuestion = (questionId: string) => {
    setQuestions(questions.filter(q => q.id !== questionId));
  };

  const updateOption = (questionId: string, optionKey: string, value: string) => {
    setQuestions(questions.map(q => {
      if (q.id === questionId && q.options) {
        return { 
          ...q, 
          options: { ...q.options, [optionKey]: value }
        };
      }
      return q;
    }));
  };

  const handleSave = () => {
    if (onSave) {
      onSave(title, {
        type: 'quiz',
        questions,
        settings: quizSettings
      });
    }
  };

  const getQuestionTypeIcon = (type: Question['questionType']) => {
    switch (type) {
      case 'multiple_choice':
        return <CheckCircle className="w-4 h-4" />;
      case 'true_false':
        return <Circle className="w-4 h-4" />;
      case 'fill_in_the_blank':
        return <Type className="w-4 h-4" />;
      case 'short_answer':
        return <FileText className="w-4 h-4" />;
      case 'essay':
        return <MessageSquare className="w-4 h-4" />;
      case 'numerical':
        return <CheckSquare className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  const getQuestionTypeLabel = (type: Question['questionType']) => {
    switch (type) {
      case 'multiple_choice':
        return 'Multiple Choice';
      case 'true_false':
        return 'True/False';
      case 'fill_in_the_blank':
        return 'Fill in the Blank';
      case 'short_answer':
        return 'Short Answer';
      case 'essay':
        return 'Essay';
      case 'numerical':
        return 'Numerical';
      default:
        return 'Question';
    }
  };

  const generateAIQuestions = async () => {
    setIsAILoading(true);
    try {
      const response = await AIService.generateQuestionSuggestions({
        courseName: title || "Quiz",
        courseId: courseId,
        questionType: aiFilters.questionType,
        difficulty: aiFilters.difficulty,
        category: aiFilters.category,
        numberOfQuestions: aiFilters.numberOfQuestions
      });
      
      setAiSuggestions(response.suggestions);
      setShowAIDialog(true);
    } catch (error: any) {
      toast.error(error.message || "Failed to generate AI questions");
    } finally {
      setIsAILoading(false);
    }
  };

  const addAIQuestion = (aiQuestion: AIQuestionSuggestion) => {
    const newQuestion: Question = {
      id: `q${Date.now()}`,
      questionText: aiQuestion.question,
      questionType: aiQuestion.questionType as Question['questionType'] || 'multiple_choice',
      difficultyLevel: aiQuestion.difficulty as Question['difficultyLevel'] || 'medium',
      category: aiQuestion.category,
      points: 1,
      options: aiQuestion.options,
      correctAnswer: { 
        answer: aiQuestion.correctAnswer, 
        explanation: aiQuestion.explanation || '' 
      },
      explanation: aiQuestion.explanation || '',
      isRequired: true
    };
    
    setQuestions([...questions, newQuestion]);
    toast.success("AI question added to quiz");
  };

  const renderQuestionEditor = (question: Question) => {
    switch (question.questionType) {
      case 'multiple_choice':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Question</Label>
              <Textarea
                placeholder="Enter your question..."
                value={question.questionText}
                onChange={(e) => updateQuestion(question.id, { questionText: e.target.value })}
                className="min-h-[80px]"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Options</Label>
              {question.options && Object.entries(question.options).map(([key, value]) => (
                <div key={key} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={Array.isArray(question.correctAnswer.answer) 
                      ? question.correctAnswer.answer.includes(key)
                      : question.correctAnswer.answer === key}
                    onChange={(e) => {
                      const currentAnswer = question.correctAnswer.answer;
                      const isArray = Array.isArray(currentAnswer);
                      const currentValues = isArray ? currentAnswer : [currentAnswer];
                      
                      let newAnswer;
                      if (e.target.checked) {
                        // Add the option if not already present
                        newAnswer = [...currentValues.filter(v => v !== key), key];
                      } else {
                        // Remove the option
                        newAnswer = currentValues.filter(v => v !== key);
                      }
                      
                      updateQuestion(question.id, { 
                        correctAnswer: { ...question.correctAnswer, answer: newAnswer }
                      });
                    }}
                    className="w-4 h-4"
                  />
                  <Input
                    placeholder={`Option ${key}`}
                    value={value}
                    onChange={(e) => updateOption(question.id, key, e.target.value)}
                    className="flex-1"
                  />
                </div>
              ))}
            </div>
          </div>
        );

      case 'true_false':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Question</Label>
              <Textarea
                placeholder="Enter your question..."
                value={question.questionText}
                onChange={(e) => updateQuestion(question.id, { questionText: e.target.value })}
                className="min-h-[80px]"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Correct Answer</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${question.id}`}
                    value="true"
                    checked={question.correctAnswer.answer === 'true'}
                    onChange={(e) => updateQuestion(question.id, { 
                      correctAnswer: { ...question.correctAnswer, answer: e.target.value }
                    })}
                    className="w-4 h-4"
                  />
                  True
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name={`correct-${question.id}`}
                    value="false"
                    checked={question.correctAnswer.answer === 'false'}
                    onChange={(e) => updateQuestion(question.id, { 
                      correctAnswer: { ...question.correctAnswer, answer: e.target.value }
                    })}
                    className="w-4 h-4"
                  />
                  False
                </label>
              </div>
            </div>
          </div>
        );

      case 'fill_in_the_blank':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Question</Label>
              <Textarea
                placeholder="Enter your question with ___ for blanks..."
                value={question.questionText}
                onChange={(e) => updateQuestion(question.id, { questionText: e.target.value })}
                className="min-h-[80px]"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Correct Answer</Label>
              <Input
                placeholder="Enter the correct answer"
                value={question.correctAnswer.answer}
                onChange={(e) => updateQuestion(question.id, { 
                  correctAnswer: { ...question.correctAnswer, answer: e.target.value }
                })}
              />
            </div>
          </div>
        );

      case 'short_answer':
      case 'essay':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Question</Label>
              <Textarea
                placeholder="Enter your question..."
                value={question.questionText}
                onChange={(e) => updateQuestion(question.id, { questionText: e.target.value })}
                className="min-h-[80px]"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Sample Answer (Optional)</Label>
              <Textarea
                placeholder="Enter a sample answer or key points..."
                value={question.correctAnswer.answer}
                onChange={(e) => updateQuestion(question.id, { 
                  correctAnswer: { ...question.correctAnswer, answer: e.target.value }
                })}
                className="min-h-[60px]"
              />
            </div>
          </div>
        );

      case 'numerical':
        return (
          <div className="space-y-3">
            <div className="space-y-2">
              <Label className="text-sm font-medium">Question</Label>
              <Textarea
                placeholder="Enter your numerical question..."
                value={question.questionText}
                onChange={(e) => updateQuestion(question.id, { questionText: e.target.value })}
                className="min-h-[80px]"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-medium">Correct Answer</Label>
              <Input
                type="number"
                placeholder="Enter the numerical answer"
                value={question.correctAnswer.answer}
                onChange={(e) => updateQuestion(question.id, { 
                  correctAnswer: { ...question.correctAnswer, answer: e.target.value }
                })}
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-2">
            <Label className="text-sm font-medium">Question</Label>
            <Textarea
              placeholder="Enter your question..."
              value={question.questionText}
              onChange={(e) => updateQuestion(question.id, { questionText: e.target.value })}
              className="min-h-[80px]"
            />
          </div>
        );
    }
  };

  // If this is SCORM content, show a message instead of the editor
  if (isScormContent) {
    return (
      <div className="flex flex-col h-full items-center justify-center p-8">
        <div className="max-w-2xl w-full bg-blue-50 border border-blue-200 rounded-lg p-8 text-center">
          <div className="mb-4">
            <FileText className="h-16 w-16 text-blue-600 mx-auto mb-4" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 mb-3">
            SCORM Content Detected
          </h3>
          <p className="text-gray-700 mb-4">
            This is SCORM (Sharable Content Object Reference Model) content that was created using a third-party authoring tool.
          </p>
          <p className="text-gray-600 mb-6">
            SCORM content cannot be edited within this LMS. To modify this content, you need to:
          </p>
          <div className="text-left bg-white rounded-lg p-6 mb-6 space-y-3">
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">1</span>
              <p className="text-gray-700 pt-0.5">Use a SCORM authoring tool (e.g., Articulate Storyline, Adobe Captivate, iSpring Suite)</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">2</span>
              <p className="text-gray-700 pt-0.5">Edit and re-export the content as a new SCORM package</p>
            </div>
            <div className="flex items-start gap-3">
              <span className="flex-shrink-0 w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-semibold">3</span>
              <p className="text-gray-700 pt-0.5">Re-import the updated SCORM package to this LMS</p>
            </div>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <p className="text-sm text-gray-600">
              <strong>SCO ID:</strong> {initialContent?.scoId || file?.scorm?.sco_id || 'N/A'}
            </p>
            <p className="text-sm text-gray-600 mt-1">
              <strong>Launch File:</strong> {initialContent?.launchFile || file?.path || 'N/A'}
            </p>
          </div>
          {onCancel && (
            <Button 
              onClick={onCancel} 
              variant="outline" 
              className="mt-6"
            >
              Close
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto p-3">
        <div className="space-y-4">
          
          {/* Quiz Title Section */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">
              Quiz Title
            </Label>
            <Input 
              placeholder="Enter quiz title..." 
              className="max-w-sm text-base" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isUploading}
            />
          </div>

          {/* Quiz Settings */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-700">Quiz Settings</Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Time Limit (minutes)</Label>
                <Input
                  type="number"
                  placeholder="0 = No limit"
                  value={quizSettings.timeLimit}
                  onChange={(e) => setQuizSettings({...quizSettings, timeLimit: parseInt(e.target.value) || 0})}
                  className="h-8"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-xs text-gray-600">Passing Score (%)</Label>
                <Input
                  type="number"
                  placeholder="70"
                  value={quizSettings.passingScore}
                  onChange={(e) => setQuizSettings({...quizSettings, passingScore: parseInt(e.target.value) || 70})}
                  className="h-8"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={quizSettings.allowRetakes}
                  onChange={(e) => setQuizSettings({...quizSettings, allowRetakes: e.target.checked})}
                  className="w-4 h-4"
                />
                <span className="text-sm">Allow Retakes</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={quizSettings.shuffleQuestions}
                  onChange={(e) => setQuizSettings({...quizSettings, shuffleQuestions: e.target.checked})}
                  className="w-4 h-4"
                />
                <span className="text-sm">Shuffle Questions</span>
              </label>
            </div>
          </div>
          
          {/* Questions Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-gray-700">Questions</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion('multiple_choice')}
                  className="h-8 px-3 text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Multiple Choice
                </Button>
                {/* <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion('true_false')}
                  className="h-8 px-3 text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  True/False
                </Button> */}
                {/* <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addQuestion('fill_in_the_blank')}
                  className="h-8 px-3 text-xs"
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Fill Blank
                </Button> */}
                {!hasQuizInLesson && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addQuestion('short_answer')}
                    className="h-8 px-3 text-xs"
                  >
                    <Plus className="w-3 h-3 mr-1" />
                    Short Answer
                  </Button>
                )}
                {/* <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={generateAIQuestions}
                  disabled={isAILoading}
                  className="h-8 px-3 text-xs bg-blue-50 hover:bg-blue-100 border-blue-200"
                >
                  {isAILoading ? (
                    <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                  ) : (
                    <Bot className="w-3 h-3 mr-1" />
                  )}
                  AI Help
                </Button> */}
              </div>
            </div>
            
            {questions.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No questions added yet</p>
                <p className="text-sm">Click the buttons above to add your first question or use AI Help</p>
              </div>
            ) : (
              <Accordion type="multiple" className="space-y-2">
                {questions.map((question, index) => (
                  <AccordionItem key={question.id} value={question.id} className="border rounded-lg">
                    <div className="px-4 py-3 border-b">
                      <div className="flex items-center gap-3">
                        <GripVertical className="w-4 h-4 text-gray-400" />
                        <div className="flex items-center gap-2 flex-1">
                          {getQuestionTypeIcon(question.questionType)}
                          <span className="text-sm font-medium">
                            Question {index + 1}: {getQuestionTypeLabel(question.questionType)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Select
                            value={question.difficultyLevel}
                            onValueChange={(value) => updateQuestion(question.id, { 
                              difficultyLevel: value as Question['difficultyLevel'] 
                            })}
                          >
                            <SelectTrigger className="w-20 h-7 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="easy">Easy</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="hard">Hard</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            type="number"
                            placeholder="Points"
                            value={question.points}
                            onChange={(e) => updateQuestion(question.id, { points: parseInt(e.target.value) || 1 })}
                            className="w-16 h-7 text-xs"
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteQuestion(question.id)}
                            className="h-7 w-7 p-0 text-red-500 hover:text-red-700"
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                    <AccordionTrigger className="px-4 py-3 hover:no-underline">
                      <div className="flex items-center gap-3 flex-1">
                        <span className="text-sm text-gray-600">
                          Click to edit question details
                        </span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="px-4 pb-4">
                      {renderQuestionEditor(question)}
                      
                      <div className="mt-4 space-y-2">
                        <Label className="text-sm font-medium">Explanation (Optional)</Label>
                        <Textarea
                          placeholder="Explain why this answer is correct..."
                          value={question.explanation || ''}
                          onChange={(e) => updateQuestion(question.id, { explanation: e.target.value })}
                          className="min-h-[60px]"
                        />
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            )}
          </div>
        </div>
      </div>
      
      {/* AI Suggestions Dialog */}
      {showAIDialog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                AI Question Suggestions
              </h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAIDialog(false)}
                className="h-8 w-8 p-0"
              >
                ×
              </Button>
            </div>
            
            <div className="space-y-4">
              {aiSuggestions.map((suggestion, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Question {index + 1}</span>
                    <Button
                      size="sm"
                      onClick={() => {
                        addAIQuestion(suggestion);
                        setShowAIDialog(false);
                      }}
                      className="h-7 px-3 text-xs"
                    >
                      Add to Quiz
                    </Button>
                  </div>
                  <p className="text-sm mb-2">{suggestion.question}</p>
                  {suggestion.options && (
                    <div className="text-xs text-gray-600 space-y-1">
                      {Object.entries(suggestion.options).map(([key, value]) => (
                        <div key={key}>
                          <span className="font-medium">{key}:</span> {value}
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="mt-2 text-xs text-gray-500">
                    <span className="font-medium">Correct Answer:</span> {suggestion.correctAnswer}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      
      {/* Fixed bottom section with save/cancel buttons */}
      <div className="border-t bg-white p-4 flex gap-3 justify-end">
        {onCancel && (
          <Button 
            type="button" 
            variant="outline" 
            onClick={onCancel} 
            disabled={isUploading}
            className="px-6"
          >
            Cancel
          </Button>
        )}
        <Button 
          type="button" 
          onClick={handleSave}
          disabled={!title.trim() || questions.length === 0 || isUploading}
          className="px-6"
        >
          {isUploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Saving...
            </>
          ) : (
            "Save Quiz"
          )}
        </Button>
        {onPublish && (
          <Button 
            type="button" 
            onClick={onPublish}
            className="px-6 bg-blue-600 hover:bg-blue-700 text-white"
          >
            Publish
          </Button>
        )}
      </div>
    </div>
  );
}
