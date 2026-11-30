import "server-only";
import { cacheLife } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import seed from "@/data/seed.json";
import type { Coach, Program } from "./types";

// Reads from Supabase when NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are set.
// Otherwise falls back to the bundled hand-collected seed so the app runs with zero setup.

type SeedProgram = (typeof seed.programs)[number];

function fromSeed(p: SeedProgram): Program {
  const coaches: Coach[] = p.coaches.map(([name, role, rawEmail, phone]) => {
    const email = rawEmail && rawEmail.includes("@") ? rawEmail.split(" ")[0] : null;
    return {
      name,
      role,
      email,
      emailType: !rawEmail ? "not_published" : rawEmail.includes("team inbox") ? "team_inbox" : rawEmail.includes("check") ? "check" : "personal_work",
      phone: phone || null,
      isRecruitingContact: /^head coach/i.test(role) || /recruiting/i.test(role),
    };
  });
  const m = p.changes.match(/^(\d{4}-\d{2}-\d{2}): (.*) (https?:\/\/\S+)$/);
  return {
    id: `${p.id}-msoc`,
    school: p.school,
    division: p.div as "D1" | "D2",
    conference: p.conf,
    city: p.city,
    state: p.state,
    record: p.rec || null,
    conferenceRecord: p.conf_rec || null,
    recordSourceUrl: p.rec_src || null,
    staffPageUrl: p.staff_url,
    questionnaireUrl: p.questionnaire || null,
    campUrl: p.camp || null,
    notes: p.notes || null,
    lastChecked: seed.checked,
    verifiedBy: "machine",
    coaches,
    staffChanges: m ? [{ date: m[1], summary: m[2], sourceUrl: m[3] }] : [],
  };
}

type Row = Record<string, unknown>;

async function fromSupabase(url: string, key: string): Promise<Program[]> {
  const sb = createClient(url, key, { auth: { persistSession: false } });
  const { data, error } = await sb
    .from("programs")
    .select("*, coaches(*), staff_changes(*)")
    .eq("active", true)
    .order("school");
  if (error) throw error;
  return (data as Row[]).map((r) => ({
    id: r.id as string,
    school: r.school as string,
    division: r.division as "D1" | "D2",
    conference: r.conference as string,
    city: r.city as string,
    state: r.state as string,
    record: (r.record as string) ?? null,
    conferenceRecord: (r.conference_record as string) ?? null,
    recordSourceUrl: (r.record_source_url as string) ?? null,
    staffPageUrl: r.staff_page_url as string,
    questionnaireUrl: (r.questionnaire_url as string) ?? null,
    campUrl: (r.camp_url as string) ?? null,
    notes: (r.notes as string) ?? null,
    lastChecked: r.last_checked as string,
    verifiedBy: r.verified_by as "machine" | "human",
    coaches: ((r.coaches as Row[]) ?? [])
      .filter((c) => c.active)
      .map((c) => ({
        name: c.name as string,
        role: c.role as string,
        email: (c.email as string) ?? null,
        emailType: c.email_type as Coach["emailType"],
        phone: (c.phone as string) ?? null,
        isRecruitingContact: c.is_recruiting_contact as boolean,
      })),
    staffChanges: ((r.staff_changes as Row[]) ?? []).map((s) => ({
      date: s.changed_on as string,
      summary: s.summary as string,
      sourceUrl: s.source_url as string,
    })),
  }));
}

export async function getPrograms(): Promise<Program[]> {
  "use cache";
  cacheLife("hours");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (url && key) return fromSupabase(url, key);
  return seed.programs.map(fromSeed).sort((a, b) => a.school.localeCompare(b.school));
}

export async function getProgram(id: string): Promise<Program | undefined> {
  const all = await getPrograms();
  return all.find((p) => p.id === id);
}
