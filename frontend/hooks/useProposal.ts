import { useState } from "react";
import { ProposalData } from "@/app/dashboard/types";

export const useProposal = () => {
  const [proposalData, setProposalData] = useState<ProposalData>({
    client_name: "",
    project_scope: "",
    timeline: "",
    budget: 0,
    deliverables: [""],
  });

  const addDeliverable = () => {
    setProposalData({
      ...proposalData,
      deliverables: [...proposalData.deliverables, ""],
    });
  };

  const updateDeliverable = (index: number, value: string) => {
    const newDeliverables = [...proposalData.deliverables];
    newDeliverables[index] = value;
    setProposalData({
      ...proposalData,
      deliverables: newDeliverables,
    });
  };

  return {
    proposalData,
    setProposalData,
    addDeliverable,
    updateDeliverable,
  };
}; 