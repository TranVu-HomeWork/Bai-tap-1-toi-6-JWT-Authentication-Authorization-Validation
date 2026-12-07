import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

import { CaslAbilityFactory } from './casl-ability.factory.js';
import { Salary } from './salary.js';
import { SalaryService } from './salary.service.js';

interface SalaryRequest {
  method: string;
  params: { id: string };
  user: { sub: number };
  salary?: Salary;
}

@Injectable()
export class SalaryGuard implements CanActivate {
  constructor(
    private readonly abilityFactory: CaslAbilityFactory,
    private readonly salaryService: SalaryService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<SalaryRequest>();
    const id = Number(request.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestException('ID lương không hợp lệ');
    }

    // Lấy bản ghi từ server, không lấy ownerId từ body của client.
    const salary = this.salaryService.findOne(id);
    const ability = this.abilityFactory.createForUser(request.user.sub);

    const action = request.method === 'GET' ? 'read' : 'update';

    // Controller dùng lại đúng đối tượng đã được kiểm tra.
    request.salary = salary;

    return ability.can(action, salary);
  }
}