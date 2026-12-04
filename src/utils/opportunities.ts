import type {Opportunity, OpportunityFilters} from '../types';

/**
 * Filters opportunities by category, work mode, and search query across title, organization, and skills.
 *
 * @param opportunities - Full list of opportunities.
 * @param filters - Active filter criteria.
 * @returns Filtered list of matching opportunities sorted by earliest deadline.
 */
export function filterOpportunities(
  opportunities: Opportunity[],
  filters: OpportunityFilters,
): Opportunity[] {
  const query = filters.searchQuery.trim().toLowerCase();

  return opportunities
    .filter((item) => {
      if (filters.category !== 'all' && item.category !== filters.category) {
        return false;
      }

      if (filters.workMode !== 'all' && item.workMode !== filters.workMode) {
        return false;
      }

      if (query.length > 0) {
        const matchesTitle = item.title.toLowerCase().includes(query);
        const matchesOrg = item.organization.toLowerCase().includes(query);
        const matchesSkill = item.requiredSkills.some((skill) =>
          skill.toLowerCase().includes(query),
        );
        return matchesTitle || matchesOrg || matchesSkill;
      }

      return true;
    })
    .sort((a, b) => a.deadline.localeCompare(b.deadline));
}
