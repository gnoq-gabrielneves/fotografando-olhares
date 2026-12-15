import { createClient } from "@/shared/lib/supabase/client";
import {
  insertActivityLog,
  type LogActivityInput,
} from "@/shared/lib/activity/activity-log";

export function logActivity(input: LogActivityInput) {
  return insertActivityLog(createClient(), input);
}
