export type Coach = {
  name: string;
  role: string;
  email: string | null;
  emailType: "personal_work" | "team_inbox" | "not_published" | "check";
  phone: string | null;
  isRecruitingContact: boolean;
};

export type StaffChange = { date: string; summary: string; sourceUrl: string };

export type Program = {
  id: string;
  school: string;
  division: "D1" | "D2";
  conference: string;
  city: string;
  state: string;
  record: string | null;
  conferenceRecord: string | null;
  recordSourceUrl: string | null;
  staffPageUrl: string;
  questionnaireUrl: string | null;
  campUrl: string | null;
  notes: string | null;
  lastChecked: string; // YYYY-MM-DD
  verifiedBy: "machine" | "human";
  coaches: Coach[];
  staffChanges: StaffChange[];
};

export type Freshness = "fresh" | "check" | "stale";

export function freshness(lastChecked: string, today: Date): { level: Freshness; days: number } {
  const days = Math.floor((today.getTime() - new Date(lastChecked + "T12:00:00Z").getTime()) / 86_400_000);
  return { level: days <= 30 ? "fresh" : days <= 90 ? "check" : "stale", days };
}
