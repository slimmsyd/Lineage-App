import { droppedFeature } from "@/lib/dropped-feature";

export function GET() {
  return droppedFeature("Wallet network value");
}
