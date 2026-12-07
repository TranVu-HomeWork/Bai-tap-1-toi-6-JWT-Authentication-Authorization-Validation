import { Injectable, NotFoundException } from '@nestjs/common';
import { Salary } from './salary.js';

@Injectable()
export class SalaryService {
    private salaries: Salary[] = [
        new Salary(1, 1, 10000000),
        new Salary(2, 2, 15000000),
    ];

    findOne(id: number): Salary {
        const salary = this.salaries.find(s => s.id === id);

        if (!salary) {
            throw new NotFoundException(`Không tìm thấy lương với id ${id}`);
        }

        return salary;
    }
}