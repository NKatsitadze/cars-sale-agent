import 'server-only';

import { dealRepository, OPEN_DEAL_STATUSES } from '@/features/deals/repository/deal';
import { notifyBuyerService } from '@/features/deals/service/notify-buyer.service';
import { type CloseOpenDealsServiceParams } from '@/features/deals/types/deal';
import { type ServiceResult } from '@/shared/types/common';

/** Once a car is sold, every other open deal on it is closed and its buyer told the car is no longer for sale. */
export async function closeOpenDealsService({
  listingId,
  exceptDealId,
  carTitle,
}: CloseOpenDealsServiceParams): Promise<ServiceResult<{ closed: number }>> {
  const open = await dealRepository.findOpenForListing(listingId);
  let closed = 0;
  for (const deal of open.filter((candidate) => !exceptDealId || !candidate._id.equals(exceptDealId))) {
    const updated = await dealRepository.transition(deal._id, OPEN_DEAL_STATUSES, 'closed');
    if (!updated) continue;
    await notifyBuyerService({ deal: updated, notice: 'closed', carTitle });
    closed += 1;
  }
  return { data: { closed }, status: 200 };
}
