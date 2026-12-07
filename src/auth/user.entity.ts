import { Exclude } from 'class-transformer';

export class User {
    id: number;
    email: string;

    @Exclude()
    password_hash: string;

    role: string;
    department_id: number;
    avatar_url: string;

    constructor(partial: Partial<User>) {
        Object.assign(this, partial);
    }
}
