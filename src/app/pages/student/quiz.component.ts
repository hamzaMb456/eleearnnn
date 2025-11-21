import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute, Router, RouterModule } from "@angular/router";
import { Location } from "@angular/common";
import { QuizService } from "../../services/quiz.service";
import { EnrollmentService } from "../../services/enrollment.service";
import { AuthService } from "../../services/auth.service";
import { Quiz, Question, QuizResult } from "../../models";

@Component({
  selector: "app-quiz",
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Loading State -->
      <div *ngIf="!quiz" class="flex items-center justify-center min-h-screen">
        <div class="text-center">
          <div
            class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"
          ></div>
          <p class="text-gray-600">Loading quiz...</p>
        </div>
      </div>

      <!-- Quiz Container -->
      <div *ngIf="quiz" class="py-8">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <!-- Quiz Header -->
          <div
            class="bg-white rounded-lg shadow-sm p-6 mb-6 border border-gray-200"
          >
            <div class="flex items-start justify-between mb-4">
              <div>
                <h1 class="text-3xl font-bold text-gray-900">
                  {{ quiz.title }}
                </h1>
                <p class="text-gray-600 mt-2">{{ quiz.description }}</p>
              </div>
              <button
                (click)="goBack()"
                class="px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
              >
                ← Back
              </button>
            </div>

            <!-- Progress and Info -->
            <div
              class="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-gray-200"
            >
              <div>
                <p class="text-sm text-gray-600">Question</p>
                <p class="text-2xl font-bold text-gray-900 mt-1">
                  {{ currentQuestionIndex + 1 }}/{{ quiz.questions.length }}
                </p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Time Remaining</p>
                <p class="text-2xl font-bold text-gray-900 mt-1">
                  {{ timeRemaining }}m
                </p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Passing Score</p>
                <p class="text-2xl font-bold text-gray-900 mt-1">
                  {{ quiz.passingScore }}%
                </p>
              </div>
              <div>
                <p class="text-sm text-gray-600">Answered</p>
                <p class="text-2xl font-bold text-gray-900 mt-1">
                  {{ answeredCount }}/{{ quiz.questions.length }}
                </p>
              </div>
            </div>
          </div>

          <!-- Question -->
          <div
            class="bg-white rounded-lg shadow-sm p-8 mb-6 border border-gray-200"
            *ngIf="currentQuestion"
          >
            <h2 class="text-2xl font-bold text-gray-900 mb-6">
              {{ currentQuestion.question }}
            </h2>

            <!-- Single Choice -->
            <div
              *ngIf="
                currentQuestion.type === 'single_choice' ||
                currentQuestion.type === 'true_false'
              "
              class="space-y-3"
            >
              <button
                *ngFor="let option of currentQuestion.options"
                (click)="selectAnswer(option.id)"
                [ngClass]="{
                  'bg-blue-100 border-blue-600':
                    selectedAnswers[currentQuestion.id] === option.id,
                  'bg-white border-gray-200 hover:border-gray-300':
                    selectedAnswers[currentQuestion.id] !== option.id,
                }"
                class="w-full px-4 py-3 text-left border-2 rounded-lg transition-colors"
              >
                <div class="flex items-center">
                  <div
                    [ngClass]="{
                      'bg-blue-600':
                        selectedAnswers[currentQuestion.id] === option.id,
                      'bg-white border border-gray-400':
                        selectedAnswers[currentQuestion.id] !== option.id,
                    }"
                    class="w-5 h-5 rounded-full mr-4 flex items-center justify-center"
                  >
                    <span
                      *ngIf="selectedAnswers[currentQuestion.id] === option.id"
                      class="w-2 h-2 bg-white rounded-full"
                    ></span>
                  </div>
                  <span class="text-gray-900 font-medium">{{
                    option.text
                  }}</span>
                </div>
              </button>
            </div>

            <!-- Multiple Choice -->
            <div
              *ngIf="currentQuestion.type === 'multiple_choice'"
              class="space-y-3"
            >
              <button
                *ngFor="let option of currentQuestion.options"
                (click)="toggleMultipleAnswer(option.id)"
                [ngClass]="{
                  'bg-blue-100 border-blue-600': isMultipleSelected(option.id),
                  'bg-white border-gray-200 hover:border-gray-300':
                    !isMultipleSelected(option.id),
                }"
                class="w-full px-4 py-3 text-left border-2 rounded-lg transition-colors"
              >
                <div class="flex items-center">
                  <div
                    [ngClass]="{
                      'bg-blue-600': isMultipleSelected(option.id),
                      'bg-white border border-gray-400': !isMultipleSelected(
                        option.id
                      ),
                    }"
                    class="w-5 h-5 rounded mr-4 flex items-center justify-center"
                  >
                    <svg
                      *ngIf="isMultipleSelected(option.id)"
                      class="w-3 h-3 text-white"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path
                        fill-rule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clip-rule="evenodd"
                      />
                    </svg>
                  </div>
                  <span class="text-gray-900 font-medium">{{
                    option.text
                  }}</span>
                </div>
              </button>
            </div>

            <!-- Short Answer -->
            <div
              *ngIf="currentQuestion.type === 'short_answer'"
              class="space-y-3"
            >
              <input
                type="text"
                [(ngModel)]="selectedAnswers[currentQuestion.id]"
                placeholder="Type your answer here..."
                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
              />
            </div>

            <!-- Hint -->
            <div *ngIf="currentQuestion.hint && !showHint" class="mt-6">
              <button
                (click)="showHint = true"
                class="text-blue-600 hover:text-blue-700 font-medium text-sm"
              >
                💡 Show Hint
              </button>
            </div>
            <div
              *ngIf="currentQuestion.hint && showHint"
              class="mt-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
            >
              <p class="text-yellow-800 font-medium">Hint:</p>
              <p class="text-yellow-700 mt-2">{{ currentQuestion.hint }}</p>
            </div>
          </div>

          <!-- Navigation Buttons -->
          <div class="flex gap-4 mb-6">
            <button
              (click)="previousQuestion()"
              [disabled]="currentQuestionIndex === 0"
              class="px-6 py-3 border border-gray-300 rounded-lg hover:border-gray-400 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              ← Previous
            </button>
            <div class="flex-1"></div>
            <button
              (click)="nextQuestion()"
              [disabled]="currentQuestionIndex === quiz.questions.length - 1"
              class="px-6 py-3 border border-gray-300 rounded-lg hover:border-gray-400 font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next →
            </button>
            <button
              (click)="submitQuiz()"
              class="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
            >
              Submit Quiz
            </button>
          </div>

          <!-- Question Navigator -->
          <div class="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
            <h3 class="font-semibold text-gray-900 mb-4">All Questions</h3>
            <div class="grid grid-cols-6 md:grid-cols-10 gap-2">
              <button
                *ngFor="let question of quiz.questions; let i = index"
                (click)="goToQuestion(i)"
                [ngClass]="{
                  'bg-blue-600 text-white': i === currentQuestionIndex,
                  'bg-green-100 text-green-700 border-green-300':
                    selectedAnswers[question.id] && i !== currentQuestionIndex,
                  'bg-gray-100 text-gray-700 border-gray-300':
                    !selectedAnswers[question.id] && i !== currentQuestionIndex,
                }"
                class="aspect-square flex items-center justify-center rounded border-2 font-semibold hover:opacity-80 transition-opacity"
              >
                {{ i + 1 }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
    `,
  ],
})
export class QuizComponent implements OnInit {
  quiz: Quiz | null = null;
  currentQuestionIndex = 0;
  selectedAnswers: { [key: string]: any } = {};
  showHint = false;
  timeRemaining = 0;
  currentUser: any;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private location: Location,
    private quizService: QuizService,
    private enrollmentService: EnrollmentService,
    private authService: AuthService,
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const quizId = params["quizId"];
      this.loadQuiz(quizId);
    });
  }

  private loadQuiz(quizId: string): void {
    this.quizService.getQuizById(quizId).subscribe((quiz) => {
      if (quiz) {
        this.quiz = quiz;
        this.timeRemaining = quiz.duration || 30;
        this.startTimer();
      }
    });
  }

  private startTimer(): void {
    if (!this.quiz) return;
    setInterval(() => {
      if (this.timeRemaining > 0) {
        this.timeRemaining--;
      } else {
        this.submitQuiz();
      }
    }, 60000);
  }

  get currentQuestion(): Question | null {
    if (!this.quiz) return null;
    return this.quiz.questions[this.currentQuestionIndex];
  }

  get answeredCount(): number {
    return Object.keys(this.selectedAnswers).length;
  }

  selectAnswer(optionId: string): void {
    if (this.currentQuestion) {
      this.selectedAnswers[this.currentQuestion.id] = optionId;
    }
  }

  toggleMultipleAnswer(optionId: string): void {
    if (!this.currentQuestion) return;
    const answers = this.selectedAnswers[this.currentQuestion.id] || [];
    const index = answers.indexOf(optionId);
    if (index > -1) {
      answers.splice(index, 1);
    } else {
      answers.push(optionId);
    }
    this.selectedAnswers[this.currentQuestion.id] = answers;
  }

  isMultipleSelected(optionId: string): boolean {
    if (!this.currentQuestion) return false;
    const answers = this.selectedAnswers[this.currentQuestion.id] || [];
    return Array.isArray(answers) && answers.includes(optionId);
  }

  nextQuestion(): void {
    if (
      this.quiz &&
      this.currentQuestionIndex < this.quiz.questions.length - 1
    ) {
      this.currentQuestionIndex++;
      this.showHint = false;
    }
  }

  previousQuestion(): void {
    if (this.currentQuestionIndex > 0) {
      this.currentQuestionIndex--;
      this.showHint = false;
    }
  }

  goToQuestion(index: number): void {
    this.currentQuestionIndex = index;
    this.showHint = false;
  }

  submitQuiz(): void {
    if (!this.quiz || !this.currentUser) return;

    const score = this.calculateScore();
    const isPassed = score >= this.quiz.passingScore;

    const result: QuizResult = {
      id: `result-${Date.now()}`,
      quizId: this.quiz.id,
      userId: this.currentUser.id,
      userName: `${this.currentUser.firstName} ${this.currentUser.lastName}`,
      userEmail: this.currentUser.email,
      score,
      passingScore: this.quiz.passingScore,
      isPassed,
      totalQuestions: this.quiz.questions.length,
      correctAnswers: Math.round((score / 100) * this.quiz.questions.length),
      attemptDate: new Date(),
    };

    this.router.navigate(
      [
        "/student/courses",
        this.route.snapshot.params["courseId"],
        "quiz",
        this.quiz.id,
        "results",
      ],
      { state: { result } },
    );
  }

  private calculateScore(): number {
    if (!this.quiz) return 0;

    let correctCount = 0;
    const totalQuestions = this.quiz.questions.length;

    this.quiz.questions.forEach((question) => {
      const userAnswer = this.selectedAnswers[question.id];
      if (this.isAnswerCorrect(question, userAnswer)) {
        correctCount++;
      }
    });

    return Math.round((correctCount / totalQuestions) * 100);
  }

  private isAnswerCorrect(question: Question, userAnswer: any): boolean {
    if (!userAnswer) return false;

    if (question.type === "single_choice") {
      return (
        question.options?.some(
          (opt) => opt.id === userAnswer && opt.isCorrect,
        ) || false
      );
    }

    if (question.type === "multiple_choice") {
      const correctIds =
        question.options?.filter((opt) => opt.isCorrect).map((opt) => opt.id) ||
        [];
      if (!Array.isArray(userAnswer)) return false;
      return (
        userAnswer.length === correctIds.length &&
        userAnswer.every((id: string) => correctIds.includes(id))
      );
    }

    if (question.type === "true_false") {
      return question.correctAnswer === userAnswer;
    }

    if (question.type === "short_answer") {
      const userStr =
        typeof userAnswer === "string" ? userAnswer.toLowerCase() : "";
      const correctStr =
        typeof question.correctAnswer === "string"
          ? question.correctAnswer.toLowerCase()
          : "";
      return userStr === correctStr;
    }

    return false;
  }

  goBack(): void {
    this.location.back();
  }
}
