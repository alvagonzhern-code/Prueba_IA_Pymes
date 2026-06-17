export type CommitmentStatus =
  | "pending"
  | "in_progress"
  | "waiting"
  | "completed"
  | "cancelled";

export type Priority = "low" | "medium" | "high";

export type Contact = {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  notes: string;
};

export type TeamMember = {
  id: string;
  name: string;
  role: string;
  initials: string;
};

export type Commitment = {
  id: string;
  title: string;
  description: string;
  contactId: string;
  assignedUserId: string;
  status: CommitmentStatus;
  priority: Priority;
  amount: number;
  dueDate: string;
  nextActionDate: string;
  waitingSince?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
};

export type Activity = {
  id: string;
  commitmentId: string;
  text: string;
  createdAt: string;
};

export type AppData = {
  contacts: Contact[];
  members: TeamMember[];
  commitments: Commitment[];
  activities: Activity[];
};
