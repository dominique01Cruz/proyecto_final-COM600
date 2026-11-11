import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Request } from 'express';
import * as jwt from 'jsonwebtoken';
import * as fs from 'fs';

export interface UsuarioAutenticado {
  id: number;
  rol: string;
  email: string;
}

export function cargarClavePublica(): string {
  const ruta = process.env.JWT_PUBLIC_KEY_PATH || '/app/keys/public.pem';
  return fs.readFileSync(ruta, 'utf8');
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  async canActivate(contexto: ExecutionContext): Promise<boolean> {
    const req = contexto.switchToHttp().getRequest<Request & { user?: UsuarioAutenticado }>();
    const cabecera = req.headers.authorization || '';
    if (!cabecera.startsWith('Bearer ')) {
      throw new UnauthorizedException('Token requerido');
    }
    try {
      const claims = jwt.verify(cabecera.slice(7), cargarClavePublica(), {
        algorithms: ['RS256'],
        issuer: process.env.JWT_ISSUER || 'rapidfood',
        audience: process.env.JWT_AUDIENCE || 'rapidfood-app',
      }) as jwt.JwtPayload;
      req.user = {
        id: Number(claims.sub),
        rol: String(claims.rol || 'cliente'),
        email: String(claims.email || ''),
      };
      return true;
    } catch {
      throw new UnauthorizedException('Token invalido o expirado');
    }
  }
}
