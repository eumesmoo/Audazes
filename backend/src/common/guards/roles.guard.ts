import { Injectable, CanActivate, ExecutionContext, ForbiddenException, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger = new Logger(RolesGuard.name);

  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Se a rota não tiver o decorator @Roles(), permite o acesso
    if (!requiredRoles) {
      return true; 
    }

    const { user, ip, method, url } = context.switchToHttp().getRequest();

    // Falha de autenticação ou ausência do payload do JWT
    if (!user || !user.role) {
      this.logger.warn(`Tentativa de acesso sem contexto de usuário válido (IP: ${ip}, Rota: ${method} ${url})`);
      throw new ForbiddenException('Acesso não autorizado ou informações de perfil ausentes.');
    }

    const hasRole = requiredRoles.includes(user.role);

    if (!hasRole) {
      this.logger.warn(`Tentativa de acesso bloqueada (RBAC): Usuário ID ${user.id} (${user.role}) tentou acessar recurso restrito a: [${requiredRoles.join(', ')}] (IP: ${ip}, Rota: ${method} ${url})`);
      throw new ForbiddenException('Você não tem as permissões necessárias para acessar este recurso.');
    }

    return true;
  }
}
