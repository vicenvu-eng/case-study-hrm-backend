import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';
@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
 private readonly logger = new Logger('HTTP');
 use(req:Request,res:Response,next:NextFunction) {
  res.once('finish',()=>this.logger.log(`${req.method} ${req.path} ${res.statusCode}`));
  next();
 }
}
