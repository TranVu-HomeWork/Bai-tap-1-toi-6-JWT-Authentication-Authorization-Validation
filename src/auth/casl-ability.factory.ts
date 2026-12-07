import { Injectable } from '@nestjs/common';
import {
  AbilityBuilder,
  createMongoAbility,
  type InferSubjects,
  type MongoAbility,
} from '@casl/ability';

import { Salary } from './salary.js';

type Action = 'read' | 'update';
type Subjects = InferSubjects<typeof Salary>;
type AppAbility = MongoAbility<[Action, Subjects]>;

@Injectable()
export class CaslAbilityFactory {
  createForUser(userId: number): AppAbility {
    const { can, build } = new AbilityBuilder<AppAbility>(
      createMongoAbility,
    );

    can('read', Salary, { ownerId: userId });
    can('update', Salary, { ownerId: userId });

    return build();
  }
}