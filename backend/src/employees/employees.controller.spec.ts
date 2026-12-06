import { Test, TestingModule } from '@nestjs/testing';
import { BearerTokenGuard } from '../auth/bearer-token.guard';
import { HrGuard } from '../auth/hr.guard';
import { EmployeesController } from './employees.controller';
import { EmployeesService } from './employees.service';

describe('EmployeesController', () => {
  let controller: EmployeesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmployeesController],
      providers: [
        {
          provide: EmployeesService,
          useValue: { findAllEmployee: jest.fn().mockResolvedValue([]) },
        },
      ],
    })
      .overrideGuard(BearerTokenGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(HrGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<EmployeesController>(EmployeesController);
  });

  it('should return an empty employee list when there are no employees', async () => {
    await expect(controller.getAllEmployee()).resolves.toEqual([]);
  });
});
