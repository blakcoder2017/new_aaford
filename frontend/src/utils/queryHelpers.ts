import { BeneficiaryFilters } from '../store/slices/beneficiariesSlice';

export const queryHelp = (filters: BeneficiaryFilters): string => {
  const params: Record<string, string | number> = {};
  if (filters.searchTerm) params.searchTerm = filters.searchTerm;
  if (filters.region) params.region = filters.region;
  if (filters.district) params.district = filters.district;
  if (filters.community) params.community = filters.community;
  if (filters.communityInstitution) params.CommunityInstitution = filters.communityInstitution;
  params.limit = filters.limit;
  params.offset = (filters.page - 1) * filters.limit;

  return new URLSearchParams(params as Record<string, string>).toString();
};