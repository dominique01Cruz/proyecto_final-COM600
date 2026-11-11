import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ROLES_KEY } from './roles.decorator';
import { UsuarioAutenticado } from './jwt-auth.guard';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(contexto: ExecutionContext): boolean {
    const rolesRequeridos = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      contexto.getHandler(),
      contexto.getClass(),
    ]);
    if (!rolesRequeridos || rolesRequeridos.length === 0) {
      return true;
    }
    const req = contexto.switchToHttp().getRequest<Request & { user?: UsuarioAutenticado }>();
    const usuario = req.user;
    if (!usuario) {
      throw new ForbiddenException('Sin usuario autenticado');
    }
    if (!rolesRequeridos.includes(usuario.rol)) {
      throw new ForbiddenException('Rol insuficiente para esta operacion');
    }
    return true;
  }
}
