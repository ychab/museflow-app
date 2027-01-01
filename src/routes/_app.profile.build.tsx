import { createFileRoute } from "@tanstack/react-router";

import { CostCard } from "../features/budget/CostCard.tsx";
import { Renewal } from "../features/budget/Renewal.tsx";
import { BuildProfileScreen } from "../features/profile/BuildProfileScreen.tsx";

export const Route = createFileRoute("/_app/profile/build")({
  component: () => <Renewal>{(renewsAt) => <BuildProfileScreen renewsAt={renewsAt} cost={<CostCard />} />}</Renewal>,
});
