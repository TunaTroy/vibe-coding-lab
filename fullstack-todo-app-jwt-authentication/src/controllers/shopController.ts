import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ShopError } from '../services/shopPolicy';
import { ShopService } from '../services/shopService';
import {
  emptyShopInput, shopAdminQueueQuery, shopCatalogQuery, shopHistoryQuery, shopIdParams,
  shopItemCreateInput, shopItemEditInput, shopRejectInput, shopRequestInput,
} from '../validators/shopValidators';

const shop = new ShopService();
const emptyShopBody = emptyShopInput.optional();

function handle(operation: (request: Request, userId: string, response: Response) => Promise<unknown>) {
  return async (req: Request, res: Response, next: NextFunction) => {
    res.set('Cache-Control', 'private, no-store');
    try {
      return res.json(await operation(req, req.user!.id, res));
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ message: 'Dữ liệu không hợp lệ.', errors: error.flatten().fieldErrors });
      }
      if (error instanceof ShopError) {
        return res.status(error.status).json({ code: error.code, message: error.message });
      }
      return next(error);
    }
  };
}

export const studentCatalog = handle((req, userId) => shop.studentCatalog(userId, shopCatalogQuery.parse(req.query).tier));
export const requestRedemption = handle(async (req, userId, res) => {
  emptyShopInput.parse(req.query);
  const result = await shop.request(userId, shopRequestInput.parse(req.body));
  res.status(result.created ? 201 : 200);
  return result;
});
export const studentHistory = handle((req, userId) => shop.studentHistory(userId, shopHistoryQuery.parse(req.query)));
export const studentDetail = handle((req, userId) => {
  emptyShopInput.parse(req.query);
  return shop.studentDetail(userId, shopIdParams.parse(req.params).id);
});
export const cancelRedemption = handle((req, userId) => {
  emptyShopInput.parse(req.query);
  emptyShopBody.parse(req.body);
  return shop.cancel(userId, shopIdParams.parse(req.params).id);
});

export const adminCatalog = handle(req => shop.adminCatalog(shopCatalogQuery.parse(req.query).tier));
export const createItem = handle(async (req, _userId, res) => {
  emptyShopInput.parse(req.query);
  const item = await shop.createItem(shopItemCreateInput.parse(req.body));
  res.status(201);
  return item;
});
export const editItem = handle(req => {
  emptyShopInput.parse(req.query);
  return shop.editItem(shopIdParams.parse(req.params).id, shopItemEditInput.parse(req.body));
});
export const adminQueue = handle(req => shop.adminQueue(shopAdminQueueQuery.parse(req.query)));
export const adminDetail = handle(req => {
  emptyShopInput.parse(req.query);
  return shop.adminDetail(shopIdParams.parse(req.params).id);
});
export const decide = (action: 'approve' | 'reject' | 'fulfill') => handle((req, adminId) => {
  emptyShopInput.parse(req.query);
  const { id } = shopIdParams.parse(req.params);
  if (action === 'reject') {
    return shop.moderate(id, { action, adminId, reason: shopRejectInput.parse(req.body).reason });
  }
  emptyShopBody.parse(req.body);
  return shop.moderate(id, { action, adminId });
});
export const adminSummary = handle(req => {
  emptyShopInput.parse(req.query);
  return shop.adminSummary();
});
