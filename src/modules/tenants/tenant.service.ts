import { prisma } from '../../prisma/client';
import { AppError } from '../../common/middleware/errorHandler';
import bcrypt from 'bcryptjs';
import { config } from '../../config';

export interface RegisterTenantInput {
  companyName: string;
  slug: string;
  ownerFirstName: string;
  ownerLastName: string;
  ownerEmail: string;
  password: string;
}

export const registerTenant = async (input: RegisterTenantInput) => {
  const { companyName, slug, ownerFirstName, ownerLastName, ownerEmail, password } = input;

  // Check slug is available
  const existingTenant = await prisma.tenant.findUnique({ where: { slug } });
  if (existingTenant) {
    throw new AppError(409, `Slug "${slug}" is already taken`);
  }

  // Check email not already used in this tenant
  const hashedPassword = await bcrypt.hash(password, config.bcrypt.rounds);

  // Create tenant + owner user in one transaction
  const result = await prisma.$transaction(async (tx) => {
    const tenant = await tx.tenant.create({
      data: {
        name: companyName,
        slug,
      },
    });

    const owner = await tx.user.create({
      data: {
        tenantId: tenant.id,
        email: ownerEmail,
        password: hashedPassword,
        firstName: ownerFirstName,
        lastName: ownerLastName,
        role: 'OWNER',
      },
    });

    await tx.subscription.create({
      data: {
        tenantId: tenant.id,
        plan: 'FREE',
        status: 'ACTIVE',
      },
    });

    return { tenant, owner };
  });

  return {
    tenantId: result.tenant.id,
    tenantSlug: result.tenant.slug,
    tenantName: result.tenant.name,
    owner: {
      id: result.owner.id,
      email: result.owner.email,
      firstName: result.owner.firstName,
      lastName: result.owner.lastName,
      role: result.owner.role,
    },
  };
};

export const getTenantBySlug = async (slug: string) => {
  const tenant = await prisma.tenant.findUnique({
    where: { slug },
    include: {
      subscription: true,
      _count: {
        select: { users: true, projects: true },
      },
    },
  });

  if (!tenant) throw new AppError(404, `Tenant "${slug}" not found`);
  return tenant;
};
