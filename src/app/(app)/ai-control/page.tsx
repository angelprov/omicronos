import { AIControlCenter } from "@/components/ai-control/control-center";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default function AIControlCenterPage() {
  return (
    <div className="space-y-4">
      <Card>
        <CardTitle>AI Control Center</CardTitle>
        <CardDescription>
          Operator modes, live timeline, goal graph canvas, simulation, command runtime, swarm, policy and memory APIs
        </CardDescription>
      </Card>
      <AIControlCenter />
    </div>
  );
}
