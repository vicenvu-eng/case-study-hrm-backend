import {
    Check,
    Column,
    CreateDateColumn,
    Entity,
    PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('departments')
@Check(`"budget" >= 0`)
export class Department {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ type: 'varchar', length: 100, unique: true })
    name: string;

    @Column({
        type: 'numeric',
        precision: 12,
        scale: 2,
        nullable: true,
    })
    budget: string | null;

    @Column({ type: 'varchar', length: 150 })
    location: string;

    @CreateDateColumn({
        name: 'created_at',
        type: 'timestamp',
    })
    createdAt: Date;
}