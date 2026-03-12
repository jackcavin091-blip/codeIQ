export interface Profile {
  id: string;
  email: string;
  stripe_customer_id: string | null;
  subscription_status: "active" | "inactive";
  subscription_id: string | null;
  created_at: string;
}

export interface Case {
  id: string;
  user_id: string;
  name: string;
  case_type: "Criminal" | "Civil" | "Insurance" | "Corporate" | "Other";
  status: "pending" | "analyzing" | "complete" | "error";
  created_at: string;
  documents?: Document[];
  analyses?: Analysis[];
}

export interface Document {
  id: string;
  case_id: string;
  file_name: string;
  file_size: number;
  raw_text: string;
  created_at: string;
}

export interface TimelineEvent {
  date: string;
  event: string;
  people: string[];
  location: string;
}

export interface Person {
  name: string;
  role: string;
  mentions: number;
  significance: string;
}

export interface Location {
  name: string;
  type: string;
  mentions: number;
}

export interface Analysis {
  id: string;
  case_id: string;
  timeline: TimelineEvent[];
  people: Person[];
  locations: Location[];
  summary: string;
  key_findings: string[];
  created_at: string;
}
