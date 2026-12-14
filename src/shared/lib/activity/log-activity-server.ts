import "server-only";
import { createClient } from "@/shared/lib/supabase/server";
import {
  insertActivityLog,
  type LogActivityInput,
} from "@/shared/lib/activity/activity-log";

export async function logActivityServer(input: LogActivityInput) {
  return insertActivityLog(await createClient(), input);
}
