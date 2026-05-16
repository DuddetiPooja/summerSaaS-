import { getSimulationHistory } from "@/actions/simulation";
import { SimulationsClient } from "./simulations-client";

export default async function SimulationsPage() {
  const history = await getSimulationHistory();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">What-If Simulations</h1>
        <p className="text-muted">Model marketing, pricing, and cost changes</p>
      </div>
      <SimulationsClient history={history} />
    </div>
  );
}
