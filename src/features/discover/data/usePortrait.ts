import { useQuery } from "@tanstack/react-query";

import { profileQuery } from "../../../api/profiles.ts";

/** What the AI drew of the user, to announce the profile. Nothing when it cannot be read: the buttons still work. */
export function usePortrait(name: string) {
  return useQuery(profileQuery(name)).data?.profile;
}
