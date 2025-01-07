import { useUserDetails } from './useUserDetails';
import { PLANS, PlanType, PlanFeature } from '@/lib/constants/plans';

export function usePlanFeatures() {
  const { userDetails } = useUserDetails();
  const currentPlan = (userDetails?.user?.plan || 'NONE') as PlanType;

  const canUseFeature = (feature: PlanFeature) => {
    return PLANS[currentPlan].features.includes(feature as never);
  };

  const isWithinLimits = (type: 'invoices' | 'proposals', count: number) => {
    const limits = {
      invoices: PLANS[currentPlan].maxInvoices,
      proposals: PLANS[currentPlan].maxProposals,
    };
    return count < limits[type];
  };

  return {
    currentPlan,
    planDetails: PLANS[currentPlan],
    canUseFeature,
    isWithinLimits,
  };
} 