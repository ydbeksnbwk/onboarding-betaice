export type UserRole = "admin" | "employee";

export type OnboardingStatus =
  | "Not Started"
  | "In Progress"
  | "Waiting for Assessment"
  | "Needs Improvement"
  | "Completed";

export type ShiftType = "Shift 1" | "Shift 2";

export type ReportStatus =
  | "Draft"
  | "Submitted"
  | "Under Review"
  | "Revision Required"
  | "Approved";

export type PracticalStatus =
  | "Not Assessed"
  | "In Progress"
  | "Passed"
  | "Needs Improvement";

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export interface EmployeeProfile {
  id: string;
  userId: string;
  employeeCode: string;
  fullName: string;
  avatarUrl: string | null;
  phone: string | null;
  position: string;
  branchId: string | null;
  branchName: string;
  departmentName: string;
  joinDate: string;
  shift: ShiftType;
  employmentStatus: string;
  onboardingStatus: OnboardingStatus;
  dailyReportEnabled: boolean;
}

export interface AuthContextData {
  user: UserProfile;
  employee: EmployeeProfile | null;
  logoUrl: string;
}

export interface QuizQuestion {
  id: string;
  questionType: "multiple_choice" | "true_false" | "case_study" | "calculation" | "situational";
  questionText: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
  points: number;
}

export interface SimulationStep {
  id: string;
  prompt: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface SimulationItem {
  code: string;
  title: string;
  scenario: string;
  instruction: string;
  maxScore: number;
  steps: SimulationStep[];
}
