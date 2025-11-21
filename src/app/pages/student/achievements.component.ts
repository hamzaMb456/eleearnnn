import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { RouterModule } from "@angular/router";
import { AuthService } from "../../services/auth.service";
import { EnrollmentService } from "../../services/enrollment.service";
import { CertificateService } from "../../services/certificate.service";
import { CoursesService } from "../../services/courses.service";
import { Certificate, Course } from "../../models";

interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  earnedAt: Date;
  courseId?: string;
}

@Component({
  selector: "app-achievements",
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <!-- Header -->
        <div class="mb-8">
          <h1 class="text-4xl font-bold text-gray-900">My Achievements 🏆</h1>
          <p class="text-gray-600 mt-2">
            Celebrate your learning milestones and earned credentials
          </p>
        </div>

        <!-- Stats -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <div
            class="bg-white rounded-lg shadow-sm p-6 border-l-4 border-blue-600"
          >
            <p class="text-gray-600 text-sm font-medium">Certificates Earned</p>
            <p class="text-4xl font-bold text-gray-900 mt-2">
              {{ certificates.length }}
            </p>
          </div>

          <div
            class="bg-white rounded-lg shadow-sm p-6 border-l-4 border-purple-600"
          >
            <p class="text-gray-600 text-sm font-medium">Badges Unlocked</p>
            <p class="text-4xl font-bold text-gray-900 mt-2">
              {{ badges.length }}
            </p>
          </div>

          <div
            class="bg-white rounded-lg shadow-sm p-6 border-l-4 border-green-600"
          >
            <p class="text-gray-600 text-sm font-medium">Courses Completed</p>
            <p class="text-4xl font-bold text-gray-900 mt-2">
              {{ completedCourses }}
            </p>
          </div>
        </div>

        <!-- Certificates Section -->
        <div class="mb-12">
          <h2 class="text-3xl font-bold text-gray-900 mb-6">Certificates</h2>

          <div
            *ngIf="certificates.length === 0"
            class="bg-white rounded-lg shadow-sm p-12 text-center border border-gray-200"
          >
            <svg
              class="mx-auto h-12 w-12 text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 class="text-lg font-medium text-gray-900">
              No certificates yet
            </h3>
            <p class="text-gray-600 mt-2">
              Complete courses and pass all quizzes to earn certificates
            </p>
          </div>

          <div
            *ngIf="certificates.length > 0"
            class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <div
              *ngFor="let cert of certificates"
              class="bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg shadow-lg overflow-hidden hover:shadow-xl transition-shadow group cursor-pointer"
            >
              <div
                class="p-6 text-white h-64 flex flex-col justify-between relative"
              >
                <!-- Certificate Design -->
                <div>
                  <div class="flex items-center justify-between mb-4">
                    <span class="text-4xl">🎖️</span>
                    <span
                      class="text-xs font-semibold bg-white bg-opacity-20 px-3 py-1 rounded-full"
                    >
                      Certified
                    </span>
                  </div>
                  <h3 class="text-2xl font-bold">
                    {{ getCourseName(cert.courseId) }}
                  </h3>
                </div>

                <!-- Details -->
                <div class="border-t border-white border-opacity-30 pt-4">
                  <p class="text-sm opacity-90">Issued on</p>
                  <p class="font-semibold">
                    {{ cert.issuedAt | date: "MMM dd, yyyy" }}
                  </p>
                </div>

                <!-- Overlay Actions -->
                <div
                  class="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center gap-4"
                >
                  <button
                    (click)="downloadCertificate(cert)"
                    class="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 bg-white text-blue-600 rounded-lg font-semibold text-sm hover:bg-blue-50"
                  >
                    ⬇ Download
                  </button>
                  <button
                    (click)="shareCertificate(cert)"
                    class="opacity-0 group-hover:opacity-100 transition-opacity px-4 py-2 bg-white text-blue-600 rounded-lg font-semibold text-sm hover:bg-blue-50"
                  >
                    🔗 Share
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Badges Section -->
        <div class="mb-12">
          <h2 class="text-3xl font-bold text-gray-900 mb-6">Badges</h2>

          <div
            *ngIf="badges.length === 0"
            class="bg-white rounded-lg shadow-sm p-12 text-center border border-gray-200"
          >
            <svg
              class="mx-auto h-12 w-12 text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <h3 class="text-lg font-medium text-gray-900">No badges yet</h3>
            <p class="text-gray-600 mt-2">
              Unlock special badges by completing achievements
            </p>
          </div>

          <div
            *ngIf="badges.length > 0"
            class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6"
          >
            <div
              *ngFor="let badge of badges"
              class="text-center p-6 bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow group"
            >
              <div
                class="text-6xl mb-3 group-hover:scale-125 transition-transform"
              >
                {{ badge.icon }}
              </div>
              <h3 class="font-bold text-gray-900 text-sm mb-1">
                {{ badge.name }}
              </h3>
              <p class="text-xs text-gray-600 mb-3">{{ badge.description }}</p>
              <p class="text-xs text-gray-500">
                {{ badge.earnedAt | date: "MMM yyyy" }}
              </p>
            </div>
          </div>
        </div>

        <!-- Progress Summary -->
        <div class="bg-white rounded-lg shadow-sm p-8 border border-gray-200">
          <h2 class="text-2xl font-bold text-gray-900 mb-6">
            Progress Summary
          </h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p class="text-gray-600 font-medium mb-3">Learning Journey</p>
              <div class="space-y-2">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Total Courses Enrolled</span>
                  <span class="font-semibold text-gray-900">{{
                    totalEnrolled
                  }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Courses in Progress</span>
                  <span class="font-semibold text-gray-900">{{
                    inProgress
                  }}</span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Courses Completed</span>
                  <span class="font-semibold text-gray-900">{{
                    completedCourses
                  }}</span>
                </div>
              </div>
            </div>
            <div>
              <p class="text-gray-600 font-medium mb-3">Overall Statistics</p>
              <div class="space-y-2">
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Average Progress</span>
                  <span class="font-semibold text-gray-900"
                    >{{ averageProgress }}%</span
                  >
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Certificates/Courses</span>
                  <span class="font-semibold text-gray-900">
                    {{ certificates.length }}/{{ totalEnrolled }}
                  </span>
                </div>
                <div class="flex justify-between text-sm">
                  <span class="text-gray-600">Total Badges</span>
                  <span class="font-semibold text-gray-900">{{
                    badges.length
                  }}</span>
                </div>
              </div>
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
export class AchievementsComponent implements OnInit {
  certificates: Certificate[] = [];
  badges: Badge[] = [];
  totalEnrolled = 0;
  inProgress = 0;
  completedCourses = 0;
  averageProgress = 0;
  allCourses: Course[] = [];
  currentUser: any;

  constructor(
    private authService: AuthService,
    private enrollmentService: EnrollmentService,
    private certificateService: CertificateService,
    private coursesService: CoursesService,
  ) {
    this.currentUser = this.authService.getCurrentUser();
  }

  ngOnInit(): void {
    if (this.currentUser) {
      this.loadAchievements();
      this.loadEnrollmentStats();
      this.loadCourses();
    }
  }

  private loadAchievements(): void {
    if (!this.currentUser) return;

    this.certificateService
      .getCertificatesByUserId(this.currentUser.id)
      .subscribe((certs) => {
        this.certificates = certs;
        this.generateBadges();
      });
  }

  private loadEnrollmentStats(): void {
    if (!this.currentUser) return;

    this.enrollmentService
      .getEnrollmentStats(this.currentUser.id)
      .subscribe((stats) => {
        this.totalEnrolled = stats.totalEnrolled;
        this.inProgress = stats.inProgress;
        this.completedCourses = stats.completed;
        this.averageProgress = stats.totalProgress;
      });
  }

  private loadCourses(): void {
    this.coursesService.getCourses().subscribe((courses) => {
      this.allCourses = courses;
    });
  }

  private generateBadges(): void {
    this.badges = [];

    if (this.completedCourses >= 1) {
      this.badges.push({
        id: "first-course",
        name: "First Steps",
        description: "Completed your first course",
        icon: "🚀",
        earnedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      });
    }

    if (this.completedCourses >= 3) {
      this.badges.push({
        id: "scholar",
        name: "Scholar",
        description: "Completed 3 courses",
        icon: "📚",
        earnedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      });
    }

    if (this.completedCourses >= 5) {
      this.badges.push({
        id: "expert",
        name: "Expert Learner",
        description: "Completed 5 courses",
        icon: "🎓",
        earnedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      });
    }

    if (this.certificates.length > 0) {
      this.badges.push({
        id: "certified",
        name: "Certified",
        description: "Earned your first certificate",
        icon: "✅",
        earnedAt: this.certificates[0].issuedAt,
      });
    }

    if (this.averageProgress >= 75) {
      this.badges.push({
        id: "consistent",
        name: "Consistent Learner",
        description: "Maintain 75%+ progress",
        icon: "⚡",
        earnedAt: new Date(),
      });
    }
  }

  getCourseName(courseId: string): string {
    const course = this.allCourses.find((c) => c.id === courseId);
    return course?.title || "Unknown Course";
  }

  downloadCertificate(cert: Certificate): void {
    if (cert.certificateUrl) {
      window.open(cert.certificateUrl, "_blank");
    }
  }

  shareCertificate(cert: Certificate): void {
    if (cert.shareableLink) {
      const text = `I just earned a certificate! Check it out: ${cert.shareableLink}`;
      if (navigator.share) {
        navigator.share({
          title: "My Certificate",
          text: text,
          url: cert.shareableLink,
        });
      } else {
        navigator.clipboard.writeText(cert.shareableLink);
        alert("Certificate link copied to clipboard!");
      }
    }
  }
}
