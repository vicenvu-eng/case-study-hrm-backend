import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { finalize, Observable } from 'rxjs';
@Injectable()
export class TimingInterceptor implements NestInterceptor {
 private readonly logger = new Logger('Timing');
 intercept(context:ExecutionContext,next:CallHandler):Observable<unknown> {
  const start=Date.now(); const req=context.switchToHttp().getRequest<{method:string;path:string}>();
  return next.handle().pipe(finalize(()=>this.logger.log(`${req.method} ${req.path} ${Date.now()-start}ms`)));
 }
}
