export type UserRole = 'student' | 'admin'

export interface User {
  id: string
  role: UserRole
  full_name: string | null
  email: string | null
  phone: string | null
  state: string | null
  college_name: string | null
  year: string | null
  stream: string | null
  linkedin_url: string | null
  instagram_url: string | null
  github_url: string | null
  profile_picture_url: string | null
  bio: string | null
  skills: string[] | null
  resume_url: string | null
  total_points: number
  referral_code: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Task {
  id: string
  title: string
  description: string | null
  instructions: string | null
  reward_points: number
  deadline: string | null
  category: string | null
  status: 'draft' | 'active' | 'inactive' | 'archived'
  attachment_urls: string[] | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface TaskSubmission {
  id: string
  user_id: string
  task_id: string
  title: string | null
  description: string | null
  links: string[] | null
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected'
  rejection_reason: string | null
  reviewed_by: string | null
  reviewed_at: string | null
  created_at: string
  updated_at: string
  task?: Task
  user?: User
}

export interface Reward {
  id: string
  title: string
  description: string | null
  points_required: number
  image_url: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface RewardRedemption {
  id: string
  user_id: string
  reward_id: string
  status: 'pending' | 'approved' | 'delivered' | 'rejected'
  verified_by: string | null
  verified_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
  reward?: Reward
  user?: User
}

export interface Course {
  id: string
  title: string
  description: string | null
  purchase_link: string
  reward_points: number
  banner_url: string | null
  category: string | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Referral {
  id: string
  user_id: string
  course_id: string
  referral_code: string
  clicks: number
  purchases: number
  created_at: string
  course?: Course
}

export interface Purchase {
  id: string
  referral_id: string
  buyer_name: string
  buyer_email: string | null
  course_id: string
  proof_url: string | null
  status: 'pending' | 'verified' | 'rejected'
  verified_by: string | null
  verified_at: string | null
  rejection_reason: string | null
  created_at: string
  updated_at: string
  course?: Course
  referral?: Referral & { user?: User }
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: 'task_approved' | 'task_rejected' | 'reward_unlocked' | 'referral_verified' | 'new_task' | 'redemption_update' | 'general'
  is_read: boolean
  link: string | null
  created_at: string
}

export interface PointTransaction {
  id: string
  user_id: string
  points: number
  type: 'task_approved' | 'referral_verified' | 'reward_redeemed' | 'bonus' | 'adjustment'
  reference_id: string | null
  description: string | null
  created_at: string
}

export interface LeaderboardEntry {
  id: string
  full_name: string | null
  profile_picture_url: string | null
  college_name: string | null
  total_points: number
  rank?: number
}

export interface DashboardStats {
  total_points: number
  pending_tasks: number
  approved_tasks: number
  rejected_tasks: number
  referral_clicks: number
  referral_purchases: number
  active_tasks: number
}

export interface AdminStats {
  total_ambassadors: number
  active_ambassadors: number
  total_tasks: number
  total_submissions: number
  pending_submissions: number
  approval_rate: number
  total_referral_clicks: number
  total_referral_purchases: number
}
