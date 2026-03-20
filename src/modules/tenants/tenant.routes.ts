import { Router } from 'express';
import type { Request, Response } from 'express';
import { asyncHandler, AppError } from '../../common/middleware/errorHandler';
import { RegisterTenantSchema } from './tenant.validator';
import { registerTenant, getTenantBySlug } from './tenant.service';

const router = Router();

// POST /tenants/register — Register a new company
router.post('/register', asyncHandler(async (req: Request, res: Response) => {
  const parsed = RegisterTenantSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new AppError(400, parsed.error.errors[0].message);
  }

  const result = await registerTenant(parsed.data);

  res.status(201).json({
    message: 'Company registered successfully!',
    data: result,
  });
}));

// GET /tenants/:slug — Get tenant info
router.get('/:slug', asyncHandler(async (req: Request, res: Response) => {
  const { slug } = req.params;
  const tenant = await getTenantBySlug(slug);

  res.json({
    data: {
      id: tenant.id,
      name: tenant.name,
      slug: tenant.slug,
      plan: tenant.plan,
      subscription: tenant.subscription,
      stats: tenant._count,
    },
  });
}));

export default router;
