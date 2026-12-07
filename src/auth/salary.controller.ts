import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { Salary } from './salary.js';
import { SalaryGuard } from './salary.guard.js';

interface SalaryRequest {
  salary: Salary;
}

@Controller('salaries')
@UseGuards(AuthGuard('jwt'), SalaryGuard)
export class SalaryController {
  @Get(':id')
  getSalary(@Req() request: SalaryRequest) {
    return request.salary;
  }

  @Patch(':id')
  updateSalary(
    @Req() request: SalaryRequest,
    @Body() body: { amount?: number },
  ) {
    if (
      typeof body?.amount !== 'number' ||
      !Number.isFinite(body.amount) ||
      body.amount < 0
    ) {
      throw new BadRequestException('amount phải là số không âm');
    }

    request.salary.amount = body.amount;
    return request.salary;
  }
}